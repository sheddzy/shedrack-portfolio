import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { isAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

const githubHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "Content-Type": "application/json"
});

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const token = process.env.GITHUB_TOKEN;
  if (!token) return NextResponse.json({ error: "GITHUB_TOKEN is not configured on the server." }, { status: 503 });

  try {
    const form = await request.formData();
    const file = form.get("file");
    const site = form.get("site") === "ai" ? "ai" : "operations";
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
    const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
    const extension = extensions[file.type];
    if (!extension) return NextResponse.json({ error: "Use a JPG, PNG, WEBP or GIF image." }, { status: 415 });
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "Images must be 5 MB or smaller." }, { status: 413 });

    const repo = site === "ai" ? "sheddzy/Portfolio" : "sheddzy/shedrack-portfolio";
    const branchOverride = (site === "ai" ? process.env.AI_GITHUB_BRANCH : process.env.OPERATIONS_GITHUB_BRANCH)?.trim();
    const repoResponse = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: githubHeaders(token),
      cache: "no-store"
    });
    const repoInfo = await repoResponse.json().catch(() => ({}));
    if (!repoResponse.ok || typeof repoInfo.default_branch !== "string") {
      return NextResponse.json({ error: repoInfo.message || `Unable to determine the default branch for ${repo}.` }, { status: repoResponse.status || 502 });
    }

    // Use the selected repository's own branch. A shared GITHUB_BRANCH value can
    // point to a different branch in the other repository and produce broken URLs.
    const targetBranch = branchOverride || repoInfo.default_branch;
    const path = `public/uploads/${randomUUID()}.${extension}`;
    const encoded = Buffer.from(await file.arrayBuffer()).toString("base64");
    const result = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
      method: "PUT",
      headers: githubHeaders(token),
      body: JSON.stringify({
        message: `Upload ${site} portfolio image from admin dashboard`,
        content: encoded,
        branch: targetBranch
      })
    });
    const payload = await result.json().catch(() => ({}));
    if (!result.ok) return NextResponse.json({ error: payload.message || "Image upload failed." }, { status: result.status });

    const commitSha = payload.commit?.sha;
    if (typeof commitSha !== "string" || !commitSha) {
      return NextResponse.json({ error: "GitHub accepted the upload but did not return a commit reference. Refresh the repository before using this image." }, { status: 502 });
    }

    // Pin the URL to the exact commit containing the uploaded binary. This avoids
    // branch-name mismatches and ensures the returned asset is immutable.
    const url = site === "ai"
      ? `https://portfolio.shedrackebete.online/api/portfolio-image?file=${encodeURIComponent(path.split("/").pop() || "")}&ref=${commitSha}`
      : `https://raw.githubusercontent.com/${repo}/${commitSha}/${path}`;
    return NextResponse.json({ ok: true, site, repo, branch: targetBranch, path, commit: commitSha, url });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Image upload failed." }, { status: 502 });
  }
}

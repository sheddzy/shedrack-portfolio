import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

type Site = "operations" | "ai";
const targets: Record<Site, { repo: string; path: string }> = {
  operations: { repo: "sheddzy/shedrack-portfolio", path: "src/data/portfolio.json" },
  ai: { repo: "sheddzy/Portfolio", path: "lib/projects.json" }
};

function targetFrom(request: Request) {
  const site = new URL(request.url).searchParams.get("site") === "ai" ? "ai" : "operations";
  return { site, ...targets[site] };
}

async function githubFile(repo: string, path: string, token: string) {
  const response = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    cache: "no-store"
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Could not load the content file from GitHub.");
  const content = Buffer.from(String(payload.content || "").replace(/\n/g, ""), "base64").toString("utf8");
  return { content: JSON.parse(content), sha: payload.sha };
}

export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const token = process.env.GITHUB_TOKEN;
  if (!token) return NextResponse.json({ error: "GITHUB_TOKEN is not configured on the server." }, { status: 503 });
  const target = targetFrom(request);
  try {
    const file = await githubFile(target.repo, target.path, token);
    return NextResponse.json({ site: target.site, content: target.site === "ai" ? { projects: file.content } : file.content, sha: file.sha });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load portfolio content." }, { status: 502 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const token = process.env.GITHUB_TOKEN;
  if (!token) return NextResponse.json({ error: "GITHUB_TOKEN is not configured on the server." }, { status: 503 });
  const body = await request.json().catch(() => null);
  if (!body?.content) return NextResponse.json({ error: "Invalid content payload." }, { status: 400 });
  const target = targetFrom(request);

  try {
    // Always obtain the current blob SHA immediately before writing. This prevents
    // stale dashboard state from causing a GitHub SHA mismatch.
    const current = await githubFile(target.repo, target.path, token);
    const contentToSave = target.site === "ai" ? body.content.projects : body.content;
    if (!contentToSave || (target.site === "ai" && !Array.isArray(contentToSave))) return NextResponse.json({ error: "Invalid AI project data." }, { status: 400 });
    const encoded = Buffer.from(JSON.stringify(contentToSave, null, 2), "utf8").toString("base64");
    const save = await fetch(`https://api.github.com/repos/${target.repo}/contents/${target.path}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" },
      body: JSON.stringify({ message: `Update ${target.site} portfolio from central admin dashboard`, content: encoded, sha: current.sha })
    });
    const payload = await save.json().catch(() => ({}));
    if (!save.ok) return NextResponse.json({ error: payload.message || "GitHub could not save the update." }, { status: save.status });
    return NextResponse.json({ ok: true, site: target.site, commit: payload.commit?.sha });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not save portfolio content." }, { status: 502 });
  }
}

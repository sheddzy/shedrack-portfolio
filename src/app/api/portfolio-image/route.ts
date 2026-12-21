import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IMAGE_FILE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|gif)$/i;
const COMMIT_SHA = /^[0-9a-f]{40}$/i;
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

export async function GET(request: NextRequest) {
  const file = request.nextUrl.searchParams.get("file") || "";
  const ref = request.nextUrl.searchParams.get("ref") || "";
  const token = process.env.GITHUB_TOKEN;

  if (!IMAGE_FILE.test(file) || !COMMIT_SHA.test(ref)) {
    return NextResponse.json({ error: "Invalid portfolio image reference." }, { status: 400 });
  }
  if (!token) return NextResponse.json({ error: "Image delivery is not configured." }, { status: 503 });

  const path = `public/uploads/${file}`;
  const endpoint = `https://api.github.com/repos/sheddzy/Portfolio/contents/${path}?ref=${ref}`;

  try {
    const upstream = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.raw",
        "X-GitHub-Api-Version": "2022-11-28"
      },
      cache: "force-cache",
      next: { revalidate: 86400 }
    });
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: "Image was not found in private GitHub storage." }, { status: upstream.status || 404 });
    }
    return new NextResponse(upstream.body, {
      headers: {
        "Content-Type": TYPES[file.split(".").pop()?.toLowerCase() || ""] || "application/octet-stream",
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch {
    return NextResponse.json({ error: "Unable to retrieve the image from GitHub." }, { status: 502 });
  }
}

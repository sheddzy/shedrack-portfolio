import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true }, { headers: { "Cache-Control": "no-store, private" } });
}

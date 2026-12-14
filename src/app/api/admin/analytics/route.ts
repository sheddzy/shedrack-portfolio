import { NextResponse } from "next/server";
import { createSign } from "node:crypto";
import { isAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Site = "operations" | "ai";
type Range = "7d" | "30d" | "90d";

function base64url(value: string | Buffer) {
  return Buffer.from(value).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function accessToken() {
  const raw = process.env.GA4_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("GA4_SERVICE_ACCOUNT_JSON is not configured.");
  const account = JSON.parse(raw);
  if (!account.client_email || !account.private_key) throw new Error("The GA4 service account JSON is missing client_email or private_key.");
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(JSON.stringify({
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: account.token_uri || "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600
  }));
  const unsigned = header + "." + claim;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const assertion = unsigned + "." + base64url(signer.sign(account.private_key));
  const response = await fetch(account.token_uri || "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    cache: "no-store"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) throw new Error(data.error_description || data.error || "Google Analytics authentication failed.");
  return data.access_token as string;
}

function rangeDates(range: Range) {
  return range === "7d" ? "7daysAgo" : range === "90d" ? "90daysAgo" : "30daysAgo";
}

async function report(token: string, propertyId: string, body: Record<string, unknown>) {
  const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || "Google Analytics report request failed.");
  return data;
}

export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const site: Site = url.searchParams.get("site") === "ai" ? "ai" : "operations";
  const range = (["7d", "30d", "90d"].includes(url.searchParams.get("range") || "") ? url.searchParams.get("range") : "30d") as Range;
  const propertyId = site === "ai" ? process.env.GA4_AI_PROPERTY_ID : process.env.GA4_OPERATIONS_PROPERTY_ID;
  if (!propertyId || !process.env.GA4_SERVICE_ACCOUNT_JSON) {
    return NextResponse.json({
      configured: false,
      site,
      missing: [
        ...(!propertyId ? [site === "ai" ? "GA4_AI_PROPERTY_ID" : "GA4_OPERATIONS_PROPERTY_ID"] : []),
        ...(!process.env.GA4_SERVICE_ACCOUNT_JSON ? ["GA4_SERVICE_ACCOUNT_JSON"] : [])
      ],
      message: "Google Analytics reporting needs the numeric GA4 property ID and a service account with Viewer access to this property."
    }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const token = await accessToken();
    const startDate = rangeDates(range);
    const [summary, daily, channels, pages] = await Promise.all([
      report(token, propertyId, {
        dateRanges: [{ startDate, endDate: "today" }],
        metrics: [
          { name: "totalUsers" }, { name: "activeUsers" }, { name: "sessions" },
          { name: "screenPageViews" }, { name: "engagementRate" }, { name: "averageSessionDuration" }
        ]
      }),
      report(token, propertyId, {
        dateRanges: [{ startDate, endDate: "today" }],
        dimensions: [{ name: "date" }],
        metrics: [{ name: "totalUsers" }, { name: "sessions" }, { name: "screenPageViews" }],
        orderBys: [{ dimension: { dimensionName: "date" } }]
      }),
      report(token, propertyId, {
        dateRanges: [{ startDate, endDate: "today" }],
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: [{ name: "sessions" }, { name: "totalUsers" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 8
      }),
      report(token, propertyId, {
        dateRanges: [{ startDate, endDate: "today" }],
        dimensions: [{ name: "pagePathPlusQueryString" }],
        metrics: [{ name: "screenPageViews" }, { name: "totalUsers" }],
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 10
      })
    ]);
    const values = summary.rows?.[0]?.metricValues || [];
    const number = (index: number) => Number(values[index]?.value || 0);
    return NextResponse.json({
      configured: true, site, range, propertyId,
      summary: {
        users: number(0), activeUsers: number(1), sessions: number(2),
        pageViews: number(3), engagementRate: number(4), averageSessionDuration: number(5)
      },
      daily: (daily.rows || []).map((row: any) => ({
        date: row.dimensionValues?.[0]?.value || "",
        users: Number(row.metricValues?.[0]?.value || 0),
        sessions: Number(row.metricValues?.[1]?.value || 0),
        pageViews: Number(row.metricValues?.[2]?.value || 0)
      })),
      channels: (channels.rows || []).map((row: any) => ({
        channel: row.dimensionValues?.[0]?.value || "Unassigned",
        sessions: Number(row.metricValues?.[0]?.value || 0),
        users: Number(row.metricValues?.[1]?.value || 0)
      })),
      pages: (pages.rows || []).map((row: any) => ({
        path: row.dimensionValues?.[0]?.value || "/",
        pageViews: Number(row.metricValues?.[0]?.value || 0),
        users: Number(row.metricValues?.[1]?.value || 0)
      })),
      fetchedAt: new Date().toISOString()
    }, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    return NextResponse.json({
      configured: true, site,
      error: error instanceof Error ? error.message : "Could not load Google Analytics reporting data."
    }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { BrandLogo } from "@/components/brand";
import { useAdminAccess, useAdminTheme } from "@/lib/admin-ui";
import {
  ArrowUpRight, BarChart3, ChevronRight, ExternalLink, Eye, FileText, FolderKanban,
  Globe2, LayoutGrid, LogOut, Moon, RefreshCw, ShieldCheck, Sparkles, Sun, WandSparkles, Menu, X, Settings2
} from "lucide-react";

type Site = "operations" | "ai";
type Entry = Record<string, any>;
type Content = Record<string, any>;
const SITES: { id: Site; name: string; label: string; domain: string; repo: string; accent: string; description: string }[] = [
  { id: "operations", name: "Operations portfolio", label: "OPERATIONS & SYSTEMS", domain: "shedrackebete.online", repo: "sheddzy/shedrack-portfolio", accent: "#714CB6", description: "Operations, projects, business systems and delivery." },
  { id: "ai", name: "AI Engineering portfolio", label: "AI & SOFTWARE ENGINEERING", domain: "portfolio.shedrackebete.online", repo: "sheddzy/Portfolio", accent: "#0C4243", description: "AI-enabled products, application development and software systems." }
];
const list = (value: any): Entry[] => Array.isArray(value) ? value : [];
const isPublished = (item: Entry) => item.published === true || /published|live/i.test(item.status || "");

export default function AdminCommandCentre() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const access = useAdminAccess();
  const { theme, toggleTheme } = useAdminTheme();
  const authenticated = access.authenticated;
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");
  const [content, setContent] = useState<Record<Site, Content>>({ operations: {}, ai: {} });
  const [lastSynced, setLastSynced] = useState("");
  const [traffic, setTraffic] = useState<any>(null);
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [trafficRange, setTrafficRange] = useState<"7d"|"30d"|"90d">("30d");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ops, ai] = await Promise.all([
        fetch("/api/admin/content?site=operations", { cache: "no-store" }),
        fetch("/api/admin/content?site=ai", { cache: "no-store" })
      ]);
      if (!ops.ok || !ai.ok) throw new Error("Sign in to load both portfolio workspaces.");
      const [opsData, aiData] = await Promise.all([ops.json(), ai.json()]);
      setContent({ operations: opsData.content || {}, ai: aiData.content || {} });
      setLastSynced(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setError("");
    } catch (e) {
      access.clearAuthentication();
      if (e instanceof Error && e.message === "Sign in to load both portfolio workspaces.") access.clearAuthentication();
      else if (e instanceof Error) setError(e.message);
    } finally { setLoading(false); }
  }, [access.clearAuthentication]);

  useEffect(() => { if (access.ready && access.authenticated) void load(); }, [access.ready, access.authenticated, load]);
  useEffect(() => {
    if (!access.authenticated) return;
    let cancelled = false;
    setTrafficLoading(true);
    Promise.all(["operations", "ai"].map(async site => {
      const response = await fetch(`/api/admin/analytics?site=${site}&range=${trafficRange}`, { cache: "no-store" });
      const data = await response.json();
      return { site, ...data, httpOk: response.ok };
    })).then(results => { if (!cancelled) setTraffic({ operations: results[0], ai: results[1] }); })
      .catch(error => { if (!cancelled) setTraffic({ error: error instanceof Error ? error.message : "Analytics unavailable." }); })
      .finally(() => { if (!cancelled) setTrafficLoading(false); });
    return () => { cancelled = true; };
  }, [access.authenticated, trafficRange]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sign in failed.");
      access.markAuthenticated();
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Sign in failed."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    access.clearAuthentication(); setPassword("");
  }

  const stats = useMemo(() => {
    const ops = content.operations;
    const ai = content.ai;
    const opsEntries = [...list(ops.projects), ...list(ops.workItems), ...list(ops.websites), ...list(ops.training), ...list(ops.experience)];
    const aiEntries = list(ai.projects);
    const all = [...opsEntries, ...aiEntries];
    return {
      sites: SITES.map(site => {
        const entries = site.id === "operations" ? opsEntries : aiEntries;
        return { ...site, total: entries.length, published: entries.filter(isPublished).length, drafts: entries.filter(item => !isPublished(item)).length };
      }),
      total: all.length,
      published: all.filter(isPublished).length,
      drafts: all.filter(item => !isPublished(item)).length,
      projects: [...list(ops.projects).map((item): Entry & { site: Site } => ({ ...item, site: "operations" })), ...aiEntries.map((item): Entry & { site: Site } => ({ ...item, site: "ai" }))].slice(0, 6)
    };
  }, [content]);

  const shell = theme === "dark"
    ? "bg-[#080b12] text-[#f3f5fa] [--panel:#101621] [--panel2:#151e2b] [--line:#263242] [--muted:#8491a3] [--soft:#b5c0ce]"
    : "bg-[#f3f5f8] text-[#101927] [--panel:#ffffff] [--panel2:#f7f9fc] [--line:#e3e8ef] [--muted:#718096] [--soft:#536174]";

  if (!authenticated) return (
    <main className={`min-h-screen ${shell} admin-command-centre portfolio-auth-effects admin-theme-${theme} grid place-items-center px-5 py-12`}>
      <div className="w-full max-w-[960px] overflow-hidden rounded-[30px] border border-[var(--line)] bg-[var(--panel)] shadow-2xl md:grid md:grid-cols-[1.1fr_.9fr]">
        <div className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-[#0c1422] p-12 text-white md:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#714CB6]/30 shadow-[0_0_120px_#714CB622]" />
          <div className="absolute bottom-20 right-12 h-48 w-48 rounded-full border border-[#8b7cff]/30" />
          <div className="relative"><BrandLogo light /></div>
          <div className="relative"><p className="text-[10px] font-semibold tracking-[.24em] text-[#D6C8EA]">PRIVATE MANAGEMENT SYSTEM</p><h1 className="mt-5 max-w-md text-5xl font-semibold leading-[1.02] tracking-[-.065em]">Two portfolios.<br/>One control room.</h1><p className="mt-6 max-w-sm text-sm leading-7 text-white/55">Manage your work, publish updates and monitor both professional websites from one workspace.</p></div>
          <p className="relative text-[10px] tracking-[.16em] text-white/35">SECURE ACCESS · SHEDRACK EBETE</p>
        </div>
        <form onSubmit={signIn} className="p-8 md:p-12">
          <div className="flex justify-end"><button type="button" onClick={toggleTheme} className="rounded-xl border border-[var(--line)] p-2.5 text-[var(--soft)]">{theme === "dark" ? <Sun size={16}/> : <Moon size={16}/>}</button></div>
          <p className="mt-12 text-[10px] font-bold tracking-[.2em] text-[#714CB6]">ADMINISTRATOR ACCESS</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.055em]">Sign in to continue.</h2><p className="mt-3 text-sm leading-6 text-[var(--muted)]">Access the combined portfolio command centre.</p>
          <label className="mt-9 block text-[11px] font-semibold text-[var(--soft)]">Email address</label><input className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--panel2)] px-4 py-3.5 text-sm outline-none focus:border-[#1685ff]" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/>
          <label className="mt-5 block text-[11px] font-semibold text-[var(--soft)]">Password</label><input className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--panel2)] px-4 py-3.5 text-sm outline-none focus:border-[#1685ff]" type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/>
          {error && <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{error}</p>}
          <button disabled={busy} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#714CB6] px-4 py-4 text-sm font-semibold text-white transition hover:bg-[#5B3B91] disabled:opacity-50">{busy ? "Signing in…" : "Enter command centre"}<ChevronRight size={16}/></button>
          <p className="mt-8 text-center text-[10px] text-[var(--muted)]">Protected administrator workspace</p>
        </form>
      </div>
    </main>
  );

  return (
    <main className={`min-h-screen ${shell} admin-command-centre admin-theme-${theme}`}>
      <div className="flex min-h-screen">
        {sidebarOpen && <button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-black/30 lg:hidden" />}
        <aside className={"fixed inset-y-0 left-0 z-40 flex w-[256px] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--panel)] px-5 py-6 transition-transform lg:static lg:z-auto lg:translate-x-0 " + (sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")}>
          <div className="flex items-center px-2"><BrandLogo light={theme === "dark"} /><button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden"><X size={18}/></button></div><p className="mt-2 px-2 text-[9px] tracking-[.16em] text-[var(--muted)]">PORTFOLIO COMMAND CENTRE</p>
          <div className="mt-12"><p className="px-3 text-[9px] font-bold tracking-[.2em] text-[var(--muted)]">CONTROL ROOM</p><div className="mt-3 flex items-center gap-3 rounded-xl border border-[#714CB6]/25 bg-[#714CB6]/10 px-3 py-3 text-sm font-semibold text-[#714CB6]"><LayoutGrid size={17}/> Overview <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#1685ff]"/></div></div>
          <div className="mt-9"><p className="px-3 text-[9px] font-bold tracking-[.2em] text-[var(--muted)]">YOUR WEBSITES</p>{SITES.map(site=><a key={site.id} href={`/admin/workspace?site=${site.id}`} className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-medium text-[var(--soft)] transition hover:bg-[var(--panel2)] hover:text-[#1685ff]"><span className="h-2 w-2 rounded-full" style={{background:site.accent}}/>{site.name}<ArrowUpRight size={13} className="ml-auto opacity-50"/></a>)}</div><a href="/admin/studio" className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-medium text-[var(--soft)] hover:bg-[var(--panel2)]"><WandSparkles size={15}/> Gemini Command Centre <ArrowUpRight size={13} className="ml-auto opacity-50"/></a>
          <a href="/admin/workspace?site=operations&section=settings" className="mt-1 flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-medium text-[var(--soft)] hover:bg-[var(--panel2)]"><Settings2 size={15}/> Settings <ArrowUpRight size={13} className="ml-auto opacity-50"/></a>
          <div className="mt-auto rounded-2xl border border-[var(--line)] bg-[var(--panel2)] p-4"><div className="flex items-center gap-2 text-[var(--soft)]"><ShieldCheck size={15}/><span className="text-[10px] font-semibold">SECURE WORKSPACE</span></div><p className="mt-2 text-[10px] leading-5 text-[var(--muted)]">Changes are saved to the connected GitHub repositories and deployed through Vercel.</p></div>
          <button onClick={signOut} className="mt-5 flex items-center gap-2 px-3 py-2 text-xs text-[var(--muted)] hover:text-red-400"><LogOut size={15}/> Sign out</button>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex min-h-[76px] items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--panel)]/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
            <div className="flex items-center gap-3"><button aria-label="Open navigation" onClick={() => setSidebarOpen(true)} className="rounded-lg border border-[var(--line)] p-2 lg:hidden"><Menu size={17}/></button><div><p className="text-[9px] font-bold tracking-[.2em] text-[#714CB6]">PORTFOLIO MANAGEMENT</p><h1 className="mt-1 text-lg font-semibold tracking-[-.04em] sm:text-xl">Command centre</h1></div></div>
            <div className="flex items-center gap-2 sm:gap-3"><span className="hidden text-[10px] text-[var(--muted)] sm:inline">{loading ? "Syncing…" : `Synced ${lastSynced || "—"}`}</span><button onClick={load} title="Refresh data" className="rounded-xl border border-[var(--line)] p-2.5 text-[var(--soft)] hover:text-[#1685ff]"><RefreshCw size={15}/></button><button onClick={toggleTheme} title="Toggle theme" className="rounded-xl border border-[var(--line)] p-2.5 text-[var(--soft)]">{theme==="dark"?<Sun size={15}/>:<Moon size={15}/>}</button><button onClick={signOut} title="Sign out" className="rounded-xl border border-[var(--line)] p-2.5 text-[var(--soft)] hover:text-red-400 lg:hidden"><LogOut size={15}/></button></div>
          </header>

          <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
            <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end"><div><p className="text-[10px] font-semibold tracking-[.2em] text-[var(--muted)]">OVERVIEW / ALL PROPERTIES</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.065em] sm:text-4xl">Your digital presence, <span className="text-[#1685ff]">in one view.</span></h2><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">A shared view of your Operations and AI Engineering portfolios. Open either workspace to manage its content independently.</p></div><div className="flex items-center gap-2 text-[10px] text-[var(--muted)]"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Both content sources connected</div></div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[{label:"Managed websites",value:"02",hint:"Separate public experiences",icon:Globe2},{label:"Portfolio entries",value:stats.total,hint:"Across both websites",icon:FolderKanban},{label:"Published entries",value:stats.published,hint:"Marked public in content",icon:Eye},{label:"Drafts & in progress",value:stats.drafts,hint:"Not marked as published",icon:FileText}].map((item,i)=>{const Icon=item.icon;return <article key={item.label} className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5"><div className="flex items-center justify-between"><p className="text-[11px] font-medium text-[var(--muted)]">{item.label}</p><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1685ff]/10 text-[#4b9dff]"><Icon size={17}/></span></div><p className="mt-6 text-3xl font-semibold tracking-[-.06em]">{item.value}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{item.hint}</p></article>})}
            </div>

            <section className="mt-7 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)]">
              <div className="flex flex-col justify-between gap-3 border-b border-[var(--line)] px-5 py-5 sm:flex-row sm:items-center sm:px-6"><div><p className="text-[9px] font-bold tracking-[.18em] text-[#45b99b]">AUDIENCE INTELLIGENCE</p><h3 className="mt-2 text-lg font-semibold tracking-[-.04em]">Combined website traffic</h3><p className="mt-1 text-[10px] text-[var(--muted)]">Actual GA4 reporting for both properties. No estimated or sample counts.</p></div><select value={trafficRange} onChange={e=>setTrafficRange(e.target.value as "7d"|"30d"|"90d")} className="rounded-lg border border-[var(--line)] bg-[var(--panel2)] px-3 py-2 text-xs"><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="90d">Last 90 days</option></select></div>
              {trafficLoading&&<p className="px-6 py-6 text-xs text-[var(--muted)]">Retrieving both GA4 properties…</p>}
              {!trafficLoading&&traffic&&<div className="grid gap-0 md:grid-cols-2">{[{key:"operations",label:"Operations portfolio",domain:"shedrackebete.online"},{key:"ai",label:"AI Engineering portfolio",domain:"portfolio.shedrackebete.online"}].map(site=>{const report=traffic[site.key];const ready=report?.configured&&!report?.error;return <div key={site.key} className="p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold">{site.label}</p><p className="mt-1 text-[10px] text-[var(--muted)]">{site.domain}</p></div><span className={`rounded-full px-2.5 py-1 text-[9px] ${ready?"bg-emerald-500/10 text-emerald-400":"bg-amber-500/10 text-amber-300"}`}>{ready?"Reporting connected":"Setup required"}</span></div><div className="mt-5 grid grid-cols-3 gap-2"><div><p className="text-2xl font-semibold">{ready?Number(report.summary.users).toLocaleString():"—"}</p><p className="text-[9px] text-[var(--muted)]">Users</p></div><div><p className="text-2xl font-semibold">{ready?Number(report.summary.sessions).toLocaleString():"—"}</p><p className="text-[9px] text-[var(--muted)]">Sessions</p></div><div><p className="text-2xl font-semibold">{ready?Number(report.summary.pageViews).toLocaleString():"—"}</p><p className="text-[9px] text-[var(--muted)]">Page views</p></div></div><a href={`/admin/workspace?site=${site.key}`} className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold text-[#45b99b]">Open individual analytics <ArrowUpRight size={13}/></a>{!ready&&<p className="mt-3 text-[9px] leading-5 text-[var(--muted)]">{report?.message||report?.error||"GA4 reporting credentials are not configured."}</p>}</div>})}</div>}
              {!trafficLoading&&!traffic&&<p className="px-6 py-6 text-xs text-[var(--muted)]">Analytics report is not available yet.</p>}
            </section>

            <div className="mt-7 grid gap-4 xl:grid-cols-[1.45fr_.75fr]">
              <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6">
                <div className="flex items-center justify-between"><div><p className="text-[9px] font-bold tracking-[.18em] text-[#1685ff]">PROPERTY WORKSPACES</p><h3 className="mt-2 text-lg font-semibold tracking-[-.04em]">Choose a portfolio</h3></div><span className="text-[10px] text-[var(--muted)]">02 properties</span></div>
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  {stats.sites.map(site=><article key={site.id} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel2)]"><div className="h-1" style={{background:site.accent}}/><div className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold tracking-[.16em]" style={{color:site.accent}}>{site.label}</p><h4 className="mt-2 text-base font-semibold">{site.name}</h4><p className="mt-1 text-[10px] text-[var(--muted)]">{site.domain}</p></div><span className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--line)]" style={{color:site.accent}}><Globe2 size={18}/></span></div><p className="mt-4 text-xs leading-5 text-[var(--muted)]">{site.description}</p><div className="mt-5 grid grid-cols-3 gap-2 border-y border-[var(--line)] py-3"><div><p className="text-lg font-semibold">{site.total}</p><p className="text-[9px] text-[var(--muted)]">Entries</p></div><div><p className="text-lg font-semibold">{site.published}</p><p className="text-[9px] text-[var(--muted)]">Published</p></div><div><p className="text-lg font-semibold">{site.drafts}</p><p className="text-[9px] text-[var(--muted)]">Drafts</p></div></div><div className="mt-4 flex items-center justify-between gap-2"><a href={`/admin/workspace?site=${site.id}`} className="inline-flex items-center gap-2 rounded-lg bg-[#1685ff] px-3 py-2.5 text-[10px] font-semibold text-white hover:bg-[#0874ec]">Open workspace <ArrowUpRight size={13}/></a><a href={site.id==="ai"?"https://portfolio.shedrackebete.online":"https://shedrackebete.online"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] text-[var(--muted)] hover:text-[#1685ff]">Live site <ExternalLink size={12}/></a></div></div></article>)}
                </div>
              </section>

              <div className="space-y-4">
                <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5"><div className="flex items-center gap-2 text-[#8b7cff]"><WandSparkles size={16}/><p className="text-[9px] font-bold tracking-[.18em]">AI CONTENT STUDIO</p></div><h3 className="mt-4 text-lg font-semibold tracking-[-.04em]">Turn source material into a case study.</h3><p className="mt-2 text-xs leading-6 text-[var(--muted)]">Gemini drafts can be generated from project notes or source text, reviewed, edited and then sent to the selected portfolio editor. Nothing is published automatically.</p><div className="mt-4 flex items-center gap-2 rounded-xl border border-[#8b7cff]/20 bg-[#8b7cff]/10 px-3 py-3 text-[10px] text-[#a99fff]"><Sparkles size={14}/> Gemini server integration</div><a href="/admin/studio" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#7568ed] px-3 py-3 text-[10px] font-semibold text-white hover:bg-[#6659dc]">Open Gemini Gemini Command Centre <ArrowUpRight size={13}/></a></section>
                <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5"><div className="flex items-center gap-2 text-[#45b99b]"><BarChart3 size={16}/><p className="text-[9px] font-bold tracking-[.18em]">TRAFFIC & ANALYTICS</p></div><h3 className="mt-3 text-base font-semibold">Visitor reporting</h3><p className="mt-2 text-xs leading-6 text-[var(--muted)]">GA4 measurement IDs are installed, but reporting credentials and numeric property IDs are still required to show real visitor counts here.</p><div className="mt-4 flex items-center justify-between rounded-xl bg-[var(--panel2)] px-3 py-3"><span className="text-[10px] text-[var(--muted)]">Live traffic data</span><span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-1 text-[9px] text-amber-300">Not connected</span></div><a href="https://analytics.google.com/analytics/web/" target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold text-[#45b99b]">Open Google Analytics <ArrowUpRight size={13}/></a></section>
              </div>
            </div>

            <section className="mt-7 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6">
              <div className="flex items-center justify-between"><div><p className="text-[9px] font-bold tracking-[.18em] text-[#1685ff]">CONTENT INVENTORY</p><h3 className="mt-2 text-lg font-semibold tracking-[-.04em]">Recent portfolio entries</h3></div><span className="text-[10px] text-[var(--muted)]">Latest available records</span></div>
              <div className="mt-4 divide-y divide-[var(--line)]">{stats.projects.map((item,index)=>{const site=SITES.find(s=>s.id===item.site)!;return <div key={item.id||item.slug||index} className="flex items-center gap-3 py-3"><div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--panel2)]" style={{color:site.accent}}>{item.image?<img src={item.image} alt="" className="h-full w-full object-contain"/>:<FolderKanban size={16}/>}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{item.name||item.title||"Untitled entry"}</p><p className="mt-1 truncate text-[9px] text-[var(--muted)]">{site.name} · {item.type||item.category||"Portfolio entry"}</p></div><span className={`rounded-full px-2.5 py-1 text-[9px] ${isPublished(item)?"bg-emerald-500/10 text-emerald-400":"bg-amber-500/10 text-amber-300"}`}>{isPublished(item)?"Published":"Draft / active"}</span><a href={`/admin/workspace?site=${item.site}`} className="hidden text-[10px] font-semibold text-[#1685ff] sm:inline">Manage</a></div>})}{stats.projects.length===0&&<p className="py-8 text-center text-xs text-[var(--muted)]">No portfolio entries were returned.</p>}</div>
            </section>

            <footer className="mt-8 flex flex-col gap-2 border-t border-[var(--line)] py-5 text-[9px] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between"><span>SHEDRACK EBETE · PORTFOLIO COMMAND CENTRE</span><span>Content sync: GitHub · Deployment: Vercel · Theme preference saved on this device</span></footer>
          </div>
        </section>
      </div>
    </main>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { BrandLogo } from "@/components/brand";
import { useAdminAccess, useAdminTheme } from "@/lib/admin-ui";
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bell, BriefcaseBusiness,
  Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, CloudUpload,
  Command, ExternalLink, Eye, FileText, FolderKanban, Globe2, Image as ImageIcon,
  LayoutDashboard, LogOut, Menu, MoreHorizontal, Plus, Search, Settings2,
  ShieldCheck, Sparkles, Trash2, Upload, Users, X, Sun, Moon
} from "lucide-react";

type Entry = Record<string, any> & { id: string; name?: string; title?: string; status?: string; published?: boolean };
type PortfolioContent = {
  projects: Entry[]; workItems: Entry[]; websites: Entry[]; training: Entry[];
  experience: Entry[]; digitalSetups: Entry[]; metrics: Entry[]; profileImage?: string;
  [key: string]: any;
};
type PortfolioSite = "operations" | "ai";
type Section = "overview" | "projects" | "workItems" | "websites" | "training" | "experience" | "analytics" | "settings";

const initialContent: PortfolioContent = {
  projects: [], workItems: [], websites: [], training: [], experience: [], digitalSetups: [], metrics: []
};
const nav: { id: Section; label: string; icon: typeof LayoutDashboard; group: string }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Workspace" },
  { id: "projects", label: "Projects & case studies", icon: FolderKanban, group: "Manage content" },
  { id: "workItems", label: "Other work", icon: BriefcaseBusiness, group: "Manage content" },
  { id: "websites", label: "Websites", icon: Globe2, group: "Manage content" },
  { id: "training", label: "Training", icon: Users, group: "Manage content" },
  { id: "experience", label: "Experience", icon: FileText, group: "Manage content" },
  { id: "analytics", label: "Analytics", icon: BarChart3, group: "Insights" },
  { id: "settings", label: "Settings", icon: Settings2, group: "Workspace" }
];
const inputClass = "w-full rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#a0a8b5] focus:border-[#714CB6] focus:ring-4 focus:ring-[#714CB6]/10";
const labelClass = "mb-2 block text-[11px] font-semibold uppercase tracking-[.09em] text-[#737d8f]";
const field = (label: string, value: any, onChange: (v: string) => void, placeholder = "", multiline = false) => ({ label, value: value ?? "", onChange, placeholder, multiline });

function StatusPill({ value }: { value?: string }) {
  const v = (value || "In development").toLowerCase();
  const style = v.includes("live") || v.includes("published") || v.includes("active") || v.includes("completed")
    ? "bg-emerald-50 text-emerald-700" : v.includes("testing") || v.includes("pilot")
      ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600";
  return <span className={"inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold " + style}><span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />{value || "In development"}</span>;
}

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const access = useAdminAccess();
  const { theme, toggleTheme } = useAdminTheme();
  const authenticated = access.authenticated;
  const [content, setContent] = useState<PortfolioContent>(initialContent);
  const [selectedSite, setSelectedSite] = useState<PortfolioSite>("operations");
  const [sha, setSha] = useState("");
  const [section, setSection] = useState<Section>("overview");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeEntry, setActiveEntry] = useState<Entry | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState<"7d" | "30d" | "90d">("30d");

  const loadContent = useCallback(async (site: PortfolioSite = selectedSite) => {
    const response = await fetch(`/api/admin/content?site=${site}`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to load portfolio content.");
    setContent({ ...initialContent, ...data.content });
    setSha(data.sha);
  }, [selectedSite]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("site");
    const requestedSection = params.get("section");
    if (requested === "ai" || requested === "operations") setSelectedSite(requested);
    if (requestedSection && nav.some(item => item.id === requestedSection)) setSection(requestedSection as Section);
  }, []);
  useEffect(() => {
    if (access.ready && !access.authenticated) window.location.replace("/admin");
  }, [access.ready, access.authenticated]);
  useEffect(() => { const raw = window.sessionStorage.getItem("portfolio-generated-draft"); if (!raw) return; try { const payload = JSON.parse(raw); if ((payload.site === "ai" || payload.site === "operations") && payload.entry) { setSelectedSite(payload.site); setSection("projects"); setActiveEntry(payload.entry); setEditorOpen(true); } } catch { setMessage("The generated draft could not be opened. Return to the Content Studio and try again."); } finally { window.sessionStorage.removeItem("portfolio-generated-draft"); } }, []);
  useEffect(() => { if (access.ready && access.authenticated) loadContent(selectedSite).catch(error => setMessage(error instanceof Error ? error.message : "Unable to load portfolio data.")); }, [access.ready, access.authenticated, access.clearAuthentication, loadContent, selectedSite]);
  useEffect(() => {
    if ((section !== "analytics" && section !== "overview") || !authenticated) return;
    let cancelled = false;
    setAnalyticsLoading(true); setAnalyticsData(null);
    fetch(`/api/admin/analytics?site=${selectedSite}&range=${analyticsRange}`, { cache: "no-store" })
      .then(async response => ({ response, data: await response.json() }))
      .then(({ response, data }) => { if (!cancelled) setAnalyticsData({ ...data, httpOk: response.ok }); })
      .catch(error => { if (!cancelled) setAnalyticsData({ error: error instanceof Error ? error.message : "Analytics request failed." }); })
      .finally(() => { if (!cancelled) setAnalyticsLoading(false); });
    return () => { cancelled = true; };
  }, [section, selectedSite, analyticsRange, authenticated]);

  async function login(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sign in failed.");
      access.markAuthenticated();
      await loadContent();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Sign in failed."); }
    finally { setBusy(false); }
  }

  async function saveContent(next = content) {
    setSaving(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/content?site=${selectedSite}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: next }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save.");
      await loadContent(selectedSite);
      setMessage(`Changes saved to the ${selectedSite === "ai" ? "AI Engineering" : "Operations"} portfolio. The website will update after deployment completes.`);
      setEditorOpen(false); setActiveEntry(null);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Save failed."); }
    finally { setSaving(false); }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    access.clearAuthentication(); setPassword(""); setContent(initialContent);
  }

  const sectionMap: Record<Exclude<Section, "overview" | "analytics" | "settings">, string> = {
    projects: "projects", workItems: "workItems", websites: "websites", training: "training", experience: "experience"
  };
  const currentEntries = section in sectionMap ? content[sectionMap[section as keyof typeof sectionMap]] || [] : [];
  const visibleNav = nav;
  const filteredEntries = useMemo(() => currentEntries.filter((entry: Entry) => JSON.stringify(entry).toLowerCase().includes(query.toLowerCase())), [currentEntries, query]);
  const totalProjects = content.projects.length;
  const published = content.projects.filter(p => p.published === true || /published|live/i.test(p.status || "")).length;
  const drafts = totalProjects - published;
  const websiteCount = content.websites.length;

  function openNew() {
    const entry: Entry = selectedSite === "ai"
      ? { id: crypto.randomUUID(), slug: crypto.randomUUID(), name: "Untitled project", type: "SOFTWARE · APPLICATION DEVELOPMENT", summary: "", status: "In development", liveUrl: "", stack: [], role: "", problem: "", approach: "", capabilities: [], note: "", accent: "visual-generic", published: false }
      : { id: crypto.randomUUID(), name: "Untitled project", type: "Product / Software", description: "", summary: "", problem: "", purpose: "", solution: "", role: "", outcome: "", status: "In development", published: false, url: "", image: "", seoTitle: "", seoDescription: "", tags: [] };
    if (section === "training") Object.assign(entry, { organisation: "", title: "", detail: "" });
    if (section === "websites") Object.assign(entry, { organisation: "", scope: "", role: "", url: "", status: "In development" });
    if (section === "experience") Object.assign(entry, { organisation: "", position: "", start: "", end: "", status: "Current" });
    if (section === "workItems") Object.assign(entry, { name: "Untitled work item", type: "", description: "", url: "", status: "Completed" });
    setActiveEntry(entry); setEditorOpen(true);
  }

  function updateEntry(key: string, value: any) {
    setActiveEntry(prev => prev ? { ...prev, [key]: value } : prev);
  }

  function saveEntry() {
    if (!activeEntry) return;
    const key = sectionMap[section as keyof typeof sectionMap];
    const exists = (content[key] || []).some((e: Entry) => e.id === activeEntry.id);
    const next = { ...content, [key]: exists ? content[key].map((e: Entry) => e.id === activeEntry.id ? activeEntry : e) : [...(content[key] || []), activeEntry] };
    setContent(next); saveContent(next);
  }

  async function uploadImage(file?: File) {
    if (!file || !activeEntry) return;
    const key = sectionMap[section as keyof typeof sectionMap];
    if (!key) { setMessage("Images can only be attached to project or work entries."); return; }
    const form = new FormData();
    form.append("file", file);
    form.append("site", selectedSite);
    setBusy(true);
    setMessage("Uploading image to permanent portfolio storage…");
    try {
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed.");
      if (typeof data.url !== "string" || !data.url.startsWith("https://")) {
        throw new Error("The storage service did not return a permanent image URL.");
      }

      // Persist the image URL with the entry immediately. The uploaded binary is
      // already committed to the selected portfolio repository by the upload API.
      const updatedEntry = { ...activeEntry, image: data.url };
      const entries = content[key] || [];
      const exists = entries.some((entry: Entry) => entry.id === updatedEntry.id);
      const next = {
        ...content,
        [key]: exists
          ? entries.map((entry: Entry) => entry.id === updatedEntry.id ? updatedEntry : entry)
          : [...entries, updatedEntry]
      };
      const saveResponse = await fetch(`/api/admin/content?site=${selectedSite}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: next })
      });
      const saved = await saveResponse.json();
      if (!saveResponse.ok) throw new Error(saved.error || "Image uploaded, but the project record could not be saved. Retry Save entry.");
      setActiveEntry(updatedEntry);
      setContent(next);
      await loadContent(selectedSite);
      setMessage("Image uploaded and saved to permanent portfolio storage. The website will update after deployment completes.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  }

  function removeEntry(entry: Entry) {
    const key = sectionMap[section as keyof typeof sectionMap];
    if (!window.confirm("Delete this item? This change will only take effect after you save.")) return;
    setContent(prev => ({ ...prev, [key]: (prev[key] || []).filter((e: Entry) => e.id !== entry.id) }));
  }

  if (!access.ready || !authenticated) return <main className="admin-workspace min-h-screen grid place-items-center px-6" data-admin-theme={theme}><p className="text-sm">Checking secure administrator session…</p></main>;

  if (!authenticated) return (
    <main data-admin-shell data-admin-theme={theme} className="flex min-h-screen items-center justify-center bg-[#f5f6fa] px-5 py-12 text-[#172033]">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(25,35,65,.12)] md:grid-cols-[1.05fr_.95fr]">
        <div className="hidden flex-col justify-between bg-[#151a35] p-12 text-white md:flex"><div><BrandLogo light /><div className="mt-24"><p className="text-xs font-semibold uppercase tracking-[.22em] text-[#a8aaff]">Private workspace</p><h1 className="mt-5 max-w-sm text-5xl font-semibold leading-[1.05] tracking-[-.055em]">Your work.<br/>One clear view.</h1><p className="mt-5 max-w-sm text-sm leading-7 text-white/60">Manage projects, publish case studies and keep your professional portfolio current.</p></div><p className="text-xs text-white/40">Portfolio management · Secure access</p></div></div>
        <form onSubmit={login} className="p-8 md:p-12"><div className="flex items-center justify-between gap-3"><a href="/admin" className="text-xs font-semibold text-[#7478e8]">← Command centre</a><button type="button" onClick={toggleTheme} aria-label="Toggle dashboard theme" className="rounded-lg border border-[#e5e7eb] p-2 text-[#7c8494]">{theme==="dark"?<Sun size={15}/>:<Moon size={15}/>}</button></div><p className="mt-16 text-xs font-semibold uppercase tracking-[.18em] text-[#714CB6]">Admin sign in</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.05em]">Welcome back.</h2><p className="mt-2 text-sm leading-6 text-[#7a8292]">Sign in to access your portfolio workspace.</p><label className="mt-9 block text-xs font-semibold">Email address</label><input className={inputClass+" mt-2"} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="username" required/><label className="mt-5 block text-xs font-semibold">Password</label><input className={inputClass+" mt-2"} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required/><button disabled={busy} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#252b52] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#393f70] disabled:opacity-50">{busy?"Signing in…":"Sign in to dashboard"}<ChevronRight size={16}/></button>{message&&<p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{message}</p>}<p className="mt-8 text-center text-[11px] text-[#a0a6b2]">Protected workspace · Shedrack Ebete</p></form>
      </div>
    </main>
  );

  const title = nav.find(n => n.id === section)?.label || "Overview";
  return (
    <div data-admin-shell data-admin-theme={theme} className={"min-h-screen bg-[#f5f6fa] text-[#20243a] admin-workspace admin-theme-"+theme}>
      {sidebarOpen && <button aria-label="Close navigation" onClick={()=>setSidebarOpen(false)} className="fixed inset-0 z-30 bg-[#10152b]/40 lg:hidden"/>}
      <aside className={"fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col border-r border-[#eceef3] bg-white transition-transform lg:translate-x-0 "+(sidebarOpen?"translate-x-0":"-translate-x-full")}>
        <div className="flex h-[76px] items-center gap-3 border-b border-[#f0f1f5] px-6"><BrandLogo light={theme === "dark"} /><button onClick={()=>setSidebarOpen(false)} className="ml-auto lg:hidden"><X size={18}/></button></div>
        <div className="px-4 pt-5">
          <a href="/admin" className="mb-2 flex items-center gap-3 rounded-lg border border-[#D6D3D1] px-3 py-3 text-[12px] font-semibold text-[#714CB6] hover:bg-[#F5F5F4]"><ChevronLeft size={15}/> Back to Command Centre</a>
          <a href="/admin/studio" className="mb-3 flex items-center gap-3 rounded-lg px-3 py-3 text-[12px] font-semibold text-[#57534E] hover:bg-[#F5F5F4]"><Sparkles size={15}/> Gemini Command Centre</a>
          <p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[.17em] text-[#a0a5b3]">Portfolio workspaces</p>
          <a href="/admin/workspace?site=operations" className={"mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] font-medium " + (selectedSite==="operations"?"bg-[#714CB6]/10 text-[#714CB6]":"text-[#57534E] hover:bg-[#F5F5F4]")}><Globe2 size={15}/> Operations portfolio</a>
          <a href="/admin/workspace?site=ai" className={"mb-5 flex items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] font-medium " + (selectedSite==="ai"?"bg-[#714CB6]/10 text-[#714CB6]":"text-[#57534E] hover:bg-[#F5F5F4]")}><Globe2 size={15}/> AI Engineering portfolio</a>
          {["Workspace","Manage content","Insights"].map(group=><div key={group} className="mb-6"><p className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[.17em] text-[#a0a5b3]">{group}</p>{visibleNav.filter(n=>n.group===group).map(item=>{const Icon=item.icon;const unavailable = selectedSite === "ai" && ["workItems", "websites", "training", "experience"].includes(item.id);return <button key={item.id} disabled={unavailable} title={unavailable ? "This section is not part of the AI Engineering portfolio content model." : undefined} onClick={()=>{if(unavailable)return;setSection(item.id);setSidebarOpen(false);setQuery("");}} className={"mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[12px] font-medium transition "+(unavailable?"cursor-not-allowed opacity-40":section===item.id?"bg-[#714CB6]/10 text-[#714CB6]":"text-[#747b8c] hover:bg-[#f7f8fb] hover:text-[#252b52]")}><Icon size={16}/>{item.label}{item.id==="projects"&&<span className="ml-auto rounded-md bg-white px-2 py-0.5 text-[10px] text-[#747b8c]">{totalProjects}</span>}</button>})}</div>)}</div>
        <div className="mt-auto border-t border-[#f0f1f5] p-4"><div className="flex items-center gap-3 rounded-xl bg-[#f7f8fb] p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#e6e7ff] text-xs font-bold text-[#6266d9]">SE</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">Shedrack Ebete</p><p className="text-[10px] text-[#9298a8]">Administrator</p></div><button onClick={logout} title="Sign out" className="text-[#8d94a3] hover:text-red-600"><LogOut size={16}/></button></div></div>
      </aside>
      <div className="lg:pl-[258px]">
        <header className="sticky top-0 z-20 flex min-h-[76px] h-auto flex-wrap items-center justify-between gap-3 border-b border-[#e9ebf1] bg-white/90 px-4 py-3 backdrop-blur-xl md:px-8"><div className="flex items-center gap-3"><button onClick={()=>setSidebarOpen(true)} className="lg:hidden"><Menu size={20}/></button><div><div className="flex items-center gap-2 text-[10px] text-[#9ba1ae]"><span>Workspace</span><ChevronRight size={11}/><span className="text-[#52596b]">{title}</span></div><p className="mt-1 text-[13px] font-semibold">{title}</p></div></div><div className="flex items-center gap-2 md:gap-4"><a href="/admin" className="inline-flex rounded-lg border border-[#D6D3D1] px-3 py-2 text-[10px] font-semibold text-[#714CB6]">Back to Command Centre</a><a href="/admin/studio" className="hidden rounded-lg border border-[#D6D3D1] px-3 py-2 text-[10px] font-semibold text-[#57534E] sm:inline-flex">Gemini Command Centre</a><button onClick={toggleTheme} aria-label="Toggle dashboard theme" className="rounded-lg border border-[#e8eaf0] p-2 text-[#6f7789]">{theme==="dark"?<Sun size={15}/>:<Moon size={15}/>}</button><label className="flex items-center gap-1 text-[9px] font-semibold text-[#7c8494]">MANAGE<select aria-label="Select portfolio" className="max-w-[132px] rounded-lg border border-[#e8eaf0] bg-white px-2 py-2 text-[10px] text-[#252b52] outline-none" value={selectedSite} onChange={e=>{setSelectedSite(e.target.value as PortfolioSite);setSection("projects");setQuery("");setEditorOpen(false);setActiveEntry(null);}}><option value="operations">Operations portfolio</option><option value="ai">AI Engineering portfolio</option></select></label><a href={selectedSite==="ai"?"https://portfolio.shedrackebete.online":"/"} target="_blank" className="hidden items-center gap-2 rounded-lg border border-[#e8eaf0] px-3 py-2 text-[11px] font-medium text-[#6f7789] sm:flex">View live site <ExternalLink size={13}/></a><span className="hidden h-7 w-px bg-[#eceef3] sm:block"/><div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f0f0ff] text-xs font-bold text-[#6266d9]">SE</div></div></header>
        <main className="mx-auto max-w-[1440px] px-5 py-7 md:px-8 md:py-9">
          {message&&<div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-[#d9e9df] bg-[#eff8f1] px-4 py-3 text-xs text-[#287445]"><span>{message}</span><button onClick={()=>setMessage("")}><X size={14}/></button></div>}
          {section==="overview"&&<><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[11px] font-medium text-[#9298a8]">MONDAY, YOUR WORKSPACE</p><h1 className="mt-2 text-[30px] font-semibold tracking-[-.055em]">Good to have you here.</h1><p className="mt-2 text-sm text-[#858c9c]">A snapshot of your professional presence and published work.</p></div><button onClick={()=>{setSection("projects");setActiveEntry(selectedSite==="ai"?{id:crypto.randomUUID(),slug:crypto.randomUUID(),name:"Untitled project",type:"SOFTWARE · APPLICATION DEVELOPMENT",summary:"",status:"In development",liveUrl:"",stack:[],role:"",problem:"",approach:"",capabilities:[],note:"",accent:"visual-generic",published:false}:{id:crypto.randomUUID(),name:"Untitled project",type:"Product / Software",description:"",summary:"",problem:"",purpose:"",solution:"",role:"",outcome:"",status:"In development",published:false,url:"",image:"",seoTitle:"",seoDescription:"",tags:[]});setEditorOpen(true);}} className="flex items-center justify-center gap-2 rounded-xl bg-[#714CB6] px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-[#252b52]/10"><Plus size={15}/> New project</button></div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[{label:"Total projects",value:totalProjects,sub:"Across your portfolio",icon:FolderKanban},{label:"Published",value:published,sub:"Visible to visitors",icon:Eye},{label:"Drafts & in progress",value:drafts,sub:"Not yet published",icon:FileText},{label:"Websites managed",value:websiteCount,sub:"Digital properties",icon:Globe2}].map((card,i)=>{const Icon=card.icon;return <div key={card.label} className="rounded-2xl border border-[#e9ebf1] bg-white p-5"><div className="flex items-center justify-between"><span className="text-[11px] font-medium text-[#858c9c]">{card.label}</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f2f2ff] text-[#7074dc]"><Icon size={17}/></span></div><p className="mt-5 text-[30px] font-semibold tracking-[-.05em]">{card.value}</p><p className="mt-1 text-[10px] text-[#a0a6b2]">{card.sub}</p></div>})}</div>
            <section className="mt-6 rounded-2xl border border-[#e9ebf1] bg-white p-5 md:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.16em] text-[#1685ff]">SITE REACH · LAST 30 DAYS</p><h2 className="mt-2 text-base font-semibold">Audience snapshot</h2></div><button onClick={()=>setSection("analytics")} className="text-[11px] font-semibold text-[#1685ff]">Full analytics report ↗</button></div>{analyticsLoading&&<p className="mt-4 text-xs text-[#858c9c]">Loading GA4 metrics…</p>}{analyticsData&&!analyticsData.configured&&<p className="mt-4 rounded-xl bg-amber-50 p-4 text-xs leading-6 text-amber-900">Individual reporting is not connected yet. Add this website’s numeric GA4 property ID and the shared service-account credentials to Vercel to display verified users, sessions and page views.</p>}{analyticsData?.configured&&!analyticsData.error&&<div className="mt-5 grid grid-cols-3 gap-3">{[{label:"Users reached",value:analyticsData.summary.users},{label:"Visits / sessions",value:analyticsData.summary.sessions},{label:"Page views",value:analyticsData.summary.pageViews}].map(metric=><div key={metric.label} className="rounded-xl bg-[#f7f8fb] p-4"><p className="text-2xl font-semibold tracking-[-.05em]">{Number(metric.value).toLocaleString()}</p><p className="mt-1 text-[10px] text-[#858c9c]">{metric.label}</p></div>)}</div>}{analyticsData?.error&&<p className="mt-4 text-xs text-red-700">{analyticsData.error}</p>}</section>
                        <div className="mt-6 grid gap-5 xl:grid-cols-[1.45fr_.85fr]"><section className="rounded-2xl border border-[#e9ebf1] bg-white p-5 md:p-6"><div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold">Recent projects</h2><p className="mt-1 text-[11px] text-[#969cab]">Your latest portfolio entries</p></div><button onClick={()=>setSection("projects")} className="text-[11px] font-semibold text-[#714CB6]">View all →</button></div><div className="mt-5 divide-y divide-[#f0f1f5]">{content.projects.slice(0,5).map(project=><div key={project.id} className="flex items-center gap-3 py-3"><div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f1f2f8] text-[#7074dc]">{project.image?<img src={project.image} className="h-full w-full object-contain" alt=""/>:<FolderKanban size={17}/>}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{project.name}</p><p className="mt-1 truncate text-[10px] text-[#9ba1ae]">{project.type}</p></div><StatusPill value={project.published?"Published":project.status}/><button onClick={()=>{setSection("projects");setActiveEntry(project);setEditorOpen(true);}} className="ml-1 text-[#a0a6b2] hover:text-[#6266d9]"><MoreHorizontal size={18}/></button></div>)}</div></section>
              <section className="rounded-2xl bg-[#20264b] p-6 text-white"><div className="flex items-center gap-2 text-[#b6b8ff]"><Sparkles size={16}/><span className="text-[10px] font-semibold uppercase tracking-[.15em]">Workspace checklist</span></div><h2 className="mt-5 text-xl font-semibold tracking-[-.04em]">Keep your portfolio current.</h2><p className="mt-2 text-xs leading-6 text-white/60">A few useful actions to keep your public profile accurate and up to date.</p><div className="mt-6 space-y-4">{[{label:"Review project descriptions",done:totalProjects>0},{label:"Add project images",done:content.projects.some(p=>p.image)},{label:"Check publishing status",done:content.projects.some(p=>p.published===true)}].map(item=><div key={item.label} className="flex items-center gap-3 text-xs"><span className={"grid h-5 w-5 place-items-center rounded-full "+(item.done?"bg-[#714CB6]":"border border-white/30")}>{item.done&&<Check size={12}/>}</span><span className={item.done?"text-white/80":"text-white/60"}>{item.label}</span></div>)}</div><button onClick={()=>setSection("projects")} className="mt-7 flex items-center gap-2 text-xs font-semibold text-[#b9baff]">Manage projects <ArrowUpRight size={14}/></button></section></div>
            <div className="mt-6 grid gap-4 md:grid-cols-2"><a href="https://portfolio.shedrackebete.online" target="_blank" className="flex items-center justify-between rounded-2xl border border-[#e9ebf1] bg-white p-5"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f1f2ff] text-[#696dde]"><Globe2 size={18}/></div><div><p className="text-xs font-semibold">AI Engineering portfolio</p><p className="mt-1 text-[10px] text-[#9ba1ae]">portfolio.shedrackebete.online</p></div></div><ExternalLink size={16} className="text-[#9ba1ae]"/></a><a href="https://shedrackebete.online" target="_blank" className="flex items-center justify-between rounded-2xl border border-[#e9ebf1] bg-white p-5"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f1f2ff] text-[#696dde]"><Globe2 size={18}/></div><div><p className="text-xs font-semibold">Operations portfolio</p><p className="mt-1 text-[10px] text-[#9ba1ae]">shedrackebete.online</p></div></div><ExternalLink size={16} className="text-[#9ba1ae]"/></a></div>
          </>}
          {section==="analytics"&&<>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold tracking-[.18em] text-[#1685ff]">PROPERTY PERFORMANCE</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.055em]">{selectedSite==="ai"?"AI Engineering":"Operations"} analytics</h1><p className="mt-2 text-sm text-[#858c9c]">Visitor reach, sessions and page activity for this website only.</p></div><select value={analyticsRange} onChange={e=>setAnalyticsRange(e.target.value as "7d"|"30d"|"90d")} className={inputClass+" max-w-[180px]"}><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="90d">Last 90 days</option></select></div>
            {analyticsLoading&&<div className="mt-6 rounded-2xl border border-[#e9ebf1] bg-white p-8 text-sm text-[#858c9c]">Loading verified Google Analytics reports…</div>}
            {analyticsData&&!analyticsData.configured&&<div className="mt-6 rounded-2xl border border-amber-300/40 bg-amber-50 p-6 text-sm text-amber-950"><p className="font-semibold">Analytics reporting needs configuration</p><p className="mt-2 text-xs leading-6">{analyticsData.message||"The reporting connection is not configured."}</p><p className="mt-4 text-xs font-semibold">Required Vercel environment variables</p><ul className="mt-2 list-disc space-y-1 pl-5 text-xs">{(analyticsData.missing||[]).map((item:string)=><li key={item}>{item}</li>)}</ul><p className="mt-4 text-xs leading-6">The measurement ID already installed on the website is not the numeric GA4 Property ID. The Google service account must also be granted Viewer access to this specific GA4 property.</p></div>}
            {analyticsData?.error&&<div className="mt-6 rounded-2xl border border-red-300/40 bg-red-50 p-5 text-xs leading-6 text-red-800"><strong>Google Analytics could not return this report.</strong><p className="mt-1">{analyticsData.error}</p></div>}
            {analyticsData?.configured&&!analyticsData.error&&<>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[{label:"Users reached",value:analyticsData.summary.users,sub:"Unique users in selected period"},{label:"Active users",value:analyticsData.summary.activeUsers,sub:"Users active on this website"},{label:"Sessions",value:analyticsData.summary.sessions,sub:"Visits / sessions"},{label:"Page views",value:analyticsData.summary.pageViews,sub:"Pages viewed"},{label:"Engagement rate",value:(analyticsData.summary.engagementRate*100).toFixed(1)+"%",sub:"Engaged sessions as a share"},{label:"Avg. session duration",value:Math.floor(analyticsData.summary.averageSessionDuration/60)+"m "+Math.round(analyticsData.summary.averageSessionDuration%60)+"s",sub:"Average time per session"}].map(metric=><article key={metric.label} className="rounded-2xl border border-[#e9ebf1] bg-white p-5"><p className="text-[11px] text-[#858c9c]">{metric.label}</p><p className="mt-4 text-3xl font-semibold tracking-[-.06em]">{Number(metric.value)===metric.value?Number(metric.value).toLocaleString():metric.value}</p><p className="mt-1 text-[10px] text-[#a0a6b2]">{metric.sub}</p></article>)}</div>
              <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_.85fr]"><section className="rounded-2xl border border-[#e9ebf1] bg-white p-5"><h2 className="text-sm font-semibold">Traffic over time</h2><p className="mt-1 text-[10px] text-[#9298a8]">Daily page views for this property</p><div className="mt-6 flex h-52 items-end gap-1.5 border-b border-[#e9ebf1] pb-1">{(analyticsData.daily||[]).map((point:any)=><div key={point.date} className="group flex h-full min-w-0 flex-1 flex-col justify-end"><div title={String(point.pageViews)} className="w-full rounded-t-sm bg-[#1685ff] opacity-80 group-hover:opacity-100" style={{height:Math.max(2,point.pageViews/Math.max(1,...analyticsData.daily.map((p:any)=>p.pageViews))*100)+"%"}}/><span className="mt-2 truncate text-center text-[8px] text-[#9298a8]">{point.date.slice(4,6)}/{point.date.slice(6,8)}</span></div>)}</div></section><section className="rounded-2xl border border-[#e9ebf1] bg-white p-5"><h2 className="text-sm font-semibold">Traffic channels</h2><div className="mt-4 space-y-3">{(analyticsData.channels||[]).map((row:any)=><div key={row.channel} className="flex items-center justify-between gap-3 border-b border-[#f0f1f5] pb-3"><span className="truncate text-xs">{row.channel}</span><span className="text-xs font-semibold">{Number(row.sessions).toLocaleString()} <span className="font-normal text-[#9298a8]">sessions</span></span></div>)}</div></section></div>
              <section className="mt-5 rounded-2xl border border-[#e9ebf1] bg-white p-5"><h2 className="text-sm font-semibold">Most visited pages</h2><div className="mt-4 divide-y divide-[#f0f1f5]">{(analyticsData.pages||[]).map((row:any)=><div key={row.path} className="flex items-center justify-between gap-4 py-3"><span className="min-w-0 truncate text-xs">{row.path}</span><span className="shrink-0 text-xs font-semibold">{Number(row.pageViews).toLocaleString()} <span className="font-normal text-[#9298a8]">views</span></span></div>)}</div></section>
            </>}
          </>}
          {section === "settings" && <section><h1 className="text-2xl font-semibold tracking-[-.05em]">Workspace settings</h1><p className="mt-2 text-sm text-[#858c9c]">Portfolio connections and account configuration.</p><div className="mt-6 max-w-3xl space-y-4"><article className="rounded-2xl border border-[#e9ebf1] bg-white p-5"><h2 className="text-sm font-semibold">Operations portfolio</h2><p className="mt-1 text-xs text-[#8c93a2]">https://shedrackebete.online</p><p className="mt-4 rounded-lg bg-[#f7f8fb] px-3 py-3 font-mono text-xs text-[#596174]">sheddzy/shedrack-portfolio</p></article><article className="rounded-2xl border border-[#e9ebf1] bg-white p-5"><h2 className="text-sm font-semibold">AI Engineering portfolio</h2><p className="mt-1 text-xs text-[#8c93a2]">https://portfolio.shedrackebete.online</p><p className="mt-4 rounded-lg bg-[#f7f8fb] px-3 py-3 font-mono text-xs text-[#596174]">sheddzy/Portfolio</p></article></div></section>}
          {section!=="overview"&&section!=="analytics"&&section!=="settings"&&<><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#858c9c]">Content library</p><h1 className="mt-2 text-2xl font-semibold tracking-[-.05em]">{title}</h1><p className="mt-2 text-sm text-[#858c9c]">Create, update and organise the content on your public portfolio.</p></div><button onClick={openNew} className="flex items-center justify-center gap-2 rounded-xl bg-[#252b52] px-4 py-3 text-xs font-semibold text-white"><Plus size={15}/> Add new</button></div><div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#e9ebf1] bg-white p-4 sm:flex-row sm:items-center"><div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a0a6b2]"/><input className="w-full rounded-lg bg-[#f7f8fb] py-2.5 pl-9 pr-3 text-xs outline-none" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search entries…"/></div><span className="text-[11px] text-[#9298a8]">{filteredEntries.length} entries</span></div><div className="mt-4 overflow-hidden rounded-2xl border border-[#e9ebf1] bg-white"><div className="hidden grid-cols-[minmax(0,1.7fr)_minmax(120px,.8fr)_minmax(120px,.7fr)_90px] gap-4 border-b border-[#eff0f4] bg-[#fafbfc] px-5 py-3 text-[9px] font-bold uppercase tracking-[.12em] text-[#a0a6b2] md:grid"><span>Entry</span><span>Category</span><span>Status</span><span>Actions</span></div>{filteredEntries.map((entry: Entry)=><div key={entry.id} className="grid gap-3 border-b border-[#f0f1f5] px-5 py-4 last:border-0 md:grid-cols-[minmax(0,1.7fr)_minmax(120px,.8fr)_minmax(120px,.7fr)_90px] md:items-center md:gap-4"><div className="flex min-w-0 items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f1f2f8] text-[#7074dc]">{entry.image?<img src={entry.image} alt="" className="h-full w-full object-cover"/>:<FileText size={17}/>}</div><div className="min-w-0"><p className="truncate text-xs font-semibold">{entry.name||entry.title||entry.organisation||"Untitled"}</p><p className="mt-1 truncate text-[10px] text-[#9ba1ae]">{entry.description||entry.summary||entry.detail||entry.position||entry.liveUrl||entry.url||"No description yet"}</p></div></div><span className="text-[11px] text-[#7e8696]">{entry.type||entry.organisation||entry.position||"—"}</span><div className="flex items-center gap-2"><StatusPill value={entry.published?"Published":entry.status}/>{entry.published===false&&<span className="text-[9px] text-[#a0a6b2]">Draft</span>}</div><div className="flex items-center gap-3"><button onClick={()=>{setActiveEntry({...entry});setEditorOpen(true);}} className="text-[11px] font-semibold text-[#696dde]">Edit</button><button onClick={()=>removeEntry(entry)} title="Delete" className="text-[#a0a6b2] hover:text-red-600"><Trash2 size={14}/></button></div></div>)}{filteredEntries.length===0&&<div className="p-12 text-center"><FileText className="mx-auto text-[#b1b6c2]" size={24}/><p className="mt-3 text-xs font-semibold">No entries found</p><p className="mt-1 text-[11px] text-[#a0a6b2]">Add an entry to start building this section.</p></div>}</div></>}
        </main>
      </div>
      {editorOpen&&activeEntry&&<div className="fixed inset-0 z-50 flex justify-end bg-[#11162d]/40 backdrop-blur-sm"><div className="flex h-full w-full max-w-[760px] flex-col bg-[#f8f9fc] shadow-2xl"><div className="flex items-center justify-between border-b border-[#e9ebf1] bg-white px-6 py-5"><div><p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#7779ed]">Content editor</p><h2 className="mt-1 text-lg font-semibold">{activeEntry.name||activeEntry.title||"New entry"}</h2></div><button onClick={()=>{setEditorOpen(false);setActiveEntry(null);}} className="rounded-lg p-2 text-[#8c93a2] hover:bg-[#f2f3f7]"><X size={18}/></button></div><div className="flex-1 space-y-5 overflow-y-auto p-6">
        <section className="rounded-2xl border border-[#e8eaf0] bg-white p-5"><h3 className="text-xs font-semibold">Basic information</h3><div className="mt-4 grid gap-4 sm:grid-cols-2">{(selectedSite==="ai"&&section==="projects"?[field("Project name",activeEntry.name,v=>updateEntry("name",v)),field("URL slug",activeEntry.slug,v=>updateEntry("slug",v)),field("Project category",activeEntry.type,v=>updateEntry("type",v)),field("Live project URL",activeEntry.liveUrl,v=>updateEntry("liveUrl",v)),field("Lifecycle status",activeEntry.status,v=>updateEntry("status",v))]:section==="training"?[field("Organisation",activeEntry.organisation,v=>updateEntry("organisation",v)),field("Training title",activeEntry.title,v=>updateEntry("title",v))]:section==="websites"?[field("Website name",activeEntry.name,v=>updateEntry("name",v)),field("Organisation",activeEntry.organisation,v=>updateEntry("organisation",v)),field("Website URL",activeEntry.url,v=>updateEntry("url",v)),field("Status",activeEntry.status,v=>updateEntry("status",v))]:section==="experience"?[field("Organisation",activeEntry.organisation,v=>updateEntry("organisation",v)),field("Position",activeEntry.position,v=>updateEntry("position",v)),field("Start date",activeEntry.start,v=>updateEntry("start",v)),field("End date",activeEntry.end,v=>updateEntry("end",v))]:[field("Project / work title",activeEntry.name,v=>updateEntry("name",v)),field("Category",activeEntry.type,v=>updateEntry("type",v)),field("External URL",activeEntry.url,v=>updateEntry("url",v)),field("Lifecycle status",activeEntry.status,v=>updateEntry("status",v))]).map((f,i)=><label key={i} className={labelClass}>{f.label}<input className={inputClass} value={f.value} onChange={e=>f.onChange(e.target.value)} placeholder={f.label}/></label>)}</div>{section==="training"&&<label className={"mt-4 block "+labelClass}>Additional details<input className={inputClass} value={activeEntry.detail||""} onChange={e=>updateEntry("detail",e.target.value)}/></label>}{section==="websites"&&<label className={"mt-4 block "+labelClass}>Scope / purpose<textarea className={inputClass+" min-h-24"} value={activeEntry.scope||""} onChange={e=>updateEntry("scope",e.target.value)}/></label>}</section>
        {(section==="projects"||section==="workItems")&&<><section className="rounded-2xl border border-[#e8eaf0] bg-white p-5"><h3 className="text-xs font-semibold">Case study content</h3><p className="mt-1 text-[11px] text-[#9ba1ae]">Use clear, factual descriptions. Avoid claiming outcomes that have not been measured.</p><div className="mt-4 space-y-4">{(selectedSite==="ai"?[["summary","Project summary"],["problem","Problem"],["approach","Approach / solution"],["role","My role"],["capabilities","Core capabilities (one per line)"],["stack","Technology stack (one per line)"],["note","Delivery note"]]:[["description","Short description"],["summary","Project overview"],["problem","Problem"],["purpose","Purpose"],["solution","Solution / approach"],["role","My role"],["outcome","Outcome / current progress"],["features","Key features (one per line)"],["stack","Technology / tools (one per line)"]]).map(([key,label])=><label key={key} className={"block "+labelClass}>{label}<textarea className={inputClass+" min-h-20"} value={Array.isArray(activeEntry[key])?activeEntry[key].join("\n"):(activeEntry[key]||"")} onChange={e=>updateEntry(key,["features","stack","capabilities"].includes(key)?e.target.value.split("\n").filter(Boolean):e.target.value)} /></label>)}</div></section><section className="rounded-2xl border border-[#e8eaf0] bg-white p-5"><h3 className="text-xs font-semibold">Project image</h3>{activeEntry.image&&<img src={activeEntry.image} alt="Project preview" className="mt-4 max-h-[420px] w-full rounded-xl bg-[#eef0f4] object-contain p-2"/>}<label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#cfd2e4] bg-[#fafaff] p-5 text-xs font-semibold text-[#696dde]"><CloudUpload size={17}/> Upload image (max 5 MB)<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={e=>uploadImage(e.target.files?.[0])}/></label><label className={"mt-4 block "+labelClass}>Or image URL<input className={inputClass} value={activeEntry.image||""} onChange={e=>updateEntry("image",e.target.value)} placeholder="https://…"/></label></section></>}
        <section className="rounded-2xl border border-[#e8eaf0] bg-white p-5"><h3 className="text-xs font-semibold">Publishing & search visibility</h3><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className={labelClass}>Lifecycle status<select className={inputClass} value={activeEntry.status||"In development"} onChange={e=>updateEntry("status",e.target.value)}><option>In development</option><option>In testing</option><option>Live</option><option>Completed</option><option>On hold</option></select></label><label className={labelClass}>Public visibility<select className={inputClass} value={activeEntry.published===true?"published":"unpublished"} onChange={e=>updateEntry("published",e.target.value==="published")}><option value="unpublished">Unpublished · Draft</option><option value="published">Published · Visible</option></select></label></div><label className={"mt-4 block "+labelClass}>SEO title<input className={inputClass} value={activeEntry.seoTitle||""} onChange={e=>updateEntry("seoTitle",e.target.value)}/></label><label className={"mt-4 block "+labelClass}>SEO description<textarea className={inputClass+" min-h-20"} value={activeEntry.seoDescription||""} onChange={e=>updateEntry("seoDescription",e.target.value)}/></label></section>
      </div><div className="flex items-center justify-between border-t border-[#e9ebf1] bg-white px-6 py-4"><button onClick={()=>{setEditorOpen(false);setActiveEntry(null);}} className="text-xs font-semibold text-[#7c8494]">Cancel</button><button disabled={saving||busy} onClick={saveEntry} className="rounded-xl bg-[#714CB6] px-5 py-3 text-xs font-semibold text-white disabled:opacity-50">{saving?"Saving…":"Save entry"}</button></div></div></div>}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { BrandLogo } from "@/components/brand";
import { useAdminAccess, useAdminTheme } from "@/lib/admin-ui";
import { ArrowLeft, ArrowUpRight, FileText, Sparkles, UploadCloud, WandSparkles, Sun, Moon } from "lucide-react";

type Site = "operations" | "ai";

export default function ContentStudio() {
  const access = useAdminAccess();
  const { theme, toggleTheme } = useAdminTheme();
  useEffect(() => { if (access.ready && !access.authenticated) window.location.replace("/admin"); }, [access.ready, access.authenticated]);
  const [site, setSite] = useState<Site>("ai");
  const [brief, setBrief] = useState("");
  const [draft, setDraft] = useState<Record<string, any> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function signOut() { await fetch("/api/admin/logout", { method: "POST" }); access.clearAuthentication(); window.location.replace("/admin"); }

  async function readFile(file?: File) {
    if (!file) return;
    if (!/\.(txt|md|markdown)$/i.test(file.name)) {
      setError("For now, upload a .txt or .md file. For PDF or Word documents, paste the extracted text into the source field.");
      return;
    }
    if (file.size > 1024 * 1024) { setError("Keep text files below 1 MB."); return; }
    setBrief(await file.text());
    setError("");
    setNotice(`Loaded ${file.name}. Review the source text before generating.`);
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!access.authenticated) { setError("Your admin session has expired. Sign in again."); return; } setBusy(true); setError(""); setNotice(""); setDraft(null);
    try {
      const response = await fetch("/api/admin/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site, brief })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Generation failed.");
      setDraft(data.draft);
      setNotice("Draft generated. Review the structured fields before sending the draft to the workspace. It is not published.");
    } catch (e) { setError(e instanceof Error ? e.message : "Generation failed."); }
    finally { setBusy(false); }
  }

  function sendToWorkspace() {
    try {
      const entry = draft;
      if (!entry?.name) throw new Error("The draft needs a project name.");
      window.sessionStorage.setItem("portfolio-generated-draft", JSON.stringify({ site, entry }));
      window.location.href = `/admin/workspace?site=${site}&draft=1`;
    } catch (e) { setError(e instanceof Error ? e.message : "Draft JSON is invalid."); }
  }

  return (
    <main className={"min-h-screen bg-[#090d15] px-4 py-6 text-[#f3f5fa] sm:px-7 sm:py-9 admin-studio admin-theme-"+theme}>
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6D3D1] pb-5"><BrandLogo light={theme === "dark"} /><nav className="flex flex-wrap items-center gap-2"><a href="/admin" className="rounded-lg border border-[#D6D3D1] px-3 py-2 text-xs text-[#714CB6]">Back to Command Centre</a><a href="/admin/workspace?site=operations" className="rounded-lg border border-[#D6D3D1] px-3 py-2 text-xs text-[#57534E]">Operations</a><a href="/admin/workspace?site=ai" className="rounded-lg border border-[#D6D3D1] px-3 py-2 text-xs text-[#57534E]">AI Engineering</a><a href="/admin/workspace?site=operations&section=settings" className="rounded-lg border border-[#D6D3D1] px-3 py-2 text-xs text-[#57534E]">Settings</a><button onClick={toggleTheme} aria-label="Toggle dashboard theme" className="rounded-lg border border-[#D6D3D1] p-2 text-[#57534E]">{theme==="dark"?<Sun size={15}/>:<Moon size={15}/>}</button><button onClick={signOut} className="rounded-lg border border-[#D6D3D1] px-3 py-2 text-xs text-[#57534E]">Log out</button></nav></div><a href="/admin" className="mt-6 inline-flex items-center gap-2 text-xs text-[#714CB6] hover:underline"><ArrowLeft size={14}/> Back to command centre</a>
        <div className="mt-8 flex items-start gap-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#714CB6]/25 bg-[#714CB6]/10 text-[#714CB6]"><WandSparkles size={22}/></div><div><p className="text-[10px] font-bold tracking-[.2em] text-[#a99fff]">GEMINI · COMMAND CENTRE</p><h1 className="mt-2 text-3xl font-semibold tracking-[-.06em] sm:text-4xl">Build a case study from your source.</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-[#8491a3]">Describe a product, paste project notes or load a text document. Gemini will structure an unpublished draft for your selected portfolio. You review it before anything is saved or published.</p></div></div>

        <form onSubmit={generate} className="mt-8 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
          <section className="rounded-2xl border border-[#263242] bg-[#101621] p-5 sm:p-6">
            <label className="text-[10px] font-bold tracking-[.16em] text-[#8491a3]">DESTINATION PORTFOLIO</label>
            <select value={site} onChange={e=>setSite(e.target.value as Site)} className="mt-3 w-full rounded-xl border border-[#263242] bg-[#151e2b] px-3 py-3 text-sm text-white outline-none focus:border-[#714CB6]"><option value="ai">AI Engineering portfolio</option><option value="operations">Operations portfolio</option></select>
            <div className="mt-7 flex items-center justify-between"><label className="text-[10px] font-bold tracking-[.16em] text-[#8491a3]">SOURCE MATERIAL</label><span className="text-[9px] text-[#647184]">{brief.length.toLocaleString()} / 30,000</span></div>
            <textarea value={brief} onChange={e=>setBrief(e.target.value)} rows={16} placeholder="Describe what you built, the problem it addresses, your role, features, tools used, current status and any verified outcomes…" className="mt-3 w-full resize-y rounded-xl border border-[#263242] bg-[#0b111b] px-4 py-4 text-sm leading-7 text-white outline-none placeholder:text-[#586577] focus:border-[#8b7cff]"/>
            <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#46506a] bg-[#151e2b] px-4 py-4 text-xs font-semibold text-[#b9b1ff] hover:border-[#8b7cff]"><UploadCloud size={16}/> Upload .txt or .md source<input type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" className="hidden" onChange={e=>readFile(e.target.files?.[0])}/></label>
            <button disabled={busy || brief.trim().length<30} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#714CB6] px-4 py-4 text-xs font-semibold text-white hover:bg-[#5B3B91] disabled:opacity-40">{busy?"Generating draft…":<><Sparkles size={15}/> Generate with Gemini</>}</button>
            <p className="mt-3 text-[10px] leading-5 text-[#647184]">Generation is a drafting aid. Verify every detail, especially technologies, outcomes and project status.</p>
          </section>

          <section className="rounded-2xl border border-[#263242] bg-[#101621] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.16em] text-[#8491a3]">GENERATED CONTENT</p><h2 className="mt-2 text-lg font-semibold">Review your draft</h2></div><span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[9px] text-amber-300">Unpublished</span></div>
            {draft ? <div className="mt-5 max-h-[680px] space-y-4 overflow-y-auto pr-1">{Object.entries(draft).filter(([key])=>!["id","published","accent"].includes(key)).map(([key,value])=>{const arrayField=Array.isArray(value);const longField=arrayField||["summary","problem","approach","role","note","description","purpose","solution","outcome","seoDescription"].includes(key);const label=key.replace(/([A-Z])/g," $1").replace(/^./,letter=>letter.toUpperCase());return <label key={key} className="block"><span className="mb-2 block text-[10px] font-semibold uppercase tracking-[.1em] text-[#8491a3]">{label}</span>{longField?<textarea value={arrayField?value.join("\n"):String(value??"")} onChange={e=>setDraft(previous=>previous?{...previous,[key]:arrayField?e.target.value.split("\n").filter(Boolean):e.target.value}:previous)} rows={arrayField?4:3} className="w-full rounded-xl border border-[#263242] bg-[#0b111b] px-3 py-3 text-xs leading-6 text-white outline-none focus:border-[#8b7cff]"/>:<input value={String(value??"")} onChange={e=>setDraft(previous=>previous?{...previous,[key]:e.target.value}:previous)} className="w-full rounded-xl border border-[#263242] bg-[#0b111b] px-3 py-3 text-xs text-white outline-none focus:border-[#8b7cff]"/>}</label>})}<p className="rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-[10px] leading-5 text-amber-200">Draft status is locked to unpublished. Confirm facts, links, technologies and image references before saving.</p></div> : <div className="mt-5 grid min-h-[560px] place-items-center rounded-xl border border-dashed border-[#263242] bg-[#0b111b] px-6 text-center"><div><FileText size={28} className="mx-auto text-[#59677a]"/><p className="mt-4 text-sm font-semibold text-[#b5c0ce]">Your structured draft will appear here.</p><p className="mt-2 max-w-xs text-xs leading-6 text-[#647184]">Gemini will create editable fields for the case study. Review the facts before adding the draft to the selected portfolio.</p></div></div>}
            {error&&<p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">{error}</p>}
            {notice&&<p className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs leading-5 text-emerald-300">{notice}</p>}
            <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><p className="text-[10px] text-[#647184]">Nothing is saved or published until you send it to the editor.</p><button type="button" disabled={!draft} onClick={sendToWorkspace} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1685ff] px-4 py-3 text-xs font-semibold text-white hover:bg-[#0874ec] disabled:opacity-40">Review in portfolio editor <ArrowUpRight size={14}/></button></div>
          </section>
        </form>
      </div>
    </main>
  );
}

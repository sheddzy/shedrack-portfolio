"use client";

import { useCallback, useEffect, useState } from "react";

export type AdminTheme = "dark" | "light";
const THEME_KEY = "shedrack-admin-theme";

export function useAdminTheme() {
  const [theme, setTheme] = useState<AdminTheme>("dark");
  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_KEY);
    const next: AdminTheme = saved === "light" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.adminTheme = next;
  }, []);
  useEffect(() => {
    document.documentElement.dataset.adminTheme = theme;
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);
  const toggleTheme = useCallback(() => setTheme(current => current === "dark" ? "light" : "dark"), []);
  return { theme, setTheme, toggleTheme };
}

export function useAdminAccess() {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const verify = useCallback(async () => {
    try {
      // The httpOnly server cookie is the source of truth. Do not gate access
      // on sessionStorage: that breaks the shared session in newly opened tabs.
      const response = await fetch("/api/admin/session", { cache: "no-store" });
      const ok = response.ok;
      setAuthenticated(ok);
      return ok;
    } catch {
      setAuthenticated(false);
      return false;
    } finally { setReady(true); }
  }, []);
  useEffect(() => { void verify(); }, [verify]);
  const markAuthenticated = useCallback(() => {
    setAuthenticated(true);
    setReady(true);
  }, []);
  const clearAuthentication = useCallback(() => {
    setAuthenticated(false);
    setReady(true);
  }, []);
  return { ready, authenticated, verify, markAuthenticated, clearAuthentication };
}

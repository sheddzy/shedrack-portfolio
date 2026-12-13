"use client";

import { useEffect, useState } from "react";

export function BrandLogo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  const classes = "brand-lockup" + (light ? " brand-light" : "") + (compact ? " brand-compact" : "");
  return <span className={classes} aria-label="Shedrack Ebete">
    <svg className="brand-symbol" viewBox="0 0 96 64" aria-hidden="true">
      <defs><linearGradient id="se-accent" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#0758e8"/><stop offset="1" stopColor="#159cff"/></linearGradient></defs>
      <path d="M43 9H19C8 9 5 17 5 24s5 12 14 12h22c8 0 11 4 11 9s-4 10-12 10H5" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M52 9h39L72 28H55L39 55h42l10-13H57" fill="none" stroke="currentColor" strokeWidth="10" strokeLinejoin="miter"/>
      <path d="M46 34c9 0 13 6 13 12 0 5-3 8-8 9H34z" fill="url(#se-accent)"/>
      <circle cx="92" cy="56" r="4" fill="#0877ff"/>
    </svg>
    {!compact && <span className="brand-name">Shedrack <strong>Ebete</strong></span>}
  </span>;
}

export function BrandLoader() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1450);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return <div className="brand-loader" role="status" aria-label="Loading Shedrack Ebete portfolio">
    <div className="brand-loader-inner"><div className="brand-loader-mark"><BrandLogo compact /></div>
      <div className="brand-loader-track"><span /></div><span className="brand-loader-label">SHEDRACK EBETE</span>
    </div>
  </div>;
}

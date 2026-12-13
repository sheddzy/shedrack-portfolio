"use client";

import { useEffect, useState } from "react";

export function BrandLogo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <span className={"brand-lockup" + (light ? " brand-light" : "") + (compact ? " brand-compact" : "")} aria-label="Shedrack Ebete">
      <span className="brand-monogram" aria-hidden="true">SE<span>.</span></span>
      {!compact && <span className="brand-name">Shedrack <strong>Ebete</strong></span>}
    </span>
  );
}

export function BrandLoader() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1450);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <div className="brand-loader" role="status" aria-label="Loading Shedrack Ebete portfolio">
      <div className="brand-loader-inner">
        <div className="brand-loader-mark"><BrandLogo compact /></div>
        <div className="brand-loader-track"><span /></div>
        <span className="brand-loader-label">SHEDRACK EBETE</span>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

const monogram = "data:image/webp;base64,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";
 
export function BrandLogo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <span className={"brand-lockup" + (light ? " brand-light" : "") + (compact ? " brand-compact" : "")} aria-label="Shedrack Ebete">
      <img className="brand-symbol-image" src={monogram} alt="" aria-hidden="true" />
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

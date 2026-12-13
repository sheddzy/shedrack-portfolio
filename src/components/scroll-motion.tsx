"use client";

import { useEffect } from "react";

export function ScrollMotion() {
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>(".section, .editorial-project, .service-item, .consultation-grid article, .website-list article, .training-list article, .feature-band, .atmosphere-band");
    nodes.forEach((node) => node.classList.add("motion-pending"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return null;
}

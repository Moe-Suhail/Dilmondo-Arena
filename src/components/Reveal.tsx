"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SELECTOR = ".rise, .grow-x, .grow-y, .pop, .draw, .reveal";

/**
 * Entrance animations wait until their element scrolls into view, so on a phone
 * you actually see the bars race and the cards land instead of missing them below the fold.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    root.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const watch = () => document.querySelectorAll(SELECTOR).forEach((el) => !el.hasAttribute("data-in") && io.observe(el));
    watch();
    // Expanded sections (details) and client navigations add new elements.
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}

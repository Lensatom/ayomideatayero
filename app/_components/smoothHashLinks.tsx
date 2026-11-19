"use client";

import { useEffect } from "react";

/**
 * Makes every link to a section on the current page (e.g. "#projects" or "/#projects" while on "/") glide there.
 * It catches the click before Next.js's router does, because the router turns smooth scrolling off for its own
 * navigations. Links to other pages are left to the router. Renders nothing.
 */
export function SmoothHashLinks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href*='#']");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank") return;

      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;

      e.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      history.pushState(history.state, "", url.hash);
    };

    // Capture phase, so this runs before React's (and Next's <Link>) click handlers.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

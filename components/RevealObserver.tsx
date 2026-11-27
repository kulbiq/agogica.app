"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Plays .reveal / .reveal-left / .reveal-right as each part scrolls into view, in every browser:
 * it adds `is-in` once (CSS in globals.css does the move). The parts are only hidden while the
 * <html> carries `reveal-ready`, set before paint by HEAD_SCRIPT (lib/headScript.ts) and taken away again if this
 * never runs, so a page without its script still shows everything.
 */
export default function RevealObserver() {
  const pathname = usePathname(); // a new page brings new parts to watch

  useEffect(() => {
    (window as { __agReveal?: boolean }).__agReveal = true;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    document.querySelectorAll(".reveal:not(.is-in), .reveal-left:not(.is-in), .reveal-right:not(.is-in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}


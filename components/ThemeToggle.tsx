"use client";

import { useEffect, useState } from "react";
import styles from "./Site.module.css";

import { THEME_KEY as KEY } from "@/lib/headScript";

/**
 * Light / dark switch in the header. The choice lives in localStorage and on <html data-theme>
 * (set before paint by HEAD_SCRIPT, lib/headScript.ts); the hero canvas hears an `ag-theme` event.
 */
export default function ThemeToggle({ label }: { label: string }) {
  const [dark, setDark] = useState<boolean | null>(null); // null until mounted: the server can't know

  useEffect(() => {
    const read = () => setDark(getComputedStyle(document.documentElement).colorScheme === "dark");
    read();
    const mql = matchMedia("(prefers-color-scheme: dark)");
    mql.addEventListener("change", read);
    return () => mql.removeEventListener("change", read);
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {} // private mode: the choice lasts for this page only
    setDark(!dark);
    window.dispatchEvent(new Event("ag-theme"));
  }

  return (
    <button type="button" className={styles.iconButton} aria-label={label} title={label} aria-pressed={dark ?? undefined} onClick={toggle}>
      {/* Sun on the dark theme (go light), moon on the light one. */}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        )}
      </svg>
    </button>
  );
}


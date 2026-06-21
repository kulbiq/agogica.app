"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { grantAnalyticsConsent, denyAnalyticsConsent } from "@/lib/consent";
import styles from "./CookieConsent.module.css";

const STORAGE_KEY = "ag-consent";
// Force the banner to show for previewing (set NEXT_PUBLIC_CONSENT_DEBUG=true).
const DEBUG = process.env.NEXT_PUBLIC_CONSENT_DEBUG === "true";
const GA_ENABLED = Boolean(process.env.NEXT_PUBLIC_GA_ID);

export default function CookieConsent({
  dict,
}: {
  dict: Dictionary["consent"];
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
    // Re-apply a previous choice on load (Consent Mode defaults to denied).
    if (stored === "granted") grantAnalyticsConsent();
    else if (stored === "denied") denyAnalyticsConsent();

    // Show when forced by debug, or when GA is configured and no choice was made.
    setVisible(DEBUG || (GA_ENABLED && stored === null));
  }, []);

  function choose(granted: boolean) {
    try {
      localStorage.setItem(STORAGE_KEY, granted ? "granted" : "denied");
    } catch {
      /* storage unavailable */
    }
    if (granted) grantAnalyticsConsent();
    else denyAnalyticsConsent();
    // In debug mode keep it on screen so it stays viewable.
    if (!DEBUG) setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      className={styles.banner}
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
    >
      <div className={styles.inner}>
        <p className={styles.text}>
          {dict.message}{" "}
          <Link href="/privacy" className={styles.link}>
            {dict.privacyLink}
          </Link>
        </p>
        <div className={styles.actions}>
          {DEBUG && <span className={styles.debug}>Debug</span>}
          <button
            type="button"
            className={styles.decline}
            onClick={() => choose(false)}
          >
            {dict.decline}
          </button>
          <button
            type="button"
            className={styles.accept}
            onClick={() => choose(true)}
          >
            {dict.accept}
          </button>
        </div>
      </div>
    </div>
  );
}

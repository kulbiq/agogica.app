"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { CONSENT_ENABLED, CONSENT_MOCK, reopenConsent, saveConsent, storedConsent, subscribeConsent } from "@/lib/analytics";
import styles from "./CookieConsent.module.css";

/**
 * Analytics consent banner: shown while no choice is stored (and again after "Cookie settings").
 * Without PostHog in development it is a working mock (lib/analytics.ts CONSENT_MOCK).
 */
export default function CookieConsent({ dict }: { dict: Dictionary["consent"] }) {
  // The server snapshot is "ssr" (banner hidden); the client reads localStorage after hydration.
  const stored = useSyncExternalStore(subscribeConsent, storedConsent, () => "ssr");
  if (!CONSENT_ENABLED || stored !== null) return null;

  return (
    <div className={styles.banner} role="dialog" aria-live="polite" aria-label="Cookie consent">
      <div className={styles.inner}>
        <p className={styles.text}>
          {dict.message}{" "}
          <Link href="/privacy" className={styles.link}>
            {dict.privacyLink}
          </Link>
        </p>
        <div className={styles.actions}>
          {CONSENT_MOCK && <span className={styles.debug}>Mock</span>}
          <button type="button" className={styles.decline} onClick={() => saveConsent(false)}>
            {dict.decline}
          </button>
          <button type="button" className={styles.accept} onClick={() => saveConsent(true)}>
            {dict.accept}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Footer link: forgets the choice so the banner asks again. */
export function CookieSettingsLink({ label }: { label: string }) {
  if (!CONSENT_ENABLED) return null;
  return (
    <button type="button" className={styles.settingsLink} onClick={reopenConsent}>
      {label}
    </button>
  );
}

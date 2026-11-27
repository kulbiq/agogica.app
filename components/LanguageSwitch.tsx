"use client";

import { useTransition } from "react";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n";
import { setLocale } from "@/lib/setLocale";
import styles from "./LanguageSwitch.module.css";

/** EN / PL toggle. A server action stores the choice in a cookie and re-renders. */
export default function LanguageSwitch({
  locale,
  label,
}: {
  locale: Locale;
  label: string;
}) {
  const [pending, startTransition] = useTransition();

  function choose(next: Locale) {
    if (next === locale || pending) return;
    startTransition(() => setLocale(next));
  }

  return (
    <div className={styles.switch} role="group" aria-label={label}>
      {SUPPORTED_LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          className={styles.option}
          aria-pressed={l === locale}
          onClick={() => choose(l)}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

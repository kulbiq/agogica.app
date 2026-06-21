"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { startStandbyScene } from "./standbyScene";
import type { Dictionary, Locale } from "@/lib/i18n";
import { CONTACT_EMAIL } from "@/lib/site";
import styles from "./StandbyScreen.module.css";

type Status = "idle" | "submitting" | "success" | "error";

export default function StandbyScreen({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const canvas = canvasRef.current;
    const content = contentRef.current;
    const right = rightRef.current;
    if (!canvas || !content || !right) return;
    return startStandbyScene(
      { canvas, content, right },
      { animation: "Ictus Rings", accent: false, accentColor: "#C2772E" },
    );
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const email = new FormData(form).get("email")?.toString().trim() ?? "";
    // The user's actual preferred browser language (e.g. "de-DE"), which may
    // differ from the displayed locale when the page fell back to English.
    const browserLanguage =
      (typeof navigator !== "undefined" &&
        (navigator.languages?.[0] || navigator.language)) ||
      "";
    setStatus("submitting");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, browserLanguage }),
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className={styles.shell}>
      <main className={styles.main}>
        <section className={styles.left}>
          <canvas ref={canvasRef} className={styles.canvas} />
          <div className={`${styles.tag} ${styles.tagBottom}`}>
            {dict.tagBottom}
          </div>
          <div className={`${styles.tag} ${styles.tagTop}`}>
            <span className={styles.dot} data-ink />
            {dict.tagTop}
          </div>
        </section>

        <section ref={rightRef} className={styles.right}>
          <div ref={contentRef} className={styles.content}>
            <div className={styles.wordmark}>Agogica.app</div>

            <div className={styles.chip}>
              <span className={styles.dot} />
              <span className={styles.chipLabel}>{dict.chip}</span>
            </div>

            <h1 className={styles.h1}>
              {dict.h1Line1}
              <br />
              {dict.h1Line2}
            </h1>

            <p className={styles.lead}>{dict.lead}</p>

            <form className={styles.form} onSubmit={onSubmit} noValidate>
              <input
                className={styles.input}
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder={dict.emailPlaceholder}
                disabled={status === "submitting"}
              />
              <button
                className={styles.btn}
                type="submit"
                disabled={status === "submitting"}
              >
                {status === "submitting" ? dict.submitting : dict.cta}
              </button>
            </form>

            {status === "success" && (
              <p className={styles.success}>{dict.success}</p>
            )}
            {status === "error" && <p className={styles.error}>{dict.error}</p>}

            <div className={styles.meta}>
              <div>
                <h4>{dict.meta.interfaceTitle}</h4>
                <p>{dict.meta.interfaceDesc}</p>
              </div>
              <div>
                <h4>{dict.meta.architectureTitle}</h4>
                <p>{dict.meta.architectureDesc}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerGroup}>
          <span>{dict.footer.copyright}</span>
          <Link href="/privacy">{dict.footer.privacy}</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>{dict.footer.contact}</a>
          <a href="#">{dict.footer.terms}</a>
        </div>
        <a
          className={styles.credit}
          href="https://diveinai.com"
          target="_blank"
          rel="noopener"
        >
          {dict.footer.credit} <span>↗</span>
        </a>
      </footer>
    </div>
  );
}

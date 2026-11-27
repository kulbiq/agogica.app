"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { startStandbyScene } from "./standbyScene";
import type { Dictionary } from "@/lib/i18n";
import styles from "./HomeHero.module.css";
import site from "./Site.module.css";

/** Home hero: Ictus canvas + intro reveal (split screen), product CTAs. */
export default function HomeHero({ dict }: { dict: Dictionary }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLElement>(null);
  const h = dict.home;

  useEffect(() => {
    const canvas = canvasRef.current;
    const content = contentRef.current;
    const right = rightRef.current;
    if (!canvas || !content || !right) return;
    return startStandbyScene(
      { canvas, content, right },
      { animation: "Ictus Rings", accent: false }, // the accent, when a scene uses one, is the --signal-amber token
    );
  }, []);

  return (
    <div className={styles.shell}>
      <div className={styles.main}>
        <section className={styles.left}>
          <canvas ref={canvasRef} className={styles.canvas} />
          <div className={`${styles.tag} ${styles.tagBottom}`}>{h.tagBottom}</div>
          <div className={`${styles.tag} ${styles.tagTop}`}>
            <span className={styles.dot} data-ink />
            {h.tagTop}
          </div>
        </section>

        <section ref={rightRef} className={styles.right}>
          <div ref={contentRef} className={styles.content}>
            <h1 className={styles.h1}>
              {h.h1Line1}
              <br />
              {h.h1Line2}
            </h1>

            <p className={styles.lead}>{h.lead}</p>

            <div className={site.actions} data-place="hero">
              <Link href="/composer" className={site.btn} data-track="composer">
                {h.ctaPrimary} <span aria-hidden="true">→</span>
              </Link>
              <Link href="/agogica" className={site.btnGhost} data-track="agogica">
                {h.ctaSecondary}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

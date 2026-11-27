"use client";

import { useState, type KeyboardEvent } from "react";
import type { Screenshot } from "@/lib/products";
import ProductShot from "./ProductShot";
import styles from "./FeatureTour.module.css";

/**
 * A product's features as a guided tour: the list on one side, its picture large on the other,
 * advancing on its own. The progress bar's CSS animation is the timer (its end moves to the next
 * feature), so hovering, focus or the pause button stop it by pausing that animation, and with
 * reduced motion there is no bar and no advancing.
 */
export default function FeatureTour({
  features,
  placeholder,
  labels,
}: {
  features: { title: string; body: string; shot: Screenshot }[];
  placeholder: string;
  labels: { pause: string; play: string; enlarge: string };
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (i: number) => setActive((i + features.length) % features.length);

  function onKey(e: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(active + step);
    (e.currentTarget.parentElement?.children[(active + step + features.length) % features.length]?.querySelector("button") as HTMLButtonElement | null)?.focus();
  }

  return (
    <div className={styles.tour} data-paused={paused || undefined}>
      <div className={`${styles.stage} reveal-right`}>
        {features.map((f, i) => (
          <div key={f.title} id={`tour-panel-${i}`} role="tabpanel" className={styles.slide} data-active={i === active || undefined} aria-hidden={i !== active}>
            <ProductShot src={f.shot} alt={f.title} placeholder={placeholder} sizes="(max-width: 880px) 100vw, 720px" zoom={i === active ? labels.enlarge : undefined} />
          </div>
        ))}
      </div>

      <div className={`${styles.side} reveal-left`}>
        <ul className={styles.tabs} role="tablist" aria-orientation="vertical">
          {features.map((f, i) => (
            <li key={f.title} onKeyDown={onKey}>
              <button
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`tour-panel-${i}`}
                tabIndex={i === active ? 0 : -1}
                className={styles.tab}
                onClick={() => go(i)}
              >
                <span className={styles.title}>{f.title}</span>
                <span className={styles.body}>
                  <span>{f.body}</span>
                </span>
                <span className={styles.track} aria-hidden="true">
                  {i === active && <span key={active} className={styles.bar} onAnimationEnd={() => go(active + 1)} />}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className={styles.pause} onClick={() => setPaused(!paused)} aria-label={paused ? labels.play : labels.pause} title={paused ? labels.play : labels.pause}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M3 1.5v11l9-5.5z" /> : <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" />}
          </svg>
        </button>
      </div>
    </div>
  );
}

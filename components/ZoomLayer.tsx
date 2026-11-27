"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ZoomLayer.module.css";

/**
 * Opens any [data-zoom] picture full size in a native <dialog> (Esc, focus and the backdrop come
 * with it). One listener for the whole document, so it also serves the docs' Markdown pictures.
 * The element names its two theme variants in data-full-light / data-full-dark.
 */
export default function ZoomLayer({ closeLabel }: { closeLabel: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const open = (el: HTMLElement) => {
      const dark = getComputedStyle(document.documentElement).colorScheme === "dark";
      setShown({ src: (dark ? el.dataset.fullDark : el.dataset.fullLight) ?? "", alt: el.dataset.alt ?? "" });
      dialog.current?.showModal();
    };
    const target = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>("[data-zoom]");
    const onClick = (e: MouseEvent) => {
      const el = target(e);
      if (el) open(el);
    };
    const onKey = (e: KeyboardEvent) => {
      const el = target(e);
      if (el && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        open(el);
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <dialog ref={dialog} className={styles.dialog} onClick={() => dialog.current?.close()} onClose={() => setShown(null)}>
      {shown && (
        // The original file, full size: the whole point of opening it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shown.src} alt={shown.alt} className={styles.image} />
      )}
      <button type="button" className={styles.close} aria-label={closeLabel} autoFocus>
        <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M3 3l12 12M15 3L3 15" />
        </svg>
      </button>
    </dialog>
  );
}

"use client";

import { useEffect } from "react";

/**
 * The docs' copy buttons (lib/docs.ts renders one beside each code block): copies the block's
 * text and says so on the button for a moment. One listener for the whole page.
 */
export default function CopyCode() {
  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      const button = (e.target as Element | null)?.closest?.<HTMLButtonElement>("[data-copy]");
      const code = button?.parentElement?.querySelector("code");
      if (!button || !code) return;
      try {
        await navigator.clipboard.writeText(code.textContent ?? "");
      } catch {
        return; // no clipboard access (an insecure origin, a denied permission): the text stays selectable
      }
      const label = button.textContent;
      button.textContent = button.dataset.copied ?? label;
      button.dataset.done = "";
      setTimeout(() => {
        button.textContent = label;
        delete button.dataset.done;
      }, 1600);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

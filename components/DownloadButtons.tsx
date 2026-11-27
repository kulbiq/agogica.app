import type { Dictionary } from "@/lib/i18n";
import { downloadChoice, PLATFORM_LABELS, type Platform, type Release } from "@/lib/releases";
import site from "./Site.module.css";

/**
 * The download buttons for one visitor: their platform's build as the main button; when the
 * release has none for their platform yet, that platform shown as "soon" and the other builds
 * offered beside it. Renders nothing without a release.
 */
export default function DownloadButtons({ release, platform, p }: { release: Release | null; platform: Platform | null; p: Dictionary["productPage"] }) {
  const { own, missing, others } = downloadChoice(release, platform);
  const label = (pl: Platform) => p.downloadFor.replace("{platform}", PLATFORM_LABELS[pl]);
  return (
    <>
      {own && (
        <a href={own.url} className={site.btn}>
          {label(own.platform)} <span aria-hidden="true">↓</span>
        </a>
      )}
      {missing && (
        // Clicks on a platform that isn't out yet: how many visitors wait for it.
        <span className={site.btn} aria-disabled="true" data-track={`soon-${missing}`}>
          {PLATFORM_LABELS[missing]} · {p.platformSoon}
        </span>
      )}
      {others.map((d) => (
        <a key={d.platform} href={d.url} className={site.btnGhost}>
          {label(d.platform)} <span aria-hidden="true">↓</span>
        </a>
      ))}
    </>
  );
}

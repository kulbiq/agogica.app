import { getImageProps } from "next/image";
import type { Screenshot } from "@/lib/products";
import styles from "./Site.module.css";

// Every picture shares its row with text above 880px: at most 7/12 of the 1200px container.
const SIZES = "(max-width: 880px) 100vw, 700px";

/**
 * 16:10 screenshot frame; shows a labelled grid placeholder until an image is set. The image
 * follows the site theme (OS preference or the header's toggle) through the --show-* tokens.
 */
export default function ProductShot({
  src,
  alt,
  placeholder,
  priority,
  sizes = SIZES,
  zoom,
}: {
  src: Screenshot | null;
  alt: string;
  placeholder: string;
  priority?: boolean;
  /** How wide the picture shows (for the srcset): defaults to beside text, 7/12 of the page. */
  sizes?: string;
  /** Set (to its accessible label) to open the picture full size on click: ZoomLayer. */
  zoom?: string;
}) {
  if (!src)
    return (
      <div className={styles.shot}>
        <span className={styles.shotLabel}>{placeholder}</span>
      </div>
    );
  const common = { alt, fill: true, sizes, priority };
  const dark = getImageProps({ ...common, src: src.dark }).props;
  const light = getImageProps({ ...common, src: src.light }).props;
  const zoomable = zoom
    ? { "data-zoom": "", "data-full-light": src.light, "data-full-dark": src.dark, "data-alt": alt, role: "button", tabIndex: 0, "aria-label": zoom }
    : {};
  return (
    <div className={styles.shot} {...zoomable}>
      {/* getImageProps already gives the optimized srcset; <Image> can't carry two theme variants. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...light} alt={alt} className={styles.shotLight} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...dark} alt={alt} className={styles.shotDark} />
    </div>
  );
}

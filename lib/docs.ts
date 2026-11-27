import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Marked } from "marked";
import { getImageProps } from "next/image";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import type { ProductSlug } from "@/lib/products";

/**
 * Product docs: Markdown in content/docs/<product>/, one file per page and language -
 * `01-getting-started.en.md`, `01-getting-started.pl.md`. The number orders the pages and
 * isn't part of the URL; the first "# " heading is the title. English is the reference: a page
 * exists when its .en.md does, and Polish falls back to it.
 */
const ROOT = path.join(process.cwd(), "content", "docs");

export interface DocLink {
  slug: string;
  title: string;
}

async function source(product: ProductSlug, file: string, locale: Locale) {
  const dir = path.join(ROOT, product);
  for (const lang of [locale, "en"]) {
    try {
      return await readFile(path.join(dir, `${file}.${lang}.md`), "utf8");
    } catch {}
  }
  return null;
}

const title = (markdown: string) => markdown.match(/^# (.+)$/m)?.[1].trim() ?? "";

/** Files of a product's docs, in order: [file stem, slug]. */
async function files(product: ProductSlug): Promise<[string, string][]> {
  const names = await readdir(path.join(ROOT, product)).catch(() => [] as string[]);
  return names
    .filter((n) => n.endsWith(".en.md"))
    .sort()
    .map((n) => n.slice(0, -".en.md".length))
    .map((stem) => [stem, stem.replace(/^\d+-/, "")]);
}

export async function listDocs(product: ProductSlug, locale: Locale): Promise<DocLink[]> {
  return Promise.all(
    (await files(product)).map(async ([stem, slug]) => ({ slug, title: title((await source(product, stem, locale)) ?? "") })),
  );
}

/**
 * One theme variant of a docs picture, optimized by next/image like every other picture. Its
 * width/height are the column's size (16:10), so even without the stylesheet it never runs wider.
 */
const variant = (src: string, alt: string, theme: "light" | "dark") => {
  const { srcSet, src: fallback, sizes } = getImageProps({ src, alt, width: 2400, height: 1500, sizes: "(max-width: 760px) 100vw, 680px" }).props;
  return `<img class="theme-${theme}" src="${fallback}" srcset="${srcSet}" sizes="${sizes}" alt="${alt}" width="680" height="425" loading="lazy" decoding="async">`;
};

/**
 * Markdown with the product's pictures: `![Caption](shot:editor)` is one of the screenshots
 * scripts/<product>-shot.ts makes (public/products/<product>/<name>-{light,dark}.png), in the
 * site's theme, captioned, opening full size on click (ZoomLayer).
 */
function renderer(product: ProductSlug, locale: Locale) {
  const dict = getDictionary(locale);
  const enlarge = dict.productPage.enlarge;
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return new Marked({
    renderer: {
      // A code block (a folder path, a command) with a copy button: CopyCode in DocsScreen.
      code({ text }) {
        return `<div class="doc-code"><pre><code>${esc(text)}</code></pre><button type="button" class="doc-copy" data-copy data-copied="${esc(dict.docs.copied)}">${esc(dict.docs.copy)}</button></div>`;
      },
      image({ href, text }) {
        if (!href.startsWith("shot:")) return false; // any other picture: marked's default
        const base = `/products/${product}/${href.slice("shot:".length)}`;
        const alt = text.replace(/"/g, "&quot;");
        return (
          `<span class="doc-shot"><span class="doc-frame" data-zoom data-full-light="${base}-light.png" data-full-dark="${base}-dark.png" data-alt="${alt}" role="button" tabindex="0" aria-label="${enlarge}">` +
          variant(`${base}-light.png`, alt, "light") +
          variant(`${base}-dark.png`, alt, "dark") +
          `</span><span class="doc-caption">${text}</span></span>`
        );
      },
    },
  });
}

export async function getDoc(product: ProductSlug, slug: string, locale: Locale) {
  const stem = (await files(product)).find(([, s]) => s === slug)?.[0];
  const markdown = stem && (await source(product, stem, locale));
  if (!markdown) return null;
  // Our own files (trusted), so no sanitizing; the title is rendered by the page.
  return { title: title(markdown), html: await renderer(product, locale).parse(markdown.replace(/^# .+\n/m, "")) };
}

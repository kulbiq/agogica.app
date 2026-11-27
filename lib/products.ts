/**
 * The product registry: slugs, status, GitHub repo (releases come from its latest release)
 * and page assets. Names and copy live in lib/i18n.ts under `products`.
 */
export type ProductSlug = "composer" | "agogica";
export type ProductStatus = "available" | "beta" | "soon";

export const PRODUCTS: Record<ProductSlug, { status: ProductStatus; repo: string }> = {
  composer: { status: "beta", repo: "kulbiq/agogica-composer" },
  agogica: { status: "soon", repo: "mka142/agogica" },
};

/** The product's source on GitHub. */
export const repoUrl = (slug: ProductSlug) => `https://github.com/${PRODUCTS[slug].repo}`;

export const PRODUCT_SLUGS = Object.keys(PRODUCTS) as ProductSlug[];

export function isProductSlug(value: string): value is ProductSlug {
  return PRODUCT_SLUGS.includes(value as ProductSlug);
}

/**
 * Per-product page assets.
 * screenshot: one 16:10 image per site theme, paths under /public (generated: scripts/*-shot.ts).
 * ponytail: null shows a "screenshots coming soon" frame until the images arrive.
 */
export type Screenshot = { light: string; dark: string };

/**
 * A DAW Composer runs in, with its icon from the maker's site (public/daws), shown in its own
 * colours; `mark` is a one-colour logo on transparency, inverted on the dark theme.
 */
export type Daw = { name: string; icon: string; mark?: boolean };

const composerShot = (name: string): Screenshot => ({ light: `/products/composer/${name}-light.png`, dark: `/products/composer/${name}-dark.png` });

/** featureShots: one picture per entry of the product's `features` copy, in the same order (lib/i18n.ts). */
export const PRODUCT_ASSETS: Record<ProductSlug, { screenshot: Screenshot | null; featureShots?: Screenshot[]; daws?: Daw[] }> = {
  composer: {
    // bun run shot:composer (scripts/composer-shot.ts names the shots)
    screenshot: composerShot("hero"),
    featureShots: ["azimuth", "room-3d", "scenes-b", "audience", "edit-player"].map(composerShot),
    daws: [
      { name: "Dorico", icon: "/daws/dorico.svg", mark: true },
      { name: "Sibelius", icon: "/daws/sibelius.png" },
      { name: "MuseScore Studio", icon: "/daws/musescore.png", mark: true },
      { name: "Cubase", icon: "/daws/cubase.svg", mark: true },
      { name: "Ableton Live", icon: "/daws/ableton.svg", mark: true },
      { name: "Studio One", icon: "/daws/studio-one.png" },
      { name: "Reaper", icon: "/daws/reaper.png" },
      { name: "Bitwig Studio", icon: "/daws/bitwig.png" },
    ],
  },
  agogica: { screenshot: { light: "/products/agogica/hero-light.png", dark: "/products/agogica/hero-dark.png" } }, // bun scripts/agogica-shot.ts
};

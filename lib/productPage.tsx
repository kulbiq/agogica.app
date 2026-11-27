import type { Metadata } from "next";
import { headers } from "next/headers";
import ProductPage from "@/components/ProductPage";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { PRODUCTS, type ProductSlug } from "@/lib/products";
import { detectPlatform, getLatestCommit, getLatestRelease } from "@/lib/releases";
import { listDocs } from "@/lib/docs";

/** Shared data loading for /composer and /agogica (each route is a two-liner). */
export async function productMetadata(slug: ProductSlug): Promise<Metadata> {
  const copy = getDictionary(await getLocale()).products[slug];
  return { title: `${copy.name}: Agogica`, description: copy.tagline };
}

export async function renderProductPage(slug: ProductSlug) {
  const locale = await getLocale();
  const [release, docs, h, commit] = await Promise.all([getLatestRelease(slug), listDocs(slug, locale), headers(), getLatestCommit(slug)]);
  return (
    <ProductPage
      slug={slug}
      dict={getDictionary(locale)}
      locale={locale}
      status={PRODUCTS[slug].status}
      release={release}
      hasDocs={docs.length > 0}
      platform={detectPlatform(h.get("user-agent"), h.get("sec-ch-ua-platform"))}
      commit={commit}
    />
  );
}

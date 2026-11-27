import type { Metadata } from "next";
import HomeHero from "@/components/HomeHero";
import ProductShowcase from "@/components/ProductShowcase";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import site from "@/components/Site.module.css";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { headers } from "next/headers";
import { detectPlatform, getLatestRelease } from "@/lib/releases";

export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await getLocale()).home.metaTitle };
}

export default async function Page() {
  const [locale, release, h] = await Promise.all([getLocale(), getLatestRelease("composer"), headers()]);
  const dict = getDictionary(locale);
  return (
    <div className={site.page}>
      <SiteHeader dict={dict} locale={locale} />
      <main>
        <HomeHero dict={dict} />
        <ProductShowcase dict={dict} release={release} platform={detectPlatform(h.get("user-agent"), h.get("sec-ch-ua-platform"))} />
      </main>
      <SiteFooter dict={dict} />
    </div>
  );
}

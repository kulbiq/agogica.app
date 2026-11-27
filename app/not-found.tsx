import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import page from "@/components/ProductPage.module.css";
import site from "@/components/Site.module.css";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await getLocale()).notFound.metaTitle, robots: { index: false } };
}

/** The 404 screen, in the site's own chrome and language (Next's default is English and unstyled). */
export default async function NotFound() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const t = dict.notFound;
  return (
    <div className={site.page}>
      <SiteHeader dict={dict} locale={locale} />
      <main>
        <section className={page.hero}>
          <div className={site.container}>
            <span className={site.kind}>{t.kind}</span>
            <h1 className={page.h1}>{t.title}</h1>
            <p className={`${site.body} ${page.description}`}>{t.body}</p>
            <Link className={site.btn} href="/">
              {t.home} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter dict={dict} />
    </div>
  );
}

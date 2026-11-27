import Link from "next/link";
import type { DocLink } from "@/lib/docs";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { ProductSlug } from "@/lib/products";
import SiteFooter from "./SiteFooter";
import CopyCode from "./CopyCode";
import SiteHeader from "./SiteHeader";
import site from "./Site.module.css";
import styles from "./DocsScreen.module.css";

/** A product's docs: page list beside the article (above it on phones), previous / next below. */
export default function DocsScreen({
  dict,
  locale,
  product,
  pages,
  current,
  doc,
}: {
  dict: Dictionary;
  locale: Locale;
  product: ProductSlug;
  pages: DocLink[];
  current: string;
  doc: { title: string; html: string };
}) {
  const at = pages.findIndex((p) => p.slug === current);
  const [prev, next] = [pages[at - 1], pages[at + 1]];
  const href = (slug: string) => `/${product}/docs/${slug}`;

  return (
    <div className={site.page}>
      <SiteHeader dict={dict} locale={locale} active="docs" />
      <main className={`${site.container} ${styles.layout}`}>
        <nav className={styles.nav} aria-label={dict.docs.chip}>
          <Link href={`/${product}`} className={site.kind}>
            {dict.products[product].name}
          </Link>
          <ol>
            {pages.map((p) => (
              <li key={p.slug}>
                <Link href={href(p.slug)} aria-current={p.slug === current ? "page" : undefined}>
                  {p.title}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <article className={styles.article} data-place="docs">
          <div className={site.chip}>{dict.docs.chip}</div>
          <h1 className={styles.h1}>{doc.title}</h1>
          <div className={styles.prose} dangerouslySetInnerHTML={{ __html: doc.html }} />
          <CopyCode />
          <div className={styles.pager}>
            {prev ? (
              <Link href={href(prev.slug)}>
                <span className={site.kind}>← {dict.docs.previous}</span>
                {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={href(next.slug)} className={styles.next}>
                <span className={site.kind}>{dict.docs.next} →</span>
                {next.title}
              </Link>
            )}
          </div>
        </article>
      </main>
      <SiteFooter dict={dict} />
    </div>
  );
}

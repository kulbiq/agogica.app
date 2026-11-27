import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { PRODUCT_SLUGS, type ProductSlug } from "@/lib/products";
import { SITE_NAME, SITE_REPO_URL } from "@/lib/site";
import GithubMark from "./GithubMark";
import LanguageSwitch from "./LanguageSwitch";
import ThemeToggle from "./ThemeToggle";
import styles from "./Site.module.css";

/** The site's nav bar: wordmark, products and docs, GitHub, language, one action. */
export default function SiteHeader({
  dict,
  locale,
  active,
}: {
  dict: Dictionary;
  locale: Locale;
  active?: ProductSlug | "docs";
}) {
  return (
    <header className={styles.header}>
      <div className={`${styles.container} ${styles.headerInner}`}>
        <Link href="/" className={styles.wordmark}>
          {SITE_NAME}
        </Link>
        <nav className={styles.nav}>
          {PRODUCT_SLUGS.map((slug) => (
            <Link key={slug} href={`/${slug}`} className={styles.navLink} aria-current={active === slug ? "page" : undefined}>
              {dict.products[slug].shortName}
            </Link>
          ))}
          <Link href="/composer/docs" className={styles.navLink} aria-current={active === "docs" ? "page" : undefined}>
            {dict.nav.docs}
          </Link>
        </nav>
        <div className={styles.headerActions} data-place="header">
          <a href={SITE_REPO_URL} className={styles.navLink} target="_blank" rel="noopener">
            <GithubMark />
            <span className={styles.navLabel}>{dict.nav.github}</span>
          </a>
          <ThemeToggle label={dict.nav.darkTheme} />
          <LanguageSwitch locale={locale} label={dict.nav.language} />
          <Link href="/composer#download" className={styles.btnSmall} data-track="get-composer">
            {dict.nav.download}
          </Link>
        </div>
      </div>
    </header>
  );
}

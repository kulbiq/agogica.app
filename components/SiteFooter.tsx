import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { PRODUCT_SLUGS } from "@/lib/products";
import { CONTACT_EMAIL, SITE_NAME, SITE_REPO_URL } from "@/lib/site";
import { CookieSettingsLink } from "./CookieConsent";
import styles from "./Site.module.css";

export default function SiteFooter({ dict }: { dict: Dictionary }) {
  const f = dict.footer;
  return (
    <footer className={styles.footer} data-place="footer">
      <div className={`${styles.container} ${styles.footerGrid}`}>
        <div>
          <Link href="/" className={styles.wordmark}>
            {SITE_NAME}
          </Link>
          <p className={styles.footerTagline}>{f.tagline}</p>
        </div>
        <div className={styles.footerCol}>
          <h2>{f.products}</h2>
          {PRODUCT_SLUGS.map((slug) => (
            <Link key={slug} href={`/${slug}`}>
              {dict.products[slug].name}
            </Link>
          ))}
        </div>
        <div className={styles.footerCol}>
          <h2>{f.resources}</h2>
          <Link href="/composer/docs">{dict.nav.docs}</Link>
          <a href={SITE_REPO_URL} target="_blank" rel="noopener">
            {dict.nav.github}
          </a>
        </div>
        <div className={styles.footerCol}>
          <h2>{f.company}</h2>
          <Link href="/privacy">{f.privacy}</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>{f.contact}</a>
          <CookieSettingsLink label={dict.consent.settings} />
        </div>
      </div>
      <div className={`${styles.container} ${styles.footerBottom}`}>
        <span>{f.copyright}</span>
        <a href="https://michalkulbacki.com" target="_blank" rel="noopener">
          {f.credit} ↗
        </a>
      </div>
    </footer>
  );
}

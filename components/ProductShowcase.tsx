import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { PRODUCT_ASSETS, PRODUCT_SLUGS } from "@/lib/products";
import { downloadsFor, PLATFORM_LABELS, type Platform, type Release } from "@/lib/releases";
import ProductMeta from "./ProductMeta";
import ProductShot from "./ProductShot";
import site from "./Site.module.css";
import styles from "./ProductShowcase.module.css";

/** Home below the hero: the two products side by side, then Composer's download. */
export default function ProductShowcase({
  dict,
  release,
  platform,
}: {
  dict: Dictionary;
  /** Composer's latest release and the visitor's platform: the band's button. */
  release: Release | null;
  platform: Platform | null;
}) {
  const h = dict.home;
  const p = dict.productPage;
  const [primary] = downloadsFor(release, platform);
  return (
    <>
      <section id="products" className={site.section}>
        <div className={site.container}>
          <div className={`${styles.intro} reveal`}>
            <h2 className={site.h2}>{h.productsHeading}</h2>
            <p className={site.lead}>{h.productsLead}</p>
          </div>
          <div className={styles.cards}>
            {PRODUCT_SLUGS.map((slug, i) => {
              const copy = dict.products[slug];
              return (
                <article key={slug} className={`${styles.card} ${i % 2 ? "reveal-right" : "reveal-left"}`} style={{ "--reveal-delay": `${i * 140}ms` } as React.CSSProperties}>
                  <Link href={`/${slug}`} tabIndex={-1} aria-hidden="true" className={styles.shot}>
                    <ProductShot src={PRODUCT_ASSETS[slug].screenshot} alt={copy.name} placeholder={dict.productPage.screenshotSoon} sizes="(max-width: 880px) 100vw, 600px" />
                  </Link>
                  <div className={styles.body}>
                    <ProductMeta slug={slug} dict={dict} />
                    <h3 className={site.h3}>{copy.tagline}</h3>
                    <ul className={styles.highlights}>
                      {copy.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className={site.actions}>
                      <Link href={`/${slug}`} className={site.btn}>
                        {h.learnMore} <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className={site.section}>
        <div className={`${site.container} ${styles.band} reveal`}>
          <div>
            <h2 className={site.h2}>{p.download}</h2>
            <p className={site.body}>{h.downloadBody}</p>
          </div>
          <div className={styles.bandActions}>
            {primary ? (
              <a href={primary.url} className={site.btn}>
                {p.downloadFor.replace("{platform}", PLATFORM_LABELS[primary.platform])} <span aria-hidden="true">↓</span>
              </a>
            ) : (
              <Link href="/composer#download" className={site.btn}>
                {p.download} <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

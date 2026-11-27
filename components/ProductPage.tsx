import Image from "next/image";
import Link from "next/link";
import type { Dictionary, Locale } from "@/lib/i18n";
import { PRODUCT_ASSETS, type ProductSlug, type ProductStatus } from "@/lib/products";
import { downloadsFor, PLATFORM_LABELS, PLATFORMS, type Commit, type Platform, type Release } from "@/lib/releases";
import GithubMark from "./GithubMark";
import PluginBackdrop from "./PluginBackdrop";
import FeatureTour from "./FeatureTour";
import ProductMeta from "./ProductMeta";
import ProductShot from "./ProductShot";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import site from "./Site.module.css";
import styles from "./ProductPage.module.css";

/** Product page: hero (what it does + picture), features, DAWs, download with requirements. */
export default function ProductPage({
  slug,
  dict,
  locale,
  status,
  release,
  hasDocs,
  platform,
  commit,
}: {
  slug: ProductSlug;
  dict: Dictionary;
  locale: Locale;
  status: ProductStatus;
  release: Release | null;
  hasDocs: boolean;
  /** The visitor's desktop platform, from the request: its download comes first. */
  platform: Platform | null;
  /** The newest commit of the product's public source, when there is one. */
  commit: Commit | null;
}) {
  const copy = dict.products[slug];
  const p = dict.productPage;
  const { screenshot, featureShots, daws } = PRODUCT_ASSETS[slug];
  const dateFmt = new Intl.DateTimeFormat(locale, { dateStyle: "long" });
  const downloads = downloadsFor(release, platform);
  const downloadLabel = (pl: Platform) => p.downloadFor.replace("{platform}", PLATFORM_LABELS[pl]);
  const mock = release?.mock && <span className={site.mock}>Mock</span>;

  return (
    <div className={site.page}>
      <SiteHeader dict={dict} locale={locale} active={slug} />

      <main>
        <section className={styles.hero}>
          <div className={`${site.container} ${styles.heroGrid}`}>
            <div className="enter">
              <ProductMeta slug={slug} dict={dict} />
              <h1 className={site.h1}>{copy.tagline}</h1>
              <p className={`${site.body} ${styles.description}`}>{copy.description}</p>
              <div className={site.actions}>
                {status === "soon" ? (
                  <span className={site.btn} aria-disabled="true">
                    {p.comingSoon}
                  </span>
                ) : downloads[0] && (
                  <a href={downloads[0].url} className={site.btn}>
                    {downloadLabel(downloads[0].platform)} <span aria-hidden="true">↓</span>
                  </a>
                )}
                {hasDocs && (
                  <Link href={`/${slug}/docs`} className={site.btnGhost}>
                    {dict.nav.docs}
                  </Link>
                )}
              </div>
              <p className={styles.under}>
                {release && (
                  <>
                    <a href="#download">{p.otherPlatforms}</a>
                    <span>
                      {p.versionLabel} {release.version}
                    </span>
                  </>
                )}
                {commit && (
                  <a href={commit.url} className={styles.commit} target="_blank" rel="noopener" title={p.latestCommit} aria-label={`${p.latestCommit}: ${commit.sha.slice(0, 7)}`}>
                    <GithubMark size={15} />
                    <code>{commit.sha.slice(0, 7)}</code>
                  </a>
                )}
                {mock}
              </p>
            </div>
            <div className="enter-right">
              <ProductShot src={screenshot} alt={copy.name} placeholder={p.screenshotSoon} priority zoom={p.enlarge} />
            </div>
          </div>
        </section>

        <section className={site.section}>
          <div className={site.container}>
            <h2 className={`${site.h2} reveal`}>{p.featuresHeading}</h2>
            {featureShots ? (
              <FeatureTour
                features={copy.features.map((f, i) => ({ ...f, shot: featureShots[i] }))}
                placeholder={p.screenshotSoon}
                labels={{ pause: p.pause, play: p.play, enlarge: p.enlarge }}
              />
            ) : (
              <div className={styles.features}>
                {copy.features.map((f, i) => (
                  <article key={f.title} className={`${styles.feature} ${i % 2 ? "reveal-right" : "reveal-left"}`}>
                    <div className={styles.featureText}>
                      <h3 className={styles.featureTitle}>{f.title}</h3>
                      <p className={site.body}>{f.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {daws && (
          <section className={`${site.section} ${styles.dawSection}`}>
            <PluginBackdrop />
            <div className={site.container}>
              <h2 className={`${site.h2} reveal`}>{p.dawHeading}</h2>
              <ul className={`${styles.daws} reveal`}>
                {daws.map((d) => (
                  <li key={d.name}>
                    <Image src={d.icon} alt="" width={22} height={22} unoptimized className={d.mark ? styles.mark : undefined} />
                    {d.name}
                  </li>
                ))}
              </ul>
              <p className={site.body}>{p.dawNote}</p>
            </div>
          </section>
        )}

        <section id="download" className={site.section}>
          <div className={`${site.container} ${styles.specs}`}>
            <div className="reveal-left">
              <h2 className={site.h2}>{p.downloadHeading}</h2>
              {release ? (
                <>
                  <p className={styles.version}>
                    {p.versionLabel} {release.version}
                  </p>
                  <p className={site.kind}>
                    {p.releasedOn} {dateFmt.format(new Date(release.publishedAt))}
                    {release.notesUrl && (
                      <>
                        {" · "}
                        <a href={release.notesUrl} className={styles.notes} target="_blank" rel="noopener">
                          {p.releaseNotes} ↗
                        </a>
                      </>
                    )}{" "}
                    {mock}
                  </p>
                </>
              ) : (
                <p className={site.body}>{p.noRelease}</p>
              )}
              <ul className={styles.platforms}>
                {PLATFORMS.map((platform) => {
                  const available = release?.downloads.some((d) => d.platform === platform);
                  return (
                    <li key={platform} className={site.status} data-status={available ? "available" : "soon"}>
                      {PLATFORM_LABELS[platform]}
                      {!available && ` · ${p.platformSoon}`}
                    </li>
                  );
                })}
              </ul>
              {downloads.length > 0 && (
                <div className={styles.downloads}>
                  {downloads.map((d, i) => (
                    <a key={d.platform} href={d.url} className={i === 0 ? site.btn : site.btnGhost}>
                      {downloadLabel(d.platform)} <span aria-hidden="true">↓</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="reveal-right">
              <h3 className={site.h3}>{p.requirementsHeading}</h3>
              <ul className={styles.list}>
                {copy.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter dict={dict} />
    </div>
  );
}

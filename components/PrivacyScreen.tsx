import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";
import styles from "./PrivacyScreen.module.css";

export default function PrivacyScreen({ dict }: { dict: Dictionary }) {
  const { privacy, footer } = dict;

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <Link href="/" className={styles.wordmark}>
            {SITE_NAME}
          </Link>
          <Link href="/" className={styles.back}>
            ← {privacy.back}
          </Link>
        </header>

        <div className={styles.chip}>
          <span className={styles.chipLabel}>{footer.privacy}</span>
        </div>
        <h1 className={styles.h1}>{privacy.heading}</h1>

        <div className={styles.sections}>
          {privacy.sections.map((section, i) => (
            <section
              key={section.title}
              className={styles.section}
              style={{ animationDelay: `${0.08 * i + 0.05}s` }}
            >
              <span className={styles.num}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className={styles.h2}>{section.title}</h2>
                {section.intro && <p className={styles.body}>{section.intro}</p>}
                {section.items && (
                  <ul className={styles.list}>
                    {section.items.map((item, j) => (
                      <li key={j} className={styles.item}>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>

        <footer className={styles.footer}>
          <span>{footer.copyright}</span>
          <a
            className={styles.credit}
            href="https://michalkulbacki.com"
            target="_blank"
            rel="noopener"
          >
            {footer.credit} <span>↗</span>
          </a>
        </footer>
      </div>
    </div>
  );
}

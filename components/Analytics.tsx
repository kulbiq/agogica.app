import Script from "next/script";

/**
 * Google Analytics (GA4) with **Consent Mode v2 — Advanced** (EEA-ready).
 *
 * Per Google's guidance the order is strict:
 *   1) set consent DEFAULTS (all denied) BEFORE the tag loads
 *   2) load gtag.js
 *   3) push js + config
 *   4) the CMP/banner calls `consent update` on the user's choice (lib/consent.ts)
 *
 * "Advanced" means the tag loads on every page and, while consent is denied,
 * sends **cookieless pings** (no cookies/identifiers stored) so Google can do
 * conversion/behaviour modelling. No analytics cookies are written until the
 * user grants consent. Defaults are denied globally (safe for the EEA and
 * stricter elsewhere); `wait_for_update` gives the banner time to respond.
 *
 * Renders nothing unless NEXT_PUBLIC_GA_ID is set.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function Analytics() {
  if (!GA_ID) return null;

  return (
    <>
      {/* 1) Consent defaults — MUST run before gtag.js. */}
      <Script id="ga-consent-default" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'denied',
            wait_for_update: 500
          });
          // Re-apply a stored prior choice as early as possible.
          try {
            if (localStorage.getItem('ag-consent') === 'granted') {
              gtag('consent', 'update', { analytics_storage: 'granted' });
            }
          } catch (e) {}
        `}
      </Script>

      {/* 2) Load the tag. */}
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />

      {/* 3) Initialise. */}
      <Script id="ga-init" strategy="afterInteractive">
        {`
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}

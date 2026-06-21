import Script from "next/script";

/**
 * Google Analytics (GA4) — privacy-first scaffold.
 *
 * - Renders nothing unless NEXT_PUBLIC_GA_ID is set (drop your G-XXXXXXXXXX here).
 * - Uses Google Consent Mode v2 with **all storage denied by default**, so no
 *   analytics/ads cookies are written until the user opts in. GA stays inert
 *   until consent is granted.
 * - When the cookie consent banner is added, call grantAnalyticsConsent() from
 *   lib/consent.ts on "accept" to flip analytics_storage to "granted".
 *
 * Until then this is dormant even with a token configured — exactly matching the
 * "upcoming cookies & analytics" note in the Privacy Statement.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function Analytics() {
  if (!GA_ID) return null;

  return (
    <>
      {/* Must run before gtag.js: define the queue + deny-by-default consent. */}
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
        `}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}

/**
 * Consent helpers for the cookie banner (Consent Mode v2 – Advanced).
 *
 * The Google tag is loaded by components/Analytics.tsx with all consent defaults
 * set to "denied". These helpers update Consent Mode when the user chooses:
 * Accept → analytics_storage granted, Decline → denied. (Ad signals stay denied
 * – this site uses analytics only.) The banner persists the choice in
 * localStorage ("ag-consent"); the default script re-applies it on next load.
 *
 * Client-only (they touch window.gtag) – call from event handlers in a
 * "use client" component.
 */
declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function updateConsent(analytics: "granted" | "denied") {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("consent", "update", { analytics_storage: analytics });
}

export function grantAnalyticsConsent() {
  updateConsent("granted");
}

export function denyAnalyticsConsent() {
  updateConsent("denied");
}

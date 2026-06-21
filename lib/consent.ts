/**
 * Consent helpers for the (future) cookie banner.
 *
 * Google Analytics is loaded in "denied" Consent Mode v2 by default (see
 * components/Analytics.tsx). When you build the cookie consent banner, call
 * grantAnalyticsConsent() on accept and denyAnalyticsConsent() on reject.
 *
 * These are client-only (they touch window.gtag) — call them from event
 * handlers in a "use client" component.
 */

type ConsentValue = "granted" | "denied";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function updateConsent(analytics: ConsentValue) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("consent", "update", { analytics_storage: analytics });
}

export function grantAnalyticsConsent() {
  updateConsent("granted");
}

export function denyAnalyticsConsent() {
  updateConsent("denied");
}

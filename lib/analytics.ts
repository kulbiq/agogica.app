import posthog from "posthog-js";

/**
 * Product analytics + error tracking (PostHog, EU Cloud) for the browser.
 *
 * Privacy model (decided: "cookieless until consent"):
 * - before a choice, and after Decline: persistence is in memory only - no cookies, no
 *   storage, a fresh anonymous id per page load. Errors, anonymous page views and clicks are sent.
 * - after Accept: normal persistence (returning visitors, funnels) and session replay.
 * The choice is kept in localStorage ("ag-consent"): saveConsent() here, asked by components/CookieConsent.tsx.
 *
 * Everything is a no-op without NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN.
 */
export const POSTHOG_TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
export const CONSENT_KEY = "ag-consent";

/**
 * The banner works like production without PostHog: in development with no token (or anywhere
 * with NEXT_PUBLIC_CONSENT_DEBUG=true, for a preview deploy) the choice is stored and logged.
 */
export const CONSENT_MOCK =
  !POSTHOG_TOKEN && (process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_CONSENT_DEBUG === "true");
/** Whether the site asks at all: analytics is configured, or the mock stands in for it. */
export const CONSENT_ENABLED = Boolean(POSTHOG_TOKEN) || CONSENT_MOCK;

const CONSENT_EVENT = "ag-consent";

/** The stored choice: "granted", "denied", or null before one is made. */
export function storedConsent(): string | null {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null; // storage unavailable (private mode, blocked)
  }
}

/** For useSyncExternalStore: the choice changes here, in another tab, or by "Cookie settings". */
export function subscribeConsent(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The banner's choice: stored, then applied to PostHog. */
export function saveConsent(granted: boolean) {
  try {
    localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
  } catch {
    /* storage unavailable: the choice lasts for this page */
  }
  applyConsent(granted);
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

/** "Cookie settings" in the footer: forget the choice so the banner asks again. */
export function reopenConsent() {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function initAnalytics() {
  if (CONSENT_ENABLED) document.addEventListener("click", trackClick, { capture: true });
  if (!POSTHOG_TOKEN) {
    if (process.env.NODE_ENV === "development") {
      console.error(
        "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured",
      );
    }
    return;
  }
  const granted = storedConsent() === "granted";
  posthog.init(POSTHOG_TOKEN, {
    // Same-origin proxy (next.config.mjs rewrites /ingest to EU Cloud): ad blockers
    // don't drop error reports.
    api_host: "/ingest",
    ui_host: "https://eu.posthog.com",
    defaults: "2026-05-30",
    persistence: granted ? "localStorage+cookie" : "memory",
    person_profiles: "identified_only",
    capture_exceptions: true,
    disable_session_recording: !granted,
    session_recording: { maskAllInputs: true },
    // The PostHog project is shared with other sites; their surveys must not pop up here.
    disable_surveys: true,
  });
}

const DOWNLOAD = /\/releases\/download\/([^/]+)\/([^/?#]+)$|\/samples\/([^/?#]+)$/;

/**
 * Named events for the clicks that matter, so dashboards don't depend on autocapture's element
 * chains: every file download (a release asset or a sample, wherever its link is), every link off
 * the site, and anything marked `data-track="<name>"`. `data-place` on an ancestor says where on
 * the page the click was (hero, download, home).
 */
function clickEvent(el: Element, origin: string): { event: string; props: Record<string, string> } | null {
  const target = el.closest("a[href], [data-track]");
  if (!target) return null;
  const href = target.getAttribute("href") ?? "";
  const place = target.closest("[data-place]")?.getAttribute("data-place") ?? "";
  const file = href.match(DOWNLOAD);
  if (file) {
    const name = file[2] ?? file[3];
    const platform = name.match(/macos|windows|linux/i)?.[0].toLowerCase() ?? "";
    return { event: "download_clicked", props: { file: name, version: file[1] ?? "", platform, place } };
  }
  const cta = target.getAttribute("data-track");
  if (cta) return { event: "cta_clicked", props: { cta, href, place } };
  if (/^https?:/.test(href) && new URL(href).origin !== origin) return { event: "outbound_clicked", props: { href, place } };
  return null;
}

function trackClick(e: MouseEvent) {
  const hit = e.target instanceof Element && clickEvent(e.target, location.origin);
  if (hit) track(hit.event, hit.props);
}

/** Switches persistence and session replay on or off (the mock logs what would happen). */
function applyConsent(granted: boolean) {
  if (CONSENT_MOCK) {
    console.info(`[consent mock] ${granted ? "accepted: localStorage+cookie persistence, session replay on" : "declined: memory persistence, no replay"}`);
    return;
  }
  if (!POSTHOG_TOKEN || !posthog.__loaded) return;
  posthog.set_config({ persistence: granted ? "localStorage+cookie" : "memory" });
  if (granted) posthog.startSessionRecording();
  else posthog.stopSessionRecording();
}

/** A funnel step. Never put personal data (emails, names) in `props`. */
export function track(event: string, props?: Record<string, string | number | boolean>) {
  if (CONSENT_MOCK) console.info(`[analytics mock] ${event}`, props);
  if (POSTHOG_TOKEN && posthog.__loaded) posthog.capture(event, props);
}

export function captureError(error: unknown, props?: Record<string, string>) {
  if (POSTHOG_TOKEN && posthog.__loaded) posthog.captureException(error, props);
}

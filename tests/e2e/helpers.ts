// Shared setup for the end-to-end tests (bun test tests/e2e).
// Needs: `bun run dev` and Google Chrome. Run with `bun run e2e` (one process per file).
import { afterAll, beforeAll, expect } from "bun:test";
import { chromium, type Browser } from "playwright";

export const APP = "http://localhost:3000";

/** One Chrome per test file, closed at the end; pages fail the file on console errors. */
export function chromeSession() {
  const state: { browser: Browser; errors: string[] } = { browser: null!, errors: [] };
  beforeAll(async () => {
    state.browser = await chromium.launch({ channel: "chrome" });
  });
  afterAll(async () => {
    await state.browser.close();
    // The "PostHog token missing" notice is deliberate in dev (lib/analytics.ts).
    expect(state.errors.filter((e) => !/required by PostHog is missing/.test(e))).toEqual([]);
  });
  return {
    get browser() {
      return state.browser;
    },
    async page(options: Parameters<Browser["newContext"]>[0] = {}) {
      const ctx = await state.browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "en-US", ...options });
      const page = await ctx.newPage();
      page.on("console", (m) => {
        // A page that is itself a 404 (the not-found screen) logs its own status; everything else counts.
        if (m.type() === "error" && !(/status of 404/.test(m.text()) && m.location().url === page.url())) state.errors.push(m.text());
      });
      return page;
    },
  };
}

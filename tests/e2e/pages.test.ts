// What everyone sees: public pages and the console in every theme, width and language -
// no horizontal scroll, screenshots in .e2e/ for a look by eye.
import { describe, expect, test } from "bun:test";
import { mkdirSync } from "node:fs";
import { getDictionary } from "@/lib/i18n";
import { APP, chromeSession } from "./helpers";

// The expected copy comes from the dictionaries, so rewording a string never breaks a journey.
const en = getDictionary("en");
const pl = getDictionary("pl");

const chrome = chromeSession();
mkdirSync(".e2e", { recursive: true });
const WIDTHS = [375, 768, 1280, 1920] as const;
const SCHEMES = ["light", "dark"] as const;
const LOCALES = ["en-US", "pl-PL"] as const;
// Every width once, themes and languages spread over them; E2E_FULL_MATRIX=1 takes every combination (a review pass).
const VARIANTS: readonly (readonly [number, "light" | "dark", string])[] = process.env.E2E_FULL_MATRIX
  ? WIDTHS.flatMap((w) => SCHEMES.flatMap((s) => LOCALES.map((l) => [w, s, l] as const)))
  : [
      [375, "dark", "pl-PL"],
      [768, "light", "en-US"],
      [1280, "dark", "en-US"],
      [1920, "light", "pl-PL"],
    ];
describe("layout", () => {
  test("public pages and 404 fit every width, theme and language", async () => {
    for (const path of ["/", "/composer", "/agogica", "/composer/docs/getting-started", "/composer/docs/sound", "/privacy", "/nope"]) {
      for (const [width, colorScheme, locale] of VARIANTS) {
        const page = await chrome.page({ viewport: { width, height: width > 500 ? 900 : 760 }, colorScheme, locale });
        await page.goto(`${APP}${path}`);
        await page.waitForTimeout(path === "/" ? 3200 : 800); // the home intro animation
        // Walk down the page so lazy pictures load before the full-page screenshot.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 500) {
            scrollTo({ top: y, behavior: "instant" });
            await new Promise((r) => setTimeout(r, 80));
          }
          scrollTo({ top: 0, behavior: "instant" });
        });
        await page.waitForLoadState("networkidle");
        const slug = path === "/" ? "home" : path.slice(1).replace(/\?.*$/, "").replace(/\//g, "-");
        const name = `${slug}-${width}-${colorScheme}-${locale.slice(0, 2)}`;
        await page.screenshot({ path: `.e2e/${name}.png`, fullPage: true });
        expect({ name, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) }).toEqual({ name, overflow: false });
        await page.context().close();
      }
    }
  }, VARIANTS.length * 30_000); // the full matrix is 112 page loads
});

describe("download", () => {
  test("/composer has a #download section: downloads with a hero button pointing at it, or the no-release copy", async () => {
    const page = await chrome.page();
    await page.goto(`${APP}/composer`);
    const section = page.locator("section#download");
    // Which one shows flips when the repo goes public.
    if (await section.getByText(en.productPage.downloadFor.replace(" {platform}", "")).count()) {
      expect(await page.locator('a[href="#download"]').count()).toBe(1);
      // A click on a build is counted as a download, named by its file and where it was (dev logs it).
      const logged = page.waitForEvent("console", (m) => m.text().startsWith("[analytics mock] download_clicked"));
      await page.evaluate(() => addEventListener("click", (e) => e.preventDefault())); // stay on the page
      await section.locator('a[href*="/releases/download/"]').first().click({ noWaitAfter: true });
      expect(await (await logged).args()[1].jsonValue()).toMatchObject({ place: "download", version: expect.stringMatching(/^v/) });
    } else expect(await section.getByText(en.productPage.noRelease).count()).toBe(1);
  });
});

describe("docs", () => {
  test("open on the first page, page through in order, and 404 for unknown pages", async () => {
    const page = await chrome.page();
    await page.goto(`${APP}/composer`);
    await page.locator("main").getByRole("link", { name: en.nav.docs, exact: true }).click(); // the hero button (the nav and footer have one too)
    await page.waitForURL(`${APP}/composer/docs/getting-started`);
    await page.locator('article a[href="/composer/docs/the-stage"]').last().click(); // the "Next" pager link
    await page.waitForURL(`${APP}/composer/docs/the-stage`);
    expect((await fetch(`${APP}/composer/docs/nope`)).status).toBe(404);
  });
});

describe("language", () => {
  test("the EN/PL switch changes the copy and <html lang>, and sticks across pages", async () => {
    const page = await chrome.page();
    await page.goto(`${APP}/`);
    await page.getByRole("button", { name: "pl", exact: true }).click();
    await page.getByText(pl.home.h1Line1).waitFor();
    expect(await page.getAttribute("html", "lang")).toBe("pl");
    await page.goto(`${APP}/privacy`);
    await page.getByText(pl.privacy.heading).first().waitFor();
    await page.goto(`${APP}/`);
    await page.getByRole("button", { name: "en", exact: true }).click();
    await page.getByText(en.home.h1Line1).waitFor();
    expect(await page.locator('a[href^="/dashboard"], a[href^="/login"]').count()).toBe(0);
  });
});

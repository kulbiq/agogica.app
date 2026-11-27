/**
 * The Agogica product images (public/products/agogica/hero-{dark,light}.png): two iPhone screenshots
 * of the app in one session, composed by agogica-shot.html on a stage for each site theme.
 *
 *   bun scripts/agogica-shot.ts phone-a.png phone-b.png
 *
 * The screenshots come from the iOS app (agogica repo) on two iPhone 17 Pro simulators, dark
 * appearance, status bar overridden to 9:41, both joined to one session with
 * `xcrun simctl openurl <udid> "agogica://join?code=<code>"`, captured together with
 * `xcrun simctl io <udid> screenshot`. There is no release hook: regenerate by hand.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";

const [a, b] = process.argv.slice(2);
if (!a || !b) throw new Error("Usage: bun scripts/agogica-shot.ts phone-a.png phone-b.png");
const dataUrl = (file: string) => `data:image/png;base64,${readFileSync(file).toString("base64")}`;
const template = readFileSync(resolve(import.meta.dir, "agogica-shot.html"), "utf8")
  .replace("PHONE_A", dataUrl(a))
  .replace("PHONE_B", dataUrl(b));

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 2 });
for (const theme of ["dark", "light"]) {
  const out = resolve(import.meta.dir, `../public/products/agogica/hero-${theme}.png`);
  await page.setContent(template.replace("THEME", theme));
  await page.screenshot({ path: out });
  console.log(out);
}
await browser.close();

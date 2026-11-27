/**
 * The Composer product images (public/products/composer/<name>-{dark,light}.png), made from the
 * plugin's current editor in each theme: agogica-composer's UI runs with its dev mock in Chrome,
 * which seats an orchestra (ui/src/devMock.ts). `hero` is tilted over a stage floor
 * (composer-shot.html); the others are the editor straight on.
 *
 *   bun run shot:composer            # COMPOSER_DIR defaults to ../agogica-composer
 *   bun run shot:composer room-3d    # only the named shots
 *
 * Run it after a Composer release that changes the editor; commit the images here. The docs
 * pictures (docs-*, with red frames) are used as ![caption](shot:docs-..) in Markdown.
 */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Locator, type Page } from "playwright";

const composer = resolve(process.env.COMPOSER_DIR ?? "../agogica-composer");
const out = (name: string, theme: string) => resolve(import.meta.dir, `../public/products/composer/${name}-${theme}.png`);
const port = 5199;
const ui = `http://localhost:${port}`;

const MAP = 'canvas[aria-label^="Stage map"]';

/** A call through the mock's bridge, as the editor's own edits go. */
const invoke = (page: Page, name: string, ...params: unknown[]) =>
  page.evaluate(
    ([n, p]) =>
      (window as unknown as { __JUCE__: { postMessage(m: string): void } }).__JUCE__.postMessage(
        JSON.stringify({ eventId: "__juce__invoke", payload: { name: n, params: p, resultId: 1e6 + Math.floor(performance.now()) } }),
      ),
    [name, params] as const,
  );

/**
 * Red frames for the docs pictures, drawn around real elements just before the capture, so they
 * follow the editor when it changes. A locator is framed alone; a list is framed as one box; with
 * `across`, the box spans that element's width (whole rows of a list).
 */
type Mark = Locator | Locator[] | { rows: Locator[]; across: Locator };
const FRAME = "#e5383b";

async function drawMarks(page: Page, marks: Mark[]) {
  const box = async (l: Locator) => {
    const b = await l.first().boundingBox();
    if (!b) throw new Error(`Nothing to frame: ${l}`);
    return b;
  };
  const rects = [];
  for (const m of marks) {
    const items = Array.isArray(m) ? m : "rows" in m ? m.rows : [m];
    const bs = await Promise.all(items.map(box));
    const y = Math.min(...bs.map((b) => b.y));
    const btm = Math.max(...bs.map((b) => b.y + b.height));
    let x = Math.min(...bs.map((b) => b.x));
    let r = Math.max(...bs.map((b) => b.x + b.width));
    if (!Array.isArray(m) && "rows" in m) {
      const a = await box(m.across);
      [x, r] = [a.x + 4, a.x + a.width - 4];
    }
    rects.push({ x, y, w: r - x, h: btm - y });
  }
  await page.evaluate(
    ({ rects, color }) => {
      for (const { x, y, w, h } of rects) {
        const pad = 5;
        const d = document.createElement("div");
        const left = Math.max(2, x - pad), top = Math.max(2, y - pad);
        Object.assign(d.style, {
          position: "fixed", zIndex: "2147483647", pointerEvents: "none", boxSizing: "border-box",
          left: `${left}px`, top: `${top}px`,
          width: `${Math.min(innerWidth - 2 - left, w + pad * 2 - (left - (x - pad)))}px`,
          height: `${Math.min(innerHeight - 2 - top, h + pad * 2 - (top - (y - pad)))}px`,
          border: `2px solid ${color}`, borderRadius: "6px", boxShadow: `0 0 0 3px ${color}33`,
        });
        document.body.append(d);
      }
    },
    { rects, color: FRAME },
  );
}

/**
 * One row per image. `query` picks the mock's state (see devMock.ts; `still` freezes the meters),
 * `waitFor` says the state is on screen, `then` does what no query switch does.
 * The Tracker is not in any release, so every shot stays in Stereo (no tracking chip).
 */
type Shot = { name: string; query: string; waitFor: string; framed?: boolean; then?: (page: Page) => Promise<unknown>; mark?: (page: Page) => Mark[] };
const SHOTS: Shot[] = [
  { name: "hero", query: "still&allnames", waitFor: MAP, framed: true },
  { name: "room-3d", query: "still&3d", waitFor: 'canvas[aria-label^="The room"]', then: (p) => p.waitForTimeout(2500) }, // the camera's way down
  { name: "azimuth", query: "still&azimuth", waitFor: MAP, then: (p) => p.locator("aside").getByText("Violin I", { exact: true }).click() },
  { name: "edit-player", query: "still&edit", waitFor: '[role=dialog][aria-label="Edit player"]' },
  {
    // Scene B: the same players in a ring around the listener, near and far in turn.
    name: "scenes-b",
    query: "still&allnames",
    waitFor: MAP,
    then: async (p) => {
      await invoke(p, "setScene", "B");
      const ids = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12]; // one track per player (8 and 13 follow 7 and 12)
      for (const [i, id] of ids.entries()) {
        const a = (i / ids.length) * 2 * Math.PI;
        const r = i % 2 ? 7.5 : 5;
        for (const [param, v] of [["playerX", Math.sin(a) * r], ["playerY", Math.cos(a) * r]] as const)
          for (const phase of ["begin", "change", "end"]) // one gesture per write, as hosts record automation
            await invoke(p, "edit", { phase, target: id, param, value: Math.round(v * 100) / 100 });
      }
    },
  },
  {
    name: "audience",
    query: "still&room=30",
    waitFor: MAP,
    then: async (p) => {
      await p.getByRole("button", { name: "Audience", exact: true }).click();
      await p.getByRole("radio", { name: "Paint" }).click();
    },
  },
];

/** The docs pictures (content/docs/composer, `![..](shot:docs-..)`): the editor straight on, with red frames. */
const aside = (p: Page) => p.locator("aside");
const productShot = (name: string) => SHOTS.find((x) => x.name === name)!;
SHOTS.push(
  {
    name: "docs-editor",
    query: "still&allnames",
    waitFor: MAP,
    mark: (p) => [p.getByRole("radio", { name: "Grid" }), { rows: [aside(p).getByText("This track")], across: aside(p) }],
  },
  {
    name: "docs-players",
    query: "still",
    waitFor: MAP,
    then: (p) => p.getByRole("button", { name: "Tracks of Horns" }).click(),
    mark: (p) => [{ rows: [aside(p).getByText("Horns", { exact: true }), aside(p).getByText("Horn 2", { exact: true })], across: aside(p) }],
  },
  {
    // The foot as a VST3 instance in Live shows it, instead of the mock's "Browser · Mock".
    name: "docs-settings",
    query: "still&settings",
    waitFor: "[role=dialog][aria-label=Settings]",
    then: (p) => p.getByText(/ · Browser · Mock$/).evaluate((el) => (el.textContent = el.textContent!.replace("Browser · Mock", "VST3 · Ableton Live"))),
    mark: (p) => [p.getByRole("button", { name: "Settings" }), p.locator("[role=dialog][aria-label=Settings]")],
  },
  {
    name: "docs-already-open",
    query: "still&elsewhere",
    waitFor: "text=Open here anyway",
    mark: (p) => [p.getByRole("button", { name: "Open here anyway" })],
  },
  { ...productShot("room-3d"), name: "docs-room-3d", mark: (p) => [p.getByRole("radio", { name: "3D" })] },
  { ...productShot("scenes-b"), name: "docs-scenes-b", mark: (p) => [p.locator("header").getByRole("radio", { name: "B", exact: true })] },
);

const only = process.argv.slice(2);
const shots = only.length ? SHOTS.filter((s) => only.includes(s.name)) : SHOTS;
if (shots.length < only.length) throw new Error(`Unknown shot; there are: ${SHOTS.map((s) => s.name).join(", ")}`);

// The dev server: the mock backend (ui/src/devMock.ts) only runs in Vite's dev mode.
const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort"], { cwd: `${composer}/ui`, stdio: "ignore" });
try {
  for (let i = 0; ; i++) {
    if (await fetch(ui).then((r) => r.ok, () => false)) break;
    if (i === 60) throw new Error(`Composer's UI did not start in ${composer}/ui (npm install there?)`);
    await Bun.sleep(500);
  }

  const browser = await chromium.launch({ channel: "chrome" });
  const template = readFileSync(resolve(import.meta.dir, "composer-shot.html"), "utf8");
  for (const shot of shots) {
    for (const theme of ["dark", "light"] as const) {
      // A new context each time: the mock's query switches write map preferences to localStorage.
      // The hero shows the whole editor; feature pictures show it in a smaller window at a higher
      // density, so its controls are larger in the frame. Every image comes out 2400x1500.
      const [width, height, scale] = shot.framed ? [1200, 750, 2] : [960, 600, 2.5];
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: theme });
      const page = await context.newPage();
      await page.goto(`${ui}/?${shot.query}`);
      await page.waitForSelector(shot.waitFor);
      // Without WebGL the editor says so in place of the map; that must never become a product image.
      if (await page.getByText("The map can't be drawn").count()) throw new Error("Chrome gave the page no WebGL");
      await shot.then?.(page);
      await page.waitForTimeout(1000); // the stage settles
      if (shot.mark) await drawMarks(page, shot.mark(page));
      if (shot.framed) {
        const editor = (await page.screenshot()).toString("base64");
        await page.setContent(template.replace("THEME", theme).replace("EDITOR", `data:image/png;base64,${editor}`));
        await page.waitForTimeout(300);
      }
      await page.screenshot({ path: out(shot.name, theme) });
      console.log(out(shot.name, theme));
      await context.close();
    }
  }
  await browser.close();
} finally {
  vite.kill();
}

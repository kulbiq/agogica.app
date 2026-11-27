# Agogica Platform

The public website for Agogica, in one repository: the landing page, product pages for
**Agogica** - the ensemble app - and **Agogica Composer**, the product docs and the privacy
statement. It is stateless: no database, no sign-in, no user data. The products themselves live
in their own repos, which also build and publish their installers (GitHub Releases).

**Names:** *Agogica* is the brand and its flagship ensemble app (later also on phones);
*Agogica Composer* is the DAW plugin ("Composer" alone only where the context is clear, like
the header navigation).

> Agogica is a cross-platform network for synchronizing time and *agogics* in
> ensemble music. It connects musicians' own devices (BYOD) into one real-time
> mesh, combining mathematical timing precision with human performance freedom.

---

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict).
- **CSS Modules** for component styles; **CSS custom properties** in
  `app/globals.css` for design tokens.
- **`next/font/google`** for typography (no `<link>` font tags – avoids layout
  shift, keeps the three families self-hosted at build time).
- No UI framework / Tailwind. Plain CSS by design.

## Commands

```bash
bun install             # install deps (Bun is the package manager – no npm lockfile)
bun run dev             # local dev server (http://localhost:3000)
bun run build           # production build (run before declaring a change done)
bun run start           # serve the production build
bun run lint            # eslint (flat config in eslint.config.mjs)
bun run test            # unit tests (tests/unit, bun:test - no browser, no network)
bun run e2e             # end-to-end (needs bun run dev + Chrome; no database or env file)
```

## Project structure

```
app/
  layout.tsx          Root layout – fonts, <html lang>, <CookieConsent/>, font CSS vars
  globals.css         Design tokens (:root) + dark theme + smooth-scroll + ag-blink keyframe
  page.tsx            Home: <HomeHero/> + <ProductShowcase/> + <SiteFooter/>
  composer/, agogica/ Product pages – two-liners calling lib/productPage.tsx
  composer/docs/      Product docs (Markdown from content/docs/composer, lib/docs.ts)
  privacy/page.tsx    Localized Privacy Statement page (/privacy)
components/
  HomeHero.tsx               Client – split-screen hero, canvas + intro wiring, product CTAs
  HomeHero.module.css        Hero layout/styles (values mirror the Standby design 1:1)
  standbyScene.ts            Canvas ambient animation + intro reveal (rAF loop)
  ProductShowcase.tsx        Home: alternating product blocks (Composer first), headed by what the product does
  ProductPage.tsx            Product page: hero (headline + picture), features (rows with pictures), DAWs, download + requirements
  ProductMeta.tsx            The label row over a product headline: NAME · KIND + status chip
  SiteHeader.tsx / SiteFooter.tsx   Shared chrome: nav bar (products, Docs, GitHub, theme, EN/PL, Get Composer) and column footer
  ProductShot.tsx            16:10 screenshot frame with a placeholder
  Site.module.css            Shared styles: sections, buttons, chips, header/footer
  LanguageSwitch.tsx         EN/PL toggle → setLocale server action
  PrivacyScreen.tsx          Privacy page UI (server component) + .module.css
  DocsScreen.tsx             Docs layout: page list, article, previous/next
  CookieConsent.tsx          Analytics consent banner
lib/
  i18n.ts             Locale type, dictionaries (en/pl), detectLocale(), getDictionary()
  locale.ts           getLocale() – ag-locale cookie, else Accept-Language (server)
  setLocale.ts        Server action behind the EN/PL switch
  analytics.ts        PostHog in the browser: initAnalytics(), applyConsent(), track(), captureError()
  telemetry.ts        PostHog on the server: serverError()
  site.ts             SITE_NAME, CONTACT_EMAIL constants
  products.ts         PRODUCTS (status + GitHub repo per slug), ProductSlug, PRODUCT_ASSETS (screenshot, feature pictures, DAWs)
  releases.ts         getLatestRelease() + releaseFromGithub() – the GitHub release → page mapping
  productPage.tsx     Data loading + metadata for the product routes
  docs.ts             listDocs() / getDoc() – Markdown product docs (marked)
scripts/composer-shot.* Composer's product images from its current editor: a table of named shots (bun run shot:composer [name...])
scripts/agogica-shot.*  Agogica's product image: two simulator screenshots in one session (steps in the script)
content/docs/<product>/  User docs: NN-slug.en.md + NN-slug.pl.md (order = NN, title = first # heading); ![Caption](shot:docs-name) shows a docs picture: docs-* shots in scripts/composer-shot.ts carry red frames (`mark`), drawn around the real UI elements at capture time so they follow the editor
public/samples/          Sample projects linked from the docs (Holst's Mars for MuseScore, OpenScore CC0, Composer on all 64 tracks)
tests/unit/            Unit tests of pure logic (bun run test, ~0.1 s)
tests/e2e/             End-to-end journeys: pages (bun run e2e)
standby-landing-page-redesign/   Original Claude Design handoff bundle (reference only)
```

`standby-landing-page-redesign/` is the **source design** exported from Claude
Design (`claude.ai/design`). It is a prototype, not production code – treat it as
the visual spec. Do not import from it or ship it.

---

## Design system

The visual language is a **cool slate monochrome** carried by three typefaces,
with a **single warm accent reserved exclusively for the live pulse** – the
moment of synchronization. The accent never appears on chrome, type, or borders.

### Color

| Token              | Hex       | Role                                    |
| ------------------ | --------- | --------------------------------------- |
| `--paper`          | `#F1F5F9` | Paper White – surface / canvas bg       |
| `--ink`            | `#0F172A` | Ink Black – type / primary              |
| `--ink-light`      | `#334155` | Ink Light – body copy                   |
| `--ink-lighter`    | `#64748B` | Ink Lighter – labels / meta / footer    |
| `--ink-faint`      | `#94A3B8` | Ink Faint – secondary canvas tags       |
| `--surface`        | `#FFFFFF` | Card / input surface                    |
| `--signal-amber`   | `#C2772E` | **Signal Amber – live pulse only**      |
| `--pulse-cyan`     | `#2E8B9E` | Alternate signal temperature            |
| `--levare-coral`   | `#C25B47` | Alternate signal temperature            |

Hairlines: `--line` `rgba(15,23,42,.10)`, `--line-strong` `rgba(15,23,42,.20)`,
`--line-input` `rgba(15,23,42,.18)`.

> **Accent rule:** Signal Amber (or an alternate temperature) is only ever used
> on the animated pulse/synchronization moment. On the Standby screen the ambient
> animation runs `accent: false`, so even the pulse is ink – the warm accent is
> held in reserve. Keep it that way unless a design explicitly calls for it.

### Typography (`next/font` → CSS vars)

| Family           | CSS var               | Use                                            |
| ---------------- | --------------------- | ---------------------------------------------- |
| Space Grotesk    | `--font-display`      | Display / headlines. Weights 500/600/700, tracking −0.025em |
| Hanken Grotesk   | `--font-body`         | Body copy – humanist sans, high legibility |
| JetBrains Mono   | `--font-mono`         | Labels · data · protocol. UPPERCASE, tracking 0.14–0.20em |

Type scale: home hero H1 64 (follows its column below 1440px wide; mobile 48 / 38) · Lead 20 italic · Body 16 · Label 11.
Page headings are fluid tokens in `app/globals.css` (`--text-h1` 30-48, `--text-h2` 30-44, `--text-h3` 22-30), used through
`.h1` / `.h2` / `.h3` in `Site.module.css`; section padding and page gutter are `--space-section` and `--gutter`.
Layout breakpoints: 880 (the header folds to two rows too) and 560.

**Headlines say what the product does.** A product's `tagline` is its headline (the `h1` on its page, the `h3` of its home
block); the product name sits above it in the label row (`ProductMeta`). Every section opens with a real heading, never a chip alone.

### Spacing, radius & motion

- **Spacing:** 4px base; common steps 8 / 16 / 24 / 46 / 80.
- **Radius (hard, mechanical):** inputs `2px`, chips `3px`, **buttons `0px`**.
- **Motion – "breathes rather than ticks":** oscillation eases at the extremes
  (the *levare*) so every loop anticipates a beat that never arrives in standby.
  - `breath(t,T) = (1 − cos(2π·t/T)) / 2`, with `T ≈ 2.4–5.5s`
  - pointer follows its target with `ease 0.06`
  - pulse dot: `2.4s` blink, ease-in-out (the `ag-blink` keyframe)
  - All canvas motion is driven by one `requestAnimationFrame` loop and
    self-eased inline – **no CSS transitions/WAAPI on the canvas** (the original
    design runtime stalled them; we keep the pattern so timing stays identical).

### Page motion

One vocabulary in `globals.css`: `.enter` / `.enter-right` for the first screen on load,
`.reveal` / `.reveal-left` / `.reveal-right` for parts arriving on scroll (scroll-driven
`animation-timeline: view()`, no script). Nothing travels under `prefers-reduced-motion`.

### Hero canvas

`standbyScene.ts` ships four ambient concepts, switchable via config:
`"Ictus Rings"` (default), `"Levare Pendulum"`, `"Pulse Network"`,
`"Breathing Wave"`. It also runs the **intro reveal** on desktop (>880px): the
copy fades up over ~1s, then the right panel narrows 100%→50% to uncover the
canvas. Below 880px the canvas becomes a faint decorative backdrop.

---

## Theming (light / dark)

The theme follows the OS/browser colour scheme (`prefers-color-scheme`) until the visitor picks one with
the header's toggle (`components/ThemeToggle.tsx`): the choice is `localStorage["ag-theme"]` and
`<html data-theme>`, set before paint by `HEAD_SCRIPT` (`lib/headScript.ts`, a plain module: a constant exported from a "use client" file reaches the server as a stub). Never write
`@media (prefers-color-scheme)` in a component: add a token to both dark blocks in `globals.css`
(e.g. `--icon-filter`, `--show-light`/`--show-dark`, which pick a picture's theme variant). The dark theme is defined entirely as token overrides
in `app/globals.css` (`@media (prefers-color-scheme: dark)`); the slate inverts
(deep-slate paper, light-slate ink) and `color-scheme: light dark` lets native
controls follow. The **accent stays unchanged** across themes.

The canvas can't read CSS classes, so its stroke/fill colour comes from the
`--ink-rgb` triplet token. `standbyScene.ts` reads it via `getComputedStyle` and
refreshes on the `prefers-color-scheme` `change` event and the toggle's `ag-theme` event, so the animation tracks
the theme live. When adding canvas drawing, use that `INK` value – don't hardcode
`15,23,42`.

## Internationalization (i18n)

Supported locales: **English (default)** and **Polish**. Every page resolves the
locale **server-side** with `getLocale()` (`lib/locale.ts`): the `ag-locale` cookie
(set by the EN/PL switch, `components/LanguageSwitch.tsx` → `setLocale` server
action) wins, else the `Accept-Language` header (`detectLocale` in `lib/i18n.ts`,
honouring `q=` quality ordering). `app/layout.tsx` uses it for `<html lang>`, pages
for their dictionary. Rendering server-side means the correct copy is in the first
paint – no flash. Reading cookies/headers makes routes dynamic (`ƒ`), as expected.

The home hero's top row (the EN/PL switch) stays hidden until the intro
ends: on desktop `standbyScene.ts` sets `data-intro-done` on the right panel once it
settles; on mobile a CSS delay follows the copy's fade.

- All user-facing copy lives in `lib/i18n.ts` – **never hardcode strings** in
  components. Product copy is `dict.products.<slug>` (marked DRAFT until reviewed). Add a key to the `Dictionary` interface and fill it in
  both `en` and `pl` (TypeScript enforces completeness).
- To add a locale: extend the `Locale` union, add its dictionary, and add its
  base tag to `detectLocale`. Anything unmatched falls back to English.

## Products & releases

- `lib/products.ts` is the only product registry: `PRODUCTS` (status `beta | soon | available` +
  GitHub `owner/repo` per slug) and `PRODUCT_ASSETS` (screenshot, DAW list). Names and copy are
  `dict.products.<slug>` in `lib/i18n.ts` (marked DRAFT until reviewed).
- **Releases come from GitHub.** `getLatestRelease(slug)` (`lib/releases.ts`) reads
  `https://api.github.com/repos/<repo>/releases/latest` (the answer, "no release" included, is cached 5 minutes with `unstable_cache`;
  optional `GITHUB_TOKEN` raises the rate limit); `releaseFromGithub(json)` maps it. A private repo
  or one without a release gives 404, and the page shows "The first release is on its way".
- **Asset naming rule = the contract with the product repos:** an asset belongs to a platform when
  its file name contains `macos`, `windows` or `linux` (case-insensitive); when several match, an
  installer (.pkg, .dmg, .exe, .msi) wins, and checksums/signatures beside it (`.sha256`, `.sig`, ...) are
  skipped. A new release reaches the site within 5 minutes by itself; CI never has to bump links.
  In development (or with `RELEASE_MOCK=true`) a product without a release gets a mock one, marked
  "Mock" on the page, so the download UI can be seen. GitHub's "latest" skips drafts and prereleases; while a repo
  has only pre-releases (a first beta), the newest published one is used instead (`releaseFromList`), so test
  builds go out as prereleases and never reach the site; public betas are normal releases.
  Keep this rule in `releaseFromGithub` only, and its unit test (`tests/unit/releases.test.ts`) in step.
- **Product pages:** download buttons are `DownloadButtons` (hero, download section, home band): the
  visitor's build as the main button; if the release has none for their platform yet, "macOS · soon"
  plus the other builds (`downloadChoice`). Once a release exists, the hero button downloads the visitor's platform
  (`detectPlatform`: the Sec-CH-UA-Platform hint or the User-Agent, read on the server, so no
  flicker; phones get the first asset), with "Other platforms" jumping to `#download`. That section
  lists every platform as a chip (available or "· soon") and one button per asset, the visitor's first.
  Features with pictures are a `FeatureTour` (list + large picture, advancing every 6.5 s; the
  progress bar's animation is the timer; hover, focus and the pause button stop it). Version and date come from that one release. There is no installer app and no update check: users download the installer and
  run it, and download the newer one to update.
- Composer's images (`public/products/composer/<shot>-{dark,light}.png`, one per site theme) are
  generated, not drawn: `bun run shot:composer` runs agogica-composer's UI with its
  dev mock in Chrome (which seats an orchestra) and captures every shot in the script's table;
  `hero` is tilted over a stage floor (`scripts/composer-shot.html`), the rest are straight on.
  `PRODUCT_ASSETS.composer.featureShots` pairs one shot with each entry of `products.composer.features`,
  in order. Show only what a release contains: the Tracker is not released, so shots stay in Stereo.
  After regenerating, delete `.next/cache/images` (the optimizer caches by URL).
- **Docs** live here, not in the product repos: `content/docs/<product>/NN-slug.<en|pl>.md`.
  English is the reference (a page exists when its `.en.md` does; Polish falls back to it).
  Quote the product's UI labels as they appear (Composer's UI is English).
  A product gets a Docs button once it has pages; add its route like `app/composer/docs` and
  list it in `outputFileTracingIncludes` (`next.config.mjs`) so Vercel ships the files.

## Testing

- **Tests are a pyramid - keep them minimal.** Pure logic (locales, the GitHub release mapping)
  is unit-tested in `tests/unit`; `tests/e2e` has one file per journey (one `bun test` process
  each) that checks the wiring through the real site (layout at every width, theme and language,
  docs, language switch, the download section), not the logic again. Merge a new case into an
  existing test when it checks the same behaviour; add an e2e test only for a new journey.
- E2E needs only `bun run dev` and Chrome. Its download check accepts both "first release is on
  its way" and "Download for ..." links, because the answer depends on the product repos.


## Privacy page & Analytics

- **`/privacy`** ([app/privacy/page.tsx](app/privacy/page.tsx) → `PrivacyScreen`)
  is a localized Privacy Statement, styled to match the Standby aesthetic with a
  smooth staggered fade-up (respects `prefers-reduced-motion`). Copy lives under
  `dict.privacy` in `lib/i18n.ts`. Linked from the footer; Contact is a `mailto:`
  to `CONTACT_EMAIL`.
- **PostHog (EU Cloud)** - error tracking, web analytics, session replay; Google
  Analytics was removed (2026-10-02). Everything is a no-op without
  `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` (dev logs a loud console error).
  - Browser: `instrumentation-client.ts` -> `lib/analytics.ts` (`initAnalytics`, `applyConsent`,
    `track`, `captureError`); exception autocapture on; `app/global-error.tsx` reports root
    crashes. Requests go through `/ingest` (rewrite in `next.config.mjs`) so ad blockers don't
    drop error reports. Surveys are off: the PostHog project is shared with other sites (the
    "Agogica" dashboard filters this site by `$host`).
  - **Click tracking:** one capturing listener (`clickEvent` in `lib/analytics.ts`) sends
    `download_clicked` for any link to a release asset or a `/samples/` file (file, version,
    platform), `outbound_clicked` for links off the site, and `cta_clicked` for anything marked
    `data-track="<name>"`; `data-place` on an ancestor names the spot (hero, download, header...).
    Mark a new important button with `data-track`; downloads need nothing. Dev logs them as `[analytics mock]`.
  - **Consent model: cookieless until Accept.** Before a choice and after Decline, persistence
    is `memory` (no cookies/storage, fresh anonymous id per page load: errors, anonymous page
    views and clicks only). Accept switches to `localStorage+cookie` and starts session replay (inputs
    masked). The stored choice is applied when PostHog starts.
  - Server: `lib/telemetry.ts` (`serverError`, posthog-node, sent after the response via
    `after()`); `instrumentation.ts` `onRequestError` reports unhandled errors. Use `serverError`
    instead of `console.error` in server code (it logs too). Never put emails or names in properties.
  - The only cookie the site sets is `ag-locale`; the consent choice lives in localStorage.
- **Cookie consent banner** (`components/CookieConsent.tsx`, root layout). Localized
  (`dict.consent`), slate-styled, fixed to the bottom; Accept/Decline -> `saveConsent()`, the
  choice persists in `localStorage["ag-consent"]`. Shows while no choice is stored, when the PostHog
  token is set. Without a token in development (or with `NEXT_PUBLIC_CONSENT_DEBUG=true`, e.g. a
  preview deploy) it is a working mock (`CONSENT_MOCK`): same flow, a "Mock" marker, the choice
  logged with `console.info` instead of sent to PostHog. The footer's "Cookie settings"
  (`CookieSettingsLink`) forgets the choice so the banner asks again.

## Conventions & rules

- **Match the design exactly.** Dimensions, colors, and spacing come from the
  handoff bundle. When in doubt, read the source HTML/CSS in
  `standby-landing-page-redesign/project/` rather than guessing.
- **Use the tokens.** Reference `--ink`, `--paper`, `--font-*`, `--radius-*` etc.
  Do not hardcode hex values or font names in component CSS.
- **Keep the accent sacred** – warm color only on the live pulse (see above).
- **Client vs server:** keep interactivity (`HomeHero`, the canvas, forms) in
  client components; keep `page.tsx`/`layout.tsx` server components.
- **CSS Modules** per component; global tokens/keyframes live in `globals.css`.
- Run `bun run build` and `bun run lint` before considering a change complete.

## Brand glossary

- **BYOD** – musicians use their own phones/tablets as nodes in the network.
- **Levare / Anticipation** – the breath before the downbeat; the upbeat phase.
- **Ictus** – the precise point of strike / pulse.
- **Agogics** – flexible, organic shaping of tempo (vs. rigid machine counting).
- **Ghost-UI** – peripheral visual tempo interface (pendulums/sliders), in dev.

## Audience tiers

Free (soloists / small chambers) · Ensemble Pro (quartets, new-music groups) ·
Enterprise (philharmonics, opera houses, festivals, academies).

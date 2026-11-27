# Agogica Platform

The public website for **Agogica**: the landing page, product pages for **Agogica** (the ensemble app) and **Agogica Composer** (the DAW plugin), the product docs and the privacy statement.
The site is stateless: no database, no sign-in, no user data.

> Agogica is a cross-platform, real-time network for synchronizing time and
> *agogics* in ensemble music – connecting musicians' own devices (BYOD) into one
> mesh, bridging mathematical timing precision with human artistic expression.

---

## Tech stack

- **Next.js (App Router)** · **React 19** · **TypeScript** (strict)
- **CSS Modules** + CSS custom-property design tokens (`app/globals.css`)
- **`next/font`** for typography (Space Grotesk · Hanken Grotesk · JetBrains Mono)
- Auto **light/dark theme** (`prefers-color-scheme`) and **i18n** (EN/PL: an EN|PL
  switch, else detected from `Accept-Language`)
- Hosted on **Vercel** (`main` → agogica.app, `staging` → staging.agogica.app)

## Getting started

```bash
bun install
bun run dev      # http://localhost:3000
```

Other scripts: `bun run build`, `bun run start`, `bun run lint`, `bun run test` (unit tests), `bun run e2e`.
`bun run e2e` needs only a running site (`bun run dev`) and Google Chrome.
GitHub Actions (`.github/workflows/check.yml`) runs lint, the unit tests and the build on every push and pull request.

> Project conventions, the design system (colors, type, motion), and per-feature
> notes live in [CLAUDE.md](CLAUDE.md).

## Environment variables

All of them are optional.
See [`.env.example`](.env.example) for the annotated list.
Local values go in `.env.local` (gitignored).
`NEXT_PUBLIC_*` values are baked in at build time - redeploy after changing them.

| Variable | Purpose |
| --- | --- |
| `GITHUB_TOKEN` | Raises GitHub's API rate limit for the release lookup (see [Releases](#releases)) |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | PostHog EU project token: errors, analytics, replay (off when blank) |
| `POSTHOG_HOST` | PostHog host for server events (default `https://eu.i.posthog.com`) |
| `NEXT_PUBLIC_CONSENT_DEBUG` | `true` force-shows the cookie banner |

---

## Products & releases

- `lib/products.ts` is the only product registry: `PRODUCTS` holds each slug's status (`available | beta | soon`) and its GitHub `owner/repo`; `PRODUCT_ASSETS` holds the page assets (screenshot, DAW list).
- Names and marketing copy live in `lib/i18n.ts` under `products.<slug>`.
- To add a product: an entry in `PRODUCTS` and `PRODUCT_ASSETS`, its copy in both languages, and a two-line route like `app/composer/page.tsx`.

**Screenshots:** drop images into `public/products/<slug>/` and set `screenshot` in `lib/products.ts` (16:10 works best).
Until then a "screenshots coming soon" frame shows.

## Releases

Downloads come from **GitHub Releases**.
Each product repo builds and publishes its own installers; this site only links to them.
`getLatestRelease(slug)` in `lib/releases.ts` reads `https://api.github.com/repos/<repo>/releases/latest` and shows the version, the date and one download per platform on the product page.

- **Asset naming rule** (the contract with the product repos): an asset belongs to a platform when its file name contains `macos`, `windows` or `linux` (case-insensitive).
  When several match, an installer (`.pkg`, `.dmg`, `.exe`, `.msi`) wins.
- **Drafts are hidden; pre-releases count only while there is no full release**: the site asks GitHub for the latest full release, and only when there is none takes the newest pre-release (a first beta). Once a full release exists, later pre-releases (test builds) never reach the site.
  A public beta is a normal release.
- **No release yet**: a private repo or a repo without a release answers 404, and the product page shows "The first release is on its way".
- **Cache**: responses are cached for 5 minutes, so a new release shows up on the site within that time.
- **`GITHUB_TOKEN`** is optional and only raises the rate limit.

## Docs

User docs are Markdown in [`content/docs/`](content/docs/) - one folder per product, one file per page and language (`01-getting-started.en.md`, `01-getting-started.pl.md`), rendered at `/<product>/docs`.
Edit or add a file; the page list, order and titles follow from the files.

## Analytics & cookie consent

- **PostHog (EU Cloud)**: error tracking (browser and server), web analytics and session replay.
  Off unless `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` is set.
  Cookieless until the banner's Accept (in-memory persistence: errors and anonymous page views only).
  Accept turns on cookies and session replay (inputs masked).
  Browser traffic goes through `/ingest` on our domain.
- The **cookie consent banner** (`components/CookieConsent.tsx`) drives consent; the choice is kept in `localStorage`.
  In development without a PostHog token it works as a mock (it logs the choice); "Cookie settings" in the footer asks again.
- The only cookie the site sets is `ag-locale` (the EN/PL choice).

See [CLAUDE.md](CLAUDE.md) for the full design system and feature details.

## Project structure

```
app/            routes: /, /composer, /agogica, /composer/docs, /privacy
components/     HomeHero, ProductShowcase, ProductPage, SiteHeader/Footer, ProductShot,
                LanguageSwitch, DocsScreen, PrivacyScreen, CookieConsent
lib/            i18n, locale, products, releases, productPage, docs, analytics, telemetry, site
content/docs/   product docs (Markdown, per language)
scripts/        product image generators (composer-shot, agogica-shot)
tests/          unit/ (bun run test) and e2e/ journeys (bun run e2e)
standby-landing-page-redesign/   original Claude Design handoff (reference only)
```

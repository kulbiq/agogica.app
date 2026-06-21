# Agogica — App

A high-fidelity synchronization platform for ensemble music performance. This
repository hosts the **Agogica web app**, starting with the **Standby / waitlist
landing page**.

> Agogica is a cross-platform network for synchronizing time and *agogics* in
> ensemble music. It connects musicians' own devices (BYOD) into one real-time
> mesh, combining mathematical timing precision with human performance freedom.

---

## Tech stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript** (strict).
- **CSS Modules** for component styles; **CSS custom properties** in
  `app/globals.css` for design tokens.
- **`next/font/google`** for typography (no `<link>` font tags — avoids layout
  shift, keeps the three families self-hosted at build time).
- No UI framework / Tailwind. Plain CSS by design.

## Commands

```bash
npm install      # install deps
npm run dev      # local dev server (http://localhost:3000)
npm run build    # production build (run before declaring a change done)
npm run start    # serve the production build
npm run lint     # eslint via next lint
```

## Project structure

```
app/
  layout.tsx          Root layout — fonts, <html lang>, <Analytics/>, font CSS vars
  globals.css         Design tokens (:root) + dark theme + smooth-scroll + ag-blink keyframe
  page.tsx            Detects locale, renders <StandbyScreen dict=… locale=…/>
  privacy/page.tsx    Localized Privacy Statement page (/privacy)
  api/waitlist/route.ts   POST endpoint — validates email, appends to Sheet, emails notice
components/
  StandbyScreen.tsx          Client component — markup, form state, intro wiring
  StandbyScreen.module.css   All Standby layout/styles (values mirror the design 1:1)
  standbyScene.ts            Canvas ambient animation + intro reveal (rAF loop)
  PrivacyScreen.tsx          Privacy page UI (server component) + .module.css
  Analytics.tsx              GA4 scaffold — Consent Mode v2, gated on NEXT_PUBLIC_GA_ID
lib/
  i18n.ts             Locale type, dictionaries (en/pl), detectLocale(), getDictionary()
  google.ts           Sheets via OAuth user account: appendWaitlistRow()
  mailer.ts           SMTP (nodemailer): sendNotificationEmail(), sendWelcomeEmail()
  emailTemplates.ts   Styled HTML welcome email (en/pl), matches the site design
  consent.ts          grant/denyAnalyticsConsent() — for the future cookie banner
  site.ts             SITE_NAME, CONTACT_EMAIL constants
standby-landing-page-redesign/   Original Claude Design handoff bundle (reference only)
```

`standby-landing-page-redesign/` is the **source design** exported from Claude
Design (`claude.ai/design`). It is a prototype, not production code — treat it as
the visual spec. Do not import from it or ship it.

---

## Design system

The visual language is a **cool slate monochrome** carried by three typefaces,
with a **single warm accent reserved exclusively for the live pulse** — the
moment of synchronization. The accent never appears on chrome, type, or borders.

### Color

| Token              | Hex       | Role                                    |
| ------------------ | --------- | --------------------------------------- |
| `--paper`          | `#F1F5F9` | Paper White — surface / canvas bg       |
| `--ink`            | `#0F172A` | Ink Black — type / primary              |
| `--ink-light`      | `#334155` | Ink Light — body copy                   |
| `--ink-lighter`    | `#64748B` | Ink Lighter — labels / meta / footer    |
| `--ink-faint`      | `#94A3B8` | Ink Faint — secondary canvas tags       |
| `--surface`        | `#FFFFFF` | Card / input surface                    |
| `--signal-amber`   | `#C2772E` | **Signal Amber — live pulse only**      |
| `--pulse-cyan`     | `#2E8B9E` | Alternate signal temperature            |
| `--levare-coral`   | `#C25B47` | Alternate signal temperature            |

Hairlines: `--line` `rgba(15,23,42,.10)`, `--line-strong` `rgba(15,23,42,.20)`,
`--line-input` `rgba(15,23,42,.18)`.

> **Accent rule:** Signal Amber (or an alternate temperature) is only ever used
> on the animated pulse/synchronization moment. On the Standby screen the ambient
> animation runs `accent: false`, so even the pulse is ink — the warm accent is
> held in reserve. Keep it that way unless a design explicitly calls for it.

### Typography (`next/font` → CSS vars)

| Family           | CSS var               | Use                                            |
| ---------------- | --------------------- | ---------------------------------------------- |
| Space Grotesk    | `--font-display`      | Display / headlines. Weights 500/600/700, tracking −0.025em |
| Playfair Display | `--font-body`         | Editorial body, **italic** — "the human voice" |
| JetBrains Mono   | `--font-mono`         | Labels · data · protocol. UPPERCASE, tracking 0.14–0.20em |

Type scale: H1 64 (mobile 48 / 38) · Lead 20 italic · Body 14 · Label 11.

### Spacing, radius & motion

- **Spacing:** 4px base; common steps 8 / 16 / 24 / 46 / 80.
- **Radius (hard, mechanical):** inputs `2px`, chips `3px`, **buttons `0px`**.
- **Motion — "breathes rather than ticks":** oscillation eases at the extremes
  (the *levare*) so every loop anticipates a beat that never arrives in standby.
  - `breath(t,T) = (1 − cos(2π·t/T)) / 2`, with `T ≈ 2.4–5.5s`
  - pointer follows its target with `ease 0.06`
  - pulse dot: `2.4s` blink, ease-in-out (the `ag-blink` keyframe)
  - All canvas motion is driven by one `requestAnimationFrame` loop and
    self-eased inline — **no CSS transitions/WAAPI on the canvas** (the original
    design runtime stalled them; we keep the pattern so timing stays identical).

### Standby canvas

`standbyScene.ts` ships four ambient concepts, switchable via config:
`"Ictus Rings"` (default), `"Levare Pendulum"`, `"Pulse Network"`,
`"Breathing Wave"`. It also runs the **intro reveal** on desktop (>880px): the
copy fades up over ~1s, then the right panel narrows 100%→50% to uncover the
canvas. Below 880px the canvas becomes a faint decorative backdrop.

---

## Theming (light / dark)

The app auto-detects the OS/browser colour scheme via `prefers-color-scheme` —
there is no manual toggle. The dark theme is defined entirely as token overrides
in `app/globals.css` (`@media (prefers-color-scheme: dark)`); the slate inverts
(deep-slate paper, light-slate ink) and `color-scheme: light dark` lets native
controls follow. The **accent stays unchanged** across themes.

The canvas can't read CSS classes, so its stroke/fill colour comes from the
`--ink-rgb` triplet token. `standbyScene.ts` reads it via `getComputedStyle` and
refreshes on the `prefers-color-scheme` `change` event, so the animation tracks
the theme live. When adding canvas drawing, use that `INK` value — don't hardcode
`15,23,42`.

## Internationalization (i18n)

Supported locales: **English (default)** and **Polish**. Detection is
**server-side** from the request `Accept-Language` header (`detectLocale` in
`lib/i18n.ts`, honouring `q=` quality ordering), done in both `app/layout.tsx`
(sets `<html lang>`) and `app/page.tsx` (passes the dictionary to the screen).
Rendering server-side means the correct copy is in the first paint — no flash.
Using `headers()` makes the route dynamic (`ƒ`), which is expected.

- All user-facing copy lives in `lib/i18n.ts` — **never hardcode strings** in
  `StandbyScreen.tsx`. Add a key to the `Dictionary` interface and fill it in
  both `en` and `pl` (TypeScript enforces completeness).
- To add a locale: extend the `Locale` union, add its dictionary, and add its
  base tag to `detectLocale`. Anything unmatched falls back to English.

## Waitlist (Google Sheets via OAuth + SMTP)

The form POSTs `{ email, locale, browserLanguage }` to
`app/api/waitlist/route.ts` (Node runtime). On a valid email it does three things:

1. **Append to a Google Sheet** (`lib/google.ts`, Sheets API authed with **OAuth2
   for your user account** — not a service account) — row `[timestamp, email,
   displayedLocale, browserLanguage, userAgent]`. `displayedLocale` is the UI
   language shown (`en`/`pl`); `browserLanguage` is the user's raw preferred
   browser tag (e.g. `de-DE`) captured client-side, stored even when the page
   fell back to English. Capturing the signup is critical: failure → `500
   storage_failed`.
2. **Notify the operator** (`lib/mailer.ts`, SMTP → `NOTIFY_EMAIL_TO`, plain text).
3. **Email the user** a styled **HTML confirmation** (`lib/emailTemplates.ts`),
   localized and matching the site's design, with an **Unsubscribe** link.

Both emails go over **standard SMTP via nodemailer** and are best-effort:
failures are logged and never lose the signup. The response reports
`{ ok: true, notified, welcomed }`.

**Unsubscribe:** the email's link is HMAC-signed (`lib/unsubscribe.ts`,
`UNSUBSCRIBE_SECRET`). It opens `/unsubscribe` → a confirm button POSTs to
`/api/unsubscribe`, which **moves** the row from the `Enrolled` tab to `Resigned`
(`unsubscribeEmail` in `lib/google.ts`) — data preserved, not deleted. POST-on-
confirm prevents email scanners from auto-unsubscribing; the move is idempotent.

The client (`StandbyScreen.tsx`) tracks `idle | submitting | success | error`
and shows the localized success/error copy.

**Setup (see `.env.example` + README):**
- **Sheets (OAuth, your account):** create an OAuth client of type **Desktop app**
  in Google Cloud, put the ID/secret in `.env.local`, then run
  `npm run auth:google` (`scripts/google-auth.mjs`) — it runs the loopback OAuth
  flow and writes `GOOGLE_OAUTH_REFRESH_TOKEN` back. Set
  `GOOGLE_SHEETS_SPREADSHEET_ID`. The sheet is yours, so no sharing needed.
- **SMTP:** set `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` (Gmail/
  Workspace needs 2FA + an app password), plus optional `MAIL_FROM` /
  `NOTIFY_EMAIL_TO`.
- Local secrets go in `.env.local` (gitignored). Never commit real keys.
- **Batch emailing later:** the Sheet is the source of truth; export emails into a
  dedicated provider (Brevo/Mailchimp/MailerLite) for campaigns. Google Groups is
  possible (re-authorize OAuth with `admin.directory.group`) but weaker for
  newsletters — see README.

Validation: server-side regex + length cap; the endpoint never trusts the
client. Email regex lives in the route handler.

## Privacy page & Analytics

- **`/privacy`** ([app/privacy/page.tsx](app/privacy/page.tsx) → `PrivacyScreen`)
  is a localized Privacy Statement, styled to match the Standby aesthetic with a
  smooth staggered fade-up (respects `prefers-reduced-motion`). Copy lives under
  `dict.privacy` in `lib/i18n.ts`. Linked from the footer; Contact is a `mailto:`
  to `CONTACT_EMAIL`.
- **Google Analytics** (`components/Analytics.tsx`, root layout) is GA4 via
  `gtag.js` in **Consent Mode v2 — Advanced**, gated on `NEXT_PUBLIC_GA_ID`.
  Order matters: a `beforeInteractive` script sets all consent **defaults to
  denied** (`ad_storage`, `ad_user_data`, `ad_personalization`,
  `analytics_storage`, + `wait_for_update:500`) *before* `gtag.js` loads, then
  the tag loads and `config` runs. Per Google's advanced model, the tag DOES load
  and sends **cookieless pings** while denied (no cookies/identifiers stored,
  EEA-compliant) — analytics cookies are only written after consent. The banner
  calls `consent update` (`lib/consent.ts`) to flip `analytics_storage` to
  granted/denied; a stored "granted" choice is re-applied in the default script.
  (To send NO request at all before consent, switch to Basic mode — block the tag
  until consent — at the cost of conversion modelling.)
- **Cookie consent banner** (`components/CookieConsent.tsx`, mounted in the root
  layout). Localized (`dict.consent`), slate-styled, fixed to the bottom. Accept
  → `grantAnalyticsConsent()`, Decline → `denyAnalyticsConsent()` (lib/consent.ts),
  and the choice persists in `localStorage["ag-consent"]` and is re-applied on
  load. **Visibility:** shows when `NEXT_PUBLIC_GA_ID` is set and the user hasn't
  chosen yet — OR always when `NEXT_PUBLIC_CONSENT_DEBUG=true` (preview mode; it
  also stays on screen after a click and shows a small "Debug" marker).
  - Preview it locally: set `NEXT_PUBLIC_CONSENT_DEBUG=true` in `.env.local`
    (already enabled there) and restart the dev server. Turn it off (blank/false)
    for production.
  - When GA goes live, update the Privacy Statement copy to say analytics is
    active (it currently says "upcoming").

## Conventions & rules

- **Match the design exactly.** Dimensions, colors, and spacing come from the
  handoff bundle. When in doubt, read the source HTML/CSS in
  `standby-landing-page-redesign/project/` rather than guessing.
- **Use the tokens.** Reference `--ink`, `--paper`, `--font-*`, `--radius-*` etc.
  Do not hardcode hex values or font names in component CSS.
- **Keep the accent sacred** — warm color only on the live pulse (see above).
- **Client vs server:** keep interactivity (`StandbyScreen`, the canvas) in
  client components; keep `page.tsx`/`layout.tsx` server components.
- **CSS Modules** per component; global tokens/keyframes live in `globals.css`.
- Run `npm run build` before considering a change complete.
- The contact form currently resolves client-side only (shows a success
  message). Wire it to a real endpoint before launch.

## Brand glossary

- **BYOD** — musicians use their own phones/tablets as nodes in the network.
- **Levare / Anticipation** — the breath before the downbeat; the upbeat phase.
- **Ictus** — the precise point of strike / pulse.
- **Agogics** — flexible, organic shaping of tempo (vs. rigid machine counting).
- **Ghost-UI** — peripheral visual tempo interface (pendulums/sliders), in dev.

## Audience tiers

Free (soloists / small chambers) · Ensemble Pro (quartets, new-music groups) ·
Enterprise (philharmonics, opera houses, festivals, academies).

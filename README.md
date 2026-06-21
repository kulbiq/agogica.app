# Agogica — App

The web app for **Agogica**, a high-fidelity synchronization platform for ensemble
music performance. This repo currently hosts the **Standby / waitlist landing
page** and a localized **Privacy & Cookie Policy**.

> Agogica is a cross-platform, real-time network for synchronizing time and
> *agogics* in ensemble music — connecting musicians' own devices (BYOD) into one
> mesh, bridging mathematical timing precision with human artistic expression.

---

## Tech stack

- **Next.js (App Router)** · **React 19** · **TypeScript** (strict)
- **CSS Modules** + CSS custom-property design tokens (`app/globals.css`)
- **`next/font`** for typography (Space Grotesk · Playfair Display · JetBrains Mono)
- **Google Sheets** (`googleapis`, OAuth user account) to store signups
- **SMTP email** (`nodemailer`) for the operator notice + user confirmation
- Auto **light/dark theme** (`prefers-color-scheme`) and **i18n** (EN/PL, detected
  from `Accept-Language`)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`,
`npm run auth:google` (mint the Google Sheets OAuth refresh token — see below).

> Project conventions, the design system (colors, type, motion), and per-feature
> notes live in [CLAUDE.md](CLAUDE.md).

## Environment variables

All configuration is via env vars — see [`.env.example`](.env.example) for the
full annotated list. Local secrets go in `.env.local` (gitignored).

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | recommended | Absolute base URL used in emails |
| `GOOGLE_OAUTH_CLIENT_ID` | for waitlist | OAuth client ID (your account) |
| `GOOGLE_OAUTH_CLIENT_SECRET` | for waitlist | OAuth client secret |
| `GOOGLE_OAUTH_REFRESH_TOKEN` | for waitlist | Refresh token (spreadsheets scope) |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | for waitlist | Target spreadsheet ID |
| `GOOGLE_SHEETS_ENROLLED_TAB` | optional | Active-signups tab (default `Enrolled`) |
| `GOOGLE_SHEETS_RESIGNED_TAB` | optional | Unsubscribed tab (default `Resigned`) |
| `UNSUBSCRIBE_SECRET` | for waitlist | Random string; signs unsubscribe links |
| `SMTP_HOST` / `SMTP_PORT` | for emails | SMTP server host + port |
| `SMTP_USER` / `SMTP_PASS` | for emails | SMTP auth (e.g. Gmail app password) |
| `SMTP_SECURE` | optional | `true` for 465, `false` for 587 (derived if unset) |
| `MAIL_FROM` | optional | From header (default = `SMTP_USER`) |
| `NOTIFY_EMAIL_TO` | optional | Operator notification recipient (default = `SMTP_USER`) |
| `NEXT_PUBLIC_GA_ID` | optional | GA4 Measurement ID (analytics) |
| `NEXT_PUBLIC_CONSENT_DEBUG` | optional | `true` force-shows the cookie banner |

---

## Google Sheets setup (OAuth — your user account)

The waitlist (`/api/waitlist`) stores signups in a Google Sheet using **OAuth2
credentials for your own user account** (not a service account). You authorize
once to mint a long-lived **refresh token**; the server exchanges it for access
tokens at runtime. Because the sheet is owned by your account, there's nothing to
share.

### 1. Create an OAuth client (Desktop app)

1. Go to the [Google Cloud Console](https://console.cloud.google.com/), create (or
   select) a project, and **APIs & Services → Library → enable Google Sheets API**.
2. **APIs & Services → OAuth consent screen** → configure it (Internal if you have
   Workspace, otherwise External + add your own account under **Test users**).
3. **APIs & Services → Credentials → Create credentials → OAuth client ID** →
   choose **Desktop app**. This is the right type for a backend/CLI token flow —
   it permits the loopback redirect the auth script uses (no redirect URI to
   register). Copy the **Client ID** and **Client secret**.

### 2. Mint a refresh token — `npm run auth:google`

Put the client ID/secret in `.env.local` (or let the script prompt for them), then:

```bash
npm run auth:google
```

The script prints a link — open it, authorize as your account, and it captures
the redirect on `http://localhost:53682`, then writes
`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and
`GOOGLE_OAUTH_REFRESH_TOKEN` back to `.env.local`. That's it.

> The refresh token is long-lived but can be revoked — just re-run the script if
> sheet writes start failing with auth errors. (Apps left in "Testing" consent
> status may expire refresh tokens after 7 days — publish the consent screen to
> avoid this.)

### 3. Point at the spreadsheet

Create a spreadsheet in your account. Its **ID** is the long token in the URL
between `/d/` and `/edit` → `GOOGLE_SHEETS_SPREADSHEET_ID`.

The spreadsheet uses two tabs:
- **Enrolled** — active signups; new rows are appended here. Rename your existing
  data tab to `Enrolled` (or set `GOOGLE_SHEETS_ENROLLED_TAB`).
- **Resigned** — people who unsubscribed; rows are *moved* here (not deleted),
  with an extra `resignedAt` column. Created automatically on first unsubscribe.

Rows are appended as
`[timestamp, email, displayedLocale, browserLanguage, userAgent]`.
`displayedLocale` is the UI language
shown (`en`/`pl`); `browserLanguage` is the user's raw preferred browser tag (e.g.
`de-DE`) even when the page fell back to English. Optionally add a header row.

## Email setup (SMTP)

Emails are sent over **standard SMTP** (Nodemailer). Any SMTP provider works.

For **Gmail / Google Workspace**: enable **2-Step Verification**, create an
**App password** (Google Account → Security → App passwords), and use:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=you@yourdomain.com
SMTP_PASS=your-16-char-app-password
MAIL_FROM=Agogica <you@yourdomain.com>   # optional, defaults to SMTP_USER
NOTIFY_EMAIL_TO=you@yourdomain.com        # optional, defaults to SMTP_USER
```

For better deliverability of bulk campaigns later, consider a transactional
provider (e.g. Brevo, Resend, Postmark) — just point the `SMTP_*` vars at it.

### What happens on signup

`POST /api/waitlist` (server-side, validated):

1. **Appends** the entry to the Google Sheet (critical — failure returns `500`).
2. **Notifies the operator** (`NOTIFY_EMAIL_TO`) — plain-text, best-effort.
3. **Emails the user** a styled **HTML confirmation** (`lib/emailTemplates.ts`),
   localized and matching the site's design — best-effort.

Emails are best-effort: a mail failure never loses the signup (it's logged and
the response reports `notified` / `welcomed` flags).

### Unsubscribe

The confirmation email includes an **Unsubscribe** link (HMAC-signed with
`UNSUBSCRIBE_SECRET`, so it can't be forged). It opens `/unsubscribe`, which shows
a confirm button (a POST — so email scanners can't auto-unsubscribe). Confirming
**moves** the person's row from the `Enrolled` tab to `Resigned` (data preserved,
not deleted). It's idempotent — re-clicking after removal is a no-op.

## Collecting & emailing the list later

The Sheet is the source of truth for signups. When you want to send a batch
("newsletter") email to everyone, the recommended path is to **export the Sheet's
email column into a dedicated email provider** (Brevo, Mailchimp, MailerLite,
Resend Audiences — all have free tiers) and send the campaign from there. Those
tools handle list segmentation/groups, unsubscribe links, GDPR consent, and
deliverability — things raw SMTP and Google Groups don't.

Google Groups (a Workspace mailing list you'd manage via the Directory API) is an
option, but Groups are built for collaboration, not marketing — bulk newsletters
sent that way have poor deliverability and no unsubscribe/analytics. If you still
want it, the OAuth client above can be re-authorized with the
`admin.directory.group` scope to add members programmatically.

---

## Analytics & cookie consent

- **Google Analytics (GA4)** (`components/Analytics.tsx`) uses **Consent Mode v2
  (Advanced)**, gated on `NEXT_PUBLIC_GA_ID`: consent defaults are set to denied
  before `gtag.js` loads, the tag sends cookieless pings while denied, and
  analytics cookies are written only after the user accepts (EEA-compliant). The
  banner flips consent via `lib/consent.ts`.
- The **cookie consent banner** (`components/CookieConsent.tsx`) drives consent.
  Preview it any time with `NEXT_PUBLIC_CONSENT_DEBUG=true`.

See [CLAUDE.md](CLAUDE.md) for the full design system and feature details.

## Project structure

```
app/            routes (/, /privacy, /unsubscribe, /api/waitlist, /api/unsubscribe)
components/     StandbyScreen, PrivacyScreen, UnsubscribeScreen, Analytics, CookieConsent
lib/            i18n, google (Sheets/OAuth), mailer (SMTP), emailTemplates, unsubscribe, consent, site
scripts/        google-auth.mjs — mints the Sheets OAuth refresh token
standby-landing-page-redesign/   original Claude Design handoff (reference only)
```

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
- **Google APIs** (`googleapis`) — Sheets (store signups) + Gmail (emails)
- Auto **light/dark theme** (`prefers-color-scheme`) and **i18n** (EN/PL, detected
  from `Accept-Language`)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

> Project conventions, the design system (colors, type, motion), and per-feature
> notes live in [CLAUDE.md](CLAUDE.md).

## Environment variables

All configuration is via env vars — see [`.env.example`](.env.example) for the
full annotated list. Local secrets go in `.env.local` (gitignored).

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | recommended | Absolute base URL used in emails |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | for waitlist | Service-account `client_email` |
| `GOOGLE_PRIVATE_KEY` | for waitlist | Service-account `private_key` (keep `\n`) |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | for waitlist | Target spreadsheet ID |
| `GOOGLE_SHEETS_RANGE` | optional | Append range (default `Sheet1!A:E`) |
| `GMAIL_SENDER` | for emails | Workspace mailbox to send **as** |
| `NOTIFY_EMAIL_TO` | optional | Operator notification recipient (default = sender) |
| `NEXT_PUBLIC_GA_ID` | optional | GA4 Measurement ID (analytics) |
| `NEXT_PUBLIC_CONSENT_DEBUG` | optional | `true` force-shows the cookie banner |

---

## Google API setup (Sheets + Gmail)

The waitlist (`/api/waitlist`) uses **one Google service account** for both
storing signups in a Google Sheet and sending email via Gmail. Follow these steps
once.

### 1. Create a project & service account

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create
   (or select) a project.
2. **APIs & Services → Library** → enable both:
   - **Google Sheets API**
   - **Gmail API**
3. **APIs & Services → Credentials → Create credentials → Service account**.
   Give it a name (e.g. `agogica-waitlist`) and create it.
4. Open the service account → **Keys → Add key → Create new key → JSON**. A JSON
   file downloads — keep it secret.

### 2. Configure env from the JSON key

From the downloaded JSON:

```bash
GOOGLE_SERVICE_ACCOUNT_EMAIL=<client_email>
# Paste the private_key value verbatim, keeping the literal \n escapes, in quotes:
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
```

### 3. Google Sheets

1. Create a spreadsheet. Its **ID** is the long token in the URL between `/d/`
   and `/edit`. Set `GOOGLE_SHEETS_SPREADSHEET_ID`.
2. **Share** the sheet with the `GOOGLE_SERVICE_ACCOUNT_EMAIL` as **Editor**
   (otherwise appends are denied).
3. Rows are appended as
   `[timestamp, email, displayedLocale, browserLanguage, userAgent]` to
   `GOOGLE_SHEETS_RANGE` (default `Sheet1!A:E`). `displayedLocale` is the UI
   language shown (`en`/`pl`); `browserLanguage` is the user's raw preferred
   browser tag (e.g. `de-DE`) even when the page fell back to English.
   Optionally add a header row.

### 4. Gmail (domain-wide delegation)

Sending via the Gmail API requires the service account to **impersonate a real
Workspace user** (`GMAIL_SENDER`). This needs Workspace admin access:

1. In the Cloud Console, open the service account and note its **Client ID**
   (a long number under "Unique ID" / "Advanced settings").
2. In the [Google Workspace Admin console](https://admin.google.com/) → **Security
   → Access and data control → API controls → Domain-wide delegation → Manage
   domain-wide delegation → Add new**.
3. Enter the **Client ID** and this OAuth scope:
   ```
   https://www.googleapis.com/auth/gmail.send
   ```
4. Set env:
   ```bash
   GMAIL_SENDER=you@yourdomain.com      # the mailbox mail is sent AS
   NOTIFY_EMAIL_TO=you@yourdomain.com   # where signup notifications go
   ```

> No Google Workspace? The Gmail API path won't work with a personal Gmail
> account (no domain-wide delegation). The alternative is SMTP via Nodemailer with
> an app password — ask and we can swap the transport; the API and UI stay the same.

### 5. What happens on signup

`POST /api/waitlist` (server-side, validated):

1. **Appends** the entry to the Google Sheet (critical — failure returns `500`).
2. **Notifies the operator** (`NOTIFY_EMAIL_TO`) — plain-text, best-effort.
3. **Emails the user** a styled **HTML confirmation** (`lib/emailTemplates.ts`),
   localized and matching the site's design — best-effort.

Emails are best-effort: a mail failure never loses the signup (it's logged and
the response reports `notified` / `welcomed` flags).

---

## Analytics & cookie consent

- **Google Analytics (GA4)** is scaffolded (`components/Analytics.tsx`) and gated
  on `NEXT_PUBLIC_GA_ID`. It loads in **Consent Mode v2, denied by default**, so
  no analytics cookies are written until the user opts in.
- The **cookie consent banner** (`components/CookieConsent.tsx`) drives consent.
  Preview it any time with `NEXT_PUBLIC_CONSENT_DEBUG=true`.

See [CLAUDE.md](CLAUDE.md) for the full design system and feature details.

## Project structure

```
app/            routes (/, /privacy, /api/waitlist), layout, globals
components/     StandbyScreen, PrivacyScreen, Analytics, CookieConsent, canvas scene
lib/            i18n, google (Sheets+Gmail), emailTemplates, consent, site constants
standby-landing-page-redesign/   original Claude Design handoff (reference only)
```

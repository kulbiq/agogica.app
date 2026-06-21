/**
 * Google integration for the waitlist:
 *   - appendWaitlistRow → appends a row to a Google Sheet (Sheets API)
 *   - sendWaitlistEmail → emails a notification (Gmail API)
 *
 * Both use a single Google **service account**. Sheets needs the sheet shared
 * with the service-account email. Gmail send requires **domain-wide delegation**
 * so the service account can impersonate a Workspace user (GMAIL_SENDER).
 *
 * Required env vars — see .env.example.
 */
import { google } from "googleapis";
import type { Locale } from "./i18n";
import { renderWelcomeEmail } from "./emailTemplates";

const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const GMAIL_SCOPE = "https://www.googleapis.com/auth/gmail.send";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

/** Service-account private key, with literal "\n" sequences turned into newlines. */
function privateKey(): string {
  return requireEnv("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n");
}

export interface WaitlistEntry {
  email: string;
  locale: string; // displayed UI locale (en | pl)
  browserLanguage: string; // raw browser language tag, e.g. "de-DE" (may be unsupported)
  userAgent: string;
  timestamp: string; // ISO-8601
}

/**
 * Append one waitlist entry as a row:
 * [timestamp, email, displayedLocale, browserLanguage, userAgent].
 */
export async function appendWaitlistRow(entry: WaitlistEntry): Promise<void> {
  const spreadsheetId = requireEnv("GOOGLE_SHEETS_SPREADSHEET_ID");
  const range = process.env.GOOGLE_SHEETS_RANGE || "Sheet1!A:E";

  const auth = new google.auth.JWT({
    email: requireEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
    key: privateKey(),
    scopes: [SHEETS_SCOPE],
  });
  const sheets = google.sheets({ version: "v4", auth });

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [
        [
          entry.timestamp,
          entry.email,
          entry.locale,
          entry.browserLanguage,
          entry.userAgent,
        ],
      ],
    },
  });
}

const BOUNDARY = "=_agogica_alt_boundary_=";

/** Gmail client impersonating GMAIL_SENDER (requires domain-wide delegation). */
function getGmailClient() {
  const auth = new google.auth.JWT({
    email: requireEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
    key: privateKey(),
    scopes: [GMAIL_SCOPE],
    subject: requireEnv("GMAIL_SENDER"),
  });
  return google.gmail({ version: "v1", auth });
}

/** RFC 2047 encoded-word for headers containing non-ASCII (e.g. Polish subjects). */
function encodeHeader(value: string): string {
  if (/^[\x00-\x7F]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, "utf-8").toString("base64")}?=`;
}

/** Build a base64url-encoded RFC 5322 message; multipart/alternative when html is given. */
function buildRaw(opts: {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}): string {
  const headers = [
    `From: ${opts.from}`,
    `To: ${opts.to}`,
    ...(opts.replyTo ? [`Reply-To: ${opts.replyTo}`] : []),
    `Subject: ${encodeHeader(opts.subject)}`,
    "MIME-Version: 1.0",
  ];

  let lines: string[];
  if (opts.html) {
    headers.push(`Content-Type: multipart/alternative; boundary="${BOUNDARY}"`);
    lines = [
      ...headers,
      "",
      `--${BOUNDARY}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: 8bit",
      "",
      opts.text,
      `--${BOUNDARY}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: 8bit",
      "",
      opts.html,
      `--${BOUNDARY}--`,
    ];
  } else {
    headers.push('Content-Type: text/plain; charset="UTF-8"');
    lines = [...headers, "", opts.text];
  }

  return Buffer.from(lines.join("\r\n"), "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** Notify the operator that someone joined the waitlist (plain text). */
export async function sendWaitlistEmail(entry: WaitlistEntry): Promise<void> {
  const sender = requireEnv("GMAIL_SENDER");
  const to = process.env.NOTIFY_EMAIL_TO || sender;
  const raw = buildRaw({
    from: `Agogica Waitlist <${sender}>`,
    to,
    replyTo: entry.email,
    subject: `New Agogica waitlist signup: ${entry.email}`,
    text: [
      "A new musician joined the Agogica waitlist.",
      "",
      `Email:        ${entry.email}`,
      `Displayed:    ${entry.locale}`,
      `Browser lang: ${entry.browserLanguage || "—"}`,
      `Time:         ${entry.timestamp}`,
      `User agent:   ${entry.userAgent}`,
    ].join("\n"),
  });
  await getGmailClient().users.messages.send({
    userId: "me",
    requestBody: { raw },
  });
}

/** Send the styled HTML confirmation email to the user who signed up. */
export async function sendWelcomeEmail(entry: WaitlistEntry): Promise<void> {
  const sender = requireEnv("GMAIL_SENDER");
  const { subject, html, text } = renderWelcomeEmail(entry.locale as Locale);
  const raw = buildRaw({
    from: `Agogica <${sender}>`,
    to: entry.email,
    subject,
    text,
    html,
  });
  await getGmailClient().users.messages.send({
    userId: "me",
    requestBody: { raw },
  });
}

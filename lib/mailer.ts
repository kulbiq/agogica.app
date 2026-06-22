/**
 * Email sending via standard SMTP (Nodemailer).
 *
 * Use any SMTP provider – Gmail/Workspace (smtp.gmail.com with an app password),
 * or a transactional service. Nodemailer handles MIME / multipart / encoding.
 *
 * Required env vars – see .env.example:
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
 *   MAIL_FROM (optional, defaults to SMTP_USER), NOTIFY_EMAIL_TO (optional)
 */
import nodemailer, { type Transporter } from "nodemailer";
import type { WaitlistEntry } from "./google";
import type { Locale } from "./i18n";
import { renderWelcomeEmail } from "./emailTemplates";
import { unsubscribeUrl } from "./unsubscribe";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

let transporter: Transporter | null = null;

function getTransport(): Transporter {
  if (transporter) return transporter;
  const port = Number(process.env.SMTP_PORT || 587);
  // 465 → implicit TLS; 587 → STARTTLS. Override with SMTP_SECURE if needed.
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === "true"
    : port === 465;
  transporter = nodemailer.createTransport({
    host: requireEnv("SMTP_HOST"),
    port,
    secure,
    requireTLS: !secure, // force STARTTLS on non-secure ports (e.g. 587)
    auth: { user: requireEnv("SMTP_USER"), pass: requireEnv("SMTP_PASS") },
  });
  return transporter;
}

function fromAddress(): string {
  return process.env.MAIL_FROM || `Agogica <${requireEnv("SMTP_USER")}>`;
}

/** Notify the operator that someone joined the waitlist (plain text). */
export async function sendNotificationEmail(entry: WaitlistEntry): Promise<void> {
  const to = process.env.NOTIFY_EMAIL_TO || requireEnv("SMTP_USER");
  await getTransport().sendMail({
    from: fromAddress(),
    to,
    replyTo: entry.email,
    subject: `New Agogica waitlist signup: ${entry.email}`,
    text: [
      "A new musician joined the Agogica waitlist.",
      "",
      `Email:        ${entry.email}`,
      `Displayed:    ${entry.locale}`,
      `Browser lang: ${entry.browserLanguage || "–"}`,
      `Time:         ${entry.timestamp}`,
      `User agent:   ${entry.userAgent}`,
      "",
      `Remove from waitlist: ${unsubscribeUrl(entry.email)}`,
    ].join("\n"),
  });
}

/** Send the styled HTML confirmation email to the user who signed up. */
export async function sendWelcomeEmail(entry: WaitlistEntry): Promise<void> {
  const { subject, html, text } = renderWelcomeEmail(entry.locale as Locale, {
    unsubscribeUrl: unsubscribeUrl(entry.email),
  });
  await getTransport().sendMail({
    from: fromAddress(),
    to: entry.email,
    subject,
    text,
    html,
  });
}

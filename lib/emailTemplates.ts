/**
 * HTML email templates — styled to match the Agogica web page (slate monochrome,
 * Space Grotesk / Playfair / JetBrains Mono with web-safe fallbacks). Email
 * clients require table layout + inline styles, so this is intentionally verbose.
 */
import type { Locale } from "./i18n";
import { SITE_NAME, SITE_URL } from "./site";

interface WelcomeCopy {
  subject: string;
  preheader: string;
  badge: string;
  heading: string;
  body: string;
  body2: string;
  footerNote: string;
  privacy: string;
  unsubscribe: string;
}

const COPY: Record<Locale, WelcomeCopy> = {
  en: {
    subject: "You're on the Agogica waitlist",
    preheader: "You're on the list — we'll signal you when early access opens.",
    badge: "Private Beta",
    heading: "You're on the list.",
    body: "Thanks for joining the Agogica waitlist. We're building a real-time synchronization network for ensembles — bridging mathematical timing precision with human artistic expression.",
    body2: "We'll signal you the moment early access opens. Until then, stand by.",
    footerNote:
      "You received this email because you joined the waitlist at agogica.app.",
    privacy: "Privacy & Cookie Policy",
    unsubscribe: "Unsubscribe",
  },
  pl: {
    subject: "Jesteś na liście oczekujących Agogica",
    preheader: "Jesteś na liście — damy znać, gdy otworzymy wczesny dostęp.",
    badge: "Prywatna beta",
    heading: "Jesteś na liście.",
    body: "Dziękujemy za dołączenie do listy oczekujących Agogica. Tworzymy sieć synchronizacji w czasie rzeczywistym dla zespołów — łączącą matematyczną precyzję czasu z ludzką ekspresją artystyczną.",
    body2: "Damy Ci znać w chwili, gdy otworzymy wczesny dostęp. Do tego czasu — czuwaj.",
    footerNote:
      "Otrzymujesz tę wiadomość, ponieważ zapisałeś się na listę oczekujących na agogica.app.",
    privacy: "Polityka Prywatności i Cookies",
    unsubscribe: "Wypisz się",
  },
};

// Palette (mirrors app/globals.css)
const INK = "#0f172a";
const INK_LIGHT = "#334155";
const INK_LIGHTER = "#64748b";
const INK_FAINT = "#94a3b8";
const PAPER = "#f1f5f9";
const SURFACE = "#ffffff";
const LINE = "#e2e8f0";
const ACCENT = "#c2772e";

const FONT_DISPLAY = "'Space Grotesk', Arial, Helvetica, sans-serif";
const FONT_BODY = "'Playfair Display', Georgia, 'Times New Roman', serif";
const FONT_MONO = "'JetBrains Mono', 'Courier New', monospace";

export function renderWelcomeEmail(
  locale: Locale,
  opts: { unsubscribeUrl?: string } = {},
): {
  subject: string;
  html: string;
  text: string;
} {
  const c = COPY[locale] ?? COPY.en;
  const privacyUrl = `${SITE_URL}/privacy`;
  const unsubscribeLink = opts.unsubscribeUrl
    ? `\n          &nbsp;·&nbsp;\n          <a href="${opts.unsubscribeUrl}" style="color:${INK_LIGHTER};text-decoration:underline;">${c.unsubscribe}</a>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;700&family=Playfair+Display:ital@0;1&display=swap" rel="stylesheet">
<title>${c.subject}</title>
</head>
<body style="margin:0;padding:0;background:${PAPER};-webkit-font-smoothing:antialiased;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAPER};font-size:1px;line-height:1px;">${c.preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};">
<tr><td align="center" style="padding:40px 16px;">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:560px;max-width:560px;background:${SURFACE};border:1px solid ${LINE};border-radius:4px;">
    <tr><td style="padding:40px 40px 0 40px;">
      <div style="font-family:${FONT_DISPLAY};font-size:23px;font-weight:700;letter-spacing:-0.02em;color:${INK};">${SITE_NAME}</div>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:22px;">
        <tr>
          <td style="border:1px solid #cbd5e1;border-radius:3px;padding:6px 12px;">
            <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:${ACCENT};vertical-align:middle;"></span>
            <span style="font-family:${FONT_MONO};font-size:11px;text-transform:uppercase;letter-spacing:0.18em;color:${INK};vertical-align:middle;padding-left:8px;">${c.badge}</span>
          </td>
        </tr>
      </table>
    </td></tr>
    <tr><td style="padding:28px 40px 0 40px;">
      <h1 style="margin:0;font-family:${FONT_DISPLAY};font-size:34px;font-weight:500;line-height:1.1;letter-spacing:-0.025em;color:${INK};">${c.heading}</h1>
    </td></tr>
    <tr><td style="padding:20px 40px 0 40px;">
      <p style="margin:0;font-family:${FONT_BODY};font-style:italic;font-size:17px;line-height:1.65;color:${INK_LIGHT};">${c.body}</p>
      <p style="margin:18px 0 0 0;font-family:${FONT_BODY};font-style:italic;font-size:17px;line-height:1.65;color:${INK_LIGHT};">${c.body2}</p>
    </td></tr>
    <tr><td style="padding:34px 40px 40px 40px;">
      <div style="border-top:1px solid ${LINE};padding-top:22px;">
        <p style="margin:0 0 10px 0;font-family:${FONT_MONO};font-size:11px;line-height:1.6;letter-spacing:0.04em;color:${INK_FAINT};">${c.footerNote}</p>
        <p style="margin:0;font-family:${FONT_MONO};font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:${INK_LIGHTER};">
          <a href="${SITE_URL}" style="color:${INK_LIGHTER};text-decoration:none;">© 2026 ${SITE_NAME}</a>
          &nbsp;·&nbsp;
          <a href="${privacyUrl}" style="color:${INK_LIGHTER};text-decoration:none;">${c.privacy}</a>
          &nbsp;·&nbsp;
          <a href="https://diveinai.com" style="color:${INK_LIGHTER};text-decoration:none;">Powered by diveinai ↗</a>${unsubscribeLink}
        </p>
      </div>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    c.heading,
    "",
    c.body,
    "",
    c.body2,
    "",
    "—",
    c.footerNote,
    `${c.privacy}: ${privacyUrl}`,
    ...(opts.unsubscribeUrl ? [`${c.unsubscribe}: ${opts.unsubscribeUrl}`] : []),
    `© 2026 ${SITE_NAME} · ${SITE_URL}`,
  ].join("\n");

  return { subject: c.subject, html, text };
}

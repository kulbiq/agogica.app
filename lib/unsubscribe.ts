/**
 * Unsubscribe link signing.
 *
 * The unsubscribe URL carries the email plus an HMAC signature so it can't be
 * forged or used to remove someone else – no server-side token storage needed.
 * Requires UNSUBSCRIBE_SECRET (any long random string) in the env.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "./site";

function secret(): string {
  const s = process.env.UNSUBSCRIBE_SECRET;
  if (!s) throw new Error("Missing required env var: UNSUBSCRIBE_SECRET");
  return s;
}

function normalize(email: string): string {
  return email.trim().toLowerCase();
}

/** HMAC-SHA256 signature of the (normalized) email, base64url-encoded. */
export function signEmail(email: string): string {
  return createHmac("sha256", secret()).update(normalize(email)).digest("base64url");
}

/** Constant-time check that `token` is a valid signature for `email`. */
export function verifyEmailToken(email: string, token: string): boolean {
  if (!email || !token) return false;
  const expected = Buffer.from(signEmail(email));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Absolute URL to the unsubscribe confirmation page for this email. */
export function unsubscribeUrl(email: string): string {
  const e = encodeURIComponent(email);
  const t = encodeURIComponent(signEmail(email));
  return `${SITE_URL}/unsubscribe?e=${e}&t=${t}`;
}

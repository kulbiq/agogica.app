import { NextResponse } from "next/server";
import { appendWaitlistRow, type WaitlistEntry } from "@/lib/google";
import { sendNotificationEmail, sendWelcomeEmail } from "@/lib/mailer";

// googleapis needs the Node.js runtime (not the edge runtime).
export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Keep only valid BCP-47-ish characters; drop anything suspicious. */
function sanitizeLang(value: string): string {
  const t = value.trim().slice(0, 35);
  return /^[A-Za-z0-9-]+$/.test(t) ? t : "";
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const data = body as {
    email?: unknown;
    locale?: unknown;
    browserLanguage?: unknown;
  };
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const locale = data.locale === "pl" ? "pl" : "en";

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 });
  }

  const entry: WaitlistEntry = {
    email,
    locale,
    // Raw browser language tag (e.g. "de-DE"), even when unsupported by the UI.
    browserLanguage: sanitizeLang(
      typeof data.browserLanguage === "string" ? data.browserLanguage : "",
    ),
    userAgent: req.headers.get("user-agent") ?? "",
    timestamp: new Date().toISOString(),
  };

  // Capturing the signup (sheet) is critical; both emails are best-effort:
  //  - notify  → operator notification
  //  - welcome → styled HTML confirmation to the user who signed up
  const [sheet, notify, welcome] = await Promise.allSettled([
    appendWaitlistRow(entry),
    sendNotificationEmail(entry),
    sendWelcomeEmail(entry),
  ]);

  if (sheet.status === "rejected") {
    console.error("[waitlist] sheet append failed:", sheet.reason);
    return NextResponse.json({ ok: false, error: "storage_failed" }, { status: 500 });
  }
  if (notify.status === "rejected") {
    console.error("[waitlist] operator notification failed:", notify.reason);
  }
  if (welcome.status === "rejected") {
    console.error("[waitlist] welcome email failed:", welcome.reason);
  }

  return NextResponse.json({
    ok: true,
    notified: notify.status === "fulfilled",
    welcomed: welcome.status === "fulfilled",
  });
}

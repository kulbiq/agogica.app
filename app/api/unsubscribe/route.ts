import { NextResponse } from "next/server";
import { unsubscribeEmail } from "@/lib/google";
import { verifyEmailToken } from "@/lib/unsubscribe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const data = body as { email?: unknown; token?: unknown };
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const token = typeof data.token === "string" ? data.token : "";

  if (!email || !verifyEmailToken(email, token)) {
    return NextResponse.json({ ok: false, error: "invalid_token" }, { status: 400 });
  }

  try {
    const { removed } = await unsubscribeEmail(email);
    return NextResponse.json({ ok: true, removed });
  } catch (err) {
    console.error("[unsubscribe] failed:", err);
    return NextResponse.json({ ok: false, error: "remove_failed" }, { status: 500 });
  }
}

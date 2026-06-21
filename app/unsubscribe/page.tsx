import type { Metadata } from "next";
import { headers } from "next/headers";
import UnsubscribeScreen from "@/components/UnsubscribeScreen";
import { detectLocale, getDictionary } from "@/lib/i18n";
import { verifyEmailToken } from "@/lib/unsubscribe";

export async function generateMetadata(): Promise<Metadata> {
  const locale = detectLocale((await headers()).get("accept-language"));
  return { title: getDictionary(locale).unsubscribe.metaTitle, robots: { index: false } };
}

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string; t?: string }>;
}) {
  const { e, t } = await searchParams;
  const email = typeof e === "string" ? e : "";
  const token = typeof t === "string" ? t : "";
  const locale = detectLocale((await headers()).get("accept-language"));
  const valid = verifyEmailToken(email, token);

  return (
    <UnsubscribeScreen
      dict={getDictionary(locale)}
      email={email}
      token={token}
      valid={valid}
    />
  );
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import PrivacyScreen from "@/components/PrivacyScreen";
import { detectLocale, getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = detectLocale((await headers()).get("accept-language"));
  return { title: getDictionary(locale).privacy.metaTitle };
}

export default async function PrivacyPage() {
  const locale = detectLocale((await headers()).get("accept-language"));
  return <PrivacyScreen dict={getDictionary(locale)} />;
}

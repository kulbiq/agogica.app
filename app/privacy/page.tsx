import type { Metadata } from "next";
import PrivacyScreen from "@/components/PrivacyScreen";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: getDictionary(locale).privacy.metaTitle };
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  return <PrivacyScreen dict={getDictionary(locale)} />;
}

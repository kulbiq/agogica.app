import { headers } from "next/headers";
import StandbyScreen from "@/components/StandbyScreen";
import { detectLocale, getDictionary } from "@/lib/i18n";

export default async function Page() {
  const locale = detectLocale((await headers()).get("accept-language"));
  return <StandbyScreen dict={getDictionary(locale)} locale={locale} />;
}

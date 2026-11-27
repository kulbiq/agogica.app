import { cookies, headers } from "next/headers";
import { detectLocale, isLocale, LOCALE_COOKIE, type Locale } from "./i18n";

/** Request locale: the switch's cookie wins, else the browser's Accept-Language. */
export async function getLocale(): Promise<Locale> {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  return detectLocale((await headers()).get("accept-language"));
}

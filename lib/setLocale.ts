"use server";

import { cookies } from "next/headers";
import { isLocale, LOCALE_COOKIE } from "./i18n";

/** Stores the EN/PL switch choice; Next re-renders the page after the action. */
export async function setLocale(locale: string) {
  if (!isLocale(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}

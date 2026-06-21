import type { Metadata } from "next";
import { headers } from "next/headers";
import { Space_Grotesk, Playfair_Display, JetBrains_Mono } from "next/font/google";
import { detectLocale, getDictionary } from "@/lib/i18n";
import Analytics from "@/components/Analytics";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import CookieConsent from "@/components/CookieConsent";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Agogica — System Standby",
  description:
    "Agogica: a high-fidelity synchronization platform that bridges mathematical precision with human artistic expression. Join the standby roster.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = detectLocale((await headers()).get("accept-language"));
  const dict = getDictionary(locale);
  return (
    <html
      lang={locale}
      className={`${spaceGrotesk.variable} ${playfair.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <Analytics />
        {children}
        <CookieConsent dict={dict.consent} />
        <VercelAnalytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

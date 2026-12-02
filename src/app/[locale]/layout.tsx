import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Playfair_Display } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { I18nProviderWrapper } from "@/components/I18nProvider";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "600", "700"],
  display: "swap",
});

import { getMessages, LOCALES } from "@/i18n/messages";
import type { Locale } from "@/types";

export const metadata: Metadata = {
  title: "RANJFASHION — Style That Defines You.",
  description: "Premium home-based clothing store from Palitana, Gujarat. Men's Wear, Women's Wear, Kids Wear, Inner Wear. Order on WhatsApp.",
  openGraph: {
    title: "RANJFASHION — Style That Defines You.",
    description: "Premium home-based clothing store from Palitana, Gujarat.",
    type: "website",
    locale: "en_IN",
    siteName: "RANJFASHION",
  },
};

export default async function RootLocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const valid = LOCALES.includes(locale as Locale) ? (locale as Locale) : "en";

  return (
    <html lang={valid} suppressHydrationWarning>
      <head />
      <body className={`${inter.variable} ${playfair.variable}`}>
        <SessionProvider>
          <I18nProviderWrapper locale={valid} messages={getMessages(valid)}>
            {children}
          </I18nProviderWrapper>
        </SessionProvider>
      </body>
    </html>
  );
}

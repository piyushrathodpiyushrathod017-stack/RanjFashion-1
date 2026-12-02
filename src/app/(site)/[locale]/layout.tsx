import type { Metadata, Viewport } from "next";
import { SessionProvider } from "next-auth/react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "@/i18n/messages";
import type { Locale } from "@/types";
import { isValidLocale } from "@/types";
import "../../globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "RANJFASHION — Style That Defines You.",
    template: "%s — RANJFASHION",
  },
  description:
    "Premium home-based clothing store from Palitana, Gujarat. Men's Wear, Women's Wear, Kids Wear, Inner Wear. Order on WhatsApp.",
  openGraph: {
    title: "RANJFASHION — Style That Defines You.",
    description: "Premium home-based clothing store from Palitana, Gujarat.",
    type: "website",
    locale: "en_IN",
    siteName: "RANJFASHION",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5F1EA",
};

export default async function RootLocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
>) {
  const { locale } = await params;
  const valid: Locale = isValidLocale(locale) ? locale : "en";

  return (
    <html lang={valid} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <SessionProvider>
          <NextIntlClientProvider locale={valid} messages={getMessages(valid)} timeZone="Asia/Kolkata">
            {children}
          </NextIntlClientProvider>
        </SessionProvider>
      </body>
    </html>
  );
};
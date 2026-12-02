import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, LOCALES } from "@/i18n/messages";
import type { Locale } from "@/types";
import { isValidLocale } from "@/types";
import "../../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "600", "700"],
  display: "swap",
});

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

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function RootLocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const valid: Locale = isValidLocale(locale) ? locale : "en";

  return (
    <html lang={valid} suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased`}>
        <SessionProvider>
          <NextIntlClientProvider locale={valid} messages={getMessages(valid)} timeZone="Asia/Kolkata">
            {children}
          </NextIntlClientProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

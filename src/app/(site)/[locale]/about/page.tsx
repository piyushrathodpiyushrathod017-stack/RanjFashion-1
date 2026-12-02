export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { getPublicSettings } from "@/lib/data";
import { isValidLocale, type Locale } from "@/types";
import { t, localePath, seoAlternates } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const valid: Locale = isValidLocale(locale) ? locale : "en";
  return {
    title: t(valid, "home.about.title"),
    description: "About RANJFASHION, home-based clothing store in Palitana, Gujarat.",
    alternates: seoAlternates(valid, "/about"),
  };
}

export default async function AboutPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const settings = await getPublicSettings();

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-12">
        <div className="container-custom">
          <h1 className="mb-8 font-heading text-3xl font-bold">
            {t(locale, "home.about.title")}
          </h1>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              <p className="text-lg leading-relaxed text-black">
                {settings.store_description || t(locale, "home.about.body")}
              </p>
              <div className="space-y-3 text-sm">
                {settings.store_address && (
                  <p className="text-black">
                    <strong>{t(locale, "about.address")}:</strong> {settings.store_address}
                  </p>
                )}
                {settings.whatsapp_number && (
                  <p className="text-black">
                    <strong>{t(locale, "about.phone")}:</strong> {settings.whatsapp_number}
                  </p>
                )}
                {settings.store_email && (
                  <p className="text-black">
                    <strong>{t(locale, "about.email")}:</strong>{" "}
                    <a href={`mailto:${settings.store_email}`} className="underline underline-offset-4">
                      {settings.store_email}
                    </a>
                  </p>
                )}
                {settings.store_hours && (
                  <p className="text-black">
                    <strong>{t(locale, "about.hours")}:</strong> {settings.store_hours}
                  </p>
                )}
              </div>
              <Link
                href={localePath(locale, "/products")}
                className="inline-flex items-center justify-center rounded-md bg-black px-6 py-3 font-semibold text-white transition-colors hover:bg-black/90"
              >
                {t(locale, "cta.shopNow")}
              </Link>
            </div>
            <div className="relative h-[320px] overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm lg:h-[400px]">
              <Image
                src="/images/about.svg"
                alt="RANJFASHION store"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

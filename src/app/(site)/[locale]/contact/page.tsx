export const dynamic = "force-dynamic";

import { getPublicSettings } from "@/lib/data";
import { isValidLocale, type Locale, STORE_DEFAULT } from "@/types";
import { t, seoAlternates } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppOrderButton } from "@/components/WhatsAppOrderButton";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const valid: Locale = isValidLocale(locale) ? locale : "en";
  return {
    title: t(valid, "contact.title"),
    description: "Contact RANJFASHION. Order on WhatsApp.",
    alternates: seoAlternates(valid, "/contact"),
  };
}

export default async function ContactPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const settings = await getPublicSettings();
  const whatsappNumber = settings.whatsapp_number ?? STORE_DEFAULT.whatsappNumber;
  const phoneDigits = whatsappNumber.replace(/\D/g, "");

  return (
    <div className="min-h-screen bg-beige">
      <Navbar />
      <main className="px-4 py-12">
        <div className="container-custom">
          <h1 className="mb-8 font-heading text-3xl font-bold">
            {t(locale, "contact.title")}
          </h1>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              <p className="text-lg leading-relaxed text-black">
                {t(locale, "contact.message")}
              </p>
              <div className="space-y-4 text-sm">
                {settings.store_address && (
                  <p className="text-black">
                    <strong>{t(locale, "about.address")}:</strong> {settings.store_address}
                  </p>
                )}
                <p className="text-black">
                  <strong>{t(locale, "about.phone")}:</strong>{" "}
                  <a
                    href={`https://wa.me/${phoneDigits}`}
                    className="underline underline-offset-4 hover:text-black/70"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {whatsappNumber}
                  </a>
                </p>
                {settings.store_email && (
                  <p className="text-black">
                    <strong>{t(locale, "about.email")}:</strong>{" "}
                    <a
                      href={`mailto:${settings.store_email}`}
                      className="underline underline-offset-4 hover:text-black/70"
                    >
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
            </div>
            <div className="rounded-lg border border-black/10 bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-heading text-lg font-semibold">
                {t(locale, "cta.orderWhatsApp")}
              </h2>
              <p className="mb-4 text-sm text-black/60">
                WhatsApp ordering only — no cart, no online payment.
              </p>
              <WhatsAppOrderButton
                whatsappNumber={whatsappNumber}
                productName="General Inquiry"
                price={0}
                size=""
                color=""
                quantity={1}
                productUrl={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/${locale}/contact`}
                label={t(locale, "cta.orderWhatsApp")}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

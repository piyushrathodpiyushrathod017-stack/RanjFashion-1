import Link from "next/link";
import { getLocale } from "next-intl/server";
import { getPublicSettings } from "@/lib/data";
import { isValidLocale, type Locale } from "@/types";
import { t, localePath } from "@/lib/i18n";

export async function Footer() {
  const rawLocale = await getLocale();
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const settings = await getPublicSettings();
  const phoneDigits = (settings.whatsapp_number ?? "").replace(/\D/g, "");

  return (
    <footer className="border-t border-black/10 bg-white">
      <div className="container-custom px-4 py-12 md:px-0 lg:py-16">
        <div className="mb-12 grid grid-cols-2 gap-8 md:grid-cols-4 lg:gap-12">
          <div className="col-span-2 md:col-span-1">
            <span className="font-heading text-lg font-bold tracking-tight">
              RANJFASHION
            </span>
            <p className="mt-3 text-sm leading-relaxed text-black/60">
              {settings.store_description ||
                "Premium home-based clothing from Palitana, Gujarat."}
            </p>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              {t(locale, "footer.nav")}
            </h3>
            <ul className="space-y-2 text-sm text-black/70">
              <li><Link href={localePath(locale, "/")} className="hover:underline">{t(locale, "nav.home")}</Link></li>
              <li><Link href={localePath(locale, "/products")} className="hover:underline">{t(locale, "nav.products")}</Link></li>
              <li><Link href={localePath(locale, "/about")} className="hover:underline">{t(locale, "nav.about")}</Link></li>
              <li><Link href={localePath(locale, "/contact")} className="hover:underline">{t(locale, "nav.contact")}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              {t(locale, "contact.title")}
            </h3>
            <ul className="space-y-2 text-sm text-black/70">
              {settings.store_address && <li>{settings.store_address}</li>}
              {settings.whatsapp_number && (
                <li>
                  <a
                    href={`https://wa.me/${phoneDigits}`}
                    className="hover:underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {settings.whatsapp_number}
                  </a>
                </li>
              )}
              {settings.store_email && (
                <li>
                  <a href={`mailto:${settings.store_email}`} className="hover:underline">
                    {settings.store_email}
                  </a>
                </li>
              )}
              {settings.store_hours && <li>{settings.store_hours}</li>}
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">
              {t(locale, "footer.follow")}
            </h3>
            <div className="flex flex-col gap-2">
              {settings.instagram_url ? (
                <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline">
                  Instagram
                </a>
              ) : null}
              {settings.facebook_url ? (
                <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline">
                  Facebook
                </a>
              ) : null}
              {!settings.instagram_url && !settings.facebook_url && (
                <span className="text-sm text-black/40">—</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-black/10 pt-8 text-xs text-black/50 md:flex-row">
          <span>RanjFashion © {new Date().getFullYear()}</span>
          <span>WhatsApp ordering only · No online payment</span>
        </div>
      </div>
    </footer>
  );
}

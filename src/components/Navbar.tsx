import Link from "next/link";
import { Search } from "lucide-react";
import { getLocale } from "next-intl/server";
import { getCategories } from "@/lib/data";
import type { CategoryDTO, Locale } from "@/types";
import { isValidLocale } from "@/types";
import { t, pick, localePath } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { AdminLink } from "@/components/AdminLink";
import { MobileMenu } from "@/components/MobileMenu";

export async function Navbar() {
  const rawLocale = await getLocale();
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : "en";
  const categories = await getCategories();

  return (
    <nav className="sticky top-0 z-40 border-b border-black/10 bg-white/90 backdrop-blur-md">
      <div className="container-custom">
        <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-0 lg:py-5">
          <Link href={localePath(locale, "/")} className="flex items-center gap-2">
            <span className="font-heading text-xl font-bold tracking-tight md:text-2xl">
              RANJFASHION
            </span>
          </Link>

          <div className="hidden items-center gap-6 text-sm font-medium uppercase tracking-wider md:flex">
            <CategoryDropdown categories={categories} locale={locale} />
            <Link href={localePath(locale, "/products")}>{t(locale, "nav.products")}</Link>
            <Link href={localePath(locale, "/about")}>{t(locale, "nav.about")}</Link>
            <Link href={localePath(locale, "/contact")}>{t(locale, "nav.contact")}</Link>
            <form action={localePath(locale, "/products")} className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black/40"
                aria-hidden="true"
              />
              <input
                type="search"
                name="search"
                placeholder={t(locale, "nav.search")}
                aria-label={t(locale, "nav.search")}
                className="w-36 rounded-md border border-black/20 bg-white py-1.5 pl-8 pr-2 text-xs normal-case tracking-normal focus:outline-none focus:ring-2 focus:ring-black"
              />
            </form>
            <AdminLink />
            <LanguageSwitcher />
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <LanguageSwitcher />
            <MobileMenu categories={categories} locale={locale} />
          </div>
        </div>
      </div>
    </nav>
  );
}

function CategoryDropdown({
  categories,
  locale,
}: {
  categories: CategoryDTO[];
  locale: Locale;
}) {
  return (
    <div className="group relative inline-block">
      <button
        type="button"
        className="flex items-center gap-1 transition-colors hover:text-black/70"
        aria-haspopup="true"
      >
        {t(locale, "nav.category")}
        <span className="mt-0.5 h-3 w-3 rotate-45 border-l border-t border-black" />
      </button>
      <div className="invisible absolute left-0 top-full z-50 mt-2 w-52 rounded-md border border-black bg-white py-2 text-black opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={localePath(locale, `/category/${c.slug}`)}
            className="block px-4 py-2 text-sm transition-colors hover:bg-beige"
          >
            {pick(locale, c.name)}
          </Link>
        ))}
      </div>
    </div>
  );
}

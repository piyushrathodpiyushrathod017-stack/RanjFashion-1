import Link from "next/link";
import { cookies } from "next/headers";
import { getCategories } from "@/lib/data";
import type { CategoryDTO } from "@/types";
import { LOCALES, type Locale } from "@/types";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { AdminLink } from "@/components/AdminLink";

async function getLocale(): Promise<Locale> {
  const cookie = (await cookies()).get("next-intl-locale")?.value;
  return LOCALES.includes(cookie as Locale) ? (cookie as Locale) : "en";
}

export async function Navbar() {
  const locale = await getLocale();
  const categories = await getCategories();

  return (
    <nav className="sticky top-0 z-40 border-b border-black/10 bg-white/80 backdrop-blur-md">
      <div className="container-custom">
        <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-0 lg:py-5">
          <Link href={`/${locale}`} className="flex items-center gap-2">
            <span className={["font-heading", "text-xl font-bold tracking-tight", "md:text-2xl"].join(" ")}>
              RANJFASHION
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium uppercase tracking-wider">
            <CategoryDropdown categories={categories} locale={locale} />
            <Link href={`/${locale}/products`} aria-label="Products">
              Products
            </Link>
            <Link href={`/${locale}/about`} aria-label="About">
              About
            </Link>
            <Link href={`/${locale}/contact`} aria-label="Contact">
              Contact
            </Link>
            <AdminLink />
            <LanguageSwitcher />
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <button className="p-2 hover:bg-black/5 rounded-md" aria-label="Menu">
              <span className="block w-5 h-[2px] bg-black mb-1.5"></span>
              <span className="block w-5 h-[2px] bg-black mb-1.5"></span>
              <span className="block w-5 h-[2px] bg-black"></span>
            </button>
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
    <div className="relative inline-block">
      <button className="flex items-center gap-1 hover:text-black/70 transition-colors">
        Category <span className="w-3 h-3 border-t border-black border-l border-black rotate-45 mt-0.5"></span>
      </button>
      <div className="absolute top-full left-0 mt-2 w-48 rounded-md border border-black bg-white text-black shadow-lg py-2 z-50 hidden md:block">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/${locale}/category/${c.slug}`}
            className="block px-4 py-2 text-sm hover:bg-beige transition-colors"
          >
            {c.name.en}
          </Link>
        ))}
      </div>
    </div>
  );
}

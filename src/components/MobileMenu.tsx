"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import type { CategoryDTO, Locale } from "@/types";
import { t, pick, localePath } from "@/lib/i18n";

export function MobileMenu({
  categories,
  locale,
}: {
  categories: CategoryDTO[];
  locale: Locale;
}) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="rounded-md p-2 hover:bg-black/5"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-50 border-b border-black/10 bg-white px-4 pb-6 pt-2 shadow-lg">
          <form action={localePath(locale, "/products")} className="mb-2 px-1 py-2">
            <label htmlFor="mobile-search" className="sr-only">
              {t(locale, "nav.search")}
            </label>
            <input
              id="mobile-search"
              type="search"
              name="search"
              placeholder={t(locale, "nav.search")}
              className="w-full rounded-md border border-black/20 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </form>
          <div className="space-y-1">
            <Link
              href={localePath(locale, "/products")}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-beige"
            >
              {t(locale, "nav.products")}
            </Link>
            <Link
              href={localePath(locale, "/about")}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-beige"
            >
              {t(locale, "nav.about")}
            </Link>
            <Link
              href={localePath(locale, "/contact")}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-beige"
            >
              {t(locale, "nav.contact")}
            </Link>
          </div>
          <div className="mt-4 border-t border-black/10 pt-4">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-black/50">
              {t(locale, "nav.category")}
            </p>
            <div className="grid grid-cols-2 gap-1">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={localePath(locale, `/category/${c.slug}`)}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm hover:bg-beige"
                >
                  {pick(locale, c.name)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

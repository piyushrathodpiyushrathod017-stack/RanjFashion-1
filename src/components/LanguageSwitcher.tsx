"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { LOCALES, LOCALE_NAMES, type Locale } from "@/types";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";

const LOCALE_COOKIE = "next-intl-locale";

export function LanguageSwitcher() {
  const t = useTranslations();
  const router = useRouter();
  const [locale, setLocale] = React.useState<Locale>("en");
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`)
    );
    if (match && LOCALES.includes(match[1] as Locale)) {
      setLocale(match[1] as Locale);
    }
  }, []);

  const setLanguage = (next: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    setLocale(next);
    router.refresh();
  };

  return (
    <div className="relative inline-block" role="none">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <Globe className="w-4 h-4 mr-1.5" aria-hidden="true" />
        {locale.toUpperCase()}
        <span className="ml-2 text-xs opacity-60">▾</span>
      </Button>
      {open && (
        <div
          role="listbox"
          aria-label={t("nav.language")}
          className="absolute right-0 mt-2 w-20 rounded-md border border-black bg-white text-black shadow-lg py-1 z-50"
        >
          {LOCALES.map((l) => (
            <button
              key={l}
              role="option"
              aria-selected={l === locale}
              onClick={() => {
                setLanguage(l);
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                l === locale ? "bg-beige font-semibold" : "hover:bg-black/5"
              }`}
            >
              {LOCALE_NAMES[l]} ({l.toUpperCase()})
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

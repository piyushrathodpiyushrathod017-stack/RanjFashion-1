import { messages } from "@/i18n/messages";
import { LOCALES, type Locale, type LocalizedMap } from "@/types";

/** Translate a flat message key for a locale, with optional {placeholders}. */
export function t(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>
): string {
  const template = messages[locale]?.[key] ?? messages.en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match
  );
}

/** Pick a localized value, falling back to English. */
export function pick(
  locale: Locale,
  value: LocalizedMap<string | undefined> | undefined
): string {
  if (!value) return "";
  return value[locale] || value.en || "";
}

/** Build a locale-prefixed path. */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Canonical + hreflang alternates for a page path (without locale). */
export function seoAlternates(locale: Locale, path: string) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const clean = path === "/" ? "" : path;
  const languages: Record<string, string> = {};
  for (const l of LOCALES) {
    languages[l] = `${base}/${l}${clean}`;
  }
  return {
    canonical: `${base}/${locale}${clean}`,
    languages,
  };
}

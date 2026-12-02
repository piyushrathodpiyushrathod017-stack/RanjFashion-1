import { messages } from "@/i18n/messages";
import type { Locale, LocalizedMap } from "@/types";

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

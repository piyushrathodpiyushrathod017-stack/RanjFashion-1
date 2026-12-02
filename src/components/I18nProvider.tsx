"use client";

import { IntlProvider } from "next-intl";
import type { NestedMessages } from "@/i18n/messages";
import type { Locale } from "@/types";

export function I18nProviderWrapper({ locale, messages, children }: {
  locale: Locale;
  messages: NestedMessages;
  children: React.ReactNode;
}) {
  return (
    <IntlProvider locale={locale} messages={messages} timeZone="Asia/Kolkata">
      {children}
    </IntlProvider>
  );
}

import { getRequestConfig } from "next-intl/server";
import { isValidLocale } from "@/types";

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;
  const locale = requestedLocale && isValidLocale(requestedLocale) ? requestedLocale : "en";
  return { locale, timeZone: "Asia/Kolkata" };
});

import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale, type Locale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "@/i18n/routing";

const messageLoaders = {
  en: () => import("../../messages/en.json"),
  es: () => import("../../messages/es.json"),
} satisfies Record<Locale, () => Promise<{ default: unknown }>>;

export default getRequestConfig(async ({ locale }) => {
  // `locale` is set when a caller passes one explicitly, e.g. getTranslations({ locale }).
  if (!locale) {
    const segment = await rootParams.locale();
    // The [locale] segment also matches unknown paths such as /unknown.txt.
    if (!hasLocale(routing.locales, segment)) notFound();
    locale = segment;
  }

  return { locale, messages: (await messageLoaders[locale]()).default };
});

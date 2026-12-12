import type { Locale } from "next-intl";
import { routing } from "@/i18n/routing";

interface LanguageSwitchProps {
  current: Locale;
  label: string;
  /** Each language's name, written in that language. */
  names: Record<Locale, string>;
}

/** Links to the home page in each language; the current one is marked with aria-current. */
export function LanguageSwitch({ current, label, names }: LanguageSwitchProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex gap-4 text-sm">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <a
              href={`/${locale}`}
              hrefLang={locale}
              lang={locale}
              aria-current={locale === current ? "true" : undefined}
              className="underline-offset-4 hover:underline aria-[current]:font-semibold"
            >
              {names[locale]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

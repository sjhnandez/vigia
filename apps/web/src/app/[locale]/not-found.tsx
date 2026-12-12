import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

// Rendered for unknown paths inside a valid locale, via [...rest]/page.tsx.
export default function NotFoundPage() {
  const t = useTranslations("NotFound");
  const locale = useLocale();

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-6 py-16 focus:outline-none">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-4">{t("description")}</p>
      <p className="mt-8">
        <Link href={`/${locale}`} className="underline underline-offset-4">
          {t("home")}
        </Link>
      </p>
    </main>
  );
}

import { useTranslations } from "next-intl";

export default function HomePage() {
  const t = useTranslations("HomePage");

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-6 py-16 focus:outline-none">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-4 text-lg text-zinc-700 dark:text-zinc-300">{t("lead")}</p>
      <p className="mt-8 text-sm text-zinc-600 dark:text-zinc-400">{t("status")}</p>
    </main>
  );
}

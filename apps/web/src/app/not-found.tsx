import Link from "next/link";
import { getTranslations } from "next-intl/server";
import "./globals.css";

// Rendered when the path doesn't start with a known locale (e.g. /unknown.txt), so the
// [locale] layout never runs. The locale is unknown, so the page offers both languages.
export default async function GlobalNotFound() {
  const [en, es] = await Promise.all([
    getTranslations({ locale: "en", namespace: "NotFound" }),
    getTranslations({ locale: "es", namespace: "NotFound" }),
  ]);

  return (
    <html lang="en">
      <body className="bg-white font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <main className="mx-auto max-w-3xl px-6 py-16">
          <h1 className="text-3xl font-semibold tracking-tight">{en("title")}</h1>
          <p className="mt-4">
            <Link href="/en" className="underline underline-offset-4">
              {en("home")}
            </Link>
          </p>
          <section lang="es" className="mt-12">
            <h2 className="text-3xl font-semibold tracking-tight">{es("title")}</h2>
            <p className="mt-4">
              <Link href="/es" hrefLang="es" className="underline underline-offset-4">
                {es("home")}
              </Link>
            </p>
          </section>
        </main>
      </body>
    </html>
  );
}

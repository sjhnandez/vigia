import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import "@/app/globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

// Rendered, and prerendered as static HTML, for every URL that matches no route: an unknown
// first segment (e.g. /unknown.txt, since [locale] allows only en and es) or an unknown path
// under a locale. It has no root layout around it (experimental.globalNotFound). The
// visitor's language may be unknown, so the page offers both.
async function messages() {
  return Promise.all([
    getTranslations({ locale: "en", namespace: "NotFound" }),
    getTranslations({ locale: "es", namespace: "NotFound" }),
  ]);
}

export async function generateMetadata(): Promise<Metadata> {
  const [en, es] = await messages();
  return { title: `${en("title")} · ${es("title")}` };
}

export default async function GlobalNotFound() {
  const [en, es] = await messages();

  return (
    <html lang="en" className={instrumentSans.variable}>
      <body className="bg-white font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        <main className="mx-auto max-w-3xl px-6 py-16">
          <h1 className="text-3xl font-semibold tracking-tight">{en("title")}</h1>
          <p className="mt-4">{en("description")}</p>
          <p className="mt-4">
            <Link href="/en" className="underline underline-offset-4">
              {en("home")}
            </Link>
          </p>
          <section lang="es" className="mt-12">
            <h2 className="text-3xl font-semibold tracking-tight">{es("title")}</h2>
            <p className="mt-4">{es("description")}</p>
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

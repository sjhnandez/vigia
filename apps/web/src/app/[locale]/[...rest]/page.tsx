import { notFound } from "next/navigation";

// Sends unknown paths under a locale to [locale]/not-found.tsx, which is localized.
export default function CatchAllPage(): never {
  notFound();
}

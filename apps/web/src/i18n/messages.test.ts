import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

interface Catalog {
  [key: string]: string | Catalog;
}

/** Every message in a catalog as [dotted key, text]. */
function messages(catalog: Catalog, prefix = ""): [key: string, text: string][] {
  return Object.entries(catalog).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? [[path, value] as [string, string]] : messages(value, path);
  });
}

const catalogs: Record<string, Catalog> = { en, es };

describe("message catalogs", () => {
  it("es has exactly the keys of en, so no string ships in one language only", () => {
    const keys = (catalog: Catalog) =>
      messages(catalog)
        .map(([key]) => key)
        .sort();
    expect(keys(es)).toEqual(keys(en));
  });

  it.each(Object.keys(catalogs))("%s has no empty messages", (locale) => {
    const empty = messages(catalogs[locale] ?? {}).filter(([, text]) => text.trim() === "");
    expect(empty).toEqual([]);
  });
});

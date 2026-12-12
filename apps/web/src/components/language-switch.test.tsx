/** @vitest-environment jsdom */
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageSwitch } from "@/components/language-switch";

const names = { en: "English", es: "Español" };

describe("LanguageSwitch", () => {
  it("links to each locale's home page, labelled in that language", () => {
    render(<LanguageSwitch current="en" label="Language" names={names} />);

    const links = within(screen.getByRole("navigation", { name: "Language" })).getAllByRole("link");

    expect(
      links.map((link) => ({
        name: link.textContent,
        href: link.getAttribute("href"),
        lang: link.getAttribute("lang"),
        hrefLang: link.getAttribute("hreflang"),
      })),
    ).toEqual([
      { name: "English", href: "/en", lang: "en", hrefLang: "en" },
      { name: "Español", href: "/es", lang: "es", hrefLang: "es" },
    ]);
  });

  it("marks only the current language", () => {
    render(<LanguageSwitch current="es" label="Idioma" names={names} />);

    expect(screen.getByRole("link", { name: "Español" }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("link", { name: "English" }).hasAttribute("aria-current")).toBe(false);
  });
});

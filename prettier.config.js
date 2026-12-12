import preset from "@vigia/config/prettier";

/** @type {import("prettier").Config} */
export default {
  ...preset,
  // Lets prettier-plugin-tailwindcss sort classes using the app's Tailwind theme.
  tailwindStylesheet: "./apps/web/src/app/globals.css",
};

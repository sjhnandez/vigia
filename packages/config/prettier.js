import { fileURLToPath } from "node:url";

/** Shared Prettier options; the root prettier.config.js applies them to the whole repo. */
export default {
  printWidth: 100,
  // Resolved here so the plugin loads from this package's dependencies.
  plugins: [fileURLToPath(import.meta.resolve("prettier-plugin-tailwindcss"))],
};

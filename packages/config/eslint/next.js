import nextVitals from "eslint-config-next/core-web-vitals";
import jsxA11y from "eslint-plugin-jsx-a11y";
import { defineConfig, globalIgnores } from "eslint/config";
import { base } from "./base.js";

/**
 * ESLint config for the Next.js app: Next's Core Web Vitals rules, the strict
 * jsx-a11y rule set, then the shared base.
 *
 * @param {{ tsconfigRootDir: string }} options See `base`.
 */
export function next(options) {
  return defineConfig(
    globalIgnores([".next/", "out/", "build/", "next-env.d.ts"]),
    nextVitals,
    // eslint-config-next registers the jsx-a11y plugin but turns on only a few of its rules.
    { files: ["**/*.{jsx,tsx}"], rules: jsxA11y.flatConfigs.strict.rules },
    base(options),
  );
}

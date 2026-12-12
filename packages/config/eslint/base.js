import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

/**
 * Base ESLint config for every package: strict, type-aware TypeScript rules.
 *
 * @param {{ tsconfigRootDir: string }} options Pass `import.meta.dirname` from the
 *   package's eslint.config.js so typed linting finds that package's tsconfig.
 */
export function base({ tsconfigRootDir }) {
  return defineConfig(
    globalIgnores([
      "**/dist/",
      "**/coverage/",
      "**/reports/",
      "**/playwright-report/",
      "**/test-results/",
    ]),
    js.configs.recommended,
    tseslint.configs.strictTypeChecked,
    tseslint.configs.stylisticTypeChecked,
    {
      languageOptions: {
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      linterOptions: { reportUnusedDisableDirectives: "error" },
      rules: {
        // An `any` needs an eslint-disable comment that says why (see CLAUDE.md).
        "@typescript-eslint/no-explicit-any": "error",
        "@typescript-eslint/consistent-type-imports": [
          "error",
          { fixStyle: "inline-type-imports" },
        ],
        "@typescript-eslint/no-import-type-side-effects": "error",
        "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
        eqeqeq: ["error", "always"],
      },
    },
    comments.recommended,
    {
      rules: {
        "@eslint-community/eslint-comments/require-description": [
          "error",
          { ignore: ["eslint-enable"] },
        ],
      },
    },
    {
      files: ["**/*.{js,mjs,cjs}"],
      extends: [tseslint.configs.disableTypeChecked],
      languageOptions: { globals: globals.node },
    },
    prettier,
  );
}

import { base } from "@vigia/config/eslint/base";

// Lints the repository's own scripts and config files. Each workspace package has its own
// eslint.config.js and `lint` script.
export default base({ tsconfigRootDir: import.meta.dirname });

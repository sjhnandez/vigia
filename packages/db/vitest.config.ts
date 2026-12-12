import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.int.test.ts"],
    // Starting a Postgres container takes seconds, and longer when the image is pulled.
    hookTimeout: 180_000,
    testTimeout: 30_000,
  },
});

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library unmounts on its own only when Vitest globals are on; they are off here.
afterEach(() => {
  cleanup();
});

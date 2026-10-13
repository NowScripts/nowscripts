import { defineConfig } from "vitest/config";

/**
 * Dedicated Vitest configuration.
 *
 * Vitest is deliberately given its own config instead of reusing `vite.config.ts`:
 * the app config pins Vite 4 for the production build, while Vitest ships with its own
 * Vite. Keeping them apart means neither the app build nor the tests can break the
 * other's toolchain.
 */
export default defineConfig({
  esbuild: {
    // Mirrors `compilerOptions.jsx: "react-jsx"` in tsconfig.json.
    jsx: "automatic",
  },
  test: {
    // jsdom is opted into per file with `// @vitest-environment jsdom`.
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    globals: false,
    restoreMocks: true,
  },
});

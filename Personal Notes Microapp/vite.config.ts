/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Path aliases live in tsconfig.paths.json; vite-tsconfig-paths reads them so
// Vite and Vitest resolve the same way. The bundle is emitted to build/ with
// relative asset paths (base: "./") so the host can load it over file://.
export default defineConfig({
  base: "./",
  plugins: [react(), tsconfigPaths()],
  server: {
    port: 3000,
  },
  build: {
    outDir: "build",
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    // Oxygen packages ship CSS side-effect imports; inline them so Vite
    // transforms the CSS instead of Node choking on the .css extension.
    server: {
      deps: {
        inline: [/@wso2\//, /@mui\//],
      },
    },
  },
});

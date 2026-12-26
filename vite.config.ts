import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    outDir: "dist/assets",
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        "mast-scroll": "src/lib/mast-scroll.ts",
        "staging-style": "src/style.css",
        "staging-ui": "src/lib/ui.ts",
        "staging-nayami": "src/sites/nayami/lib/ui.ts",
      },
      output: {
        entryFileNames: "[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },
  test: {
    include: ["scripts/**/*.test.ts", "src/**/*.test.ts", "src/**/*.test.tsx"],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}", "scripts/**/*.{ts,tsx}"],
      exclude: ["**/*.test.{ts,tsx}", "scripts/coverage-badge.ts"],
      reporter: ["text", "json-summary", "html"],
    },
  },
});

import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    outDir: "dist/assets",
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        "mast-scroll": "src/mast-scroll.ts",
        style: "src/style.css",
        "staging-style": "src/staging/style.css",
        "staging-ui": "src/staging/ui.ts",
      },
      output: {
        entryFileNames: "[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },
  test: {
    include: ["check.test.ts", "scripts/**/*.test.ts", "src/**/*.test.ts", "src/**/*.test.tsx"],
    environment: "node",
  },
});

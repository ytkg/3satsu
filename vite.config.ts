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
        style: "src/style.css",
        "staging-style": "src/staging/style.css",
        "staging-ui": "src/lib/ui.ts",
        "staging-toi": "src/sites/toi/lib/ui.ts",
        "staging-nayami": "src/sites/nayami/lib/ui.ts",
        "staging-apex": "src/sites/apex/lib/ui.ts",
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

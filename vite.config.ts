import { defineConfig } from "vitest/config";

export default defineConfig({
  build: {
    outDir: "dist/assets",
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        "mast-scroll": "src/mast-scroll.ts",
        style: "src/style.css",
      },
      output: {
        entryFileNames: "[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },
  test: {
    include: ["check.test.ts", "scripts/**/*.test.ts"],
    environment: "node",
  },
});

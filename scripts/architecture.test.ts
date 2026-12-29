import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { expect, test } from "vitest";

test("shared UI stays independent of individual site implementations and the app does not import build scripts", () => {
  const src = resolve("src");
  const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter(
    (file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file),
  );
  for (const file of files) {
    const source = readFileSync(join(src, file), "utf8");
    for (const [, specifier] of source.matchAll(/\bfrom\s+"(\.[^"]+)"/g)) {
      const target = relative(src, resolve(src, dirname(file), specifier));
      expect(target.startsWith(".."), file + " imports " + target).toBe(false);
      if (file.startsWith("components/") || file.startsWith("sites/shared/")) {
        expect(target, file + " imports " + target).not.toMatch(
          /^sites\/(apex|toi|ehon|nayami|author|city|job|dashboard)\//,
        );
      }
    }
  }
});

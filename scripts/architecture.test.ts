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
      // Each site adapter may import its own versioned catalog JSON, but no other
      // dependency outside src/ is permitted.
      const siteAdapter = file.match(/^sites\/(author|city|job)\/lib\/catalog\.ts$/);
      if (siteAdapter && target === "../catalog/" + siteAdapter[1] + "/data/catalog.json") continue;
      expect(target.startsWith(".."), file + " imports " + target).toBe(false);
      if (file.startsWith("components/") || file.startsWith("sites/shared/")) {
        expect(target, file + " imports " + target).not.toMatch(
          /^sites\/(apex|toi|ehon|nayami|author|city|job|dashboard)\//,
        );
      }
    }
  }
});

import { expect, test } from "vitest";
import { legacyToiPath } from "./legacy.ts";

test("old Toi fragments resolve on the future apex without replacing the plain entrance", () => {
  expect(legacyToiPath("", ["reading"])).toBeUndefined();
  expect(legacyToiPath("main", ["reading"])).toBeUndefined();
  expect(legacyToiPath("q-001", ["reading"])).toBe("/questions/#q-001");
  expect(legacyToiPath("reading", ["reading"])).toBe("/questions/#reading");
  expect(legacyToiPath("archive", ["reading"])).toBe("/#find");
  expect(legacyToiPath("about", ["reading"])).toBe("/about/");
});

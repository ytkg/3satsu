import { expect, test } from "vitest";
import { importFavorites, transferFragment, validFavorites } from "./favorites.ts";
test("transfer keeps valid legacy IDs, filters by destination catalog and removes duplicates", () => {
  const fragment = transferFragment(["a-book", "a-book", "../bad", "isbn-9784005010110", "gone"]);
  expect(importFavorites(fragment, new Set(["a-book", "isbn-9784005010110"]))).toEqual([
    "a-book",
    "isbn-9784005010110",
  ]);
});
test("malformed or unrecognized saved data is ignored", () => {
  expect(importFavorites("#favorites=oops", new Set())).toEqual([]);
  expect(validFavorites({ book: "a" })).toEqual([]);
  expect(validFavorites(["<script>", 42, "valid-id"])).toEqual(["valid-id"]);
});

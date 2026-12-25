import test from "node:test";
import assert from "node:assert/strict";
import { isbn13 } from "./import-snapshots.mjs";

test("ISBN-13 normalization preserves editions and rejects bad checksums", () => {
  assert.equal(isbn13("978-4-00-501011-0"), "9784005010110");
  assert.equal(isbn13("9784911362013"), "9784911362013");
  assert.throws(() => isbn13("9784005010111"), /Invalid ISBN/);
  assert.throws(() => isbn13("4005010113"), /ISBN-13/);
});

import { test } from "vitest";
import assert from "node:assert/strict";
import { isbn13 } from "./import-snapshots.ts";

test("ISBN-13 normalization preserves editions and rejects bad checksums", () => {
  assert.equal(isbn13("978-4-00-501011-0"), "9784005010110");
  assert.equal(isbn13("9784911362013"), "9784911362013");
  assert.throws(() => isbn13("9784005010111"), /Invalid ISBN/);
  assert.throws(() => isbn13("4005010113"), /ISBN-13/);
});

import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { importSnapshots, assertSnapshotMatchesSources } from "./import-snapshots.ts";

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "3satsu-fixture-"));
  const roots = { toi: join(root, "toi"), ehon: join(root, "ehon"), nayami: join(root, "nayami") };
  const isbn = ["9784005010110", "9784911362013", "9784907461515"];
  const ids = ["a", "b", "c"];
  const entries = ids.map((id, i) => ({
    id,
    title: "サンプル" + id,
    author: "著者" + id,
    publisher: "出版社",
    isbn13: isbn[i],
    pages: 100,
  }));
  const cover = {
    publisher: "出版社",
    file: "cover.jpg",
    credit: "出典",
    evidence: "https://example.com/",
  };
  const selection = ids.map((book) => ({ book, reason: "選定理由" }));
  const files = {
    toi: {
      selections: {
        books: Object.fromEntries(entries.map((book) => [book.id, book])),
        questions: { q: selection },
      },
      covers: Object.fromEntries(ids.map((id) => [id, cover])),
      "book-metadata": Object.fromEntries(
        entries.map((book) => [book.id, { isbn: book.isbn13, pages: book.pages }]),
      ),
      questions: [{ id: "group", title: "分類", questions: [{ id: "q", text: "問い" }] }],
      tags: {},
      "recent-questions": [],
      "selection-review": {},
    },
    ehon: {
      books: entries.map((book, i) => ({
        ...book,
        title: i === 0 ? "表記違い" : book.title,
        credit: book.author,
        cover: "covers/" + book.id + ".jpg",
        cover_rights: "https://example.com/",
      })),
      collections: [
        {
          id: "set",
          title: "テーマ",
          ages: ["0〜1歳"],
          books: ids.map((id) => [id, "ラベル", "理由"]),
        },
      ],
      "cover-policy": {},
      "selection-review": {},
    },
    nayami: {
      books: Object.fromEntries(
        entries.map((book) => [
          book.id,
          { ...book, cover, metadata: { isbn: book.isbn13, pages: book.pages } },
        ]),
      ),
      publication: [{ id: "theme", goals: ["change"] }],
      selections: [
        {
          id: "theme",
          title: "悩み",
          category: "仕事",
          subcategory: "仕事",
          goals: { change: selection, rest: selection },
        },
      ],
      "book-introductions": {},
      "cover-policy": {},
      "selection-review": {},
      "reviewed-selections": {},
    },
  };
  function writeFiles() {
    for (const site of ["toi", "ehon", "nayami"] as const) {
      const data = join(roots[site], "data");
      mkdirSync(data, { recursive: true });
      for (const [name, value] of Object.entries(files[site])) {
        writeFileSync(join(data, name + ".json"), JSON.stringify(value));
      }
    }
  }
  writeFiles();
  return {
    roots,
    files,
    writeFiles,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

test("deduplicates ISBNs and keeps source rights, site paths, reasons and drafts", () => {
  const f = fixture();
  try {
    const result = importSnapshots(f.roots);
    assert.equal(Object.keys(result.books).length, 3);
    const book = result.books["9784005010110"];
    assert.equal(Object.keys(book.sources).length, 3);
    assert.equal(book.sources.toi?.a.cover.credit, "出典");
    assert.equal(book.sources.ehon?.a.cover.file, "covers/a.jpg");
    assert.equal(book.sources.nayami?.a.cover.evidence, "https://example.com/");
    assert.equal(result.conflicts.length, 1);
    assert.equal(result.conflicts[0].field, "title");
    assert.equal(result.sites.toi.groups[0].questions[0].path, "/questions/q/");
    assert.equal(result.sites.ehon.collections[0].selection[0].reason, "理由");
    const theme = result.sites.nayami.themes[0];
    assert.deepEqual(theme.publishedGoals, ["change"]);
    assert.equal(theme.selections.rest.length, 3);
  } finally {
    f.cleanup();
  }
});

test("rejects duplicate editions and unresolved publication goals", () => {
  const f = fixture();
  try {
    f.files.toi.selections.questions.q[1].book = "a";
    f.writeFiles();
    assert.throws(() => importSnapshots(f.roots), /Duplicate edition/);
    f.files.toi.selections.questions.q[1].book = "b";
    f.files.nayami.publication[0].goals = ["understand"];
    f.writeFiles();
    assert.throws(() => importSnapshots(f.roots), /Publication manifest mismatch/);
  } finally {
    f.cleanup();
  }
});

test("rejects a snapshot that no longer matches the source revisions", () => {
  const f = fixture();
  try {
    const original = importSnapshots(f.roots);
    assert.doesNotThrow(() => assertSnapshotMatchesSources(original, f.roots));
    f.files.toi.selections.questions.q[0].reason = "選び直した理由";
    f.writeFiles();
    assert.throws(() => assertSnapshotMatchesSources(original, f.roots), /Snapshot is stale/);
  } finally {
    f.cleanup();
  }
});

import { legacyLocalRedirect } from "./legacy-metadata.ts";
test("only matching local non-indexable legacy aliases are migrated", () => {
  const path = "/authors/old/";
  const origin = "https://3satsu.com";
  const html =
    '<head><meta name="robots" content="noindex"><link rel="canonical" href="https://3satsu.com/books/isbn-123/"><meta http-equiv="refresh" content="0;url=../../books/isbn-123/"></head>';
  assert.equal(legacyLocalRedirect(html, path, origin), "/books/isbn-123/");
  assert.equal(
    legacyLocalRedirect(html.replaceAll(origin, "https://outside.invalid"), path, origin),
    undefined,
  );
  assert.equal(legacyLocalRedirect(html.replace("noindex", "index"), path, origin), undefined);
  assert.equal(
    legacyLocalRedirect(
      html.replace("0;url=../../books/isbn-123/", "0;url=../../authors/old/"),
      path,
      origin,
    ),
    undefined,
  );
});

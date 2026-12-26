import { test } from "vitest";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isbn13, importSnapshots, assertSnapshotMatchesSources } from "./import-snapshots.ts";
import { legacyLocalRedirect } from "./legacy-metadata.ts";
import { adaptSite, searchText } from "../src/lib/model.ts";
import { renderToStaticMarkup } from "react-dom/server";
import { registerRoutes } from "../src/sites/toi/lib/routes.tsx";

test("ISBN-13 normalization preserves editions and rejects bad checksums", () => {
  assert.equal(isbn13("978-4-00-501011-0"), "9784005010110");
  assert.equal(isbn13("9784911362013"), "9784911362013");
  assert.throws(() => isbn13("9784005010111"), /Invalid ISBN/);
  assert.throws(() => isbn13("4005010113"), /ISBN-13/);
});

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
      tags: { labels: { life: "暮らし" }, questions: { q: ["life"] }, books: { a: ["life"] } },
      "recent-questions": { ids: ["q"], dates: { q: "2026-12-26" } },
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
          category: "生活",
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

test("site adapters preserve the published catalog, site-specific display and search fields", () => {
  const f = fixture();
  try {
    const snapshot = importSnapshots(f.roots);
    const toi = adaptSite(snapshot, "toi");
    const ehon = adaptSite(snapshot, "ehon");
    const nayami = adaptSite(snapshot, "nayami");
    assert.equal(toi.themes[0].categoryId, "group");
    assert.deepEqual(toi.themes[0].tags, ["life"]);
    assert.equal(toi.recent?.dates.q, "2026-12-26");
    assert.match(searchText(toi, toi.themes[0]), /暮らし.*サンプルa.*著者a.*選定理由/);
    assert.equal(ehon.books[0].title, "表記違い");
    assert.deepEqual(ehon.themes[0].ages, ["0〜1歳"]);
    assert.equal(ehon.themes[0].sets[0].picks[0].label, "ラベル");
    assert.deepEqual(
      nayami.themes[0].sets.map((s) => s.goal),
      ["change"],
    );
    for (const data of [toi, ehon, nayami]) {
      assert.equal(data.books.length, 3);
      assert.equal(data.bookById.get("a")?.isbn, "9784005010110");
    }
    snapshot.sites.nayami.themes[0].selections.change[0].isbn = "9784911362013";
    assert.throws(() => adaptSite(snapshot, "nayami"), /Invalid selection theme/);
  } finally {
    f.cleanup();
  }
});

test("Toi archive registers pagination, author and tag routes without exposing unused tags", () => {
  const f = fixture();
  try {
    const snapshot = importSnapshots(f.roots);
    const data = adaptSite(snapshot, "toi");
    const original = data.themes[0];
    data.themes = Array.from({ length: 25 }, (_, i) => ({
      ...original,
      id: "q-" + i,
      title: "問い " + i,
      path: "/questions/q-" + i + "/",
    }));
    const pages = new Map<string, { html: string; indexable: boolean }>();
    registerRoutes({
      data,
      snapshot,
      writePage: (path, _title, content, _schema, indexable = true) => {
        assert.ok(!pages.has(path));
        pages.set(path, { html: renderToStaticMarkup(content), indexable });
      },
      routeExists: (path) => pages.has(path),
    });
    const first = pages.get("/questions/categories/group/")!.html;
    const second = pages.get("/questions/categories/group/page/2/")!.html;
    assert.match(first, /全25問のうち 1〜24問/);
    assert.match(second, /全25問のうち 25〜25問/);
    assert.match(second, /問い 24/);
    assert.doesNotMatch(second, /問い 23/);
    assert.match(first, /href="\/questions\/categories\/group\/page\/2\/"/);
    assert.match(pages.get("/authors/")!.html, /著者a/);
    assert.equal([...pages.keys()].filter((p) => /^\/authors\/[a-f0-9]{10}\/$/.test(p)).length, 3);
    assert.match(pages.get("/tags/questions/life/")!.html, /同じタグの本を見る/);
    assert.match(pages.get("/tags/books/life/")!.html, /サンプルa/);
    assert.equal(pages.get("/tags/life/")!.indexable, false);
  } finally {
    f.cleanup();
  }
});

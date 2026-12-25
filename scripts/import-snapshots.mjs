/** Read existing content without modifying it. Output is staging data, never production. */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { strict as assert } from "node:assert";

export function isbn13(value) {
  const isbn = String(value ?? "").replace(/[\s-]/gu, "");
  assert.match(isbn, /^97[89]\d{10}$/, "ISBN-13 is required");
  const checksum = [...isbn].reduce((sum, d, i) => sum + Number(d) * (i % 2 ? 3 : 1), 0);
  assert.equal(checksum % 10, 0, "Invalid ISBN-13: " + isbn);
  return isbn;
}
const read = (root, name) => JSON.parse(readFileSync(join(root, "data", name + ".json"), "utf8"));
const first = (...values) => values.find((v) => v !== undefined && v !== null && v !== "");
const normalizeText = (v) =>
  typeof v === "string" ? v.normalize("NFKC").replace(/\s+/gu, "").trim() : v;
const compare = (a, b) => normalizeText(a) === normalizeText(b);

export function importSnapshots({ toi, ehon, nayami }) {
  const books = {},
    sites = {},
    conflicts = [];
  function add(site, id, entry, cover, meta) {
    const isbn = isbn13(first(meta.isbn, meta.isbn13));
    const common = {
      isbn,
      title: entry.title,
      author: first(entry.author, entry.credit),
      publisher: first(cover.publisher, entry.publisher),
      pages: first(meta.pages, entry.pages),
      priceYen: entry.price_yen,
      published: meta.published,
      format: meta.format,
    };
    assert.ok(common.title && common.author && common.publisher, site + " incomplete: " + id);
    books[isbn] ??= { isbn, editions: {}, sources: {} };
    const book = books[isbn];
    book.sources[site] ??= {};
    assert.ok(!book.sources[site][id], "Repeated ID " + site + "/" + id);
    // Keep the original metadata, credit, rights and exact cover source separate per legacy entry.
    book.sources[site][id] = { entry, cover, metadata: meta };
    for (const [field, value] of Object.entries(common)) {
      if (value == null) continue;
      if (book.editions[field] === undefined) book.editions[field] = value;
      else if (!compare(book.editions[field], value))
        conflicts.push({
          isbn,
          field,
          prior: book.editions[field],
          candidate: value,
          site,
          legacyId: id,
        });
    }
    return isbn;
  }
  function selections(items, map) {
    assert.equal(items.length, 3, "A selection must contain three books");
    const result = items.map((entry) => {
      const legacyId = Array.isArray(entry) ? entry[0] : entry.book;
      assert.ok(map[legacyId], "Unknown book " + legacyId);
      return Array.isArray(entry)
        ? { legacyId, isbn: map[legacyId], label: entry[1], reason: entry[2] }
        : { ...entry, legacyId, isbn: map[legacyId] };
    });
    assert.equal(new Set(result.map((e) => e.isbn)).size, 3, "Duplicate edition within selection");
    return result;
  }
  {
    const source = read(toi, "selections"),
      covers = read(toi, "covers"),
      metadata = read(toi, "book-metadata");
    const bookIdMap = Object.fromEntries(
      Object.entries(source.books).map(([id, b]) => [
        id,
        add("toi", id, b, covers[id], metadata[id]),
      ]),
    );
    const groups = read(toi, "questions").map((group) => ({
      ...group,
      questions: group.questions.map((q) => ({
        ...q,
        path: "/questions/" + q.id + "/",
        selection: source.questions[q.id] ? selections(source.questions[q.id], bookIdMap) : null,
      })),
    }));
    sites.toi = {
      bookIdMap,
      groups,
      tags: read(toi, "tags"),
      recent: read(toi, "recent-questions"),
      selectionReview: read(toi, "selection-review"),
      legacyOrigin: "https://3satsu.com",
      route: "/questions/",
    };
    assert.equal(
      groups.flatMap((g) => g.questions).filter((q) => q.selection).length,
      Object.keys(source.questions).length,
    );
  }
  {
    const source = read(ehon, "books");
    const bookIdMap = Object.fromEntries(
      source.map((b) => [
        b.id,
        add(
          "ehon",
          b.id,
          b,
          {
            publisher: b.publisher,
            file: b.cover,
            image: b.cover_source,
            evidence: b.cover_rights,
            sha256: b.cover_sha256,
            width: b.cover_width,
            height: b.cover_height,
            checked: b.cover_checked,
          },
          b,
        ),
      ]),
    );
    const collections = read(ehon, "collections").map((t) => ({
      ...t,
      path: "/sets/" + t.id + "/",
      selection: selections(t.books, bookIdMap),
    }));
    sites.ehon = {
      bookIdMap,
      collections,
      coverPolicy: read(ehon, "cover-policy"),
      selectionReview: read(ehon, "selection-review"),
      legacyOrigin: "https://ehon.3satsu.com",
      route: "/sets/",
    };
  }
  {
    const source = read(nayami, "books"),
      publication = read(nayami, "publication"),
      introductions = read(nayami, "book-introductions");
    const bookIdMap = Object.fromEntries(
      Object.entries(source).map(([id, b]) => [id, add("nayami", id, b, b.cover, b.metadata)]),
    );
    const visible = new Map(publication.map((t) => [t.id, t.goals]));
    const themes = read(nayami, "selections").map((t) => ({
      ...t,
      path: "/themes/" + t.id + "/",
      publishedGoals: visible.get(t.id) ?? [],
      selections: Object.fromEntries(
        Object.entries(t.goals).map(([goal, items]) => [goal, selections(items, bookIdMap)]),
      ),
    }));
    assert.ok(
      publication.every((p) =>
        themes.some((t) => t.id === p.id && p.goals.every((g) => t.selections[g])),
      ),
      "Publication manifest mismatch",
    );
    sites.nayami = {
      bookIdMap,
      themes,
      publication,
      introductions,
      coverPolicy: read(nayami, "cover-policy"),
      selectionReview: read(nayami, "selection-review"),
      reviewedSelections: read(nayami, "reviewed-selections"),
      legacyOrigin: "https://nayami.3satsu.com",
      route: "/themes/",
    };
  }
  return { schemaVersion: 1, books, sites, conflicts };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [toi, ehon, nayami, out] = process.argv.slice(2);
  if (!out) throw Error("Usage: node scripts/import-snapshots.mjs TOI EHON NAYAMI OUTPUT_DIR");
  const stage = importSnapshots({ toi, ehon, nayami });
  mkdirSync(out, { recursive: true });
  for (const [key, value] of Object.entries(stage))
    writeFileSync(join(out, key + ".json"), JSON.stringify(value, null, 2) + "\n");
  const { sites, books, conflicts } = stage;
  console.log(
    JSON.stringify(
      {
        isbnEditions: Object.keys(books).length,
        toiQuestions: sites.toi.groups.flatMap((g) => g.questions).filter((q) => q.selection)
          .length,
        ehonThemes: sites.ehon.collections.length,
        nayamiThemes: sites.nayami.publication.length,
        metadataConflicts: conflicts.length,
      },
      null,
      2,
    ),
  );
}

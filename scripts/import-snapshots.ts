/** Read existing content without modifying it. Output is staging data, never production. */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { strict as assert } from "node:assert";
import type {
  BookMetadata,
  Cover,
  EhonBook,
  EhonCollection,
  Edition,
  EditionFields,
  LegacyBook,
  MetadataConflict,
  NayamiBook,
  NayamiTheme,
  Publication,
  Selection,
  SelectionInput,
  SiteId,
  ToiGroup,
  ToiSelections,
} from "./snapshot-types.ts";

export function isbn13(value: unknown) {
  const isbn = String(value ?? "").replace(/[\s-]/gu, "");
  assert.match(isbn, /^97[89]\d{10}$/, "ISBN-13 is required");
  const checksum = [...isbn].reduce((sum, d, i) => sum + Number(d) * (i % 2 ? 3 : 1), 0);
  assert.equal(checksum % 10, 0, "Invalid ISBN-13: " + isbn);
  return isbn;
}
const read = <T>(root: string, name: string): T =>
  JSON.parse(readFileSync(join(root, "data", name + ".json"), "utf8")) as T;
const first = <T>(...values: (T | undefined | null)[]): T | undefined | null =>
  values.find((v) => v !== undefined && v !== null && v !== "");

const normalizeText = (v: unknown) =>
  typeof v === "string" ? v.normalize("NFKC").replace(/\s+/gu, "").trim() : v;
const compare = (a: unknown, b: unknown) => normalizeText(a) === normalizeText(b);

export function importSnapshots({ toi, ehon, nayami }: Record<SiteId, string>) {
  const books: Record<string, Edition> = {};
  const conflicts: MetadataConflict[] = [];
  function add(
    site: SiteId,
    id: string,
    entry: LegacyBook,
    cover: Cover,
    meta: BookMetadata,
  ): string {
    const isbn = isbn13(first(meta.isbn, meta.isbn13));
    const common: EditionFields = {
      isbn,
      title: entry.title,
      author: first(entry.author, entry.credit) ?? undefined,
      publisher: first(cover.publisher, entry.publisher) ?? undefined,
      pages: first(meta.pages, entry.pages) ?? undefined,
      priceYen: entry.price_yen ?? undefined,
      published: meta.published,
      format: meta.format,
    };
    assert.ok(common.title && common.author && common.publisher, site + " incomplete: " + id);
    books[isbn] ??= { isbn, editions: {}, sources: {} };
    const book = books[isbn];
    const sources = (book.sources[site] ??= {});
    assert.ok(!sources[id], "Repeated ID " + site + "/" + id);
    // Keep the original metadata, credit, rights and exact cover source separate per legacy entry.
    sources[id] = { entry, cover, metadata: meta };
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
  function selections(items: SelectionInput[], map: Record<string, string>): Selection[] {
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
  const toiSite = (() => {
    const source = read<ToiSelections>(toi, "selections"),
      covers = read<Record<string, Cover>>(toi, "covers"),
      metadata = read<Record<string, BookMetadata>>(toi, "book-metadata");
    const bookIdMap = Object.fromEntries(
      Object.entries(source.books).map(([id, b]) => [
        id,
        add("toi", id, b, covers[id], metadata[id]),
      ]),
    );
    const groups = read<ToiGroup[]>(toi, "questions").map((group) => ({
      ...group,
      questions: group.questions.map((q) => ({
        ...q,
        path: "/questions/" + q.id + "/",
        selection: source.questions[q.id] ? selections(source.questions[q.id], bookIdMap) : null,
      })),
    }));
    const result = {
      bookIdMap,
      groups,
      tags: read(toi, "tags"),
      recent: read(toi, "recent-questions"),
      selectionReview: read(toi, "selection-review"),
      legacyOrigin: "https://toi.3satsu.com",
      route: "/questions/",
    };
    assert.equal(
      groups.flatMap((g) => g.questions).filter((q) => q.selection).length,
      Object.keys(source.questions).length,
    );
    return result;
  })();
  const ehonSite = (() => {
    const source = read<EhonBook[]>(ehon, "books");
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
    const collections = read<EhonCollection[]>(ehon, "collections").map((t) => ({
      ...t,
      path: "/sets/" + t.id + "/",
      selection: selections(t.books, bookIdMap),
    }));
    return {
      bookIdMap,
      collections,
      coverPolicy: read(ehon, "cover-policy"),
      selectionReview: read(ehon, "selection-review"),
      legacyOrigin: "https://ehon.3satsu.com",
      route: "/sets/",
    };
  })();
  const nayamiSite = (() => {
    const source = read<Record<string, NayamiBook>>(nayami, "books"),
      publication = read<Publication[]>(nayami, "publication"),
      introductions = read<Record<string, string>>(nayami, "book-introductions");
    const bookIdMap = Object.fromEntries(
      Object.entries(source).map(([id, b]) => [id, add("nayami", id, b, b.cover, b.metadata)]),
    );
    const visible = new Map(publication.map((t) => [t.id, t.goals]));
    const themes = read<NayamiTheme[]>(nayami, "selections").map((t) => ({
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
    return {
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
  })();
  return {
    schemaVersion: 1,
    books,
    sites: { toi: toiSite, ehon: ehonSite, nayami: nayamiSite },
    conflicts,
  };
}
export function assertSnapshotMatchesSources(
  snapshot: ReturnType<typeof importSnapshots>,
  roots: Record<SiteId, string>,
) {
  assert.deepEqual(
    snapshot,
    importSnapshots(roots),
    "Snapshot is stale: import the source repositories again",
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [toi, ehon, nayami, out] = process.argv.slice(2);
  if (!toi || !ehon || !nayami || !out)
    throw Error("Usage: node --import tsx scripts/import-snapshots.ts TOI EHON NAYAMI OUTPUT_DIR");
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

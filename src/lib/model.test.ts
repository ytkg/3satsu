import { test, expect } from "vitest";
import { adaptBook, amazonForIsbn } from "./model.ts";
import type { Edition } from "./snapshot.ts";

const isbn = "9784005010110";
const base: Edition = {
  isbn,
  editions: { title: "共通タイトル", author: "著者", publisher: "出版社" },
  sources: {
    ehon: {
      a: {
        entry: {
          title: "個別サイトの書名",
          credit: "著者 作",
          publisher: "出版社",
          source: "https://example.com/book",
          price_yen: 1200,
        },
        cover: {
          publisher: "出版社",
          file: "covers/a.jpg",
          evidence: "https://example.com/rights",
        },
        metadata: { isbn13: isbn, pages: 100 },
      },
    },
  },
};
test("site-specific metadata, cover evidence and ISBN affiliate link remain intact", () => {
  const b = adaptBook("ehon", "a", base);
  expect(b.title).toBe("個別サイトの書名");
  expect(b.author).toBe("著者 作");
  expect(b.amazon).toBe(amazonForIsbn(isbn));
  expect(b.amazon).toMatch(/tag=ytkg04-22$/);
  expect(b.raw.cover.evidence).toBe("https://example.com/rights");
  expect(b.pages).toBe(100);
  expect(b.price).toBe(1200);
});
test("no affiliate link is added for held publishers", () => {
  const held = structuredClone(base);
  held.sources.ehon!.a.entry.publisher = "ポプラ社";
  held.sources.ehon!.a.cover.publisher = "ポプラ社";
  expect(adaptBook("ehon", "a", held).amazon).toBeUndefined();
});
test("missing Nayami paper edition does not become an invented Amazon link", () => {
  const x: Edition = {
    isbn,
    editions: {},
    sources: {
      nayami: {
        a: {
          entry: { title: "本", author: "著者", url: "https://example.com/book" },
          cover: { publisher: "出版社", file: "a.jpg" },
          metadata: { isbn },
        },
      },
    },
  };
  expect(adaptBook("nayami", "a", x).amazon).toBeUndefined();
});

test("Toi preserves a verified remote cover and replaces the affiliate tag", () => {
  const edition = structuredClone(base);
  const source = edition.sources.ehon!.a;
  edition.sources.toi = {
    a: {
      ...source,
      entry: { ...source.entry, amazon: "https://www.amazon.co.jp/dp/4005010113?tag=old" },
      cover: { publisher: "出版社", googleBooks: { image: "https://example.com/cover.jpg" } },
      metadata: { pages: 200, published: "2026-12-26" },
    },
  };
  const book = adaptBook("toi", "a", edition);
  expect(book.cover).toBe("https://example.com/cover.jpg");
  expect(book.amazon).toBe("https://www.amazon.co.jp/dp/4005010113?tag=ytkg04-22");
  expect(book.pages).toBe(200);
  expect(book.published).toBe("2026-12-26");
  edition.sources.toi.a.entry.amazon = "https://example.com/dp/4005010113";
  expect(() => adaptBook("toi", "a", edition)).toThrow("Invalid Amazon URL");
  expect(() => adaptBook("toi", "missing", edition)).toThrow("Unknown source");
});

test("invalid source URLs and missing unapproved covers are rejected", () => {
  const edition = structuredClone(base);
  edition.sources.ehon!.a.entry.source = "http://example.com/book";
  expect(() => adaptBook("ehon", "a", edition)).toThrow("Invalid source URL");
  edition.sources.ehon!.a.cover.file = undefined;
  expect(() => adaptBook("ehon", "a", edition)).toThrow("Incomplete edition");
});

test("Nayami's explicitly approved digital editions use an ISBN search", () => {
  const edition = structuredClone(base);
  edition.isbn = "9784781617787";
  edition.sources.nayami = { a: edition.sources.ehon!.a };
  expect(adaptBook("nayami", "a", edition).amazon).toBe(
    "https://www.amazon.co.jp/s?k=9784781617787&i=digital-text&tag=ytkg04-22",
  );
});

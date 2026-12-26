import { test, expect } from "vitest";
import { adaptBook, amazonForIsbn } from "./model.ts";
import type { Edition } from "../../scripts/snapshot-types.ts";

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

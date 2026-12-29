import { expect, test } from "vitest";
import { buildDashboard, percentage } from "./stats.ts";
import type { Book, SiteData } from "../../../lib/model.ts";
import type { CatalogSiteId } from "../../../lib/snapshot.ts";

function data(site: CatalogSiteId): SiteData {
  const books = [
    ["a", "111", "新潮文庫"],
    ["b", "111", "新潮社"],
    ["c", "222", " 岩波書店 "],
    ["private", "333", "未公開書籍の出版社"],
  ].map(([id, isbn, publisher]): Book => ({
    id,
    isbn,
    publisher,
    title: "タイトル",
    author: "作家",
    cover: "a.jpg",
    credit: "",
    source: "https://example.com",
    raw: { entry: { title: "本" }, cover: {}, metadata: {} },
  }));
  const picks = books
    .slice(0, 3)
    .map((book) => ({ legacyId: book.id, isbn: book.isbn, reason: "選書理由" }));
  const theme = {
    id: "visible",
    title: "公開",
    category: "category",
    path: "/",
    sets: [{ picks, ...(site === "nayami" ? { goal: "change" } : {}) }],
  };
  return { site, books, themes: [theme], bookById: new Map(books.map((book) => [book.id, book])) };
}

test("aggregates only public selections, distinct ISBNs and normalized publishers", () => {
  const catalog = {
    toi: data("toi"),
    ehon: data("ehon"),
    nayami: data("nayami"),
    author: data("author"),
    city: data("city"),
    job: data("job"),
  };
  const dashboard = buildDashboard(
    catalog,
    {
      toi: { visible: { after: ["a", "b", "c"] }, notPublic: { after: ["private"] } },
      ehon: { visible: { selected: ["a", "b", "c"] } },
      nayami: { "visible|change": { after: ["a", "c", "private"] } },
    },
    {
      toi: "2026-12-27",
      ehon: "2026-12-27",
      nayami: "2026-12-27",
      author: "2026-12-27",
      city: "2026-12-28",
      job: "2026-12-29",
    },
  );
  expect(dashboard.books).toBe(12);
  expect(dashboard.uniqueBooks).toBe(2);
  expect(dashboard.slots).toBe(18);
  expect(dashboard.publishers).toEqual(
    expect.arrayContaining([
      { publisher: "新潮社", count: 6 },
      { publisher: "岩波書店", count: 6 },
    ]),
  );
  expect(dashboard.publishers).toHaveLength(2);
  expect(dashboard.sites.map((site) => [site.books, site.slots])).toEqual([
    [2, 3],
    [2, 3],
    [2, 3],
    [2, 3],
    [2, 3],
    [2, 3],
  ]);
  expect(dashboard.sites.map((site) => site.progress)).toEqual([
    [{ label: "選書の見直し", count: 1, total: 1, unit: "問" }],
    [
      { label: "選書の見直し", count: 1, total: 1, unit: "テーマ" },
      { label: "テーマ追加", count: 1, total: 500, unit: "テーマ" },
    ],
    [
      { label: "選書の見直し", count: 0, total: 1, unit: "セット" },
      { label: "テーマ追加", count: 1, total: 1000, unit: "テーマ" },
    ],
    [{ label: "作家追加", count: 1, total: 500, unit: "人" }],
    [{ label: "地域追加", count: 1, total: 100, unit: "地域" }],
    [{ label: "職業追加", count: 1, total: 100, unit: "職業" }],
  ]);
  expect(percentage(2, 3)).toBeCloseTo(66.67);
  expect(percentage(0, 0)).toBe(0);
});

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import catalog from "../../../../catalog/job/data/catalog.json" with { type: "json" };
import { jobData } from "./catalog.ts";
import { searchText } from "../../../lib/model.ts";
import { matchesSearch } from "../../../lib/search.ts";
import { Layout } from "../../../components/Layout.tsx";
import { Home } from "../pages/Home.tsx";
import { ThemeDetail } from "../../shared/pages/ThemeDetail.tsx";
import { BookDetail } from "../../shared/pages/BookDetail.tsx";
import { About } from "../../shared/pages/About.tsx";

test("occupations contain distinct verified books, label fiction and nonfiction, and preserve original covers", () => {
  const data = jobData();
  expect(new Set(data.themes.map((theme) => theme.id)).size).toBe(data.themes.length);
  expect(new Set(catalog.books.map((book) => book.genre))).toEqual(
    new Set(["小説", "ノンフィクション"]),
  );
  expect(new Set(catalog.books.map((book) => book.isbn)).size).toBe(catalog.books.length);
  const selected = new Set<string>();
  for (const job of catalog.jobs) {
    expect(job.picks).toHaveLength(3);
    expect(new Set(job.picks.map((pick) => pick.isbn)).size).toBe(3);
    for (const pick of job.picks) {
      selected.add(pick.isbn);
      expect(pick.occupationEvidence.length).toBeGreaterThan(10);
      expect(pick.occupationSource).toMatch(/^https:/);
      expect(pick.reason.length).toBeGreaterThan(25);
      const book = data.bookById.get(pick.isbn)!;
      expect(book.raw.metadata.genre).toBe(pick.genre);
      expect(book.raw.cover.evidence).toMatch(/^https:/);
      expect(book.raw.cover.image).toMatch(/^https:/);
      expect(
        createHash("sha256")
          .update(readFileSync("catalog/job/assets" + book.cover))
          .digest("hex"),
      ).toBe(book.raw.cover.sha256);
      expect(book.amazon).toMatch(/^https:\/\/www\.amazon\.co\.jp\/dp\/[0-9X]{10}$/);
    }
  }
  expect(selected.size).toBe(data.books.length);
});

test("job browsing, search, book backlinks, genre labels and production SEO work without affiliate", () => {
  const data = jobData();
  const theme = data.themes[0];
  const book = data.bookById.get(theme.sets[0].picks[0].isbn)!;
  expect(matchesSearch(searchText(data, theme), theme.title)).toBe(true);
  expect(matchesSearch(searchText(data, theme), book.title)).toBe(true);
  const home = renderToStaticMarkup(
    <Layout site="job" path="/">
      <Home data={data} />
    </Layout>,
  );
  expect(home).toContain("知らない仕事が、");
  expect(home).toContain('href="' + theme.path + '"');
  const detail = renderToStaticMarkup(
    <Layout site="job" path={theme.path} title={theme.title} indexable>
      <ThemeDetail data={data} theme={theme} />
    </Layout>,
  );
  expect(detail).toContain('href="https://job.3satsu.com' + theme.path + '"');
  expect(detail).toContain('name="robots" content="index,follow"');
  expect(detail).toContain('href="/books/' + book.id + '/"');
  expect(detail).toContain(book.raw.metadata.genre);
  expect(detail).not.toContain("tag=ytkg04-22");
  const bookHtml = renderToStaticMarkup(<BookDetail data={data} book={book} />);
  expect(bookHtml).toContain("この本で知る仕事");
  expect(bookHtml).toContain('href="' + theme.path + '"');
  const about = renderToStaticMarkup(<About data={data} />);
  expect(about).toContain("職業の実際の仕事");
  expect(about).toContain("掲載中のAmazonリンクには紹介料が発生しません");
});

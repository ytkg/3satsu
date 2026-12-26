import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { authorData } from "./catalog.ts";
import { Home } from "../pages/Home.tsx";
import { Authors } from "../pages/Authors.tsx";
import { Layout } from "../../../components/Layout.tsx";
import { ThemeDetail } from "../../shared/pages/ThemeDetail.tsx";
import { BookDetail } from "../../shared/pages/BookDetail.tsx";
import { About } from "../../shared/pages/About.tsx";
import { matchesSearch } from "../../../lib/search.ts";
import { searchText } from "../../../lib/model.ts";

test("each writer has three different books from that writer, exact verified covers and ISBN links", () => {
  const data = authorData();
  expect(data.themes.length).toBeGreaterThan(0);
  expect(new Set(data.themes.map((t) => t.path)).size).toBe(data.themes.length);
  for (const theme of data.themes) {
    const picks = theme.sets[0].picks;
    expect(picks).toHaveLength(3);
    expect(new Set(picks.map((p) => p.isbn)).size).toBe(3);
    for (const p of picks) {
      const b = data.bookById.get(p.legacyId)!;
      expect(b.author).toContain(theme.title);
      expect(b.isbn).toBe(p.isbn);
      expect(b.raw.cover.evidence).toMatch(/^https:/);
      expect(b.raw.cover.image).toMatch(/^https:/);
      expect(
        createHash("sha256")
          .update(readFileSync("src/sites/author/assets" + b.cover))
          .digest("hex"),
      ).toBe(b.raw.cover.sha256);
      expect(b.amazon).toMatch(/^https:\/\/www\.amazon\.co\.jp\/dp\/[0-9X]{10}$/);
      expect(p.reason.length).toBeGreaterThan(30);
    }
    expect(new Set(picks.map((p) => p.label)).size).toBe(3);
  }
});

test("writer search finds readings and works; detail links return to the correct writer and preview is not monetized", () => {
  const data = authorData();
  const theme = data.themes.find((t) => t.id === "wataya-risa")!;
  expect(matchesSearch(searchText(data, theme), "わたやりさ")).toBe(true);
  expect(matchesSearch(searchText(data, theme), "ひらいて")).toBe(true);
  const home = renderToStaticMarkup(
    <Layout site="author" path="/">
      <Home data={data} />
    </Layout>,
  );
  expect(home).toContain("作家を探す");
  expect(home).toContain('name="robots" content="noindex,nofollow"');
  expect(home).toContain('href="/authors/wataya-risa/"');
  expect(renderToStaticMarkup(<Authors data={data} />)).toContain("作家の一覧");
  const detail = renderToStaticMarkup(
    <Layout site="author" path={theme.path} title={theme.title}>
      <ThemeDetail data={data} theme={theme} />
    </Layout>,
  );
  expect(detail).toContain("違う一面");
  expect(detail).toContain('href="/books/9784101266541/"');
  expect(detail).not.toContain("tag=ytkg04-22");
  expect(detail).not.toContain('rel="sponsored');
  expect(detail).not.toContain("紹介料");
  const book = renderToStaticMarkup(
    <BookDetail data={data} book={data.bookById.get("9784101266541")!} />,
  );
  expect(book).toContain("この本を選んだ作家");
  expect(book).toContain('href="/authors/wataya-risa/"');
  expect(book).not.toContain("#undefined");
  expect(renderToStaticMarkup(<About data={data} />)).toContain(
    "Amazonへの紹介リンクを掲載しています",
  );
});

test("public author details use the verified ISBN affiliate link and disclose the relationship", () => {
  const data = authorData(true);
  const preview = authorData();
  for (const b of data.books) {
    expect(b.amazon).toBe(preview.bookById.get(b.id)!.amazon + "?tag=ytkg04-22");
  }
  const theme = data.themes.find((t) => t.id === "wataya-risa")!;
  const html = renderToStaticMarkup(
    <Layout site="author" path={theme.path} title={theme.title} indexable>
      <ThemeDetail data={data} theme={theme} />
    </Layout>,
  );
  expect(html).toContain('name="robots" content="index,follow"');
  expect(html).toContain("tag=ytkg04-22");
  expect(html).toContain('rel="sponsored noopener noreferrer"');
  expect(html).toContain("紹介料が入ることがあります");
  expect(html).toContain("Amazonのアソシエイトとして");
});

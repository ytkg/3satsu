import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import catalog from "../../../../catalog/city/data/catalog.json" with { type: "json" };
import { cityData } from "./catalog.ts";
import { searchText } from "../../../lib/model.ts";
import { matchesSearch } from "../../../lib/search.ts";
import { Layout } from "../../../components/Layout.tsx";
import { Home } from "../pages/Home.tsx";
import { ThemeDetail } from "../../shared/pages/ThemeDetail.tsx";
import { BookDetail } from "../../shared/pages/BookDetail.tsx";
import { About } from "../../shared/pages/About.tsx";
import { linkedSiteKeys } from "../../config.ts";

test("each prefecture, municipality or region has three distinct paper fiction editions with setting evidence and intact covers", () => {
  const data = cityData();
  expect(new Set(catalog.cities.map((c) => c.scope))).toEqual(
    new Set(["都道府県", "市町村", "地域"]),
  );
  expect(new Set(data.themes.map((t) => t.path)).size).toBe(data.themes.length);
  for (const city of catalog.cities) {
    expect(city.picks).toHaveLength(3);
    expect(new Set(city.picks.map((p) => p.isbn)).size).toBe(3);
    for (const p of city.picks) {
      expect(p.settingEvidence.length).toBeGreaterThan(15);
      expect(p.settingSource).toMatch(/^https:/);
      expect(p.reason.length).toBeGreaterThan(50);
      const b = data.bookById.get(p.isbn)!;
      expect(b.raw.cover.evidence).toMatch(/^https:/);
      expect(b.raw.cover.image).toMatch(/^https:/);
      expect(
        createHash("sha256")
          .update(readFileSync("catalog/city/assets" + b.cover))
          .digest("hex"),
      ).toBe(b.raw.cover.sha256);
      expect(b.amazon).toMatch(/^https:\/\/www\.amazon\.co\.jp\/dp\/[0-9X]{10}$/);
    }
  }
});

test("city identifies the stage rather than the writer's hometown, links both ways, and has no affiliate link in either build", () => {
  const data = cityData();
  const izu = data.themes.find((t) => t.id === "izu-amagi")!;
  const hokkaido = data.themes.find((t) => t.id === "hokkaido")!;
  expect(matchesSearch(searchText(data, izu), "湯ヶ島")).toBe(true);
  expect(matchesSearch(searchText(data, hokkaido), "函館")).toBe(true);
  expect(matchesSearch(searchText(data, izu), "松本清張")).toBe(true);
  expect(linkedSiteKeys).toContain("city");
  const home = renderToStaticMarkup(
    <Layout site="city" path="/">
      <Home data={data} />
    </Layout>,
  );
  expect(home).toContain("物語を読んでから");
  expect(home).toContain("都道府県");
  expect(home).toContain("市町村・地域");
  expect(home).toContain('href="/cities/izu-amagi/"');
  expect(home).toContain('name="robots" content="noindex,nofollow"');
  expect(home).not.toContain("Amazonのアソシエイトとして");
  const detail = renderToStaticMarkup(
    <Layout site="city" path={izu.path} title={izu.title}>
      <ThemeDetail data={data} theme={izu} />
    </Layout>,
  );
  expect(detail).toContain("収録作「天城越え」");
  expect(detail).toContain('href="/books/9784101109794/"');
  expect(detail).not.toContain("tag=ytkg04-22");
  expect(detail).toContain('href="/#find"');
  const book = renderToStaticMarkup(
    <BookDetail data={data} book={data.bookById.get("9784101109794")!} />,
  );
  expect(book).toContain("この小説の舞台");
  expect(book).toContain('href="/cities/izu-amagi/"');
  const about = renderToStaticMarkup(<About data={data} />);
  expect(about).toContain("作家の出身地や映画のロケ地だけでは選びません");
  expect(about).toContain("掲載中のAmazonリンクには紹介料が発生しません");
});

test("production city uses canonical indexable URLs without affiliate disclosure or links", () => {
  const data = cityData();
  const theme = data.themes.find((t) => t.id === "izu-amagi")!;
  const html = renderToStaticMarkup(
    <Layout site="city" path={theme.path} title={theme.title} indexable>
      <ThemeDetail data={data} theme={theme} />
    </Layout>,
  );
  expect(html).toContain('name="robots" content="index,follow"');
  expect(html).toContain('rel="canonical" href="https://city.3satsu.com/cities/izu-amagi/"');
  expect(html).not.toContain("tag=ytkg04-22");
  expect(html).not.toContain("紹介料が入ることがあります");
  expect(html).not.toContain("Amazonのアソシエイトとして");
});

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Layout } from "./pages.tsx";
import {
  legacyMetadata,
  legacyStructuredData,
  amazonDestinations,
  visibleSelectionCards,
} from "../../scripts/legacy-metadata.ts";

test("Toi retains the original share image at the new canonical domain", () => {
  const html = renderToStaticMarkup(
    <Layout site="toi" path="/questions/068/" title="選書を見直し中">
      <h1>選書を見直し中</h1>
    </Layout>,
  );
  expect(html).toContain('href="https://toi.3satsu.com/questions/068/"');
  expect(html).toContain('property="og:image" content="https://toi.3satsu.com/assets/ogp.png"');
  expect(html).toContain('content="summary_large_image"');
  expect(html).toContain('name="robots" content="noindex,nofollow"');
});

test("legacy titles, descriptions and theme color survive the domain migration", () => {
  const legacy = legacyMetadata(
    '<head><title>本 &amp; 問い | 旧サイト</title><meta name="description" content="&quot;本&quot;と&#x27;問い&#x27;"><meta property="og:title" content="旧タイトル"><meta name="theme-color" content="#fff9ec"></head>',
  );
  const html = renderToStaticMarkup(
    <Layout site="ehon" path="/books/example/" title="新しい見出し" legacy={legacy}>
      <h1>新しい見出し</h1>
    </Layout>,
  );
  expect(legacyMetadata(html)).toMatchObject({ ...legacy, ogDescription: legacy.description });
  expect(html).toContain('href="https://ehon.3satsu.com/books/example/"');
  expect(html).toContain('name="robots" content="noindex,nofollow"');
});

test("legacy JSON-LD graphs retain all fields and only migrate Toi URLs", () => {
  const original = [
    {
      "@type": "Book",
      "@id": "https://3satsu.com/books/a/#book",
      sameAs: "https://publisher.example/a",
      name: "本 <3",
    },
    {
      "@graph": [{ "@type": "BreadcrumbList", itemListElement: [{ item: "https://3satsu.com/" }] }],
    },
  ];
  const oldHtml = original
    .map((value) => '<script type="application/ld+json">' + JSON.stringify(value) + "</script>")
    .join("");
  const schema = legacyStructuredData(oldHtml, "https://3satsu.com", "https://toi.3satsu.com");
  const html = renderToStaticMarkup(
    <Layout
      site="toi"
      path="/books/a/"
      title="本"
      legacySchema={schema}
      structured={{ "@type": "Book" }}
    >
      <h1>本</h1>
    </Layout>,
  );
  expect(legacyStructuredData(html)).toEqual([
    { ...original[0], "@id": "https://toi.3satsu.com/books/a/#book" },
    {
      "@graph": [
        { "@type": "BreadcrumbList", itemListElement: [{ item: "https://toi.3satsu.com/" }] },
      ],
    },
  ]);
  expect(html).not.toContain("本 <3");
});

test("purchase destination and visible card audit ignores duplicate links and metadata", () => {
  const href = "https://www.amazon.co.jp/s?k=9784005010110&amp;tag=ytkg04-22";
  const html = `<script type="application/ld+json">{"reason":"見えない理由"}</script><article class="selection-card"><p>本 &amp; 理由</p><a href="${href}">Amazon</a><a href="${href}">Amazon</a></article>`;
  expect(amazonDestinations(html)).toEqual([
    "https://www.amazon.co.jp/s?k=9784005010110&tag=ytkg04-22",
  ]);
  expect(visibleSelectionCards(html)).toEqual(["本 & 理由AmazonAmazon"]);
  expect(amazonDestinations(html.replaceAll("ytkg04-22", "wrong"))).not.toEqual(
    amazonDestinations(html),
  );
  expect(visibleSelectionCards(html)[0]).not.toContain("見えない理由");
});

import { BookCard } from "../components/BookCard.tsx";
import { ThemeCard } from "../components/ThemeCard.tsx";
import { Filter } from "../components/Filter.tsx";
import { ThemeDetail } from "../sites/nayami/ThemeDetail.tsx";
import { Questions } from "../sites/toi/Questions.tsx";
import type { Book, SiteData, Theme } from "../lib/model.ts";

const sampleBook: Book = {
  id: "book",
  isbn: "9784005010110",
  title: "本の名前",
  author: "著者",
  publisher: "出版社",
  cover: "/covers/a.jpg",
  credit: "本の出典",
  source: "https://example.com/book",
  raw: { entry: { title: "本の名前" }, cover: { file: "a.jpg" }, metadata: {} },
};
const picks = Array.from({ length: 3 }, () => ({
  legacyId: "book",
  isbn: sampleBook.isbn,
  reason: "選定理由",
}));
function siteFixture(site: SiteData["site"]): SiteData {
  const theme: Theme = {
    id: "a",
    path: site === "toi" ? "/questions/a/" : "/themes/a/",
    title: "悩み・問い",
    category: "カテゴリ",
    categoryId: "category",
    ages: site === "ehon" ? ["0〜1歳"] : undefined,
    sets:
      site === "nayami"
        ? [
            { goal: "change", picks },
            { goal: "rest", picks },
          ]
        : [{ picks }],
  };
  return {
    site,
    books: [sampleBook],
    bookById: new Map([[sampleBook.id, sampleBook]]),
    themes: [theme],
  };
}
test("the same card surface is used across all sites, while the card content is site-specific", () => {
  const fixtures = (["toi", "ehon", "nayami"] as const).map(siteFixture);
  const classes = fixtures.map(
    (data) =>
      renderToStaticMarkup(<BookCard data={data} book={sampleBook} />).match(
        /<article class="([^"]+)"/,
      )?.[1],
  );
  expect(new Set(classes).size).toBe(1);
  expect(classes[0]).toContain("ui-card");
  for (const data of fixtures) {
    const html = renderToStaticMarkup(<ThemeCard data={data} theme={data.themes[0]} />);
    expect(html).toContain('class="theme-card ui-card"');
    expect(html.includes("data-goal-preview")).toBe(data.site === "ehon");
  }
});
test("picture-book age chips and worry goal switches use shared controls", () => {
  const chips = renderToStaticMarkup(
    <Filter
      field="age"
      label="年齢"
      options={[{ value: "0〜1歳", label: "0〜1歳" }]}
      mode="chips"
    />,
  );
  expect(chips).toContain('class="ui-chip"');
  expect(chips).toContain('data-filter-value="0〜1歳"');
  const data = siteFixture("nayami");
  const html = renderToStaticMarkup(<ThemeDetail data={data} theme={data.themes[0]} />);
  expect(html).toContain('data-goal-choice="change"');
  expect(html).toContain('data-goal-choice="rest"');
  expect(html).toContain('data-goal-panel="change"');
  expect(html).toContain('data-goal-panel="rest"');
  expect(visibleSelectionCards(html)).toHaveLength(6);
});
test("Toi retains the category entry and a distinct search-results list", () => {
  const data = siteFixture("toi");
  const html = renderToStaticMarkup(
    <Questions data={data} themes={data.themes} title="問いを探す" />,
  );
  expect(html).toContain("data-category-list");
  expect(html).toContain('href="/questions/categories/category/"');
  expect(html).toContain("data-search-results");
});

import { Header } from "../components/Header.tsx";
import { Footer } from "../components/Footer.tsx";
test("Toi masthead keeps two primary destinations and brand mark, without favorites", () => {
  const h = renderToStaticMarkup(<Header site="toi" />);
  expect(h).toContain('aria-label="問いを探す"');
  expect(h).toContain(">問いを探す</a>");
  expect(h).toContain(">本の一覧</a>");
  expect(h).not.toContain("nav-label-short");
  expect(h).toContain('aria-label="本の一覧"');
  expect(h).toContain('src="/favicon.png"');
  expect(h).not.toContain('href="/books/reading-list/"');
  expect(h).not.toContain('href="/authors/"');
  expect(h).not.toContain('href="/features/"');
  const f = renderToStaticMarkup(<Footer site="toi" />);
  expect(f).toContain('href="/authors/"');
  expect(f).not.toContain('href="/features/"');
});

import { Home as ToiHome } from "../sites/toi/Home.tsx";
import { Home as NayamiHome } from "../sites/nayami/Home.tsx";
test("Toi home offers category filtering and browsing; Nayami home offers discovery before filtering", () => {
  const toi = siteFixture("toi");
  toi.tags = { labels: { rest: "休む" }, books: {}, questions: {} };
  const t = renderToStaticMarkup(<ToiHome data={toi} />);
  expect(t).toContain('aria-label="たとえば、こんな問い"');
  expect(t).toContain('data-filter="category"');
  expect(t).toContain('data-filter="tag"');
  expect(t).toContain('data-filter-button="category"');
  expect(t).toContain('data-filter-button="tag"');
  expect(t).toContain('data-filter-group="tag" hidden');
  expect(t).toContain("data-query");
  expect(t.match(/id="find"/g)).toHaveLength(1);
  expect(t).toContain('href="/questions/"');
  const n = renderToStaticMarkup(<NayamiHome data={siteFixture("nayami")} />);
  expect(n).toContain('aria-label="たとえば、こんな悩み"');
  expect(n).toContain('data-discovery-group="カテゴリ"');
  expect(n).toContain("data-random");
  expect(n).toContain('data-filter="goal"');
});

test("single-goal worries do not present a redundant choice; book lists respect site labels", () => {
  const data = siteFixture("nayami");
  data.themes[0].sets = data.themes[0].sets.slice(0, 1);
  const html = renderToStaticMarkup(<ThemeDetail data={data} theme={data.themes[0]} />);
  expect(html).not.toContain("data-goal-choice");
  expect(visibleSelectionCards(html)).toHaveLength(3);
});

import { Purchase } from "../components/Purchase.tsx";
test("purchase actions avoid a competing external destination when Amazon is available", () => {
  const html = renderToStaticMarkup(
    <Purchase
      book={{ ...sampleBook, amazon: "https://www.amazon.co.jp/dp/4005010116?tag=ytkg04-22" }}
    />,
  );
  expect(html).toContain("Amazonで見る");
  expect(html).not.toContain("https://example.com/book");
  expect(renderToStaticMarkup(<Purchase book={sampleBook} />)).toContain(
    "https://example.com/book",
  );
});

test("every site uses the same charcoal footer component", () => {
  for (const site of ["toi", "ehon", "nayami", "apex"] as const) {
    expect(renderToStaticMarkup(<Footer site={site} />)).toContain('class="site-footer"');
  }
});

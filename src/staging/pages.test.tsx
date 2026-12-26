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

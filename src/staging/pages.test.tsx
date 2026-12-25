import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Layout } from "./pages.tsx";
import { legacyMetadata } from "../../scripts/legacy-metadata.ts";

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

import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Layout } from "../components/Layout.tsx";
import { themeSearchTitle } from "../lib/metadata.ts";
import {
  readPageMetadata,
  readStructuredData,
  amazonDestinations,
  visibleSelectionCards,
} from "../../scripts/html-audit.ts";
import { BookCard } from "../components/BookCard.tsx";
import { ThemeCard } from "../components/ThemeCard.tsx";
import { Filter } from "../components/Filter.tsx";
import { ThemeDetail } from "./nayami/pages/ThemeDetail.tsx";
import { Questions } from "./toi/pages/Questions.tsx";
import { authorsOf } from "./toi/lib/authors.ts";
import { Header } from "../components/Header.tsx";
import { Footer } from "../components/Footer.tsx";
import { Home as ApexHome } from "./apex/pages/Home.tsx";
import { Home as ToiHome } from "./toi/pages/Home.tsx";
import { Home as EhonHome } from "./ehon/pages/Home.tsx";
import { Home as NayamiHome } from "./nayami/pages/Home.tsx";
import { Purchase } from "../components/Purchase.tsx";
import { Books } from "./shared/pages/Books.tsx";
import { BookDetail } from "./shared/pages/BookDetail.tsx";
import { ThemeDetail as SharedThemeDetail } from "./shared/pages/ThemeDetail.tsx";
import { About } from "./shared/pages/About.tsx";
import { matchesSearch } from "../lib/search.ts";
import { recommendQuestions, categoryPage } from "./toi/lib/recommendations.ts";
import { Directory } from "./shared/pages/Directory.tsx";
import { ThemeList } from "../components/ThemeList.tsx";
import type { Book, SiteData, Theme } from "../lib/model.ts";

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

test("production only indexes explicitly indexable pages", () => {
  const html = renderToStaticMarkup(
    <Layout site="toi" path="/" indexable>
      <h1>本番</h1>
    </Layout>,
  );
  expect(html).toContain('name="robots" content="index,follow"');
  expect(html).not.toContain("noindex");
});

test("legacy titles, descriptions and theme color survive the domain migration", () => {
  const legacy = readPageMetadata(
    '<head><title>本 &amp; 問い | 旧サイト</title><meta name="description" content="&quot;本&quot;と&#x27;問い&#x27;"><meta property="og:title" content="旧タイトル"><meta name="theme-color" content="#fff9ec"></head>',
  );
  const html = renderToStaticMarkup(
    <Layout site="ehon" path="/books/example/" title="新しい見出し" legacy={legacy}>
      <h1>新しい見出し</h1>
    </Layout>,
  );
  expect(readPageMetadata(html)).toMatchObject({ ...legacy, ogDescription: legacy.description });
  expect(html).toContain('href="https://ehon.3satsu.com/books/example/"');
  expect(html).toContain('name="robots" content="noindex,nofollow"');
});

test("theme titles convey search intent without misrepresenting the collection", () => {
  const theme: Theme = {
    id: "sample",
    title: "見出し",
    path: "/sample/",
    category: "分類",
    sets: [{ picks: [] }],
  };
  expect(themeSearchTitle("toi", { ...theme, title: "なぜ同じ山を登る？" })).toBe(
    "なぜ同じ山を登る？ 考えるための本3冊",
  );
  expect(
    themeSearchTitle("ehon", { ...theme, title: "おやすみの時間", ages: ["0〜1歳", "2〜3歳"] }),
  ).toBe("おやすみの時間｜おすすめの絵本3冊（0〜1歳・2〜3歳）");
  expect(
    themeSearchTitle("ehon", {
      ...theme,
      title: "6歳の誕生日に、ことばで遊ぶ3冊",
      ages: ["4〜6歳"],
    }),
  ).toBe("6歳の誕生日に、ことばで遊ぶ絵本3冊");
  expect(themeSearchTitle("ehon", { ...theme, title: "絵本3冊を贈ろう" })).toBe("絵本3冊を贈ろう");
  expect(themeSearchTitle("ehon", { ...theme, title: "はじめての絵本" })).toBe("はじめての絵本3冊");
  expect(themeSearchTitle("ehon", { ...theme, title: "絵本を贈る日" })).toBe(
    "絵本を贈る日｜おすすめ3冊",
  );
  expect(themeSearchTitle("nayami", { ...theme, title: "自分に自信がない" })).toBe(
    "自分に自信がない｜読みたい本3冊",
  );
  expect(themeSearchTitle("nayami", { ...theme, sets: [{ picks: [] }, { picks: [] }] })).toBe(
    "見出し｜目的別に選ぶ本3冊",
  );
  expect(themeSearchTitle("author", { ...theme, title: "綿矢りさ" })).toBe(
    "綿矢りさのおすすめ作品3冊",
  );
  expect(themeSearchTitle("city", { ...theme, title: "伊豆・天城" })).toBe(
    "伊豆・天城を舞台にした小説3冊",
  );
  expect(themeSearchTitle("job", { ...theme, title: "介護士" })).toBe(
    "介護士の仕事を知るための本3冊",
  );
});

test("the search title changes only the title tag, even with legacy metadata", () => {
  const props = {
    site: "ehon" as const,
    path: "/themes/example/",
    title: "元の見出し",
    legacy: {
      title: "旧タイトル",
      description: "旧説明",
      ogTitle: "旧OG",
      ogDescription: "旧説明",
    },
    indexable: true,
  };
  const before = renderToStaticMarkup(
    <Layout {...props}>
      <h1>元の見出し</h1>
    </Layout>,
  );
  const after = renderToStaticMarkup(
    <Layout {...props} searchTitle="子ども向けの絵本3冊">
      <h1>元の見出し</h1>
    </Layout>,
  );
  expect(after).toBe(
    before.replace(
      "<title>旧タイトル</title>",
      "<title>子ども向けの絵本3冊｜その子に、3冊。</title>",
    ),
  );
});

test("preserved JSON-LD graphs retain all fields and safely escape content", () => {
  const original = [
    {
      "@type": "Book",
      "@id": "https://toi.3satsu.com/books/a/#book",
      sameAs: "https://publisher.example/a",
      name: "本 <3",
    },
    {
      "@graph": [
        { "@type": "BreadcrumbList", itemListElement: [{ item: "https://toi.3satsu.com/" }] },
      ],
    },
  ];
  const html = renderToStaticMarkup(
    <Layout
      site="toi"
      path="/books/a/"
      title="本"
      legacySchema={original}
      structured={{ "@type": "Book" }}
    >
      <h1>本</h1>
    </Layout>,
  );
  expect(readStructuredData(html)).toEqual(original);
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
test("book contributor roles do not become part of the reverse-lookup names", () => {
  const book = {
    ...sampleBook,
    author: "日本認知科学会 監修／山田歩 著／内村直之 ファシリテータ／植田一博 アドバイザー",
  };
  expect(authorsOf(book).map(({ name, role }) => ({ name, role }))).toEqual([
    { name: "日本認知科学会", role: "監修" },
    { name: "山田歩", role: "著" },
    { name: "内村直之", role: "ファシリテータ" },
    { name: "植田一博", role: "アドバイザー" },
  ]);
});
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
    expect(html).toContain("data-goal-preview");
    if (data.site === "nayami") {
      expect(html).toContain('data-goal-preview="change" hidden');
      expect(html).toContain('data-goal-preview="rest" hidden');
    } else {
      expect(html).toContain('data-goal-preview="" class=');
    }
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
  expect(f).not.toContain('href="/authors/"');
  expect(f).not.toContain('href="/features/"');
});

test("shared footer uses a plain series heading and opens sister sites in separate tabs", () => {
  for (const site of ["apex", "toi", "ehon", "nayami", "author", "city", "job"] as const) {
    const html = renderToStaticMarkup(<Footer site={site} />);
    expect(html).toContain('<p class="col-span-full font-semibold">3冊シリーズ</p>');
    expect(html).not.toContain('href="https://3satsu.com/"');
    const links = [
      ...html.matchAll(
        /<a[^>]+href="https:\/\/(?:toi|ehon|nayami|author|city|job)\.3satsu\.com\/"[^>]*>/g,
      ),
    ];
    expect(links).toHaveLength(site === "apex" ? 6 : 5);
    for (const [link] of links) {
      expect(link).toContain('target="_blank"');
      expect(link).toContain('rel="noopener noreferrer"');
    }
  }
});

test("apex links to author and city with their counts", () => {
  const html = renderToStaticMarkup(
    <ApexHome
      counts={{
        toi: { themes: 5, books: 22 },
        ehon: { themes: 5, books: 22 },
        nayami: { themes: 5, books: 22 },
        author: { themes: 7, books: 21 },
        city: { themes: 3, books: 9 },
        job: { themes: 4, books: 12 },
      }}
    />,
  );
  expect(html).toContain('href="https://author.3satsu.com/"');
  expect(html).toContain('src="/icons/author.png"');
  expect(html).toContain("7人・21冊");
  expect(html).toContain('href="https://city.3satsu.com/"');
  expect(html).toContain('src="/icons/city.png"');
  expect(html).toContain("3地域・9冊");
  expect(html).toContain('href="https://job.3satsu.com/"');
  expect(html).toContain('src="/icons/job.png"');
  expect(html).toContain("4職業・12冊");
});

test("Ehon home offers theme discovery before filtering", () => {
  const h = renderToStaticMarkup(<EhonHome data={siteFixture("ehon")} />);
  expect(h).toContain('aria-label="たとえば、こんなテーマ"');
  expect(h).toContain("ランダムなテーマ");
  expect(h.indexOf('aria-label="たとえば、こんなテーマ"')).toBeLessThan(h.indexOf('id="find"'));
  expect(h).not.toContain("えほんの選書室");
});
test("Toi home offers category filtering and browsing; Nayami home offers discovery before filtering", () => {
  const toi = siteFixture("toi");
  toi.tags = { labels: { rest: "休む" }, books: {}, questions: {} };
  toi.themes[0].tags = ["rest"];
  const t = renderToStaticMarkup(<ToiHome data={toi} />);
  expect(t).toContain('aria-label="たとえば、こんな問い"');
  expect(t).toContain('src="/assets/hero.svg"');
  expect(t).toContain('href="#find"');
  expect(t.match(/<h1\b/g)).toHaveLength(1);
  expect(t).toContain('aria-label="今日の問い"');
  expect(t).toContain('data-filter="category"');
  expect(t).toContain('data-filter="tag"');
  expect(t).toContain('data-filter-button="category"');
  expect(t).toContain('data-filter-button="tag"');
  expect(t).toContain('data-filter-group="tag" hidden');
  expect(t).toContain("data-query");
  expect(t.match(/id="find"/g)).toHaveLength(1);
  expect(t).toContain('href="/questions/"');
  expect(t).toContain('href="/authors/"');
  expect(t).toContain('href="/tags/questions/rest/"');
  expect(t).toContain("少し休みたい");
  expect(t).not.toContain("どこかへ出かけたい");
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

test("search restores Japanese kana equivalence and independent multi-word matching", () => {
  expect(matchesSearch("カタカナ 時間、暮らしと本", "かたかな 暮らし")).toBe(true);
  expect(matchesSearch("カタカナ 時間、暮らしと本", "時間 未掲載")).toBe(false);
  expect(matchesSearch("ＡＢＣ", "abc")).toBe(true);
});

test("Toi old anchored reverse lookup and book/author/tag navigation remain possible", () => {
  const data = siteFixture("toi");
  data.tags = { labels: { rest: "休む" }, books: { book: ["rest"] }, questions: { a: ["rest"] } };
  data.themes[0].tags = ["rest"];
  const books = renderToStaticMarkup(<Books data={data} />);
  expect(books).toContain('id="book-book"');
  expect(books).toContain('href="/authors/"');
  expect(books).toContain('href="/tags/books/"');
  expect(books).toContain("1の問い");
  const detail = renderToStaticMarkup(<BookDetail data={data} book={sampleBook} />);
  expect(detail).toContain('href="/questions/a/#selection-book"');
  expect(detail).toContain('href="/books/#book-book"');
  expect(detail).toMatch(/href="\/books\/#book-book">本から探す<\/a>/);
  expect(detail).toContain("選定理由");
  expect(detail).toContain("w-full max-w-[220px]");
  const themeDetail = renderToStaticMarkup(
    <SharedThemeDetail data={data} theme={data.themes[0]} />,
  );
  expect(themeDetail).toContain('id="selection-book"');
  expect(themeDetail).toContain('href="/questions/#q-a"');
  const archive = renderToStaticMarkup(
    <Questions data={data} themes={data.themes} title="問いを探す" />,
  );
  expect(archive).toContain('id="q-a"');
  expect(archive).toContain('data-category-path="/questions/categories/category/"');
});

test("related questions rank tags/books and keep a cross-category bridge", () => {
  const data = siteFixture("toi");
  const current = { ...data.themes[0], tags: ["rest"] };
  const adjacent = Array.from({ length: 3 }, (_, i) => ({ ...current, id: "local-" + i }));
  const bridge = { ...current, id: "bridge", categoryId: "other" };
  data.themes = [current, ...adjacent, bridge];
  expect(recommendQuestions(data, current).map((t) => t.id)).toEqual([
    "local-0",
    "local-1",
    "bridge",
  ]);
  data.themes = Array.from({ length: 25 }, (_, i) => ({ ...current, id: String(i) }));
  expect(categoryPage(data, data.themes[24])).toBe("/questions/categories/category/page/2/");
});

test("worry book lookup identifies the correct reading goal; Ehon metadata is not lost", () => {
  const nayami = siteFixture("nayami");
  const another = { ...sampleBook, id: "other" };
  nayami.bookById.set(another.id, another);
  nayami.themes[0].sets[0].picks = picks.map((p) => ({
    ...p,
    legacyId: another.id,
    reason: "別の本の理由",
  }));
  const lookup = renderToStaticMarkup(<BookDetail data={nayami} book={sampleBook} />);
  expect(lookup).toContain('href="/themes/a/#rest"');
  expect(lookup).not.toContain("少し休みたい");
  expect(lookup).not.toContain("ui-chip");
  expect(lookup).toContain("divide-y divide-line");
  expect(lookup).toContain("選定理由");
  expect(lookup).not.toContain("別の本の理由");
  expect(lookup).not.toContain("grid md:grid-cols-2 md:gap-x-8");
  expect(lookup).not.toContain('href="/themes/a/#change"');
  const ehon = siteFixture("ehon");
  const special = {
    ...sampleBook,
    raw: {
      ...sampleBook.raw,
      entry: { ...sampleBook.raw.entry, page_format: "アコーディオン式" },
      metadata: { metadata_checked: "2026-12-26", pages_source: "https://example.com/pages" },
    },
  };
  const detail = renderToStaticMarkup(<BookDetail data={ehon} book={special} />);
  expect(detail).toContain("アコーディオン式");
  expect(detail).toContain("2026-12-26");
  expect(detail).toContain("ページ数の出典");
  const setDetail = renderToStaticMarkup(<SharedThemeDetail data={ehon} theme={ehon.themes[0]} />);
  expect(setDetail).toContain("年齢はこの選書の目安");
  expect(setDetail).toContain('aria-label="1冊目"');
  expect(renderToStaticMarkup(<About data={nayami} />)).toContain("専門家、公的な相談先");
});

test("directory search uses a plain label and fixed categories do not duplicate category choices", () => {
  const html = renderToStaticMarkup(
    <Directory title="著者" items={[{ label: "桑木野幸司", href: "/authors/author/" }]} />,
  );
  expect(html).toContain('data-search="桑木野幸司"');
  const data = siteFixture("toi");
  data.tags = { labels: { rest: "休む", other: "別のタグ" }, books: {}, questions: {} };
  data.themes[0].tags = ["rest"];
  const list = renderToStaticMarkup(<ThemeList data={data} fixedCategory />);
  expect(list).not.toContain('data-filter="category"');
  expect(list).toContain('data-filter-value="rest"');
  expect(list).not.toContain('data-filter-value="other"');
  expect(list).toContain("card-link-action editorial-link");
});

test("each actual site has its own canonical domain and the same base assets", () => {
  for (const [site, host] of [
    ["apex", "3satsu.com"],
    ["toi", "toi.3satsu.com"],
    ["ehon", "ehon.3satsu.com"],
    ["nayami", "nayami.3satsu.com"],
    ["city", "city.3satsu.com"],
    ["job", "job.3satsu.com"],
  ] as const) {
    const html = renderToStaticMarkup(
      <Layout site={site} path="/" indexable>
        <h1>本番</h1>
      </Layout>,
    );
    expect(html).toContain('rel="canonical" href="https://' + host + '/"');
    expect(html).toContain('property="og:url" content="https://' + host + '/"');
    expect(html).toContain('href="/favicon.png"');
    expect(html).toContain('href="/style.css"');
    expect(html).toContain('src="/mast-scroll.js"');
    expect(html).toContain('src="/ui.js"');
    expect(html).not.toContain("workers.dev");
  }
});

test("related questions fall back to the same category if there are no shared tags or books", () => {
  const data = siteFixture("toi");
  const current = { ...data.themes[0], tags: ["rest"] };
  const sameCategory = { ...current, id: "same-category", tags: ["travel"], sets: [] };
  const unrelated = { ...sameCategory, id: "unrelated", categoryId: "other" };
  data.themes = [current, unrelated, sameCategory];
  expect(recommendQuestions(data, current).map((theme) => theme.id)).toEqual([sameCategory.id]);
});

test("related picture-book themes include matching ages even across different categories", () => {
  const data = siteFixture("ehon");
  const theme = data.themes[0];
  data.themes.push(
    { ...theme, id: "matching-age", path: "/themes/matching-age/", category: "別のテーマ" },
    { ...theme, id: "older", path: "/themes/older/", category: "別のテーマ", ages: ["4〜6歳"] },
  );
  const detail = renderToStaticMarkup(<SharedThemeDetail data={data} theme={theme} />);
  expect(detail).toContain("こんな3冊も");
  expect(detail).toContain('href="/themes/matching-age/"');
  expect(detail).not.toContain('href="/themes/older/"');
});

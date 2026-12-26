import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  rmSync,
  existsSync,
  readdirSync,
  statSync,
} from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { assertSnapshotMatchesSources } from "./import-snapshots.ts";
import assert from "node:assert/strict";
import {
  adaptSite,
  siteInfo,
  siteKeys,
  type Snapshot,
  type SiteData,
  type SiteKey,
  type Book,
  type Theme,
} from "../src/staging/model.ts";
import {
  Layout,
  Home,
  Hub,
  ThemeDetail,
  Books,
  BookDetail,
  Directory,
  Questions,
  About,
} from "../src/staging/pages.tsx";
import type { ReactNode } from "react";
import type { SiteId } from "./snapshot-types.ts";
import {
  legacyMetadata,
  legacyStructuredData,
  amazonDestinations,
  visibleSelectionCards,
  legacyLocalRedirect,
} from "./legacy-metadata.ts";

const [snapshotDir, toi, ehon, nayami] = process.argv.slice(2);
if (!snapshotDir || !toi || !ehon || !nayami)
  throw new Error("Usage: npm run build:staging -- SNAPSHOT_DIR TOI_REPO EHON_REPO NAYAMI_REPO");
const read = <K extends keyof Snapshot>(name: K): Snapshot[K] =>
  JSON.parse(readFileSync(join(snapshotDir, name + ".json"), "utf8")) as Snapshot[K];
const snapshot: Snapshot = {
  schemaVersion: read("schemaVersion"),
  books: read("books"),
  sites: read("sites"),
  conflicts: read("conflicts"),
};
assert.equal(snapshot.schemaVersion, 1);
const roots = { toi, ehon, nayami },
  outRoot = resolve("dist/staging");
function sourceRevisions() {
  return Object.fromEntries(
    siteKeys.map((site) => {
      const git = (...args: string[]) =>
        execFileSync("git", ["-C", roots[site], ...args], { encoding: "utf8" }).trim();
      assert.equal(
        git("status", "--porcelain", "--untracked-files=no"),
        "",
        "Uncommitted source changes: " + site,
      );
      return [site, git("rev-parse", "HEAD")];
    }),
  );
}
const revisions = sourceRevisions();
assertSnapshotMatchesSources(snapshot, roots);
rmSync(outRoot, { recursive: true, force: true });
mkdirSync(outRoot, { recursive: true });
const all = Object.fromEntries(siteKeys.map((site) => [site, adaptSite(snapshot, site)])) as Record<
  SiteId,
  SiteData
>;
const routeManifest: Record<string, string[]> = {};
const allToiPaths: string[] = [];
const legacyCoverPaths: Record<SiteId, Set<string>> = {
  toi: new Set(),
  ehon: new Set(),
  nayami: new Set(),
};
const renderedPages: { site: SiteKey; file: string }[] = [];
let checkedPurchasePages = 0,
  checkedSelectionCards = 0;
const coCredits = new Map([
  ["向坂くじら・柳原浩紀", ["向坂くじら", "柳原浩紀"]],
  ["山下玲子・有馬明恵", ["山下玲子", "有馬明恵"]],
  ["向田邦子・向田和子", ["向田邦子", "向田和子"]],
  ["角田光代・芳川泰久", ["角田光代", "芳川泰久"]],
  ["本田創・高山英男・吉村生・三土たつお", ["本田創", "高山英男", "吉村生", "三土たつお"]],
  ["三浦篤、森村泰昌", ["三浦篤", "森村泰昌"]],
  ["ジェス・ベイカー、ロッド・ヴィンセント", ["ジェス・ベイカー", "ロッド・ヴィンセント"]],
  ["角田光代・河野丈洋", ["角田光代", "河野丈洋"]],
]);
function authorsOf(book: Book) {
  return [
    ...new Map(
      book.author
        .split("／")
        .flatMap((part) => {
          const match = part
            .trim()
            .match(/\s+(著|訳|編|編著|編訳|監訳|絵|監修|構成|責任編集|解説|文・写真|写真)$/);
          const name = part
            .trim()
            .replace(/\s+(著|訳|編|編著|編訳|監訳|絵|監修|構成|責任編集|解説|文・写真|写真)$/, "");
          return (coCredits.get(name) ?? [name]).map((n) => ({
            name: n,
            role: match?.[1],
            id: createHash("sha256").update(n.normalize("NFC")).digest("hex").slice(0, 10),
          }));
        })
        .map((a) => [a.id, a]),
    ).values(),
  ];
}

function outputFile(site: SiteKey, path: string) {
  assert.ok(
    path.startsWith("/") && !path.includes("..") && !path.includes("\\"),
    "Invalid path " + path,
  );
  return join(outRoot, site, path.endsWith("/") ? path.slice(1) + "index.html" : path.slice(1));
}
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function writePage(
  site: SiteKey,
  path: string,
  title: string | undefined,
  content: ReactNode,
  structured?: Record<string, unknown>,
  indexable = true,
) {
  const file = outputFile(site, path);
  assert.ok(!existsSync(file), "Duplicate route " + site + path);
  mkdirSync(dirname(file), { recursive: true });
  const oldFile =
    site === "hub"
      ? undefined
      : join(
          roots[site],
          site === "toi" ? "" : "docs",
          path.slice(1),
          ...(path.endsWith("/") ? ["index.html"] : []),
        );
  const oldHtml = oldFile && existsSync(oldFile) ? readFileSync(oldFile, "utf8") : undefined;
  const legacy = oldHtml ? legacyMetadata(oldHtml) : undefined;
  const legacySchema = oldHtml
    ? legacyStructuredData(
        oldHtml,
        site === "toi" ? "https://3satsu.com" : undefined,
        site === "toi" ? "https://toi.3satsu.com" : undefined,
      )
    : [];
  if (site !== "hub" && indexable) {
    assert.ok(legacy?.title && legacy.description, "Missing legacy metadata " + site + path);
  }
  writeFileSync(
    file,
    "<!doctype html>" +
      renderToStaticMarkup(
        <Layout
          site={site}
          path={path}
          title={title}
          legacy={legacy}
          legacySchema={legacySchema}
          description={
            typeof structured?.description === "string"
              ? structured.description
              : title
                ? title + "を紹介します。" + siteInfo[site].description
                : undefined
          }
          structured={structured}
        >
          {content}
        </Layout>,
      ),
  );
  renderedPages.push({ site, file });
  if (indexable) (routeManifest[site] ??= []).push(path);
  if (site === "toi") allToiPaths.push(path);
}
function baseAssets(site: SiteKey) {
  const dir = join(outRoot, site);
  mkdirSync(dir, { recursive: true });
  copyFileSync("dist/assets/staging-style.css", join(dir, "style.css"));
  copyFileSync("dist/assets/staging-ui.js", join(dir, "ui.js"));
  copyFileSync("dist/assets/mast-scroll.js", join(dir, "mast-scroll.js"));
  copyFileSync(
    "src/favicons/" + (site === "hub" ? "toi" : site) + ".png",
    join(dir, "favicon.png"),
  );
  mkdirSync(join(dir, "assets"), { recursive: true });
  copyFileSync(join(dir, "favicon.png"), join(dir, "assets/favicon.png"));
  writeFileSync(join(dir, "robots.txt"), "User-agent: *\nDisallow: /\n");
  writeFileSync(join(dir, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
  // The old Nayami canonical is a literal .html URL, unlike directory-index routes.
  if (site === "nayami")
    writeFileSync(join(dir, "_redirects"), "/about.html /about 200\n/about /about.html 301\n");
  writeFileSync(
    join(dir, "404.html"),
    "<!doctype html><html lang=ja><meta charset=utf-8><meta name=robots content=noindex><title>ページがありません</title><h1>ページがありません</h1><a href='/'>ホームへ</a></html>",
  );
}
function copyCovers(site: SiteId, data: SiteData) {
  const root = resolve(roots[site]);
  const coverRoot =
    site === "toi"
      ? join(root, "covers")
      : site === "ehon"
        ? join(root, "assets")
        : join(root, "assets/covers");
  const dest = join(outRoot, site, "covers");
  mkdirSync(dest, { recursive: true });
  for (const b of data.books) {
    if (b.cover.startsWith("https://")) continue;
    const value = b.raw.cover.file ?? b.raw.entry.cover;
    assert.equal(typeof value, "string", "Missing cover file " + b.id);
    const from = resolve(coverRoot, value as string);
    assert.ok(from.startsWith(coverRoot + sep), "Cover leaves asset root");
    const bytes = readFileSync(from);
    if (b.raw.cover.sha256)
      assert.equal(
        createHash("sha256").update(bytes).digest("hex"),
        b.raw.cover.sha256,
        "Unverified cover " + b.id,
      );
    copyFileSync(from, join(outRoot, site, b.cover.slice(1)));
    const legacyRoot = site === "toi" ? root : join(root, "docs");
    const legacyPaths =
      site === "toi"
        ? ["covers/" + value, "covers/editorial/" + value, "covers/thumbs/" + value]
        : [site === "ehon" ? "assets/" + value : "assets/covers/" + value];
    for (const path of legacyPaths) {
      const legacy = resolve(legacyRoot, path);
      assert.ok(legacy.startsWith(legacyRoot + sep), "Cover alias leaves public root");
      if (!existsSync(legacy)) continue;
      const target = join(outRoot, site, path);
      const original = readFileSync(legacy);
      if (existsSync(target))
        assert.deepEqual(readFileSync(target), original, "Conflicting cover alias " + path);
      else {
        mkdirSync(dirname(target), { recursive: true });
        copyFileSync(legacy, target);
      }
      assert.deepEqual(readFileSync(target), original, "Changed legacy cover " + path);
      legacyCoverPaths[site].add("/" + path);
    }
  }
}
function themeSchema(data: SiteData, t: Theme) {
  const base = "https://" + siteInfo[data.site].host;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t.title,
    description: [
      t.title,
      t.intro,
      ...t.sets[0].picks.map((p) => data.bookById.get(p.legacyId)!.title),
    ]
      .filter(Boolean)
      .join("。"),
    url: base + t.path,
    mainEntity: t.sets.map((set) => ({
      "@type": "ItemList",
      numberOfItems: 3,
      itemListElement: set.picks.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        description: p.reason,
        item: {
          "@type": "Book",
          "@id": base + "/books/" + p.legacyId + "/#book",
          name: data.bookById.get(p.legacyId)!.title,
          isbn: p.isbn,
          url: base + "/books/" + p.legacyId + "/",
        },
      })),
    })),
  };
}
function bookSchema(site: SiteId, b: Book) {
  const base = "https://" + siteInfo[site].host;
  const credits: Record<string, unknown[]> = {};
  if (site === "toi")
    for (const a of authorsOf(b)) {
      const properties = (
        {
          訳: ["translator"],
          編: ["editor"],
          編著: ["author", "editor"],
          責任編集: ["editor"],
          解説: ["contributor"],
          監修: ["contributor"],
          構成: ["contributor"],
          編訳: ["editor", "translator"],
          監訳: ["contributor"],
          絵: ["illustrator"],
          写真: ["contributor"],
          "文・写真": ["author", "contributor"],
        } as Record<string, string[]>
      )[a.role ?? ""] ?? ["author"];
      for (const property of properties)
        (credits[property] ??= []).push({
          "@type": "Person",
          name: a.name,
          url: base + "/authors/" + a.id + "/",
        });
    }
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": base + "/books/" + b.id + "/#book",
    ...credits,
    ...(site === "nayami" ? { author: b.author } : {}),
    name: b.title,
    description: [b.title, b.author, b.publisher, all[site].introductions?.[b.id]]
      .filter(Boolean)
      .join("。"),
    datePublished: b.published,
    url: base + "/books/" + b.id + "/",
    isbn: b.isbn,
    creditText: b.author,
    publisher: { "@type": "Organization", name: b.publisher },
    image: b.cover.startsWith("https://") ? b.cover : base + b.cover,
    numberOfPages: b.pages,
    sameAs: b.source,
  };
}
const features = [
  {
    id: "city-water",
    title: "水のあとを歩く",
    text: "雨がやんだ道、地図から消えた川、橋の向こう。水そのものより、水が通ったあとの街を見に行く特集です。",
    ids: ["street-after-rain", "buried-river", "address-of-a-bridge"],
  },
  {
    id: "changing-eyes",
    title: "目のつけどころ",
    text: "美術館の説明を読む順番と、道ばたの虫の名前。ものは同じでも、何を知っているかで風景がどこまで変わるのか考えます。",
    ids: ["picture-before-caption", "076", "wild-seed-in-pot"],
  },
  {
    id: "so-far-so-near",
    title: "遠くにある、近いもの",
    text: "車窓の町と、久しく会っていない友達。歩ける距離や会った回数だけでは測れない近さを、三つの問いから考えます。",
    ids: ["town-from-window", "023", "river-without-bridge"],
  },
];
for (const site of siteKeys) {
  const data = all[site];
  baseAssets(site);
  copyCovers(site, data);
  if (site === "toi") {
    mkdirSync(join(outRoot, site, "assets"), { recursive: true });
    copyFileSync(join(toi, "assets/ogp.png"), join(outRoot, site, "assets/ogp.png"));
  }
  writePage(site, "/", undefined, <Home data={data} />, {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteInfo[site].name,
    url: "https://" + siteInfo[site].host + "/",
  });
  writePage(
    site,
    site === "nayami" ? "/about.html" : "/about/",
    "このサイトについて",
    <About data={data} />,
  );
  writePage(site, "/books/", "本の一覧", <Books data={data} />);
  for (const t of data.themes)
    writePage(site, t.path, t.title, <ThemeDetail data={data} theme={t} />, themeSchema(data, t));
  for (const b of data.books)
    writePage(
      site,
      "/books/" + b.id + "/",
      b.title,
      <BookDetail data={data} book={b} authorLinks={site === "toi" ? authorsOf(b) : undefined} />,
      bookSchema(site, b),
    );
  if (site === "toi") {
    writePage(
      site,
      "/books/reading-list/",
      "読みたい本",
      <Books data={data} title="読みたい本" favorites />,
      undefined,
      false,
    );
    writePage(
      site,
      "/questions/",
      "問いを探す",
      <Questions data={data} themes={data.themes} title="問いを探す" />,
    );
    const groups = snapshot.sites.toi.groups;
    for (const g of groups) {
      const themes = data.themes.filter((t) => t.categoryId === g.id);
      for (let i = 0; i < Math.ceil(themes.length / 24); i++) {
        const path = "/questions/categories/" + g.id + "/" + (i ? "page/" + (i + 1) + "/" : "");
        const links = Array.from({ length: Math.ceil(themes.length / 24) }, (_, n) => ({
          label: "" + (n + 1),
          href: "/questions/categories/" + g.id + "/" + (n ? "page/" + (n + 1) + "/" : ""),
        }));
        writePage(
          site,
          path,
          g.title,
          <>
            <nav aria-label="ページ送り" className="flex gap-3 mb-4">
              {links.map((l) => (
                <a className="underline" href={l.href} key={l.href}>
                  {l.label}ページ
                </a>
              ))}
            </nav>
            <Questions data={data} themes={themes.slice(i * 24, (i + 1) * 24)} title={g.title} />
          </>,
        );
      }
    }
    const authorMap = new Map<string, { name: string; books: Book[] }>();
    for (const b of data.books)
      for (const a of authorsOf(b)) {
        const x = authorMap.get(a.id) ?? { name: a.name, books: [] };
        assert.equal(x.name, a.name);
        x.books.push(b);
        authorMap.set(a.id, x);
      }
    writePage(
      site,
      "/authors/",
      "著者・翻訳者",
      <Directory
        title="著者・翻訳者"
        items={[...authorMap]
          .sort((a, b) => a[1].name.localeCompare(b[1].name, "ja"))
          .map(([id, a]) => ({
            label: a.name,
            href: "/authors/" + id + "/",
            count: a.books.length,
          }))}
      />,
    );
    for (const [id, a] of authorMap)
      writePage(
        site,
        "/authors/" + id + "/",
        a.name,
        <>
          <Books data={data} books={a.books} title={a.name} />
          <section className="mt-10">
            <h2 className="text-2xl font-bold mb-4">この著者の本が登場する問い</h2>
            <ul className="space-y-3">
              {data.themes
                .filter((t) =>
                  t.sets.some((s) => s.picks.some((p) => a.books.some((b) => b.id === p.legacyId))),
                )
                .map((t) => (
                  <li key={t.id}>
                    <a className="underline" href={t.path}>
                      {t.title}
                    </a>
                  </li>
                ))}
            </ul>
          </section>
        </>,
      );
    const tags = data.tags!;
    for (const mode of ["questions", "books"] as const) {
      const entries = Object.entries(tags.labels)
        .map(([id, label]) => ({
          id,
          label,
          count:
            mode === "questions"
              ? data.themes.filter((t) => t.tags?.includes(id)).length
              : data.books.filter((b) => tags.books[b.id]?.includes(id)).length,
        }))
        .filter((x) => x.count);
      writePage(
        site,
        "/tags/" + mode + "/",
        "タグから" + (mode === "questions" ? "問い" : "本") + "を探す",
        <Directory
          title={"タグから" + (mode === "questions" ? "問い" : "本") + "を探す"}
          items={entries.map((t) => ({
            label: t.label,
            href: "/tags/" + mode + "/" + t.id + "/",
            count: t.count,
          }))}
        />,
      );
      for (const t of entries)
        writePage(
          site,
          "/tags/" + mode + "/" + t.id + "/",
          t.label,
          mode === "questions" ? (
            <Questions
              data={data}
              themes={data.themes.filter((q) => q.tags?.includes(t.id))}
              title={t.label}
            />
          ) : (
            <Books
              data={data}
              books={data.books.filter((b) => tags.books[b.id]?.includes(t.id))}
              title={t.label}
            />
          ),
        );
    }
    for (const [id, label] of Object.entries(tags.labels))
      writePage(
        site,
        "/tags/" + id + "/",
        label,
        <Directory
          title={label}
          items={[
            { label: "問いを探す", href: "/tags/questions/" + id + "/" },
            { label: "本を探す", href: "/tags/books/" + id + "/" },
          ].filter((x) => existsSync(outputFile(site, x.href)))}
        />,
        undefined,
        false,
      );
    writePage(
      site,
      "/features/",
      "特集",
      <>
        <h1 className="text-4xl font-bold mb-8">特集</h1>
        {features.map((f) => (
          <section key={f.id} id={f.id} className="mb-8 border border-line bg-panel rounded-lg p-5">
            <h2 className="text-xl font-bold">{f.title}</h2>
            <p className="my-3">{f.text}</p>
            <ul className="space-y-2">
              {f.ids.map((id) => {
                const t = data.themes.find((t) => t.id === id);
                return t ? (
                  <li key={id}>
                    <a className="underline" href={t.path}>
                      {t.title}
                    </a>
                  </li>
                ) : null;
              })}
            </ul>
          </section>
        ))}
      </>,
    );
  }
  if (site === "toi") {
    for (const dir of ["questions", "books", "authors", "tags", "about", "features"]) {
      for (const file of readdirSync(join(toi, dir), { recursive: true })) {
        if (!file.endsWith("index.html")) continue;
        const path = "/" + join(dir, file).replace(/index\.html$/, "");
        if (existsSync(outputFile(site, path))) continue;
        const oldHtml = readFileSync(join(toi, dir, file), "utf8");
        const aliasTarget = legacyLocalRedirect(oldHtml, path, "https://3satsu.com");
        if (aliasTarget) {
          assert.ok(
            existsSync(outputFile(site, aliasTarget)),
            "Legacy redirect target missing " + path,
          );
          const file = outputFile(site, path);
          mkdirSync(dirname(file), { recursive: true });
          const canonical = "https://" + siteInfo[site].host + aliasTarget;
          writeFileSync(
            file,
            `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${canonical}"><meta http-equiv="refresh" content="0;url=${aliasTarget}"><title>ページを移動しました</title></head><body><a href="${aliasTarget}">新しいページへ</a></body></html>\n`,
          );
          renderedPages.push({ site, file });
          allToiPaths.push(path);
          continue;
        }
        assert.ok(
          oldHtml.includes("この問いの選書を見直し中です。") &&
            oldHtml.includes('name="robots" content="noindex"'),
          "Missing legacy page " + path,
        );
        writePage(
          site,
          path,
          "選書を見直し中",
          <>
            <h1 className="text-2xl font-bold">この問いの選書を見直し中です。</h1>
            <p className="my-4">現在とり上げている問いは、問い一覧からご覧ください。</p>
            <a href="/questions/" className="underline">
              問い一覧へ戻る
            </a>
          </>,
          undefined,
          false,
        );
      }
    }
  }
  const routes = routeManifest[site],
    origin = "https://" + siteInfo[site].host;
  writeFileSync(
    join(outRoot, site, "sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      routes.map((p) => "<url><loc>" + xml(origin + p) + "</loc></url>").join("") +
      "</urlset>",
  );
  const old = readFileSync(
    join(roots[site], site === "toi" ? "sitemap.xml" : "docs/sitemap.xml"),
    "utf8",
  );
  const previous = [...old.matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => new URL(x[1]).pathname);
  const missing = previous.filter((p) => !routes.includes(p)),
    extra = routes.filter((p) => !previous.includes(p));
  if (missing.length || extra.length)
    throw new Error(site + " route mismatch " + JSON.stringify({ missing, extra }));
  const publicRoot = site === "toi" ? roots[site] : join(roots[site], "docs");
  const oldHost = site === "toi" ? "3satsu.com" : siteInfo[site].host;
  for (const path of previous) {
    const file = join(publicRoot, path.slice(1), ...(path.endsWith("/") ? ["index.html"] : []));
    const html = readFileSync(file, "utf8");
    const oldMeta = legacyMetadata(html);
    const newHtml = readFileSync(outputFile(site, path), "utf8");
    const newMeta = legacyMetadata(newHtml);
    const theme = data.themes.find((theme) => theme.path === path);
    const detailBook = data.books.find((book) => path === "/books/" + book.id + "/");
    if (theme || detailBook) {
      assert.deepEqual(
        amazonDestinations(newHtml),
        amazonDestinations(html),
        "Amazon destinations changed " + site + path,
      );
      checkedPurchasePages++;
    }
    if (theme) {
      const cards = visibleSelectionCards(newHtml);
      const picks = theme.sets.flatMap((set) => set.picks);
      assert.equal(cards.length, picks.length, "Selection card count changed " + site + path);
      for (const [index, pick] of picks.entries()) {
        const book = data.bookById.get(pick.legacyId)!;
        const expected = [
          book.title,
          book.isbn,
          book.credit,
          pick.label,
          pick.reason,
          data.introductions?.[book.id],
        ];
        for (const value of expected)
          if (value)
            assert.ok(
              cards[index].includes(value),
              "Selection content missing " + site + path + " " + book.id + ": " + value,
            );
        checkedSelectionCards++;
      }
    }
    const expectedSchema = legacyStructuredData(html, "https://" + oldHost, origin);
    if (expectedSchema.length)
      assert.deepEqual(
        legacyStructuredData(newHtml),
        expectedSchema,
        "Schema changed " + site + path,
      );
    assert.equal(newMeta.title, oldMeta.title, "Title changed " + site + path);
    assert.equal(newMeta.description, oldMeta.description, "Description changed " + site + path);
    if (oldMeta.ogTitle) assert.equal(newMeta.ogTitle, oldMeta.ogTitle);
    if (oldMeta.ogDescription) assert.equal(newMeta.ogDescription, oldMeta.ogDescription);
    if (oldMeta.themeColor) assert.equal(newMeta.themeColor, oldMeta.themeColor);
    for (const match of html.matchAll(/(?:src|srcset|href|content)="([^"]*covers\/[^"]*)"/g)) {
      for (const candidate of match[1].split(",")) {
        const url = new URL(candidate.trim().split(/\s+/)[0], "https://" + oldHost + path);
        if (
          url.host === oldHost &&
          (url.pathname.startsWith("/covers/") || url.pathname.startsWith("/assets/covers/"))
        )
          assert.ok(
            legacyCoverPaths[site].has(url.pathname),
            "Missing legacy cover " + site + url.pathname,
          );
      }
    }
  }
  console.log(
    site,
    data.themes.length + " themes",
    data.books.length + " books",
    routes.length + " legacy URLs matched",
  );
}
baseAssets("hub");
mkdirSync(join(outRoot, "hub", "assets"), { recursive: true });
copyFileSync(join(toi, "assets/ogp.png"), join(outRoot, "hub", "assets/ogp.png"));
mkdirSync(join(outRoot, "hub", "icons"), { recursive: true });
for (const site of siteKeys)
  copyFileSync("src/favicons/" + site + ".png", join(outRoot, "hub", "icons", site + ".png"));
writePage(
  "hub",
  "/",
  undefined,
  <Hub
    counts={Object.fromEntries(
      siteKeys.map((s) => [s, { themes: all[s].themes.length, books: all[s].books.length }]),
    )}
  />,
);
writeFileSync(join(outRoot, "route-manifest.json"), JSON.stringify(routeManifest, null, 2) + "\n");
writeFileSync(
  join(outRoot, "redirect-plan.json"),
  JSON.stringify(
    allToiPaths
      .filter((p) => p !== "/")
      .map((path) => ({
        from: "https://3satsu.com" + path,
        to: "https://toi.3satsu.com" + path,
        status: 301,
      })),
    null,
    2,
  ) + "\n",
);
writeFileSync(
  join(outRoot, "legacy-cover-manifest.json"),
  JSON.stringify(
    Object.fromEntries(siteKeys.map((site) => [site, [...legacyCoverPaths[site]].sort()])),
    null,
    2,
  ) + "\n",
);
writeFileSync(
  join(outRoot, "asset-redirect-plan.json"),
  JSON.stringify(
    [...legacyCoverPaths.toi].sort().map((path) => ({
      from: "https://3satsu.com" + path,
      to: "https://toi.3satsu.com" + path,
      status: 301,
    })),
    null,
    2,
  ) + "\n",
);
console.log(
  "Legacy cover aliases:",
  siteKeys.map((site) => site + " " + legacyCoverPaths[site].size).join(", "),
);
let checkedLinks = 0;
for (const { site, file } of renderedPages) {
  const html = readFileSync(file, "utf8");
  for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const url = match[1];
    if (url.startsWith("//")) continue;
    const path = new URL(url, "https://local.invalid").pathname;
    const destination = join(
      outRoot,
      site,
      path.slice(1),
      ...(path.endsWith("/") ? ["index.html"] : []),
    );
    assert.ok(existsSync(destination), "Broken link " + site + " " + file + " -> " + path);
    checkedLinks++;
  }
  assert.ok(
    html.includes('name="robots" content="noindex,nofollow"'),
    "Staging page missing noindex " + file,
  );
}
console.log(
  renderedPages.length +
    " rendered HTML pages; " +
    checkedLinks +
    " local links and assets verified",
);
const inventory = [...siteKeys, "hub"].map((site) => {
  const dir = join(outRoot, site);
  const files = readdirSync(dir, { recursive: true })
    .map((name) => statSync(join(dir, name)))
    .filter((entry) => entry.isFile());
  const maxBytes = Math.max(...files.map((entry) => entry.size));
  // Conservative Free-plan limits; count even the two special configuration files.
  assert.ok(
    files.length <= 20_000 && maxBytes <= 25 * 1024 * 1024,
    "Free-plan asset limit exceeded for " + site,
  );
  writeFileSync(
    join(outRoot, "wrangler." + site + ".json"),
    JSON.stringify(
      {
        name: "3satsu-stage-" + site,
        compatibility_date: "2026-10-19",
        workers_dev: false,
        preview_urls: false,
        assets: {
          directory: "./" + site,
          html_handling: "auto-trailing-slash",
          not_found_handling: "404-page",
        },
      },
      null,
      2,
    ) + "\n",
  );
  return {
    site,
    files: files.length,
    maxBytes,
    totalBytes: files.reduce((bytes, entry) => bytes + entry.size, 0),
  };
});
writeFileSync(join(outRoot, "asset-inventory.json"), JSON.stringify(inventory, null, 2) + "\n");
console.log("Cloudflare Free-plan asset inventory:", inventory);
assert.deepEqual(sourceRevisions(), revisions, "Source repositories changed during the build");
assertSnapshotMatchesSources(snapshot, roots);
writeFileSync(
  join(outRoot, "migration-preflight.json"),
  JSON.stringify(
    {
      mode: "staging",
      sourceRevisions: revisions,
      snapshotSha256: createHash("sha256").update(JSON.stringify(snapshot)).digest("hex"),
      indexedRoutes: Object.fromEntries(
        Object.entries(routeManifest).map(([site, paths]) => [site, paths.length]),
      ),
      metadataConflicts: snapshot.conflicts,
      conflictPolicy:
        "Render original site-specific records; never silently overwrite conflicting values.",
      inventory,
      renderedHtml: renderedPages.length,
      checkedLinks,
      checkedPurchasePages,
      checkedSelectionCards,
      productionReady: false,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  checkedPurchasePages +
    " purchase pages and " +
    checkedSelectionCards +
    " visible selection cards verified",
);
console.log("Hub generated; preview only. No production DNS or deploy changes.");

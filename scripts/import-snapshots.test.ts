import { test } from "vitest";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { isbn13, importSnapshots, assertSnapshotMatchesSources } from "./import-snapshots.ts";
import { legacyLocalRedirect } from "./legacy-metadata.ts";
import { adaptSite, searchText } from "../src/lib/model.ts";
import { renderToStaticMarkup } from "react-dom/server";
import { registerRoutes } from "../src/sites/toi/lib/routes.tsx";
import { buildSites } from "./build-staging.tsx";
import { siteInfo } from "../src/sites/config.ts";
import { cityData } from "../src/sites/city/lib/catalog.ts";
import { jobData } from "../src/sites/job/lib/catalog.ts";
import { authorData } from "../src/sites/author/lib/catalog.ts";
import type { SiteId } from "../src/lib/snapshot.ts";

test("ISBN-13 normalization preserves editions and rejects bad checksums", () => {
  assert.equal(isbn13("978-4-00-501011-0"), "9784005010110");
  assert.equal(isbn13("9784911362013"), "9784911362013");
  assert.throws(() => isbn13("9784005010111"), /Invalid ISBN/);
  assert.throws(() => isbn13("4005010113"), /ISBN-13/);
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "3satsu-fixture-"));
  const roots = { toi: join(root, "toi"), ehon: join(root, "ehon"), nayami: join(root, "nayami") };
  const isbn = ["9784005010110", "9784911362013", "9784907461515"];
  const ids = ["a", "b", "c"];
  const entries = ids.map((id, i) => ({
    id,
    title: "サンプル" + id,
    author: "著者" + id,
    publisher: "出版社",
    isbn13: isbn[i],
    pages: 100,
  }));
  const cover = {
    publisher: "出版社",
    file: "cover.jpg",
    credit: "出典",
    evidence: "https://example.com/",
  };
  const selection = ids.map((book) => ({ book, reason: "選定理由" }));
  const files = {
    toi: {
      selections: {
        books: Object.fromEntries(entries.map((book) => [book.id, book])),
        questions: { q: selection },
      },
      covers: Object.fromEntries(ids.map((id) => [id, cover])),
      "book-metadata": Object.fromEntries(
        entries.map((book) => [book.id, { isbn: book.isbn13, pages: book.pages }]),
      ),
      questions: [{ id: "group", title: "分類", questions: [{ id: "q", text: "問い" }] }],
      tags: { labels: { life: "暮らし" }, questions: { q: ["life"] }, books: { a: ["life"] } },
      "recent-questions": { ids: ["q"], dates: { q: "2026-12-26" } },
      "selection-review": {},
    },
    ehon: {
      books: entries.map((book, i) => ({
        ...book,
        title: i === 0 ? "表記違い" : book.title,
        credit: book.author,
        cover: "covers/" + book.id + ".jpg",
        cover_rights: "https://example.com/",
      })),
      collections: [
        {
          id: "set",
          title: "テーマ",
          category: "生活",
          ages: ["0〜1歳"],
          books: ids.map((id) => [id, "ラベル", "理由"]),
        },
      ],
      "cover-policy": {},
      "selection-review": {},
    },
    nayami: {
      books: Object.fromEntries(
        entries.map((book) => [
          book.id,
          { ...book, cover, metadata: { isbn: book.isbn13, pages: book.pages } },
        ]),
      ),
      publication: [{ id: "theme", goals: ["change"] }],
      selections: [
        {
          id: "theme",
          title: "悩み",
          category: "仕事",
          subcategory: "仕事",
          goals: { change: selection, rest: selection },
        },
      ],
      "book-introductions": {},
      "cover-policy": {},
      "selection-review": {},
      "reviewed-selections": {},
    },
  };
  function writeFiles() {
    for (const site of ["toi", "ehon", "nayami"] as const) {
      const data = join(roots[site], "data");
      mkdirSync(data, { recursive: true });
      for (const [name, value] of Object.entries(files[site])) {
        writeFileSync(join(data, name + ".json"), JSON.stringify(value));
      }
    }
  }
  writeFiles();
  return {
    root,
    roots,
    files,
    writeFiles,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

test("deduplicates ISBNs and keeps source rights, site paths, reasons and drafts", () => {
  const f = fixture();
  try {
    const result = importSnapshots(f.roots);
    assert.equal(Object.keys(result.books).length, 3);
    const book = result.books["9784005010110"];
    assert.equal(Object.keys(book.sources).length, 3);
    assert.equal(book.sources.toi?.a.cover.credit, "出典");
    assert.equal(book.sources.ehon?.a.cover.file, "covers/a.jpg");
    assert.equal(book.sources.nayami?.a.cover.evidence, "https://example.com/");
    assert.equal(result.conflicts.length, 1);
    assert.equal(result.conflicts[0].field, "title");
    assert.equal(result.sites.toi.groups[0].questions[0].path, "/questions/q/");
    assert.equal(result.sites.ehon.collections[0].selection[0].reason, "理由");
    const theme = result.sites.nayami.themes[0];
    assert.deepEqual(theme.publishedGoals, ["change"]);
    assert.equal(theme.selections.rest.length, 3);
  } finally {
    f.cleanup();
  }
});

test("rejects duplicate editions and unresolved publication goals", () => {
  const f = fixture();
  try {
    f.files.toi.selections.questions.q[1].book = "a";
    f.writeFiles();
    assert.throws(() => importSnapshots(f.roots), /Duplicate edition/);
    f.files.toi.selections.questions.q[1].book = "b";
    f.files.nayami.publication[0].goals = ["understand"];
    f.writeFiles();
    assert.throws(() => importSnapshots(f.roots), /Publication manifest mismatch/);
  } finally {
    f.cleanup();
  }
});

test("rejects a snapshot that no longer matches the source revisions", () => {
  const f = fixture();
  try {
    const original = importSnapshots(f.roots);
    assert.doesNotThrow(() => assertSnapshotMatchesSources(original, f.roots));
    f.files.toi.selections.questions.q[0].reason = "選び直した理由";
    f.writeFiles();
    assert.throws(() => assertSnapshotMatchesSources(original, f.roots), /Snapshot is stale/);
  } finally {
    f.cleanup();
  }
});

test("only matching local non-indexable legacy aliases are migrated", () => {
  const path = "/authors/old/";
  const origin = "https://3satsu.com";
  const html =
    '<head><meta name="robots" content="noindex"><link rel="canonical" href="https://3satsu.com/books/isbn-123/"><meta http-equiv="refresh" content="0;url=../../books/isbn-123/"></head>';
  assert.equal(legacyLocalRedirect(html, path, origin), "/books/isbn-123/");
  assert.equal(
    legacyLocalRedirect(html.replaceAll(origin, "https://outside.invalid"), path, origin),
    undefined,
  );
  assert.equal(legacyLocalRedirect(html.replace("noindex", "index"), path, origin), undefined);
  assert.equal(
    legacyLocalRedirect(
      html.replace("0;url=../../books/isbn-123/", "0;url=../../authors/old/"),
      path,
      origin,
    ),
    undefined,
  );
});

test("site adapters preserve the published catalog, site-specific display and search fields", () => {
  const f = fixture();
  try {
    const snapshot = importSnapshots(f.roots);
    const toi = adaptSite(snapshot, "toi");
    const ehon = adaptSite(snapshot, "ehon");
    const nayami = adaptSite(snapshot, "nayami");
    assert.equal(toi.themes[0].categoryId, "group");
    assert.deepEqual(toi.themes[0].tags, ["life"]);
    assert.equal(toi.recent?.dates.q, "2026-12-26");
    assert.match(searchText(toi, toi.themes[0]), /暮らし.*サンプルa.*著者a.*選定理由/);
    assert.equal(ehon.books[0].title, "表記違い");
    assert.deepEqual(ehon.themes[0].ages, ["0〜1歳"]);
    assert.equal(ehon.themes[0].sets[0].picks[0].label, "ラベル");
    assert.deepEqual(
      nayami.themes[0].sets.map((s) => s.goal),
      ["change"],
    );
    for (const data of [toi, ehon, nayami]) {
      assert.equal(data.books.length, 3);
      assert.equal(data.bookById.get("a")?.isbn, "9784005010110");
    }
    snapshot.sites.nayami.themes[0].selections.change[0].isbn = "9784911362013";
    assert.throws(() => adaptSite(snapshot, "nayami"), /Invalid selection theme/);
  } finally {
    f.cleanup();
  }
});

test("Toi archive registers pagination, author and tag routes without exposing unused tags", () => {
  const f = fixture();
  try {
    const snapshot = importSnapshots(f.roots);
    const data = adaptSite(snapshot, "toi");
    // A writer with multiple works needs title-level reverse links on the author page.
    data.books[1].author = data.books[0].author;
    data.tags!.books.b = ["reading"];
    data.tags!.labels.reading = "読書";
    const original = data.themes[0];
    data.themes = Array.from({ length: 25 }, (_, i) => ({
      ...original,
      id: "q-" + i,
      title: "問い " + i,
      path: "/questions/q-" + i + "/",
    }));
    const pages = new Map<string, { html: string; indexable: boolean }>();
    registerRoutes({
      data,
      snapshot,
      writePage: (path, _title, content, _schema, indexable = true) => {
        assert.ok(!pages.has(path));
        pages.set(path, { html: renderToStaticMarkup(content), indexable });
      },
      routeExists: (path) => pages.has(path),
    });
    const first = pages.get("/questions/categories/group/")!.html;
    const second = pages.get("/questions/categories/group/page/2/")!.html;
    assert.match(first, /全25問のうち 1〜24問/);
    assert.match(second, /全25問のうち 25〜25問/);
    assert.match(second, /問い 24/);
    assert.doesNotMatch(second, /問い 23/);
    assert.match(first, /href="\/questions\/categories\/group\/page\/2\/"/);
    assert.match(pages.get("/authors/")!.html, /著者a/);
    const authorPages = [...pages].filter(([p]) => /^\/authors\/[a-f0-9]{10}\/$/.test(p));
    assert.equal(authorPages.length, 2);
    const author = authorPages.find(([, page]) => page.html.includes("サンプルa、サンプルb"));
    assert.ok(author);
    assert.match(author[1].html, /この著者の本が登場する問い/);
    assert.doesNotMatch(author[1].html, /サンプルc/);
    assert.match(pages.get("/tags/books/reading/")!.html, /サンプルb/);
    assert.ok(!pages.has("/tags/questions/reading/"));
    assert.match(pages.get("/tags/questions/life/")!.html, /同じタグの本を見る/);
    assert.match(pages.get("/tags/books/life/")!.html, /サンプルa/);
    assert.equal(pages.get("/tags/life/")!.indexable, false);
  } finally {
    f.cleanup();
  }
});

test("site build preflight preserves all six catalog sites, legacy routes, affiliates and indexing", () => {
  const f = fixture();
  try {
    const snapshot = importSnapshots(f.roots);
    const sites = ["toi", "ehon", "nayami"] as const;
    const write = (site: SiteId, name: string, body: string) => {
      const file = join(f.roots[site], site === "toi" ? "" : "docs", name);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, body);
    };
    for (const site of sites) {
      const data = adaptSite(snapshot, site);
      const paths = new Map<string, string[]>();
      paths.set("/", []);
      paths.set(siteInfo[site].aboutPath!, []);
      paths.set("/books/", []);
      for (const t of data.themes)
        paths.set(
          t.path,
          t.sets.flatMap((set) =>
            set.picks.flatMap((pick) => {
              const amazon = data.bookById.get(pick.legacyId)?.amazon;
              return amazon ? [amazon] : [];
            }),
          ),
        );
      for (const b of data.books) {
        paths.set("/books/" + b.id + "/", b.amazon ? [b.amazon] : []);
        const cover = String(b.raw.cover.file ?? b.raw.entry.cover);
        const prefix = site === "toi" ? "covers/" : site === "ehon" ? "assets/" : "assets/covers/";
        write(site, prefix + cover, "synthetic cover");
      }
      if (site === "toi") {
        const registered = new Set<string>();
        registerRoutes({
          snapshot,
          data,
          writePage: (path, _title, _content, _schema, indexable = true) => {
            registered.add(path);
            if (indexable) paths.set(path, []);
          },
          routeExists: (path) => registered.has(path),
        });
        for (const name of ["ogp.png", "river-walk.png", "magnifier.png", "street-house.png"])
          write(site, "assets/" + name, "synthetic asset");
      }
      const metadata = {
        title: "旧タイトル",
        description: "旧説明",
        ogTitle: "旧タイトル",
        ogDescription: "旧説明",
      };
      const schema = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: siteInfo[site].name,
        url: "https://" + siteInfo[site].host + "/",
      };
      const fingerprint = createHash("sha256").update(JSON.stringify(schema)).digest("hex");
      writeFileSync(
        join(f.roots[site], "legacy-routes.json"),
        JSON.stringify({
          paths: [...paths.keys()].filter((path) => path !== "/books/"),
          pages: {
            "/": { fingerprint, metadata, schema: [schema], amazon: [] },
            // A changed fingerprint must not freeze the old metadata of a new selection.
            "/books/a/": { fingerprint: "outdated", metadata, schema: [], amazon: [] },
          },
          redirects: site === "toi" ? { "/books/old/": "/books/a/" } : {},
          retired: site === "toi" ? ["/questions/draft/"] : [],
        }),
      );
      const git = (...args: string[]) =>
        execFileSync("git", ["-C", f.roots[site], ...args], { stdio: "pipe" });
      git("init", "-q");
      git("add", ".");
      git(
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=fixture@example.invalid",
        "commit",
        "-qm",
        "fixture",
      );
    }
    if (!existsSync("dist/assets/staging-ui.js"))
      execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build"], { stdio: "pipe" });
    const output = join(f.root, "output");
    buildSites(snapshot, f.roots, true, output);
    const file = (name: string) => readFileSync(join(output, name), "utf8");
    const preflight = JSON.parse(file("migration-preflight.json"));
    assert.equal(preflight.productionReady, true);
    const writerData = authorData();
    const placeData = cityData();
    const workData = jobData();
    assert.equal(
      preflight.checkedSelectionCards,
      9 + (writerData.themes.length + placeData.themes.length + workData.themes.length) * 3,
    );
    assert.equal(
      preflight.checkedPurchasePages,
      12 +
        writerData.themes.length +
        writerData.books.length +
        placeData.themes.length +
        placeData.books.length +
        workData.themes.length +
        workData.books.length,
    );
    assert.match(file("author/authors/wataya-risa/index.html"), /tag=ytkg04-22/);
    assert.match(file("author/robots.txt"), /Allow: \//);
    assert.deepEqual(JSON.parse(file("wrangler.author.json")).routes, [
      { pattern: "author.3satsu.com", custom_domain: true },
    ]);
    assert.match(file("city/robots.txt"), /Allow: \//);
    const cityConfig = JSON.parse(file("wrangler.city.json"));
    assert.equal(cityConfig.name, "3satsu-city");
    assert.equal(cityConfig.assets.directory, "./city");
    assert.deepEqual(cityConfig.routes, [{ pattern: "city.3satsu.com", custom_domain: true }]);
    assert.equal(cityConfig.workers_dev, false);
    const cityTheme = file("city/cities/izu-amagi/index.html");
    assert.match(cityTheme, /index,follow/);
    assert.match(cityTheme, /https:\/\/city\.3satsu\.com\/cities\/izu-amagi\//);
    assert.match(cityTheme, /"@type":"CollectionPage"/);
    assert.match(cityTheme, /"@type":"ItemList"/);
    assert.match(cityTheme, /収録作「天城越え」/);
    assert.doesNotMatch(cityTheme, /tag=ytkg04-22|Amazonのアソシエイトとして/);
    const cityBook = file("city/books/9784101109794/index.html");
    assert.match(cityBook, /"@type":"Book"/);
    assert.match(cityBook, /"isbn":"9784101109794"/);
    assert.doesNotMatch(cityBook, /tag=ytkg04-22/);
    assert.match(file("city/sitemap.xml"), /https:\/\/city\.3satsu\.com\/cities\/izu-amagi\//);
    assert.equal(
      (file("city/sitemap.xml").match(/<url>/g) ?? []).length,
      3 + placeData.themes.length + placeData.books.length,
    );
    assert.match(file("apex/index.html"), /https:\/\/city\.3satsu\.com\//);
    assert.match(file("toi/index.html"), /https:\/\/city\.3satsu\.com\//);
    assert.match(file("dashboard/index.html"), /dashboard-site-city/);
    const jobConfig = JSON.parse(file("wrangler.job.json"));
    assert.equal(jobConfig.name, "3satsu-job");
    assert.deepEqual(jobConfig.routes, [{ pattern: "job.3satsu.com", custom_domain: true }]);
    assert.equal(jobConfig.workers_dev, false);
    const jobTheme = workData.themes[0];
    const jobHtml = file("job" + jobTheme.path + "index.html");
    assert.match(jobHtml, /index,follow/);
    assert.match(jobHtml, /"@type":"CollectionPage"/);
    assert.doesNotMatch(jobHtml, /tag=ytkg04-22|Amazonのアソシエイトとして/);
    assert.ok(file("job/sitemap.xml").includes("https://job.3satsu.com" + jobTheme.path));
    assert.equal(
      (file("job/sitemap.xml").match(/<url>/g) ?? []).length,
      3 + workData.themes.length + workData.books.length,
    );
    assert.match(file("apex/index.html"), /https:\/\/job\.3satsu\.com\//);
    assert.match(file("toi/index.html"), /https:\/\/job\.3satsu\.com\//);
    assert.match(file("dashboard/index.html"), /dashboard-site-job/);
    assert.match(file("toi/index.html"), /旧タイトル/);
    assert.doesNotMatch(file("toi/books/a/index.html"), /旧タイトル/);
    assert.match(file("toi/books/a/index.html"), /サンプルa/);
    assert.match(file("toi/sitemap.xml"), /https:\/\/toi\.3satsu\.com\/books\//);
    assert.match(file("toi/books/old/index.html"), /0;url=\/books\/a\//);
    assert.match(file("toi/questions/draft/index.html"), /noindex,nofollow/);
    assert.doesNotMatch(file("toi/sitemap.xml"), /draft|books\/old/);
    assert.match(file("ehon/sets/set/index.html"), /tag=ytkg04-22/);
    assert.equal(file("ehon/assets/covers/a.jpg"), "synthetic cover");
    assert.match(file("nayami/about.html"), /index,follow/);
    assert.match(file("apex/index.html"), /https:\/\/toi\.3satsu\.com\//);
    assert.match(file("dashboard/index.html"), /https:\/\/dashboard\.3satsu\.com\//);
    assert.match(file("dashboard/index.html"), /選書ダッシュボード/);
    assert.match(file("dashboard/index.html"), /class="site-footer"/);
    assert.match(file("dashboard/index.html"), /name="robots" content="index,follow"/);
    assert.match(file("dashboard/sitemap.xml"), /https:\/\/dashboard\.3satsu\.com\//);
    const dashboardConfig = JSON.parse(file("wrangler.dashboard.json"));
    assert.deepEqual(dashboardConfig.routes, [
      { pattern: "dashboard.3satsu.com", custom_domain: true },
    ]);
    assert.equal(dashboardConfig.assets.directory, "./dashboard");
    assert.deepEqual(JSON.parse(file("wrangler.apex.json")).routes, [
      { pattern: "3satsu.com", custom_domain: true },
      { pattern: "www.3satsu.com", custom_domain: true },
    ]);
    buildSites(snapshot, f.roots, false, output);
    assert.match(file("toi/robots.txt"), /Disallow: \//);
    assert.match(file("toi/index.html"), /noindex,nofollow/);
    assert.equal(JSON.parse(file("migration-preflight.json")).productionReady, false);
    assert.equal(JSON.parse(file("wrangler.toi.json")).routes, undefined);
    assert.equal(JSON.parse(file("wrangler.author.json")).routes, undefined);
    assert.doesNotMatch(file("author/authors/wataya-risa/index.html"), /tag=ytkg04-22/);
    assert.match(file("city/robots.txt"), /Disallow: \//);
    assert.match(file("city/_headers"), /noindex, nofollow/);
    assert.match(file("city/index.html"), /noindex,nofollow/);
    assert.doesNotMatch(file("city/cities/izu-amagi/index.html"), /tag=ytkg04-22/);
    const stageCity = JSON.parse(file("wrangler.city.json"));
    assert.equal(stageCity.routes, undefined);
    assert.equal(stageCity.name, "3satsu-stage-city");
    assert.match(file("job/robots.txt"), /Disallow: \//);
    assert.match(file("job/index.html"), /noindex,nofollow/);
    assert.equal(JSON.parse(file("wrangler.job.json")).routes, undefined);
    assert.equal(JSON.parse(file("wrangler.job.json")).name, "3satsu-stage-job");
  } finally {
    f.cleanup();
  }
}, 15000);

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
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import type { ReactNode } from "react";
import { assertSnapshotMatchesSources } from "./import-snapshots.ts";
import {
  adaptSite,
  type Snapshot,
  type SiteData,
  type Book,
  type Theme,
} from "../src/lib/model.ts";
import {
  siteInfo,
  siteKeys,
  linkedSiteKeys,
  standaloneSiteKeys,
  type SiteKey,
} from "../src/sites/config.ts";
import { Layout } from "../src/components/Layout.tsx";
import { Home as DashboardHome } from "../src/sites/dashboard/pages/Home.tsx";
import { buildDashboard, snapshotReviews } from "../src/sites/dashboard/lib/stats.ts";
import { Home as Apex } from "../src/sites/apex/pages/Home.tsx";
import { Books } from "../src/sites/shared/pages/Books.tsx";
import { BookDetail } from "../src/sites/shared/pages/BookDetail.tsx";
import { About } from "../src/sites/shared/pages/About.tsx";
import { sites } from "../src/sites/index.ts";
import { authorsOf } from "../src/sites/toi/lib/authors.ts";
import {
  legacyMetadata,
  legacyStructuredData,
  amazonDestinations,
  visibleSelectionCards,
  legacyLocalRedirect,
} from "./legacy-metadata.ts";
import type { CatalogSiteId, SiteId } from "../src/lib/snapshot.ts";
import { authorData } from "../src/sites/author/lib/catalog.ts";
import { Home as AuthorHome } from "../src/sites/author/pages/Home.tsx";
import { cityData } from "../src/sites/city/lib/catalog.ts";
import { Home as CityHome } from "../src/sites/city/pages/Home.tsx";
import { jobData } from "../src/sites/job/lib/catalog.ts";
import { Home as JobHome } from "../src/sites/job/pages/Home.tsx";
import { Authors } from "../src/sites/author/pages/Authors.tsx";
import { ThemeDetail as SharedThemeDetail } from "../src/sites/shared/pages/ThemeDetail.tsx";

export function buildSites(
  snapshot: Snapshot,
  roots: Record<SiteId, string>,
  production: boolean,
  outRoot = resolve(production ? "dist/production" : "dist/staging"),
) {
  const { toi } = roots;
  assert.equal(snapshot.schemaVersion, 1);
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
  const all = Object.fromEntries(
    siteKeys.map((site) => [site, adaptSite(snapshot, site)]),
  ) as Record<SiteId, SiteData>;
  const routeManifest: Record<string, string[]> = {};
  const legacyCoverPaths: Record<SiteId, Set<string>> = {
    toi: new Set(),
    ehon: new Set(),
    nayami: new Set(),
  };
  const renderedPages: { site: SiteKey; file: string; indexable: boolean }[] = [];
  let checkedPurchasePages = 0,
    checkedSelectionCards = 0;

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
      site === "apex" ||
      site === "author" ||
      site === "city" ||
      site === "job" ||
      site === "dashboard"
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
          site === "toi" ? "https://toi.3satsu.com" : undefined,
          site === "toi" ? "https://toi.3satsu.com" : undefined,
        )
      : [];
    if (
      site !== "apex" &&
      site !== "author" &&
      site !== "city" &&
      site !== "job" &&
      site !== "dashboard" &&
      indexable
    ) {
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
            indexable={production && indexable}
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
    renderedPages.push({ site, file, indexable });
    if (indexable) (routeManifest[site] ??= []).push(path);
  }
  function baseAssets(site: SiteKey) {
    const dir = join(outRoot, site);
    mkdirSync(dir, { recursive: true });
    copyFileSync("dist/assets/staging-style.css", join(dir, "style.css"));
    copyFileSync("dist/assets/staging-ui.js", join(dir, "ui.js"));
    const clientScript = siteInfo[site].clientScript;
    if (clientScript) {
      copyFileSync(join("dist/assets", clientScript), join(dir, clientScript));
      // Bundler-generated shared modules referenced by site-specific module entries.
      for (const f of readdirSync("dist/assets", { recursive: true }))
        if (typeof f === "string" && f.startsWith("assets/") && f.endsWith(".js")) {
          mkdirSync(dirname(join(dir, f)), { recursive: true });
          copyFileSync(join("dist/assets", f), join(dir, f));
        }
    }
    copyFileSync("dist/assets/mast-scroll.js", join(dir, "mast-scroll.js"));
    copyFileSync(
      "src/favicons/" + (site === "apex" || site === "dashboard" ? "toi" : site) + ".png",
      join(dir, "favicon.png"),
    );
    mkdirSync(join(dir, "assets"), { recursive: true });
    copyFileSync(join(dir, "favicon.png"), join(dir, "assets/favicon.png"));
    if (site !== "apex" && site !== "dashboard")
      copyFileSync("src/sites/" + site + "/assets/hero.svg", join(dir, "assets/hero.svg"));
    if (site === "ehon") {
      mkdirSync(join(dir, "assets/theme-icons"), { recursive: true });
      for (const file of readdirSync("src/sites/ehon/assets").filter((file) => file !== "hero.svg"))
        copyFileSync(join("src/sites/ehon/assets", file), join(dir, "assets/theme-icons", file));
    }
    writeFileSync(
      join(dir, "robots.txt"),
      production
        ? "User-agent: *\nAllow: /\nSitemap: https://" + siteInfo[site].host + "/sitemap.xml\n"
        : "User-agent: *\nDisallow: /\n",
    );
    if (!production)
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
          ? join(root, "docs/assets")
          : join(root, "docs/assets/covers");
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
  function bookSchema(site: CatalogSiteId, b: Book) {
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
            ファシリテータ: ["contributor"],
            アドバイザー: ["contributor"],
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
      ...(site === "nayami" || site === "author" || site === "city" || site === "job"
        ? { author: b.author }
        : {}),
      name: b.title,
      description: [
        b.title,
        b.author,
        b.publisher,
        site === "author" || site === "city" || site === "job"
          ? undefined
          : all[site].introductions?.[b.id],
      ]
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

  for (const site of siteKeys) {
    const data = all[site];
    baseAssets(site);
    copyCovers(site, data);
    if (site === "toi") {
      mkdirSync(join(outRoot, site, "assets"), { recursive: true });
      copyFileSync(join(toi, "assets/ogp.png"), join(outRoot, site, "assets/ogp.png"));
      for (const asset of ["river-walk.png", "magnifier.png", "street-house.png"])
        copyFileSync(join(toi, "assets", asset), join(outRoot, site, "assets", asset));
    }
    const { Home, ThemeDetail } = sites[site];
    writePage(site, "/", undefined, <Home data={data} />, {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteInfo[site].name,
      url: "https://" + siteInfo[site].host + "/",
    });
    writePage(site, siteInfo[site].aboutPath!, "このサイトについて", <About data={data} />);
    writePage(site, "/books/", siteInfo[site].bookListLabel, <Books data={data} />);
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
    sites[site].registerRoutes?.({
      data,
      snapshot,
      writePage: (path, title, content, structured, indexable) =>
        writePage(site, path, title, content, structured, indexable),
      routeExists: (path) => existsSync(outputFile(site, path)),
    });
    if (site === "toi") {
      for (const dir of ["questions", "books", "authors", "tags", "about"]) {
        for (const file of readdirSync(join(toi, dir), { recursive: true, encoding: "utf8" })) {
          if (!file.endsWith("index.html")) continue;
          const path = "/" + join(dir, file).replace(/index\.html$/, "");
          if (existsSync(outputFile(site, path))) continue;
          const oldHtml = readFileSync(join(toi, dir, file), "utf8");
          const aliasTarget = legacyLocalRedirect(oldHtml, path, "https://toi.3satsu.com");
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
            renderedPages.push({ site, file, indexable: false });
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
    const oldHost = siteInfo[site].host;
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
  const author = authorData(production);
  const city = cityData();
  const job = jobData();
  const standalone = { author, city, job };
  const standaloneHome = { author: AuthorHome, city: CityHome, job: JobHome };
  for (const site of standaloneSiteKeys) {
    const data = standalone[site];
    baseAssets(site);
    mkdirSync(join(outRoot, site, "covers"), { recursive: true });
    for (const b of data.books) {
      const path = join("src/sites", site, "assets/covers", String(b.raw.cover.file));
      const bytes = readFileSync(path);
      assert.equal(createHash("sha256").update(bytes).digest("hex"), b.raw.cover.sha256);
      copyFileSync(path, join(outRoot, site, b.cover.slice(1)));
    }
    const Home = standaloneHome[site];
    writePage(site, "/", undefined, <Home data={data} />);
    if (site === "author") writePage(site, "/authors/", "作家の一覧", <Authors data={data} />);
    writePage(site, "/books/", "本の一覧", <Books data={data} />);
    writePage(site, "/about/", "このサイトについて", <About data={data} />);
    for (const t of data.themes) {
      writePage(
        site,
        t.path,
        t.title +
          (site === "author"
            ? "のおすすめ3冊"
            : site === "city"
              ? "を舞台にした3冊"
              : "の仕事を知る3冊"),
        <SharedThemeDetail data={data} theme={t} />,
        themeSchema(data, t),
      );
      const html = readFileSync(outputFile(site, t.path), "utf8");
      const cards = visibleSelectionCards(html);
      assert.deepEqual(
        amazonDestinations(html),
        t.sets[0].picks.map((p) => data.bookById.get(p.legacyId)!.amazon!).sort(),
      );
      checkedPurchasePages++;
      assert.equal(cards.length, 3);
      for (const [i, pick] of t.sets[0].picks.entries()) {
        assert.ok(cards[i].includes(pick.reason));
        assert.ok(cards[i].includes(data.bookById.get(pick.legacyId)!.credit));
        checkedSelectionCards++;
      }
    }
    for (const b of data.books) {
      writePage(
        site,
        "/books/" + b.id + "/",
        b.title,
        <BookDetail data={data} book={b} />,
        bookSchema(site, b),
      );
      const html = readFileSync(outputFile(site, "/books/" + b.id + "/"), "utf8");
      assert.deepEqual(amazonDestinations(html), [b.amazon]);
      checkedPurchasePages++;
    }
    writeFileSync(
      join(outRoot, site, "sitemap.xml"),
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        routeManifest[site]
          .map((p) => "<url><loc>https://" + siteInfo[site].host + xml(p) + "</loc></url>")
          .join("") +
        "</urlset>",
    );
  }
  baseAssets("apex");
  mkdirSync(join(outRoot, "apex", "assets"), { recursive: true });
  copyFileSync(join(toi, "assets/ogp.png"), join(outRoot, "apex", "assets/ogp.png"));
  mkdirSync(join(outRoot, "apex", "icons"), { recursive: true });
  for (const site of linkedSiteKeys)
    copyFileSync("src/favicons/" + site + ".png", join(outRoot, "apex", "icons", site + ".png"));
  writePage(
    "apex",
    "/",
    undefined,
    <Apex
      counts={{
        ...Object.fromEntries(
          siteKeys.map((s) => [s, { themes: all[s].themes.length, books: all[s].books.length }]),
        ),
        author: { themes: author.themes.length, books: author.books.length },
        city: { themes: city.themes.length, books: city.books.length },
        job: { themes: job.themes.length, books: job.books.length },
      }}
    />,
  );
  if (production) {
    writeFileSync(
      join(outRoot, "apex/sitemap.xml"),
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://3satsu.com/</loc></url></urlset>\n',
    );
  }
  baseAssets("dashboard");
  const updateDate = (root: string, path: string) =>
    execFileSync("git", ["-C", root, "log", "-1", "--format=%cs", "--", path], {
      encoding: "utf8",
    }).trim();
  const dashboard = buildDashboard({ ...all, author, city, job }, snapshotReviews(snapshot), {
    toi: updateDate(roots.toi, "data"),
    ehon: updateDate(roots.ehon, "data"),
    nayami: updateDate(roots.nayami, "data"),
    author: updateDate(".", "src/sites/author/data/catalog.json"),
    city: updateDate(".", "src/sites/city/data/catalog.json"),
    job: updateDate(".", "src/sites/job/data/catalog.json"),
  });
  writePage("dashboard", "/", "選書ダッシュボード", <DashboardHome dashboard={dashboard} />, {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "選書ダッシュボード",
    description: siteInfo.dashboard.description,
  });
  writeFileSync(
    join(outRoot, "dashboard/sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://dashboard.3satsu.com/</loc></url></urlset>\n',
  );
  writeFileSync(
    join(outRoot, "route-manifest.json"),
    JSON.stringify(routeManifest, null, 2) + "\n",
  );
  writeFileSync(
    join(outRoot, "legacy-cover-manifest.json"),
    JSON.stringify(
      Object.fromEntries(siteKeys.map((site) => [site, [...legacyCoverPaths[site]].sort()])),
      null,
      2,
    ) + "\n",
  );

  console.log(
    "Legacy cover aliases:",
    siteKeys.map((site) => site + " " + legacyCoverPaths[site].size).join(", "),
  );
  let checkedLinks = 0;
  for (const { site, file, indexable } of renderedPages) {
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
      html.includes(
        'name="robots" content="' +
          (production && indexable ? "index,follow" : "noindex,nofollow") +
          '"',
      ),
      "Incorrect indexing directive " + file,
    );
  }
  console.log(
    renderedPages.length +
      " rendered HTML pages; " +
      checkedLinks +
      " local links and assets verified",
  );
  const inventory = [...siteKeys, ...standaloneSiteKeys, "apex", "dashboard"].map((site) => {
    const dir = join(outRoot, site);
    const files = readdirSync(dir, { recursive: true, encoding: "utf8" })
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
          // Keep the existing author Worker attached to its custom domain during promotion.
          name:
            site === "author"
              ? production
                ? "3satsu-stage-author"
                : "3satsu-preview-author"
              : "3satsu-" + (production ? "" : "stage-") + site,
          compatibility_date: "2026-10-19",
          workers_dev: site === "author" && !production,
          preview_urls: false,
          ...(production
            ? {
                routes: (site === "apex"
                  ? ["3satsu.com", "www.3satsu.com"]
                  : [siteInfo[site as SiteKey].host]
                ).map((pattern) => ({ pattern, custom_domain: true })),
              }
            : {}),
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
        mode: production ? "production" : "staging",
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
        productionReady: production,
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
  console.log(
    production
      ? "Production assets built and verified; no deployment or DNS changes."
      : "Apex generated; preview only. No production DNS or deploy changes.",
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const production = args[0] === "--production";
  const [snapshotDir, toi, ehon, nayami] = production ? args.slice(1) : args;
  if (!snapshotDir || !toi || !ehon || !nayami)
    throw new Error("Usage: npm run build:staging -- SNAPSHOT_DIR TOI_REPO EHON_REPO NAYAMI_REPO");
  const read = <K extends keyof Snapshot>(name: K): Snapshot[K] =>
    JSON.parse(readFileSync(join(snapshotDir, name + ".json"), "utf8")) as Snapshot[K];
  buildSites(
    {
      schemaVersion: read("schemaVersion"),
      books: read("books"),
      sites: read("sites"),
      conflicts: read("conflicts"),
    },
    { toi, ehon, nayami },
    production,
  );
}

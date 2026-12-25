import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { allSites as sites, type Site } from "./src/data.ts";
const suffix = process.env.PREVIEW_SUFFIX || "";
const hostFor = (s: Site) => (suffix ? "3satsu-demo-" + s.id + "." + suffix : s.host);
for (const site of sites)
  test(site.id, () => {
    const p = "dist/" + site.id,
      host = hostFor(site);
    const paths = [
      "/",
      "/" + site.route + "/sample/",
      ...site.books.map((id) => "/books/" + id + "/"),
    ];
    for (const path of paths) {
      const html = readFileSync(p + path + "index.html", "utf8");
      assert.ok(html.includes(site.name + "（検証用）"));
      assert.ok(html.includes('rel="canonical" href="https://' + host + path + '"'));
      assert.ok(html.includes('name="robots" content="noindex,nofollow"'));
      assert.ok(html.includes('property="og:url" content="https://' + host + path + '"'));
    }
    for (const other of sites.filter((s) => s.id !== site.id)) {
      assert.ok(!existsSync(p + "/" + other.route + "/sample/"));
      if (suffix)
        assert.ok(
          readFileSync(p + "/index.html", "utf8").includes("https://" + hostFor(other) + "/"),
        );
    }
    assert.deepEqual(
      readFileSync(p + "/favicon.png"),
      readFileSync("src/favicons/" + site.id + ".png"),
    );
    assert.ok(readFileSync(p + "/index.html", "utf8").includes('href="/favicon.png"'));
    assert.deepEqual(
      readFileSync(p + "/mast-scroll.js"),
      readFileSync("dist/assets/mast-scroll.js"),
    );
    assert.deepEqual(readFileSync(p + "/style.css"), readFileSync("dist/assets/style.css"));
    assert.ok(readFileSync(p + "/index.html", "utf8").includes('src="/mast-scroll.js"'));
    assert.ok(readFileSync(p + "/index.html", "utf8").includes('href="/style.css"'));
    const sitemap = readFileSync(p + "/sitemap.xml", "utf8");
    assert.equal((sitemap.match(/<loc>/g) || []).length, paths.length);
    assert.ok(readFileSync(p + "/robots.txt", "utf8").includes("https://" + host + "/sitemap.xml"));
    assert.equal(
      readFileSync(p + "/_headers", "utf8").trim(),
      "/*\n  X-Robots-Tag: noindex, nofollow",
    );
    const config = JSON.parse(readFileSync("wrangler." + site.id + ".json", "utf8"));
    assert.equal(config.assets.directory, "./" + p);
    assert.equal(config.workers_dev, true);
    assert.ok(!config.main && !config.routes);
  });

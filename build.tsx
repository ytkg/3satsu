import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { App, allSites, demoHost } from "./src/App.tsx";
const suffix = process.env.PREVIEW_SUFFIX || "";
for (const site of allSites) {
  const out = "dist/" + site.id;
  const paths = [
    "/",
    "/" + site.route + "/sample/",
    ...site.books.map((id) => "/books/" + id + "/"),
  ];
  const host = demoHost(site, suffix);
  for (const path of paths) {
    mkdirSync(out + path, { recursive: true });
    writeFileSync(
      out + path + "index.html",
      "<!doctype html>" + renderToStaticMarkup(<App site={site} path={path} suffix={suffix} />),
    );
  }
  copyFileSync("dist/assets/style.css", out + "/style.css");
  copyFileSync("dist/assets/mast-scroll.js", out + "/mast-scroll.js");
  copyFileSync("src/favicons/" + site.id + ".png", out + "/favicon.png");
  writeFileSync(
    out + "/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      paths.map((p) => "<url><loc>https://" + host + p + "</loc></url>").join("") +
      "</urlset>",
  );
  writeFileSync(
    out + "/robots.txt",
    "User-agent: *\nAllow: /\nSitemap: https://" + host + "/sitemap.xml\n",
  );
  writeFileSync(out + "/_headers", "/*\n  X-Robots-Tag: noindex, nofollow\n");
  writeFileSync(
    out + "/404.html",
    "<!doctype html><html lang=ja><meta charset=utf-8><meta name=robots content=noindex><title>ページがありません</title><h1>ページがありません</h1><a href='/'>ホームへ</a></html>",
  );
  writeFileSync(
    "wrangler." + site.id + ".json",
    JSON.stringify(
      {
        name: "3satsu-demo-" + site.id,
        compatibility_date: "2026-12-26",
        workers_dev: true,
        assets: { directory: "./" + out, not_found_handling: "404-page" },
      },
      null,
      2,
    ) + "\n",
  );
}

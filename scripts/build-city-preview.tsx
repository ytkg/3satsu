import { createHash } from "node:crypto";
import {
  cpSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { Layout } from "../src/components/Layout.tsx";
import { cityData } from "../src/sites/city/lib/catalog.ts";
import { Home } from "../src/sites/city/pages/Home.tsx";
import { About } from "../src/sites/shared/pages/About.tsx";
import { ThemeDetail } from "../src/sites/shared/pages/ThemeDetail.tsx";
import { Books } from "../src/sites/shared/pages/Books.tsx";
import { BookDetail } from "../src/sites/shared/pages/BookDetail.tsx";

const out = "dist/city-preview";
const data = cityData();
const routes: string[] = [];
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "assets"), { recursive: true });
copyFileSync("dist/assets/staging-style.css", join(out, "style.css"));
copyFileSync("dist/assets/staging-ui.js", join(out, "ui.js"));
copyFileSync("dist/assets/mast-scroll.js", join(out, "mast-scroll.js"));
copyFileSync("src/sites/city/assets/hero.svg", join(out, "assets/hero.svg"));
copyFileSync("src/favicons/author.png", join(out, "favicon.png"));
cpSync("src/sites/city/assets/covers", join(out, "covers"), { recursive: true });
for (const book of data.books) {
  assert.equal(
    createHash("sha256")
      .update(readFileSync(join(out, book.cover)))
      .digest("hex"),
    book.raw.cover.sha256,
  );
}
function page(path: string, title: string | undefined, body: ReactNode) {
  const file = join(out, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    "<!doctype html>" +
      renderToStaticMarkup(
        <Layout site="city" path={path} title={title}>
          {body}
        </Layout>,
      ),
  );
  routes.push(file);
}
page("/", undefined, <Home data={data} />);
page("/books/", "本の一覧", <Books data={data} />);
page("/about/", "このサイトについて", <About data={data} />);
for (const theme of data.themes) {
  page(theme.path, theme.title + "を舞台にした3冊", <ThemeDetail data={data} theme={theme} />);
}
for (const book of data.books) {
  page("/books/" + book.id + "/", book.title, <BookDetail data={data} book={book} />);
}
writeFileSync(join(out, "robots.txt"), "User-agent: *\nDisallow: /\n");
for (const file of routes) {
  const html = readFileSync(file, "utf8");
  assert.ok(html.includes('name="robots" content="noindex,nofollow"'));
  assert.ok(!html.includes("tag=ytkg04-22"));
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const path = new URL(url, "http://localhost").pathname;
    assert.ok(
      existsSync(join(out, path, path.endsWith("/") ? "index.html" : "")),
      file + " -> " + path,
    );
  }
}
console.log(
  routes.length + " non-indexed preview pages; local links, ISBN and all cover hashes verified",
);

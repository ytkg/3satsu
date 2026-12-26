import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const origin = "https://3satsu.com/";
const source = "dist/staging/apex";
const out = "dist/apex-production";
rmSync(out, { recursive: true, force: true });
cpSync(source, out, { recursive: true });
const home = readFileSync(out + "/index.html", "utf8");
assert.ok(home.includes('rel="canonical" href="' + origin + '"'));
assert.ok(home.includes('name="robots" content="noindex,nofollow"'));
assert.ok(!home.includes("data-legacy-toi-categories"));
for (const host of ["toi", "ehon", "nayami"]) {
  assert.ok(home.includes('href="https://' + host + '.3satsu.com/"'));
}
assert.ok(!home.includes("tag=ytkg04-22") && !home.includes("workers.dev"));
writeFileSync(
  out + "/index.html",
  home.replace('name="robots" content="noindex,nofollow"', 'name="robots" content="index,follow"'),
);
rmSync(out + "/_headers", { force: true });
writeFileSync(out + "/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + origin + "sitemap.xml\n");
writeFileSync(
  out + "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
    origin +
    "</loc></url></urlset>\n",
);

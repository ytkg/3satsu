import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { siteInfo, catalogSites } from "../src/sites/config.ts";

const sites = [...catalogSites, "author", "apex"] as const;
type Site = (typeof sites)[number];
const [toi, ehon, nayami, deployFlag] = process.argv.slice(2);
assert.ok(
  toi && ehon && nayami,
  "Usage: npm run sync:production -- TOI EHON NAYAMI [--deploy=toi,ehon,nayami,author,apex]",
);
const deploy = deployFlag ? deployFlag.replace(/^--deploy=/, "").split(",") : [];
assert.ok(
  !deployFlag ||
    (deployFlag.startsWith("--deploy=") && deploy.every((s) => sites.includes(s as Site))),
  "Invalid deployment target",
);
assert.equal(new Set(deploy).size, deploy.length, "Duplicate target");
const wrangler = process.env.WRANGLER_BIN;
if (deploy.length)
  assert.ok(
    wrangler && existsSync(wrangler),
    "Set WRANGLER_BIN to the already installed authenticated Wrangler",
  );
const git = (repo: string, ...args: string[]) =>
  execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim();
assert.equal(
  git(".", "status", "--porcelain", "--untracked-files=no"),
  "",
  "Unified repository has uncommitted changes",
);
const code = git(".", "rev-parse", "HEAD");
const root = mkdtempSync(join(tmpdir(), "3satsu-production-"));
const inputs = { toi: resolve(toi), ehon: resolve(ehon), nayami: resolve(nayami) };
const sourceNames = { toi: "toi-to-3satsu", ehon: "ehon-3satsu", nayami: "nayami-3satsu" };
const checkouts: Partial<Record<(typeof catalogSites)[number], string>> = {};
const revisions: Record<string, string> = {};
const statePath = resolve(".wrangler/production-sync.json");
const state: Partial<Record<Site, { code: string; source: string }>> = existsSync(statePath)
  ? JSON.parse(readFileSync(statePath, "utf8"))
  : {};
try {
  for (const site of catalogSites) {
    const repo = inputs[site];
    const remote = git(repo, "remote", "get-url", "origin");
    assert.ok(
      [
        `https://github.com/ytkg/${sourceNames[site]}`,
        `git@github.com:ytkg/${sourceNames[site]}`,
      ].includes(remote.replace(/\.git$/, "")),
      "Unexpected source repository " + site,
    );
    git(repo, "fetch", "origin", "main");
    revisions[site] = git(repo, "rev-parse", "FETCH_HEAD");
  }
  const sourceFor = (s: Site) =>
    s === "author"
      ? code
      : s === "apex"
        ? catalogSites.map((c) => revisions[c]).join(":")
        : revisions[s];
  const pending = deploy.filter((s) => {
    const site = s as Site;
    return state[site]?.code !== code || state[site]?.source !== sourceFor(site);
  });
  if (deploy.length && !pending.length) {
    console.log("All requested production sites are already synchronized.");
  } else {
    for (const site of catalogSites) {
      const path = join(root, site);
      git(inputs[site], "worktree", "add", "--detach", path, revisions[site]);
      checkouts[site] = path;
    }
    const sources = catalogSites.map((s) => checkouts[s]!);
    const snapshot = join(root, "snapshot");
    execFileSync(
      process.execPath,
      ["--import", "tsx", "scripts/import-snapshots.ts", ...sources, snapshot],
      { stdio: "inherit" },
    );
    execFileSync("npm", ["run", "build:production", "--", snapshot, ...sources], {
      stdio: "inherit",
    });
    assert.equal(git(".", "rev-parse", "HEAD"), code, "Unified revision changed during build");
    const preflight = JSON.parse(readFileSync("dist/production/migration-preflight.json", "utf8"));
    assert.equal(preflight.mode, "production");
    assert.deepEqual(preflight.sourceRevisions, revisions);
    assert.ok(preflight.productionReady);
    for (const site of pending as Site[]) {
      const config = resolve("dist/production/wrangler." + site + ".json");
      execFileSync(wrangler!, ["deploy", "--config", config], { stdio: "inherit" });
      await verifyProduction(site);
      state[site] = { code, source: sourceFor(site) };
      mkdirSync(resolve(".wrangler"), { recursive: true });
      const temp = statePath + ".tmp";
      writeFileSync(temp, JSON.stringify(state, null, 2) + "\n");
      // Only mark a revision after the live verification succeeds.
      execFileSync("mv", [temp, statePath]);
    }
  }
} finally {
  for (const site of catalogSites) {
    if (checkouts[site]) git(inputs[site], "worktree", "remove", checkouts[site]!);
  }
  rmSync(root, { recursive: true, force: true });
}

async function verifyProduction(site: Site) {
  const dir = resolve("dist/production", site);
  const origin = "https://" + siteInfo[site].host;
  const routes: Record<string, string[]> = JSON.parse(
    readFileSync("dist/production/route-manifest.json", "utf8"),
  );
  const aliases: Record<string, string[]> = JSON.parse(
    readFileSync("dist/production/legacy-cover-manifest.json", "utf8"),
  );
  const verify = async (path: string, file: string) => {
    const expected = readFileSync(join(dir, file));
    const endpoint = origin + path + "?sync=" + code.slice(0, 12) + "-" + Date.now();
    const response = await fetch(endpoint, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(30_000),
    });
    assert.equal(response.status, 200, "Live status " + path);
    assert.ok(
      !response.headers.get("x-robots-tag")?.includes("noindex"),
      "Production is not crawlable",
    );
    let actual = Buffer.from(await response.arrayBuffer());
    if (file.endsWith(".html")) {
      // Cloudflare Web Analytics can inject its own beacon after the footer.
      actual = Buffer.from(
        actual
          .toString("utf8")
          .replace(
            /<script\b[^>]*src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js[^"]*"[^>]*><\/script>/g,
            "",
          ),
      );
    }
    assert.equal(
      createHash("sha256").update(actual).digest("hex"),
      createHash("sha256").update(expected).digest("hex"),
      "Live content differs " + site + path,
    );
  };
  await verify("/", "index.html");
  await verify("/robots.txt", "robots.txt");
  await verify("/sitemap.xml", "sitemap.xml");
  if (site !== "apex") {
    const theme = routes[site].find((p) => /^\/(questions|themes|sets|authors)\/.+\/$/.test(p));
    const book = routes[site].find((p) => /^\/books\/.+\/$/.test(p));
    assert.ok(theme && book);
    for (const path of [theme, book]) await verify(path, path.slice(1) + "index.html");
    const cover =
      site === "author"
        ? readFileSync(join(dir, book.slice(1) + "index.html"), "utf8").match(
            /src="(\/covers\/[^"]+)"/,
          )?.[1]
        : aliases[site][0];
    assert.ok(cover);
    await verify(cover, cover.slice(1));
  }
  console.log("Verified live " + origin);
}

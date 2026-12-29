import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { siteInfo } from "../src/sites/config.ts";
import { deploymentTargets, type ProductionSite as Site } from "./sync-plan.ts";
import { verifyLive } from "./verify-live.ts";

const [deployFlag, ...extra] = process.argv.slice(2);
assert.equal(
  extra.length,
  0,
  "Usage: npm run sync:production -- [--deploy=toi,ehon,nayami,author,city,job,apex,dashboard]",
);
const deploy = deploymentTargets(deployFlag);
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
const statePath = resolve(".wrangler/production-sync.json");
const state: Partial<Record<Site, { code: string; source: string }>> = existsSync(statePath)
  ? JSON.parse(readFileSync(statePath, "utf8"))
  : {};
const pending = deploy.filter((site) => state[site]?.code !== code);
if (deploy.length && !pending.length) {
  console.log("All requested production sites are already synchronized.");
} else {
  execFileSync("npm", ["run", "build:production"], { stdio: "inherit" });
  assert.equal(git(".", "rev-parse", "HEAD"), code, "Unified revision changed during build");
  assert.equal(
    git(".", "status", "--porcelain", "--untracked-files=no"),
    "",
    "Unified repository changed during build",
  );
  const preflight = JSON.parse(readFileSync("dist/production/migration-preflight.json", "utf8"));
  assert.equal(preflight.mode, "production");
  assert.ok(preflight.productionReady);
  for (const site of pending) {
    const config = resolve("dist/production/wrangler." + site + ".json");
    execFileSync(wrangler!, ["deploy", "--config", config], { stdio: "inherit" });
    await verifyProduction(site);
    state[site] = { code, source: code };
    mkdirSync(resolve(".wrangler"), { recursive: true });
    const temp = statePath + ".tmp";
    writeFileSync(temp, JSON.stringify(state, null, 2) + "\n");
    execFileSync("mv", [temp, statePath]);
  }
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
    await verifyLive(new URL(endpoint), file, expected);
  };
  await verify("/", "index.html");
  await verify("/robots.txt", "robots.txt");
  await verify("/sitemap.xml", "sitemap.xml");
  if (site !== "apex" && site !== "dashboard") {
    const theme = routes[site].find((p) =>
      /^\/(questions|themes|sets|authors|cities|jobs)\/.+\/$/.test(p),
    );
    const book = routes[site].find((p) => /^\/books\/.+\/$/.test(p));
    assert.ok(theme && book);
    for (const path of [theme, book]) await verify(path, path.slice(1) + "index.html");
    const cover =
      site === "author" || site === "city" || site === "job"
        ? readFileSync(join(dir, book.slice(1) + "index.html"), "utf8").match(
            /src="(\/covers\/[^"]+)"/,
          )?.[1]
        : aliases[site][0];
    assert.ok(cover);
    await verify(cover, cover.slice(1));
  }
  console.log("Verified live " + origin);
}

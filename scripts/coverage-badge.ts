import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const report: unknown = JSON.parse(readFileSync("coverage/coverage-summary.json", "utf8"));
const lines = (report as { total?: { lines?: { pct?: unknown } } }).total?.lines?.pct;
assert.ok(typeof lines === "number" && Number.isFinite(lines) && lines >= 0 && lines <= 100);
const label = lines.toFixed(2) + "%";
const color = lines >= 90 ? "#38833c" : lines >= 60 ? "#a86500" : "#b33d36";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="130" height="20" role="img" aria-label="coverage: ${label}">
<title>coverage: ${label}</title>
<clipPath id="r"><rect width="130" height="20" rx="3"/></clipPath>
<g clip-path="url(#r)"><rect width="68" height="20" fill="#555"/><rect x="68" width="62" height="20" fill="${color}"/></g>
<g fill="#fff" text-anchor="middle" font-family="Verdana,Arial,sans-serif" font-size="11"><text x="34" y="14">coverage</text><text x="99" y="14">${label}</text></g>
</svg>\n`;
mkdirSync("dist/badge", { recursive: true });
writeFileSync("dist/badge/coverage.svg", svg);

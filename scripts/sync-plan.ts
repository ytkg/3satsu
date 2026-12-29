import assert from "node:assert/strict";
import { importedSiteKeys, standaloneSiteKeys } from "../src/sites/config.ts";

export const productionSites = [
  ...importedSiteKeys,
  ...standaloneSiteKeys,
  "apex",
  "dashboard",
] as const;
export type ProductionSite = (typeof productionSites)[number];

export function deploymentTargets(flag: string | undefined): ProductionSite[] {
  if (!flag) return [];
  const requested = flag.replace(/^--deploy=/, "").split(",");
  assert.ok(
    flag.startsWith("--deploy=") &&
      requested.every((site) => productionSites.includes(site as ProductionSite)),
    "Invalid deployment target",
  );
  assert.equal(new Set(requested).size, requested.length, "Duplicate target");
  return [...new Set([...requested, "dashboard"])] as ProductionSite[];
}

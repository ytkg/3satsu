import { config as toi } from "./toi/config.ts";
import { config as ehon } from "./ehon/config.ts";
import { config as nayami } from "./nayami/config.ts";
import { config as apex } from "./apex/config.ts";
import type { SiteId } from "../../scripts/snapshot-types.ts";
export type { SiteKey } from "./types.ts";
export const siteInfo = { apex, toi, ehon, nayami };
export const catalogSites: readonly SiteId[] = ["toi", "ehon", "nayami"];
export const siteKeys = catalogSites.filter((site) => siteInfo[site].enabled);

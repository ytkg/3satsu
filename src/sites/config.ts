import { config as toi } from "./toi/config.ts";
import { config as ehon } from "./ehon/config.ts";
import { config as nayami } from "./nayami/config.ts";
import { config as author } from "./author/config.ts";
import { config as city } from "./city/config.ts";
import { config as job } from "./job/config.ts";
import { config as dashboard } from "./dashboard/config.ts";
import { config as apex } from "./apex/config.ts";
import type { SiteId } from "../lib/snapshot.ts";

export type { SiteKey } from "./types.ts";
export const siteInfo = { apex, toi, ehon, nayami, author, city, job, dashboard };
export const catalogSites: readonly SiteId[] = ["toi", "ehon", "nayami"];
export const siteKeys = catalogSites.filter((site) => siteInfo[site].enabled);
export const standaloneSiteKeys = ["author", "city", "job"] as const;
export const linkedSiteKeys = [...siteKeys, ...standaloneSiteKeys] as const;

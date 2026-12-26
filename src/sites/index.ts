import { Home as Toi } from "./toi/Home.tsx";
import { Home as Ehon } from "./ehon/Home.tsx";
import { Home as Nayami } from "./nayami/Home.tsx";
import { ThemeDetail } from "./shared/ThemeDetail.tsx";
import { ThemeDetail as NayamiThemeDetail } from "./nayami/ThemeDetail.tsx";
import type { SiteDefinition } from "./types.ts";
import { registerRoutes } from "./toi/lib/routes.tsx";
import type { SiteId } from "../../scripts/snapshot-types.ts";
export const sites: Record<SiteId, SiteDefinition> = {
  toi: { Home: Toi, ThemeDetail, registerRoutes },
  ehon: { Home: Ehon, ThemeDetail },
  nayami: { Home: Nayami, ThemeDetail: NayamiThemeDetail },
};
export { Home as Apex } from "./apex/Home.tsx";

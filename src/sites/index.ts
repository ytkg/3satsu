import { Home as Toi } from "./toi/pages/Home.tsx";
import { Home as Ehon } from "./ehon/pages/Home.tsx";
import { Home as Nayami } from "./nayami/pages/Home.tsx";
import { ThemeDetail } from "./shared/pages/ThemeDetail.tsx";
import { ThemeDetail as NayamiThemeDetail } from "./nayami/pages/ThemeDetail.tsx";
import { registerRoutes } from "./toi/lib/routes.tsx";
import type { SiteDefinition } from "./types.ts";
import type { SiteId } from "../lib/snapshot.ts";

export const sites: Record<SiteId, SiteDefinition> = {
  toi: { Home: Toi, ThemeDetail, registerRoutes },
  ehon: { Home: Ehon, ThemeDetail },
  nayami: { Home: Nayami, ThemeDetail: NayamiThemeDetail },
};

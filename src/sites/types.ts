import type { ReactNode, ComponentType } from "react";
import type { SiteData, Snapshot, Theme } from "../lib/model.ts";
import type { SiteId } from "../../scripts/snapshot-types.ts";
export type SiteKey = SiteId | "apex";
export interface SiteConfig {
  enabled: boolean;
  clientScript?: string;
  name: string;
  host: string;
  label: string;
  description: string;
  nav: readonly (readonly [string, string, string?])[];
  secondaryNav?: readonly (readonly [string, string])[];
  bookListLabel: string;
  aboutPath?: string;
  favorites?: boolean;
  goalChoices?: boolean;
  themeIcons?: boolean;
  showThemeCovers?: boolean;
  showBookCount?: boolean;
  showGoalCount?: boolean;
  themeAction: string;
  themeBack: { href: string; label: string };
  themeUnit: string;
  categoryMode: "select" | "chips";
  categoryLabel: string;
  ageFilter?: boolean;
  subcategoryFilter?: boolean;
  searchFirst?: boolean;
  searchLabel: string;
  searchPlaceholder: string;
  filterIntro?: string;
  filterGrid: string;
  cardGrid: string;
  shareImageAlt?: string;
  disclaimer?: string;
}

export interface SiteRouteContext {
  data: SiteData;
  snapshot: Snapshot;
  writePage: (
    path: string,
    title: string,
    content: ReactNode,
    structured?: unknown,
    indexable?: boolean,
  ) => void;
  routeExists: (path: string) => boolean;
}
export interface SiteDefinition {
  Home: ComponentType<{ data: SiteData }>;
  ThemeDetail: ComponentType<{ data: SiteData; theme: Theme }>;
  registerRoutes?: (ctx: SiteRouteContext) => void;
}

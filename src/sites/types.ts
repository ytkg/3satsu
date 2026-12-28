import type { ReactNode, ComponentType } from "react";
import type { SiteData, Snapshot, Theme } from "../lib/model.ts";
import type { CatalogSiteId } from "../lib/snapshot.ts";

export type SiteKey = CatalogSiteId | "apex" | "dashboard";
export interface SiteConfig {
  enabled: boolean;
  affiliate?: boolean;
  categoryPage?: (data: SiteData, theme: Theme) => string;
  recommendThemes?: (data: SiteData, theme: Theme) => Theme[];
  clientScript?: string;
  name: string;
  host: string;
  label: string;
  description: string;
  nav: readonly (readonly [string, string])[];
  bookListLabel: string;
  aboutPath?: string;
  goalChoices?: boolean;
  themeIcons?: boolean;
  showBookCount?: boolean;
  showGoalCount?: boolean;
  themeAction: string;
  themeBack: { href: string; label: string };
  themeUnit: string;
  categoryLabel: string;
  ageFilter?: boolean;
  subcategoryFilter?: boolean;
  subcategoryLabel?: string;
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
    structured?: Record<string, unknown>,
    indexable?: boolean,
  ) => void;
  routeExists: (path: string) => boolean;
}
export interface SiteDefinition {
  Home: ComponentType<{ data: SiteData }>;
  ThemeDetail: ComponentType<{ data: SiteData; theme: Theme }>;
  registerRoutes?: (ctx: SiteRouteContext) => void;
}

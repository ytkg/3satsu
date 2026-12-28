import type { SiteConfig } from "../types.ts";

export const config: SiteConfig = {
  enabled: true,
  affiliate: false,
  name: "その街を、3冊で。",
  host: "city.3satsu.com",
  label: "物語の舞台から本を探す",
  description: "物語を読んでから、街を歩く。小説の舞台になった土地を3冊ずつ紹介します。",
  nav: [
    ["街を探す", "/#find"],
    ["本の一覧", "/books/"],
  ],
  bookListLabel: "本の一覧",
  aboutPath: "/about/",
  themeAction: "この街の3冊を見る",
  themeBack: { href: "/#find", label: "街を探す" },
  themeUnit: "地域",
  categoryLabel: "都道府県",
  subcategoryFilter: true,
  subcategoryLabel: "市町村・地域",
  searchFirst: true,
  searchLabel: "地名や作品を検索",
  searchPlaceholder: "都道府県・街・小説・作家",
  filterGrid: "",
  cardGrid: "sm:grid-cols-2 lg:grid-cols-3",
  showBookCount: true,
};

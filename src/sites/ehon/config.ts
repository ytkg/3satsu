import type { SiteConfig } from "../types.ts";

export const config: SiteConfig = {
  enabled: true,
  name: "その子に、3冊。",
  host: "ehon.3satsu.com",
  label: "えほんの選書室",
  description: "年齢や好きなこと、今日の気分から絵本を3冊。",
  nav: [
    ["絵本を探す", "/#find"],
    ["絵本の一覧", "/books/"],
  ],
  bookListLabel: "絵本の一覧",
  aboutPath: "/about/",
  themeIcons: true,
  themeAction: "この3冊を見る",
  themeBack: { href: "/#find", label: "テーマ一覧へ" },
  themeUnit: "テーマ",
  categoryMode: "chips",
  categoryLabel: "テーマ",
  ageFilter: true,
  subcategoryFilter: true,
  searchLabel: "キーワード",
  searchPlaceholder: "絵本名・作家・テーマ",
  filterIntro: "年齢は選書の目安。気になるテーマから自由に。",
  filterGrid: "",
  cardGrid: "md:grid-cols-2 lg:grid-cols-3",
};

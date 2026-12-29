import type { SiteConfig } from "../types.ts";

export const config: SiteConfig = {
  affiliate: true,
  name: "その作家を、3冊で。",
  host: "author.3satsu.com",
  label: "作家からはじまる読書",
  description: "気になる作家を、最初の1冊から。作品の世界に入るための3冊。",
  nav: [
    ["作家を探す", "/#find"],
    ["本の一覧", "/books/"],
  ],
  bookListLabel: "本の一覧",
  aboutPath: "/about/",
  themeAction: "この作家の3冊を見る",
  themeBack: { href: "/authors/", label: "作家を探す" },
  themeUnit: "人",
  showBookCount: true,
  categoryLabel: "ジャンル",
  searchFirst: true,
  searchLabel: "作家を検索",
  searchPlaceholder: "作家名・読み仮名・本の名前",
  filterGrid: "",
  cardGrid: "sm:grid-cols-2 lg:grid-cols-3",
};

import type { SiteConfig } from "../types.ts";

export const config: SiteConfig = {
  enabled: true,
  affiliate: false,
  name: "その仕事を、3冊で。",
  host: "job.3satsu.com",
  label: "仕事を通じて本を探す",
  description: "物語と実話から、知らなかった仕事の世界へ。職業ごとに3冊の本を紹介します。",
  nav: [
    ["仕事を探す", "/#find"],
    ["本の一覧", "/books/"],
  ],
  bookListLabel: "本の一覧",
  aboutPath: "/about/",
  themeAction: "この仕事の3冊を見る",
  themeBack: { href: "/#find", label: "仕事を探す" },
  themeUnit: "職業",
  categoryLabel: "分野",
  searchFirst: true,
  searchLabel: "職業や作品を検索",
  searchPlaceholder: "職業・分野・本・作家",
  filterGrid: "",
  cardGrid: "sm:grid-cols-2 lg:grid-cols-3",
  showBookCount: true,
};

import type { SiteConfig } from "../types.ts";
export const config: SiteConfig = {
  enabled: true,
  clientScript: "staging-toi.js",
  name: "その問いに、3冊。",
  host: "toi.3satsu.com",
  label: "問いからはじまる読書",
  description: "日々の小さな問いから、読む本を3冊。",
  nav: [
    ["問いを探す", "/questions/"],
    ["本の一覧", "/books/"],
  ],
  secondaryNav: [
    ["著者から探す", "/authors/"],
    ["特集", "/features/"],
  ],
  bookListLabel: "本の一覧",
  aboutPath: "/about/",
  themeAction: "問いと3冊を読む",
  themeBack: { href: "/questions/", label: "問いを探す" },
  themeUnit: "問",
  categoryMode: "select",
  categoryLabel: "カテゴリー",
  searchLabel: "キーワード",
  searchPlaceholder: "問い・本・著者",
  filterGrid: "sm:grid-cols-2 lg:grid-cols-4",
  cardGrid: "sm:grid-cols-2",
  shareImageAlt: "その問いに、3冊。 ふと立ち止まった問いに、角度の違う本を3冊。",
};

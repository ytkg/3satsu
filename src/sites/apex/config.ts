import type { SiteConfig } from "../types.ts";

export const config: SiteConfig = {
  enabled: true,
  name: "3冊。",
  host: "3satsu.com",
  label: "本と出会う入口",
  description: "その問いに、その子に、その悩みに。あなたの今に、本を3冊。",
  nav: [],
  bookListLabel: "本の一覧",
  themeAction: "探す",
  themeBack: { href: "/", label: "入口" },
  themeUnit: "テーマ",
  categoryMode: "select",
  categoryLabel: "カテゴリー",
  searchLabel: "キーワード",
  searchPlaceholder: "検索",
  filterGrid: "",
  cardGrid: "",
};

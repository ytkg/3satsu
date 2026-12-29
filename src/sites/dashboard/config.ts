import type { SiteConfig } from "../types.ts";

export const config: SiteConfig = {
  affiliate: false,
  name: "3冊。ダッシュボード",
  host: "dashboard.3satsu.com",
  label: "公開選書データ",
  description: "3冊シリーズの選書、掲載書籍、出版社の分布と進捗。",
  nav: [["シリーズの入口", "https://3satsu.com/"]],
  bookListLabel: "本の一覧",
  themeAction: "探す",
  themeBack: { href: "/", label: "入口" },
  themeUnit: "テーマ",
  categoryLabel: "カテゴリー",
  searchLabel: "キーワード",
  searchPlaceholder: "検索",
  filterGrid: "",
  cardGrid: "",
};

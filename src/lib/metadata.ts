import type { Theme } from "./model.ts";
import type { CatalogSiteId } from "./snapshot.ts";

export interface LegacyMetadata {
  title: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  themeColor?: string;
}

export function themeSearchTitle(site: CatalogSiteId, theme: Theme): string {
  const title = theme.title;
  switch (site) {
    case "toi":
      return `${title} 考えるための本3冊`;
    case "ehon": {
      const label = title.includes("3冊")
        ? title.includes("絵本")
          ? title
          : title.replace("3冊", "絵本3冊")
        : title.endsWith("絵本")
          ? `${title}3冊`
          : `${title}｜${title.includes("絵本") ? "おすすめ3冊" : "おすすめの絵本3冊"}`;
      const ages = theme.ages?.join("・");
      return ages && !/\d歳/.test(title) ? `${label}（${ages}）` : label;
    }
    case "nayami":
      return `${title}｜${theme.sets.length > 1 ? "目的別に選ぶ本3冊" : "読みたい本3冊"}`;
    case "author":
      return `${title}のおすすめ作品3冊`;
    case "city":
      return `${title}を舞台にした小説3冊`;
    case "job":
      return `${title}の仕事を知るための本3冊`;
  }
}

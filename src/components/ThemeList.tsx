import type { ReactNode } from "react";
import { siteInfo, goals, type SiteData, type Theme } from "../lib/model.ts";
import { sectionHeading, button } from "./styles.ts";
import { Filter, type Option } from "./Filter.tsx";
import { ThemeCard } from "./ThemeCard.tsx";
import { SearchInput } from "./SearchInput.tsx";
const options = (values: (string | undefined)[]): Option[] =>
  [...new Set(values.filter((x): x is string => !!x))].map((value) => ({ value, label: value }));
export function ThemeList({
  data,
  themes = data.themes,
  title,
  renderGoal,
}: {
  data: SiteData;
  themes?: Theme[];
  title?: string;
  renderGoal?: (value: string, index: number) => ReactNode;
}) {
  const config = siteInfo[data.site];
  const search = <SearchInput label={config.searchLabel} placeholder={config.searchPlaceholder} />;
  return (
    <section id="find" className="mt-10" data-filter-root>
      {title && <h2 className={sectionHeading + " mb-4"}>{title}</h2>}
      {config.filterIntro && <p className="mb-4 opacity-80">{config.filterIntro}</p>}
      <div className={"filter-panel grid gap-4 " + config.filterGrid}>
        {config.searchFirst && search}
        {config.ageFilter && (
          <Filter
            label="年齢"
            field="age"
            mode="chips"
            options={options(themes.flatMap((t) => t.ages ?? []))}
          />
        )}
        <Filter
          label={config.categoryLabel}
          field="category"
          mode={config.categoryMode}
          options={options(themes.map((t) => t.category))}
        />
        {config.subcategoryFilter && (
          <Filter
            label="もう少し絞る"
            field="subcategory"
            mode="chips"
            options={options(themes.map((t) => t.subcategory))}
          />
        )}
        {config.goalChoices && (
          <Filter
            label="どうしたいですか？"
            field="goal"
            mode="goals"
            renderChoice={renderGoal}
            options={Object.entries(goals).map(([value, label]) => ({ value, label }))}
          />
        )}
        {data.tags && (
          <Filter
            label="タグでもう少し絞る"
            field="tag"
            mode="chips"
            options={Object.entries(data.tags.labels).map(([value, label]) => ({ value, label }))}
          />
        )}
        {!config.searchFirst && search}
      </div>
      <div className="my-4 flex items-center justify-between gap-2">
        <p data-count data-unit={config.themeUnit} className="font-semibold" aria-live="polite">
          {themes.length}
          {config.themeUnit}
        </p>
        {config.showBookCount && <p className="text-sm opacity-70">{data.books.length}冊を紹介</p>}
      </div>
      <div className={"grid gap-4 " + config.cardGrid}>
        {themes.map((t) => (
          <ThemeCard key={t.id} data={data} theme={t} />
        ))}
      </div>
      <p data-empty hidden className="py-10 text-center">
        条件に合うテーマが見つかりませんでした。
      </p>
      <button type="button" data-more hidden className={button + " mx-auto mt-6 block"}>
        もっと見る
      </button>
    </section>
  );
}

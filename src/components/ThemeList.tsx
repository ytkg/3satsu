import type { ReactNode } from "react";
import { SearchClear } from "./SearchClear.tsx";
import { ListFeedback } from "./ListFeedback.tsx";
import { goals, type SiteData, type Theme } from "../lib/model.ts";
import { siteInfo } from "../sites/config.ts";
import { sectionHeading } from "./styles.ts";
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
  fixedCategory = false,
}: {
  data: SiteData;
  themes?: Theme[];
  title?: string;
  renderGoal?: (value: string, index: number) => ReactNode;
  fixedCategory?: boolean;
}) {
  const config = siteInfo[data.site];
  const search = <SearchInput label={config.searchLabel} placeholder={config.searchPlaceholder} />;
  const tagFilter = data.tags && (
    <Filter
      label="タグでもう少し絞る"
      field="tag"
      mode="chips"
      options={Object.entries(data.tags.labels)
        .filter(([id]) => !fixedCategory || themes.some((t) => t.tags?.includes(id)))
        .map(([value, label]) => ({ value, label }))}
    />
  );
  return (
    <section
      id="find"
      className={fixedCategory ? "mt-5" : "mt-10"}
      data-filter-root
      data-list-kind={data.site === "toi" && title === "問いを探す" ? "questions" : undefined}
    >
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
        {!fixedCategory && (
          <Filter
            label={config.categoryLabel}
            field="category"
            mode="chips"
            options={options(themes.map((t) => t.category))}
          />
        )}
        {config.subcategoryFilter && (
          <Filter
            label={config.subcategoryLabel ?? "もう少し絞る"}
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
        {fixedCategory && tagFilter ? (
          <details className="filter-disclosure">
            <summary>タグでもう少し絞る</summary>
            {tagFilter}
          </details>
        ) : (
          tagFilter
        )}
        {!config.searchFirst && search}
        <SearchClear className="mt-2" />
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
      <ListFeedback emptyMessage="条件に合うテーマが見つかりませんでした。" />
    </section>
  );
}

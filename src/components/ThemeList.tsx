import { goals, type SiteData, type Theme } from "../staging/model.ts";
import { sectionHeading, button } from "./styles.ts";
import { Filter } from "./Filter.tsx";
import { ThemeCard } from "./ThemeCard.tsx";
import type { Option } from "./Filter.tsx";

const options = (values: (string | undefined)[]): Option[] =>
  [...new Set(values.filter((x): x is string => !!x))].map((value) => ({ value, label: value }));
export function ThemeList({
  data,
  themes = data.themes,
  title,
}: {
  data: SiteData;
  themes?: Theme[];
  title?: string;
}) {
  return (
    <section id="find" className="mt-10" data-filter-root>
      {title && <h2 className={sectionHeading + " mb-4"}>{title}</h2>}
      {data.site !== "toi" && (
        <p className="mb-4 opacity-80">
          {data.site === "ehon"
            ? "年齢は選書の目安。気になるテーマから自由に。"
            : "具体的な悩みと、読書の目的から絞り込めます。"}
        </p>
      )}
      <div
        className={
          "ui-card grid gap-4 " + (data.site === "toi" ? "sm:grid-cols-2 lg:grid-cols-4" : "")
        }
      >
        {data.site === "nayami" && (
          <label className="flex flex-col gap-1 text-sm font-semibold">
            悩みを検索
            <input
              type="search"
              data-query
              placeholder="例：自分に自信がない、仕事を辞めたい"
              className="ui-control font-normal"
            />
          </label>
        )}
        {data.site === "ehon" && (
          <Filter
            label="年齢"
            field="age"
            mode="chips"
            options={options(themes.flatMap((t) => t.ages ?? []))}
          />
        )}
        <Filter
          label={data.site === "ehon" ? "テーマ" : "カテゴリー"}
          field="category"
          mode={data.site === "toi" ? "select" : "chips"}
          options={options(themes.map((t) => t.category))}
        />
        {data.site !== "toi" && (
          <Filter
            label="もう少し絞る"
            field="subcategory"
            mode="chips"
            options={options(themes.map((t) => t.subcategory))}
          />
        )}
        {data.site === "nayami" && (
          <Filter
            label="どうしたいですか？"
            field="goal"
            mode="goals"
            options={Object.entries(goals).map(([value, label]) => ({ value, label }))}
          />
        )}
        {data.tags && (
          <Filter
            label="タグ"
            field="tag"
            options={Object.entries(data.tags.labels).map(([value, label]) => ({ value, label }))}
          />
        )}
        {data.site !== "nayami" && (
          <label className="flex flex-col gap-1 text-sm font-semibold">
            キーワード
            <input
              type="search"
              data-query
              placeholder={data.site === "ehon" ? "絵本名・作家・テーマ" : "問い・本・著者"}
              className="ui-control font-normal"
            />
          </label>
        )}
      </div>
      <div className="my-4 flex items-center justify-between gap-2">
        <p
          data-count
          data-unit={data.site === "toi" ? "問" : "テーマ"}
          className="font-semibold"
          aria-live="polite"
        >
          {themes.length}
          {data.site === "toi" ? "問" : "テーマ"}
        </p>
        {data.site === "nayami" && (
          <p className="text-sm opacity-70">{data.books.length}冊を紹介</p>
        )}
      </div>
      <div
        className={
          "grid gap-4 " + (data.site === "toi" ? "sm:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3")
        }
      >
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

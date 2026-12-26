import { type SiteData, type Theme } from "../../lib/model.ts";
import { heading, link, button } from "../../components/styles.ts";
import { ThemeCard } from "../../components/ThemeCard.tsx";
import { ThemeList } from "../../components/ThemeList.tsx";

export function Questions({
  data,
  themes,
  title,
}: {
  data: SiteData;
  themes: Theme[];
  title: string;
}) {
  const index = title === "問いを探す" && themes.length === data.themes.length;
  if (!index)
    return (
      <>
        <h1 className={heading}>{title}</h1>
        <ThemeList data={data} themes={themes} />
      </>
    );
  const groups = [...new Map(themes.map((t) => [t.categoryId, t.category])).entries()];
  return (
    <>
      <h1 className={heading}>{title}</h1>
      <section className="mt-6" id="archive" data-filter-root data-category-index>
        <label className="block text-sm font-semibold">
          問いの言葉で検索
          <input
            className="ui-control block mt-2 w-full"
            type="search"
            data-query
            placeholder="例：時間、暮らし"
          />
        </label>
        <div className="flex justify-between items-center my-4">
          <p data-count data-unit="問" aria-live="polite">
            {themes.length}問
          </p>
          <a className={link} href="/tags/questions/">
            タグから問いを探す
          </a>
        </div>
        <nav className="grid gap-3 sm:grid-cols-2" aria-label="カテゴリー" data-category-list>
          {groups.map(([id, label]) => (
            <a
              key={id}
              href={"/questions/categories/" + id + "/"}
              className="ui-card flex justify-between items-center hover:underline"
            >
              <strong>{label}</strong>
              <span className="text-sm opacity-75">
                {themes.filter((t) => t.categoryId === id).length}問
              </span>
            </a>
          ))}
        </nav>
        <div className="grid gap-3 sm:grid-cols-2" data-search-results hidden>
          {themes.map((t) => (
            <ThemeCard key={t.id} data={data} theme={t} />
          ))}
        </div>
        <p data-empty hidden className="my-5">
          見つかりませんでした。
        </p>
        <button type="button" className={button + " mt-4"} data-more hidden>
          もっと見る
        </button>
      </section>
    </>
  );
}

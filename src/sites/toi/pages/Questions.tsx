import { SearchClear } from "../../../components/SearchClear.tsx";
import { ListFeedback } from "../../../components/ListFeedback.tsx";
import { SearchInput } from "../../../components/SearchInput.tsx";
import { heading, link } from "../../../components/styles.ts";
import { ThemeCard } from "../../../components/ThemeCard.tsx";
import { ThemeList } from "../../../components/ThemeList.tsx";
import type { SiteData, Theme } from "../../../lib/model.ts";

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
      <section
        className="mt-6"
        id="archive"
        data-filter-root
        data-category-index
        data-list-kind="questions"
      >
        <SearchInput label="問いの言葉で検索" placeholder="例：時間、暮らし" className="" />
        <SearchClear className="mt-2" />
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
              id={id}
              href={"/questions/categories/" + id + "/"}
              className="ui-card card-link flex justify-between items-center"
            >
              <strong className="card-link-title">{label}</strong>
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
        <ListFeedback emptyMessage="見つかりませんでした。" />
      </section>
    </>
  );
}

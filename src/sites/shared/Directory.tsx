import { SearchClear } from "../../components/SearchClear.tsx";
import { ListFeedback } from "../../components/ListFeedback.tsx";
import { SearchInput } from "../../components/SearchInput.tsx";
import { heading } from "../../components/styles.ts";

export function Directory({
  title,
  items,
}: {
  title: string;
  items: { label: string; href: string; count?: number; id?: string }[];
}) {
  return (
    <>
      <h1 className={heading}>{title}</h1>
      <section data-filter-root className="mt-5">
        <SearchInput label="キーワード" placeholder="名前・タグ" className="sm:max-w-md" />
        <SearchClear className="mt-2" />
        <p data-count className="my-3" aria-live="polite">
          {items.length}件
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <li
              key={i.href}
              data-filter-card
              data-search=<span className="card-link-title">{i.label}</span>
            >
              <a id={i.id} href={i.href} className="ui-card card-link font-semibold">
                <span className="card-link-title">{i.label}</span>
                {typeof i.count === "number" && (
                  <span className="ml-2 font-normal text-xs opacity-70">{i.count}件</span>
                )}
              </a>
            </li>
          ))}
        </ul>
        <ListFeedback emptyMessage="見つかりませんでした。" />
      </section>
    </>
  );
}

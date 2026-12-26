import { SearchClear } from "../../../components/SearchClear.tsx";
import { ListFeedback } from "../../../components/ListFeedback.tsx";
import { SearchInput } from "../../../components/SearchInput.tsx";
import { type SiteData, type Book } from "../../../lib/model.ts";
import { siteInfo } from "../../config.ts";
import { heading } from "../../../components/styles.ts";
import { Cover } from "../../../components/Cover.tsx";

export function Books({
  data,
  books = data.books,
  title = siteInfo[data.site].bookListLabel,
  listNavigation = true,
}: {
  data: SiteData;
  books?: Book[];
  title?: string;
  listNavigation?: boolean;
}) {
  const mainList = listNavigation && books === data.books;
  const sorted =
    data.site === "toi" ? [...books].sort((a, b) => a.title.localeCompare(b.title, "ja")) : books;
  const counts = new Map<string, number>();
  for (const theme of data.themes)
    for (const id of new Set(theme.sets.flatMap((set) => set.picks.map((pick) => pick.legacyId))))
      counts.set(id, (counts.get(id) ?? 0) + 1);
  return (
    <>
      <h1 className={heading}>{title}</h1>
      {mainList && data.site === "toi" && (
        <nav aria-label="本の探し方" className="flex flex-wrap gap-4 text-sm mt-4">
          <a href="/authors/" className="editorial-link">
            著者から探す
          </a>
          <a href="/tags/books/" className="editorial-link">
            タグから本を探す
          </a>
        </nav>
      )}
      <section
        className="mt-5"
        data-filter-root
        data-list-kind={mainList && data.site === "toi" ? "books" : undefined}
      >
        <SearchInput
          label="書名・著者・出版社"
          placeholder="キーワード"
          className="mb-4 sm:max-w-md"
        />
        <SearchClear className="mt-2" />
        <p data-count data-unit="冊" aria-live="polite" className="mb-3">
          {books.length}冊
        </p>
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {sorted.map((b) => (
            <article
              key={b.id}
              id={data.site === "toi" ? "book-" + b.id : undefined}
              className="ui-card book-list-card min-w-0"
              data-filter-card
              data-search={[b.title, b.author, b.publisher, b.isbn].join(" ")}
            >
              <a className="card-link" href={"/books/" + b.id + "/"}>
                <Cover book={b} small />
                <h2 className="card-link-title font-bold mt-3 text-sm leading-snug">{b.title}</h2>
                <p className="text-xs mt-1 opacity-80">
                  {b.author} ／ {b.publisher}
                </p>
                {data.site === "toi" && (
                  <p className="text-xs mt-1 opacity-75">{counts.get(b.id) ?? 0}の問い</p>
                )}
              </a>
            </article>
          ))}
        </div>
        <ListFeedback emptyMessage="該当する本がありません。" />
      </section>
    </>
  );
}

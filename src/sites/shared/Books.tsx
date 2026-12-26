import { type SiteData, type Book } from "../../lib/model.ts";
import { heading, button } from "../../components/styles.ts";
import { Cover } from "../../components/Cover.tsx";

export function Books({
  data,
  books = data.books,
  title = "本の一覧",
}: {
  data: SiteData;
  books?: Book[];
  title?: string;
}) {
  return (
    <>
      <h1 className={heading}>{title}</h1>
      <p className="mt-3">{books.length}冊から探す。</p>
      <section className="mt-5" data-filter-root>
        <label className="block font-semibold text-sm mb-4">
          書名・著者・出版社
          <input
            data-query
            type="search"
            className="ui-control block w-full sm:max-w-md mt-1"
            placeholder="キーワード"
          />
        </label>
        <p data-count data-unit="冊" aria-live="polite" className="mb-3">
          {books.length}冊
        </p>
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {books.map((b) => (
            <article
              key={b.id}
              className="ui-card book-list-card min-w-0"
              data-filter-card
              data-search={[b.title, b.author, b.publisher, b.isbn].join(" ")}
            >
              <a href={"/books/" + b.id + "/"}>
                <Cover book={b} small />
                <h2 className="font-bold mt-3 text-sm leading-snug">{b.title}</h2>
                <p className="text-xs mt-1 opacity-80">
                  {b.author} ／ {b.publisher}
                </p>
              </a>
            </article>
          ))}
        </div>
        <p hidden data-empty className="my-8 text-center">
          該当する本がありません。
        </p>
        <button type="button" data-more hidden className={button + " mx-auto mt-6 block"}>
          もっと見る
        </button>
      </section>
    </>
  );
}

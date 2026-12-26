import { type SiteData, type Book } from "../../lib/model.ts";
import { heading, button } from "../../components/styles.ts";
import { Cover } from "../../components/Cover.tsx";
import { Favorite } from "../../components/Favorite.tsx";

export function Books({
  data,
  books = data.books,
  title = "本の一覧",
  favorites = false,
}: {
  data: SiteData;
  books?: Book[];
  title?: string;
  favorites?: boolean;
}) {
  return (
    <>
      <h1 className={heading}>{title}</h1>
      {favorites ? (
        <>
          <p className="mt-3" data-favorite-status aria-live="polite">
            保存した本
          </p>
          <button type="button" hidden data-import-favorites className={button + " mt-4"}>
            旧サイトの読みたい本を引き継ぐ
          </button>
        </>
      ) : (
        <p className="mt-3">{books.length}冊から探す。</p>
      )}
      <section className="mt-5" {...(!favorites ? { "data-filter-root": true } : {})}>
        {!favorites && (
          <>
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
          </>
        )}
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {books.map((b) => (
            <article
              key={b.id}
              className="ui-card book-list-card min-w-0"
              data-filter-card
              data-search={[b.title, b.author, b.publisher, b.isbn].join(" ")}
              data-favorite-item={favorites ? b.id : undefined}
              hidden={favorites || undefined}
            >
              <a href={"/books/" + b.id + "/"}>
                <Cover book={b} small />
                <h2 className="font-bold mt-3 text-sm leading-snug">{b.title}</h2>
                <p className="text-xs mt-1 opacity-80">
                  {b.author} ／ {b.publisher}
                </p>
              </a>
              <Favorite data={data} book={b} />
            </article>
          ))}
        </div>
        {!favorites && (
          <>
            <p hidden data-empty className="my-8 text-center">
              該当する本がありません。
            </p>
            <button type="button" data-more hidden className={button + " mx-auto mt-6 block"}>
              もっと見る
            </button>
          </>
        )}
      </section>
    </>
  );
}

import { type SiteData, type Book } from "../../lib/model.ts";
import { heading, sectionHeading, link } from "../../components/styles.ts";
import { BookMeta } from "../../components/BookMeta.tsx";
import { Cover } from "../../components/Cover.tsx";
import { Favorite } from "../../components/Favorite.tsx";
import { Purchase } from "../../components/Purchase.tsx";
import { ThemeCard } from "../../components/ThemeCard.tsx";

export function BookDetail({
  data,
  book,
  authorLinks,
}: {
  data: SiteData;
  book: Book;
  authorLinks?: { id: string; name: string }[];
}) {
  const related = data.themes.filter((t) =>
    t.sets.some((s) => s.picks.some((p) => p.legacyId === book.id)),
  );
  return (
    <>
      <a className={link + " text-sm"} href="/books/">
        ← 本の一覧
      </a>
      <section className="ui-card ui-card-spacious mt-4 grid gap-6 sm:grid-cols-[220px_1fr]">
        <div>
          <Cover book={book} />
          <p className="text-xs opacity-70 mt-2">{book.credit}</p>
          {book.cover.startsWith("https://") &&
            typeof (book.raw.cover.googleBooks as { url?: unknown } | undefined)?.url ===
              "string" && (
              <a
                className={link + " text-xs"}
                href={(book.raw.cover.googleBooks as { url: string }).url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Booksで書影を見る ↗
              </a>
            )}
        </div>
        <div>
          <p className="text-accent text-sm font-semibold">BOOK</p>
          <h1 className={heading + " mt-2"}>{book.title}</h1>
          <p className="mt-3">
            {book.author} ／ {book.publisher}
          </p>
          <BookMeta book={book} />
          <p className="text-xs mt-2">
            <a
              className={link}
              href={
                typeof book.raw.metadata.source === "string"
                  ? book.raw.metadata.source
                  : book.source
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              書誌情報の出典 ↗
            </a>
          </p>
          {authorLinks && (
            <div className="flex flex-wrap gap-2 mt-3">
              {authorLinks.map((a) => (
                <a key={a.id} href={"/authors/" + a.id + "/"} className={link + " text-sm"}>
                  {a.name}
                </a>
              ))}
            </div>
          )}
          {data.tags?.books[book.id] && (
            <div className="flex flex-wrap gap-2 mt-3">
              {data.tags.books[book.id].map((t) => (
                <a className={link + " text-sm"} href={"/tags/books/" + t + "/"} key={t}>
                  {data.tags?.labels[t]}
                </a>
              ))}
            </div>
          )}
          {data.introductions?.[book.id] && (
            <p className="mt-4 leading-relaxed">{data.introductions[book.id]}</p>
          )}
          <Purchase book={book} />
          <Favorite data={data} book={book} />
        </div>
      </section>
      <section className="mt-8">
        <h2 className={sectionHeading + " mb-4"}>この本を紹介しているテーマ</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((t) => (
            <ThemeCard key={t.id} data={data} theme={t} />
          ))}
        </div>
      </section>
    </>
  );
}

import { siteInfo, goals, type SiteData, type Book } from "../../lib/model.ts";
import { heading, sectionHeading, link } from "../../components/styles.ts";
import { BookMeta } from "../../components/BookMeta.tsx";
import { Cover } from "../../components/Cover.tsx";
import { Purchase } from "../../components/Purchase.tsx";
import { ThemeCard } from "../../components/ThemeCard.tsx";
import { Breadcrumb } from "../../components/Breadcrumb.tsx";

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
  const metadata = book.raw.metadata;
  const back = "/books/" + (data.site === "toi" ? "#book-" + book.id : "");
  const checked = metadata.metadata_checked;
  const pagesSource = metadata.pages_source;
  return (
    <div className="reading-column">
      {data.site === "toi" ? (
        <Breadcrumb parent={["本から探す", "/books/"]} title={book.title} />
      ) : (
        <a className={link + " text-sm"} href={back}>
          ← {siteInfo[data.site].bookListLabel}
        </a>
      )}
      <section className="ui-card ui-card-spacious mt-4 grid gap-6 sm:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center sm:items-start min-w-0">
          <div className="w-full max-w-[220px]">
            <Cover book={book} />
          </div>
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
        <div className="min-w-0">
          <h1 className={heading + " mt-2"}>
            {data.site === "toi" && book.amazon ? (
              <a
                className={link}
                href={book.amazon}
                target="_blank"
                rel="sponsored noopener noreferrer"
              >
                {book.title}
                <span className="sr-only">（Amazonで見る）</span>
              </a>
            ) : (
              book.title
            )}
          </h1>
          <p className="mt-3">
            {book.author} ／ {book.publisher}
          </p>
          <BookMeta book={book} />
          {data.site === "ehon" && typeof checked === "string" && (
            <p className="text-xs mt-2">
              書誌情報の確認日：<time dateTime={checked}>{checked}</time>{" "}
              {typeof pagesSource === "string" && (
                <a className={link} href={pagesSource} target="_blank" rel="noopener noreferrer">
                  ページ数の出典 ↗
                </a>
              )}
            </p>
          )}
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
        </div>
      </section>
      <section className="mt-8">
        <h2 className={sectionHeading + " mb-4"}>
          {data.site === "toi"
            ? "この本を選んだ問い"
            : data.site === "nayami"
              ? "この本を選んだ悩み"
              : "この絵本を紹介しているテーマ"}
        </h2>
        {data.site === "ehon" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <ThemeCard key={t.id} data={data} theme={t} />
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {related.map((t) => {
              const sets = t.sets.filter((set) =>
                set.picks.some((pick) => pick.legacyId === book.id),
              );
              const reason = sets[0].picks.find((pick) => pick.legacyId === book.id)?.reason ?? "";
              const lead = [...reason].slice(0, 100).join("");
              const sentenceEnd = lead.lastIndexOf("。") + 1;
              const excerpt =
                lead.length < reason.length && sentenceEnd >= 36
                  ? lead.slice(0, sentenceEnd)
                  : lead;
              return (
                <li key={t.id} className="py-4">
                  <a
                    className={link + " item-title"}
                    href={
                      t.path + (data.site === "toi" ? "#selection-" + book.id : "#" + sets[0].goal)
                    }
                  >
                    {t.title}
                  </a>
                  {data.site === "toi" ? (
                    <p className="text-sm mt-2 leading-relaxed">
                      {excerpt}
                      {excerpt.length < reason.length ? "…" : ""}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {sets.map((set) => (
                        <a key={set.goal} className="ui-chip" href={t.path + "#" + set.goal}>
                          {goals[set.goal!]}
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <a className={link + " inline-block mt-8"} href={back}>
        ← {siteInfo[data.site].bookListLabel}へ戻る
      </a>
    </div>
  );
}

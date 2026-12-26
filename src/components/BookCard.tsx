import { type SiteData, type Book } from "../lib/model.ts";
import type { Selection } from "../../scripts/snapshot-types.ts";
import { BookMeta } from "./BookMeta.tsx";
import { Cover } from "./Cover.tsx";
import { Purchase } from "./Purchase.tsx";

export function BookCard({
  data,
  book,
  pick,
  index,
}: {
  data: SiteData;
  book: Book;
  pick?: Selection;
  index?: number;
}) {
  const href = "/books/" + book.id + "/";
  return (
    <article
      className="selection-card ui-card grid grid-cols-[minmax(0,100px)_1fr] sm:grid-cols-[160px_1fr] gap-4 sm:gap-6"
      id={data.site === "toi" ? "selection-" + book.id : undefined}
    >
      <a className="selection-cover min-w-0" href={href} aria-label={book.title + "の詳細"}>
        {data.site === "ehon" && index !== undefined && (
          <span className="editorial-kicker block mb-1" aria-label={index + 1 + "冊目"}>
            0{index + 1}
          </span>
        )}
        <Cover book={book} />
      </a>
      <div className="selection-heading min-w-0">
        {pick?.label && <p className="editorial-kicker mb-1">{pick.label}</p>}
        <h2
          className="item-title book-title"
          id={data.site === "toi" ? "selection-title-" + book.id : undefined}
        >
          <a href={href} className="editorial-link">
            {book.title}
          </a>
        </h2>
        <p className="editorial-meta mt-2">
          {book.author} ／ {book.publisher}
        </p>
        <BookMeta book={book} />
      </div>
      <div className="selection-copy col-span-2 min-w-0">
        {(pick?.reason || data.introductions?.[book.id]) && (
          <p className="editorial-copy">
            {data.site === "toi" ? (
              <a className="block hover:underline" href={href}>
                {pick?.reason}
              </a>
            ) : (
              [data.introductions?.[book.id], pick?.reason].filter(Boolean).join("")
            )}
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed opacity-70">{book.credit}</p>
        <Purchase book={book} showDisclosure={false} />
      </div>
    </article>
  );
}

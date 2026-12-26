import { type SiteData, type Book } from "../lib/model.ts";
import type { Selection } from "../../scripts/snapshot-types.ts";
import { BookMeta } from "./BookMeta.tsx";
import { Cover } from "./Cover.tsx";
import { Favorite } from "./Favorite.tsx";
import { Purchase } from "./Purchase.tsx";

export function BookCard({ data, book, pick }: { data: SiteData; book: Book; pick?: Selection }) {
  return (
    <article className="selection-card ui-card grid grid-cols-[minmax(0,100px)_1fr] sm:grid-cols-[160px_1fr] gap-4 sm:gap-6">
      <div className="selection-cover min-w-0">
        <Cover book={book} />
      </div>
      <div className="selection-heading min-w-0">
        {pick?.label && <p className="editorial-kicker mb-1">{pick.label}</p>}
        <h2 className="item-title book-title">
          <a href={"/books/" + book.id + "/"} className="hover:underline">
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
            {[data.introductions?.[book.id], pick?.reason].filter(Boolean).join("")}
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed opacity-70">{book.credit}</p>
        <Purchase book={book} showDisclosure={false} />
        <Favorite data={data} book={book} />
      </div>
    </article>
  );
}

import { type SiteData, type Book } from "../staging/model.ts";
import type { Selection } from "../../scripts/snapshot-types.ts";
import { BookMeta } from "./BookMeta.tsx";
import { Cover } from "./Cover.tsx";
import { Favorite } from "./Favorite.tsx";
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
  return (
    <article className="selection-card ui-card grid grid-cols-[minmax(0,100px)_1fr] sm:grid-cols-[160px_1fr] gap-4 sm:gap-6">
      <div className="min-w-0">
        {typeof index === "number" && (
          <span className="mb-2 block text-xs font-bold text-accent">0{index + 1} / 3</span>
        )}
        <Cover book={book} />
      </div>
      <div className="min-w-0">
        {pick?.label && <p className="text-xs font-semibold text-accent mb-1">{pick.label}</p>}
        <h2 className="text-xl font-bold leading-snug">
          <a href={"/books/" + book.id + "/"} className="hover:underline">
            {book.title}
          </a>
        </h2>
        <p className="text-sm mt-2">
          {book.author} ／ {book.publisher}
        </p>
        <BookMeta book={book} />
      </div>
      <div className="col-span-2 min-w-0">
        {(pick?.reason || data.introductions?.[book.id]) && (
          <p className="mt-3 leading-relaxed text-sm sm:text-base">
            {[data.introductions?.[book.id], pick?.reason].filter(Boolean).join("")}
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed opacity-70">{book.credit}</p>
        <Purchase book={book} />
        <Favorite data={data} book={book} />
      </div>
    </article>
  );
}

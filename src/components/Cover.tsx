import { type Book } from "../lib/model.ts";

export function Cover({ book, small = false }: { book: Book; small?: boolean }) {
  return (
    <div
      className={
        "cover-frame flex items-center justify-center w-full " +
        (small ? "aspect-[3/4] p-2" : "aspect-[3/4] max-h-72 p-3")
      }
    >
      <img
        className="max-h-full max-w-full object-contain"
        src={book.cover}
        alt={book.title + "の表紙"}
        loading="lazy"
        referrerPolicy={book.cover.startsWith("https://") ? "no-referrer" : undefined}
      />
    </div>
  );
}

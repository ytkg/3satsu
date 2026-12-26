import { type SiteData, type Book } from "../staging/model.ts";

export function Favorite({ data, book }: { data: SiteData; book: Book }) {
  return data.site === "toi" ? (
    <button
      type="button"
      data-favorite={book.id}
      aria-pressed="false"
      className="ui-action ui-secondary mt-3 text-sm"
    >
      ♡ 読みたい本
    </button>
  ) : null;
}

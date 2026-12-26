import { siteInfo, type SiteData, type Book } from "../lib/model.ts";

export function Favorite({ data, book }: { data: SiteData; book: Book }) {
  return siteInfo[data.site].favorites ? (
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

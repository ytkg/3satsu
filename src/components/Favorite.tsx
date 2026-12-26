import { siteInfo, type SiteData, type Book } from "../lib/model.ts";

export function Favorite({ data, book }: { data: SiteData; book: Book }) {
  return siteInfo[data.site].favorites ? (
    <button
      type="button"
      data-favorite={book.id}
      aria-pressed="false"
      className="favorite-action mt-3"
      aria-label="読みたい本に追加"
      title="読みたい本に追加"
    >
      <svg className="favorite-icon" viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
        <path
          d="M12 20.2S3 15 3 8.9a4.55 4.55 0 0 1 9-1 4.55 4.55 0 0 1 9 1c0 6.1-9 11.3-9 11.3Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
          strokeLinejoin="round"
        />
      </svg>
      <span className="sr-only" data-favorite-label>
        読みたい本に追加
      </span>
    </button>
  ) : null;
}

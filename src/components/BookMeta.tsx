import type { Book } from "../lib/model.ts";

export function BookMeta({ book }: { book: Book }) {
  return (
    <p className="text-xs opacity-80 flex flex-wrap gap-x-2">
      {[
        book.raw.metadata.format,
        book.raw.metadata.genre,
        book.published ? book.published.replaceAll("-", "/") : undefined,
        book.pages ? book.pages + "ページ" : book.raw.entry.page_format,
        book.price ? "定価 " + book.price.toLocaleString("ja-JP") + "円（税込）" : undefined,
        "ISBN " + book.isbn,
      ]
        .filter((value): value is string => typeof value === "string" && !!value)
        .map((value) => (
          <span key={value} className="inline-block whitespace-nowrap">
            {value}
          </span>
        ))}
    </p>
  );
}

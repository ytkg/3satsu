import { type Book } from "../staging/model.ts";

export function BookMeta({ book }: { book: Book }) {
  return (
    <p className="text-xs opacity-80">
      {[
        book.raw.metadata.format,
        book.published ? book.published.replaceAll("-", "/") : undefined,
        book.pages ? book.pages + "ページ" : undefined,
        book.price ? "定価 " + book.price.toLocaleString("ja-JP") + "円（税込）" : undefined,
        "ISBN " + book.isbn,
      ]
        .filter(Boolean)
        .join(" ・ ")}
    </p>
  );
}

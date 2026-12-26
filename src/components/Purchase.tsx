import { type Book } from "../lib/model.ts";
import { link, button } from "./styles.ts";

export function Purchase({
  book,
  showDisclosure = true,
}: {
  book: Book;
  showDisclosure?: boolean;
}) {
  return (
    <div className="mt-4 flex flex-col items-center sm:items-start gap-2">
      {book.amazon && (
        <a
          className={button}
          href={book.amazon}
          target="_blank"
          rel="sponsored noopener noreferrer"
        >
          {book.amazon.includes("/s?") ? "Amazonで電子書籍を探す" : "Amazonで見る"} ↗
        </a>
      )}
      {!book.amazon && (
        <a
          className={link + " text-sm"}
          href={book.source}
          target="_blank"
          rel="noopener noreferrer"
        >
          書籍情報の出典 ↗
        </a>
      )}
      {book.amazon && showDisclosure && (
        <p className="editorial-meta self-start">
          Amazonの紹介リンクから購入されると、当サイトに紹介料が入ることがあります。
        </p>
      )}
    </div>
  );
}

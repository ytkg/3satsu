import type { Book } from "../../data.ts";
export function BookCard({ id, index, book }: { id: string; index: number; book: Book }) {
  return (
    <article className="book-card">
      <a className="book" href={"/books/" + id + "/"} aria-label={book.title + "の詳細"}>
        <div className="book-art" style={{ backgroundColor: book.color }}>
          <span className="book-label">読書のサンプル</span>
          <strong>{book.title}</strong>
          <span>{book.author}</span>
        </div>
      </a>
      <div className="book-caption">
        <span className="number">0{index + 1}</span>
        <div>
          <h2>
            <a href={"/books/" + id + "/"}>{book.title}</a>
          </h2>
          <p>{book.author}</p>
        </div>
      </div>
    </article>
  );
}

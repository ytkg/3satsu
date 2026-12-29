import { amazonForIsbn, type Book } from "./model.ts";

interface CuratedBook {
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  cover: string;
  credit: string;
  source: string;
  amazon: string;
  pages?: number | null;
  published?: string | null;
  coverSource: string;
  rights: string;
  sha256: string;
  format?: string | null;
  genre?: string;
}

export function adaptCuratedBook(book: CuratedBook, affiliate = false): Book {
  return {
    id: book.isbn,
    isbn: book.isbn,
    title: book.title,
    author: book.author,
    publisher: book.publisher,
    cover: "/covers/" + book.cover,
    credit: book.credit,
    source: book.source,
    amazon: affiliate ? amazonForIsbn(book.isbn) : book.amazon,
    pages: book.pages ?? undefined,
    published: book.published ?? undefined,
    raw: {
      entry: { title: book.title, author: book.author, publisher: book.publisher },
      cover: {
        file: book.cover,
        image: book.coverSource,
        evidence: book.rights,
        sha256: book.sha256,
      },
      metadata: {
        format: book.format ?? undefined,
        pages: book.pages,
        source: book.source,
        ...(book.genre ? { genre: book.genre } : {}),
      },
    },
  };
}

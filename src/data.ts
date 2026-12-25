import books from "./books.json" with { type: "json" };
import sites from "./sites.json" with { type: "json" };

export interface Book {
  title: string;
  author: string;
  label: string;
  color: string;
}

export interface Site {
  id: string;
  host: string;
  name: string;
  eyebrow: string;
  headline: string;
  description: string;
  theme: string;
  route: string;
  books: string[];
}

export const catalog: Record<string, Book> = books;
export const allSites: Site[] = sites;

export function getBook(id: string): Book {
  const book = catalog[id];
  if (!book) throw new Error("Unknown book: " + id);
  return book;
}

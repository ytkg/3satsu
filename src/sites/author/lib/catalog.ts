import catalog from "../../../../catalog/author/data/catalog.json" with { type: "json" };
import { amazonForIsbn, type Book, type SiteData, type Theme } from "../../../lib/model.ts";

export function authorData(affiliate = false): SiteData {
  const books: Book[] = catalog.books.map((b) => ({
    id: b.isbn,
    isbn: b.isbn,
    title: b.title,
    author: b.author,
    publisher: b.publisher,
    cover: "/covers/" + b.cover,
    credit: b.credit,
    source: b.source,
    amazon: affiliate ? amazonForIsbn(b.isbn) : b.amazon,
    pages: b.pages ?? undefined,
    published: b.published ?? undefined,
    raw: {
      entry: { title: b.title, author: b.author, publisher: b.publisher },
      cover: {
        file: b.cover,
        image: b.coverSource,
        evidence: b.rights,
        sha256: b.sha256,
      },
      metadata: { format: b.format ?? undefined, pages: b.pages, source: b.source },
    },
  }));
  const themes: Theme[] = catalog.authors.map((a) => ({
    id: a.id,
    path: "/authors/" + a.id + "/",
    title: a.name,
    category: a.category,
    intro: a.intro,
    aliases: [a.reading],
    sets: [{ picks: a.picks.map((p) => ({ ...p, legacyId: p.isbn })) }],
  }));
  return { site: "author", books, themes, bookById: new Map(books.map((b) => [b.id, b])) };
}

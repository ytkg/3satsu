import catalog from "../../../../catalog/job/data/catalog.json" with { type: "json" };
import type { Book, SiteData, Theme } from "../../../lib/model.ts";

export function jobData(): SiteData {
  const books: Book[] = catalog.books.map((book) => ({
    id: book.isbn,
    isbn: book.isbn,
    title: book.title,
    author: book.author,
    publisher: book.publisher,
    cover: "/covers/" + book.cover,
    credit: book.credit,
    source: book.source,
    amazon: book.amazon,
    pages: book.pages,
    published: book.published,
    raw: {
      entry: { title: book.title, author: book.author, publisher: book.publisher },
      cover: {
        file: book.cover,
        image: book.coverSource,
        evidence: book.rights,
        sha256: book.sha256,
      },
      metadata: { format: book.format, pages: book.pages, source: book.source, genre: book.genre },
    },
  }));
  const themes: Theme[] = catalog.jobs.map((job) => ({
    id: job.id,
    path: "/jobs/" + job.id + "/",
    title: job.name,
    category: job.category,
    intro: job.intro,
    aliases: job.aliases,
    sets: [{ picks: job.picks.map((pick) => ({ ...pick, legacyId: pick.isbn })) }],
  }));
  return { site: "job", books, themes, bookById: new Map(books.map((book) => [book.id, book])) };
}

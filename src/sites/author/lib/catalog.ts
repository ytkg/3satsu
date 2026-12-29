import catalog from "../../../../catalog/author/data/catalog.json" with { type: "json" };
import type { SiteData, Theme } from "../../../lib/model.ts";
import { adaptCuratedBook } from "../../../lib/curated-book.ts";

export function authorData(affiliate = false): SiteData {
  const books = catalog.books.map((book) => adaptCuratedBook(book, affiliate));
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

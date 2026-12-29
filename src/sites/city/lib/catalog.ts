import catalog from "../../../../catalog/city/data/catalog.json" with { type: "json" };
import type { Book, SiteData, Theme } from "../../../lib/model.ts";

export function cityData(): SiteData {
  const books: Book[] = catalog.books.map((b) => ({
    id: b.isbn,
    isbn: b.isbn,
    title: b.title,
    author: b.author,
    publisher: b.publisher,
    cover: "/covers/" + b.cover,
    credit: b.credit,
    source: b.source,
    amazon: b.amazon,
    pages: b.pages,
    published: b.published,
    raw: {
      entry: { title: b.title, author: b.author, publisher: b.publisher },
      cover: { file: b.cover, image: b.coverSource, evidence: b.rights, sha256: b.sha256 },
      metadata: { format: b.format, pages: b.pages, source: b.source },
    },
  }));
  const themes: Theme[] = catalog.cities.map((city) => ({
    id: city.id,
    path: "/cities/" + city.id + "/",
    title: city.name,
    category: city.prefecture,
    subcategory: city.subregion,
    topic: city.prefecture + " / " + city.scope,
    intro: city.intro,
    aliases: city.aliases,
    sets: [{ picks: city.picks.map((p) => ({ ...p, legacyId: p.isbn })) }],
  }));
  return { site: "city", books, themes, bookById: new Map(books.map((b) => [b.id, b])) };
}

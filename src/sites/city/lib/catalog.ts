import catalog from "../../../../catalog/city/data/catalog.json" with { type: "json" };
import type { SiteData, Theme } from "../../../lib/model.ts";
import { adaptCuratedBook } from "../../../lib/curated-book.ts";

export function cityData(): SiteData {
  const books = catalog.books.map((book) => adaptCuratedBook(book));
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

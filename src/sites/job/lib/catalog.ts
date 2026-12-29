import catalog from "../../../../catalog/job/data/catalog.json" with { type: "json" };
import type { SiteData, Theme } from "../../../lib/model.ts";
import { adaptCuratedBook } from "../../../lib/curated-book.ts";

export function jobData(): SiteData {
  const books = catalog.books.map((book) => adaptCuratedBook(book));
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

import type { SiteData, Snapshot } from "../../../lib/model.ts";
import { linkedSiteKeys } from "../../config.ts";
import type { SiteId } from "../../../lib/snapshot.ts";

export type PublisherCount = { publisher: string; count: number };
export type Progress = { label: string; count: number; total: number; unit: string };
export type SiteStats = {
  site: (typeof linkedSiteKeys)[number];
  themes: number;
  books: number;
  slots: number;
  publishers: PublisherCount[];
  progress: Progress[];
  updated: string;
};

type Review = Record<string, { after?: string[]; selected?: string[] }>;
export function normalizePublisher(publisher: string) {
  const name = publisher.normalize("NFKC").trim().replace(/\s+/gu, " ");
  return name === "新潮文庫" || name === "新潮新書" ? "新潮社" : name;
}

function distribution(names: string[]): PublisherCount[] {
  const counts = new Map<string, number>();
  for (const name of names) {
    const publisher = normalizePublisher(name);
    counts.set(publisher, (counts.get(publisher) ?? 0) + 1);
  }
  return [...counts]
    .map(([publisher, count]) => ({ publisher, count }))
    .sort((a, b) => b.count - a.count || a.publisher.localeCompare(b.publisher, "ja"));
}

function reviewProgress(data: SiteData, review: Review): number {
  return data.themes.reduce(
    (total, theme) =>
      total +
      theme.sets.filter((set) => {
        const key = set.goal ? theme.id + "|" + set.goal : theme.id;
        const recorded = review[key]?.after ?? review[key]?.selected;
        return recorded?.join("|") === set.picks.map((p) => p.legacyId).join("|");
      }).length,
    0,
  );
}

export function buildDashboard(
  catalog: Record<(typeof linkedSiteKeys)[number], SiteData>,
  reviews: Record<SiteId, unknown>,
  dates: Record<(typeof linkedSiteKeys)[number], string>,
) {
  const unique = new Set<string>();
  const allPublishers: string[] = [];
  const sites = linkedSiteKeys.map((site): SiteStats => {
    const data = catalog[site];
    // Only books referenced by the public selections count. The same paper edition is
    // counted once per site, regardless of legacy IDs or how often it was picked.
    const books = new Map<string, string>();
    const sets = data.themes.flatMap((theme) => theme.sets);
    const slots = sets.flatMap((set) => set.picks);
    for (const pick of slots) {
      unique.add(pick.isbn);
      books.set(pick.isbn, data.bookById.get(pick.legacyId)!.publisher);
    }
    allPublishers.push(...books.values());
    const progress: Progress[] = [];
    if (site !== "author") {
      progress.push({
        label: "選書の見直し",
        count: reviewProgress(data, reviews[site] as Review),
        total: sets.length,
        unit: site === "nayami" ? "セット" : site === "toi" ? "問" : "テーマ",
      });
    }
    if (site !== "toi") {
      progress.push({
        label: site === "author" ? "作家追加" : "テーマ追加",
        count: data.themes.length,
        total: site === "nayami" ? 1000 : 500,
        unit: site === "author" ? "人" : "テーマ",
      });
    }
    return {
      site,
      themes: data.themes.length,
      books: books.size,
      slots: slots.length,
      publishers: distribution([...books.values()]),
      progress,
      updated: dates[site],
    };
  });
  return {
    sites,
    books: allPublishers.length,
    uniqueBooks: unique.size,
    slots: sites.reduce((total, site) => total + site.slots, 0),
    publishers: distribution(allPublishers),
  };
}

export type Dashboard = ReturnType<typeof buildDashboard>;
export function snapshotReviews(snapshot: Snapshot) {
  return {
    toi: snapshot.sites.toi.selectionReview,
    ehon: snapshot.sites.ehon.selectionReview,
    nayami: snapshot.sites.nayami.selectionReview,
  };
}

export function percentage(count: number, total: number) {
  return total ? (count / total) * 100 : 0;
}

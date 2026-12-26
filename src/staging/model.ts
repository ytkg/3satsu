import type { importSnapshots } from "../../scripts/import-snapshots.ts";
import type { Edition, Selection, SiteId, SourceRecord } from "../../scripts/snapshot-types.ts";

export type Snapshot = ReturnType<typeof importSnapshots>;
export type SiteKey = SiteId | "hub";
export const siteInfo = {
  hub: {
    name: "3冊。",
    host: "3satsu.com",
    label: "本と出会う入口",
    description: "その問いに、その子に、その悩みに。あなたの今に、本を3冊。",
    nav: [],
  },
  toi: {
    name: "その問いに、3冊。",
    host: "toi.3satsu.com",
    label: "問いからはじまる読書",
    description: "日々の小さな問いから、読む本を3冊。",
    nav: [
      ["問いを探す", "/questions/"],
      ["本の一覧", "/books/"],
      ["著者", "/authors/"],
      ["特集", "/features/"],
      ["読みたい本", "/books/reading-list/"],
    ],
  },
  ehon: {
    name: "その子に、3冊。",
    host: "ehon.3satsu.com",
    label: "えほんの選書室",
    description: "年齢や好きなこと、今日の気分から絵本を3冊。",
    nav: [
      ["絵本を探す", "/#find"],
      ["絵本の一覧", "/books/"],
    ],
  },
  nayami: {
    name: "その悩みに、3冊。",
    host: "nayami.3satsu.com",
    label: "悩みからはじまる読書",
    description: "悩みと今の気持ちに合わせて、読む本を3冊。",
    nav: [
      ["悩みを探す", "/#find"],
      ["本の一覧", "/books/"],
    ],
  },
} as const;
export const siteKeys = ["toi", "ehon", "nayami"] as const;
export const goals: Record<string, string> = {
  change: "状況を変えたい",
  understand: "気持ちを整理したい",
  rest: "少し休みたい",
};
export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  cover: string;
  credit: string;
  source: string;
  amazon?: string;
  pages?: number;
  price?: number;
  published?: string;
  raw: SourceRecord;
}
export interface Theme {
  id: string;
  title: string;
  path: string;
  category: string;
  categoryId?: string;
  subcategory?: string;
  intro?: string;
  tone?: string;
  icon?: string;
  topic?: string;
  ages?: string[];
  tags?: string[];
  aliases?: string[];
  sets: { goal?: string; picks: Selection[] }[];
}
export interface Tags {
  labels: Record<string, string>;
  questions: Record<string, string[]>;
  books: Record<string, string[]>;
}
export interface Recent {
  ids: string[];
  dates: Record<string, string>;
  featured?: { id: string; teaser: string };
  updated?: string;
}
export interface SiteData {
  site: SiteId;
  books: Book[];
  themes: Theme[];
  bookById: Map<string, Book>;
  tags?: Tags;
  recent?: Recent;
  introductions?: Record<string, string>;
}
const str = (value: unknown): string | undefined => (typeof value === "string" ? value : undefined);
const num = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;
const array = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
export function amazonForIsbn(isbn: string): string {
  const stem = isbn.slice(3, 12);
  const digit = (11 - ([...stem].reduce((s, c, i) => s + Number(c) * (10 - i), 0) % 11)) % 11;
  return (
    "https://www.amazon.co.jp/dp/" +
    stem +
    (digit === 10 ? "X" : digit.toString()) +
    "?tag=ytkg04-22"
  );
}
export function adaptBook(site: SiteId, id: string, edition: Edition): Book {
  const raw = edition.sources[site]?.[id];
  if (!raw) throw new Error("Unknown source " + site + "/" + id);
  const e = raw.entry,
    c = raw.cover,
    m = raw.metadata;
  const author = str(e.author) ?? str(e.credit) ?? edition.editions.author ?? "";
  const publisher = str(c.publisher) ?? str(e.publisher) ?? edition.editions.publisher ?? "";
  const file = str(c.file) ?? str(e.cover);
  const google = c.googleBooks as { image?: string; url?: string } | undefined;
  const remote = site === "toi" ? google?.image : undefined;
  if ((!file && !remote) || !author || !publisher || !e.title)
    throw new Error("Incomplete edition " + id);
  let amazon: string | undefined;
  if (site === "ehon") {
    if (publisher !== "ポプラ社") amazon = amazonForIsbn(edition.isbn);
  } else if (typeof e.amazon === "string") {
    const u = new URL(e.amazon);
    if (
      u.protocol !== "https:" ||
      u.hostname !== "www.amazon.co.jp" ||
      !u.pathname.startsWith("/dp/")
    )
      throw new Error("Invalid Amazon URL " + id);
    u.searchParams.set("tag", "ytkg04-22");
    amazon = u.href;
  } else if (
    site === "nayami" &&
    ["9784781617787", "9784781616797", "9784781617282", "9784781614441", "9784781618371"].includes(
      edition.isbn,
    )
  ) {
    amazon =
      "https://www.amazon.co.jp/s?" +
      new URLSearchParams({ k: edition.isbn, i: "digital-text", tag: "ytkg04-22" }).toString();
  }
  const source = str(e.url) ?? str(e.source) ?? str(c.source) ?? str(c.evidence) ?? "";
  if (!source.startsWith("https://")) throw new Error("Invalid source URL " + id);
  return {
    id,
    isbn: edition.isbn,
    title: e.title,
    author,
    publisher,
    cover: remote ?? "/covers/" + id + "." + file!.split(".").at(-1),
    credit: str(c.credit) ?? author + "『" + e.title + "』（" + publisher + "刊）",
    source,
    amazon,
    pages: num(m.pages) ?? num(e.pages),
    price: num(e.price_yen),
    published: str(m.published),
    raw,
  };
}
export function adaptSite(snapshot: Snapshot, site: SiteId): SiteData {
  const config = snapshot.sites[site];
  const tags = site === "toi" ? (snapshot.sites.toi.tags as Tags) : undefined;
  let themes: Theme[];
  if (site === "toi") {
    themes = snapshot.sites.toi.groups.flatMap((g) =>
      g.questions
        .filter((q) => q.selection)
        .map((q) => ({
          id: q.id,
          title: q.text,
          path: q.path,
          category: g.title,
          categoryId: g.id,
          tags: tags?.questions[q.id],
          sets: [{ picks: q.selection! }],
        })),
    );
  } else if (site === "ehon") {
    themes = snapshot.sites.ehon.collections.map((t) => ({
      id: t.id,
      title: t.title,
      path: t.path,
      category: String(t.category),
      subcategory: str(t.subcategory),
      intro: str(t.intro),
      tone: str(t.color),
      icon: str(t.icon),
      topic: str(t.theme),
      ages: t.ages,
      sets: [{ picks: t.selection }],
    }));
  } else {
    themes = snapshot.sites.nayami.themes
      .filter((t) => t.publishedGoals.length)
      .map((t) => ({
        id: t.id,
        title: t.title,
        path: t.path,
        category: t.category,
        subcategory: t.subcategory,
        aliases: array(t.aliases),
        sets: t.publishedGoals.map((goal) => ({ goal, picks: t.selections[goal] })),
      }));
  }
  const used = new Set(
    themes.flatMap((t) => t.sets.flatMap((s) => s.picks.map((x) => x.legacyId))),
  );
  const books = Object.entries(config.bookIdMap)
    .filter(([id]) => used.has(id))
    .map(([id, isbn]) => adaptBook(site, id, snapshot.books[isbn]));
  const bookById = new Map(books.map((b) => [b.id, b]));
  for (const t of themes)
    for (const set of t.sets) {
      if (
        set.picks.length !== 3 ||
        set.picks.some((p) => bookById.get(p.legacyId)?.isbn !== p.isbn)
      )
        throw new Error("Invalid selection " + t.id);
    }
  return {
    site,
    books,
    themes,
    bookById,
    tags,
    recent: site === "toi" ? (snapshot.sites.toi.recent as Recent) : undefined,
    introductions: site === "nayami" ? snapshot.sites.nayami.introductions : undefined,
  };
}
export function searchText(data: SiteData, t: Theme): string {
  return [
    t.title,
    t.category,
    t.subcategory,
    t.intro,
    ...(t.aliases ?? []),
    ...(t.tags ?? []).map((x) => data.tags?.labels[x]),
    ...t.sets.flatMap((s) =>
      s.picks.flatMap((p) => {
        const b = data.bookById.get(p.legacyId)!;
        return [b.title, b.author, b.publisher, p.reason];
      }),
    ),
  ]
    .filter(Boolean)
    .join(" ");
}

export type SiteId = "toi" | "ehon" | "nayami";
export type CatalogSiteId = SiteId | "author" | "city" | "job";
export type Goal = "change" | "understand" | "rest";
export type LegacyFields = Record<string, unknown>;

export interface BookMetadata extends LegacyFields {
  isbn?: string;
  isbn13?: string;
  pages?: number | null;
  format?: string;
  published?: string;
}

export interface LegacyBook extends LegacyFields {
  title: string;
  author?: string;
  credit?: string;
  publisher?: string;
  pages?: number | null;
  price_yen?: number | null;
}

export interface Cover extends LegacyFields {
  publisher?: string;
  file?: string;
  image?: string;
  evidence?: string;
  sha256?: string;
  width?: number;
  height?: number;
  checked?: string;
}

export interface EhonBook extends LegacyBook, BookMetadata {
  id: string;
  credit: string;
  publisher: string;
  isbn13: string;
  cover: string;
  cover_source: string;
  cover_rights: string;
  cover_sha256: string;
  cover_width: number;
  cover_height: number;
  cover_checked: string;
}

export interface NayamiBook extends LegacyBook {
  cover: Cover;
  metadata: BookMetadata;
}

export type SelectionInput =
  | [book: string, label: string, reason: string]
  | { book: string; reason: string; label?: string };

export interface Selection {
  isbn: string;
  legacyId: string;
  reason: string;
  label?: string;
  book?: string;
}

export interface ToiQuestion extends LegacyFields {
  id: string;
  text: string;
}
export interface ToiGroup extends LegacyFields {
  id: string;
  title: string;
  questions: ToiQuestion[];
}
export interface ToiSelections {
  books: Record<string, LegacyBook>;
  questions: Record<string, SelectionInput[]>;
}

export interface EhonCollection extends LegacyFields {
  id: string;
  title: string;
  ages: string[];
  category?: string;
  subcategory?: string;
  intro?: string;
  color?: string;
  icon?: string;
  theme?: string;
  books: SelectionInput[];
}
export interface NayamiTheme extends LegacyFields {
  id: string;
  category: string;
  subcategory: string;
  title: string;
  aliases?: string[];
  goals: Partial<Record<Goal, SelectionInput[]>>;
}
export interface Publication {
  id: string;
  goals: Goal[];
}

export type EditionValue = string | number | undefined | null;
export interface EditionFields extends Record<string, EditionValue> {
  isbn?: string;
  title?: string;
  author?: string;
  publisher?: string;
  pages?: number;
  priceYen?: number;
  published?: string;
  format?: string;
}
export interface SourceRecord {
  entry: LegacyBook;
  cover: Cover;
  metadata: BookMetadata;
}
export interface Edition {
  isbn: string;
  editions: EditionFields;
  sources: Partial<Record<SiteId, Record<string, SourceRecord>>>;
}
export interface MetadataConflict {
  isbn: string;
  field: string;
  prior: EditionValue;
  candidate: EditionValue;
  site: SiteId;
  legacyId: string;
}

interface SnapshotSite {
  bookIdMap: Record<string, string>;
  legacyOrigin: string;
  route: string;
  selectionReview: unknown;
}
export interface Snapshot {
  schemaVersion: number;
  books: Record<string, Edition>;
  conflicts: MetadataConflict[];
  sites: {
    toi: SnapshotSite & {
      groups: (Omit<ToiGroup, "questions"> & {
        id: string;
        title: string;
        questions: (ToiQuestion & { path: string; selection: Selection[] | null })[];
      })[];
      tags: unknown;
      recent: unknown;
    };
    ehon: SnapshotSite & {
      collections: (EhonCollection & { path: string; selection: Selection[] })[];
      coverPolicy: unknown;
    };
    nayami: SnapshotSite & {
      themes: (NayamiTheme & {
        path: string;
        publishedGoals: Goal[];
        selections: Record<string, Selection[]>;
      })[];
      publication: Publication[];
      introductions: Record<string, string>;
      coverPolicy: unknown;
      reviewedSelections: unknown;
    };
  };
}

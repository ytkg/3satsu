import { normalizeSearch } from "./search.ts";

export const isChildFilter = (field?: string) => field === "subcategory" || field === "tag";

export type FilterRow<T> = {
  card: T;
  search: string;
  fields: Record<string, string[]>;
};
export type FilterValue = { field: string; value: string };

// Each row is checked once; counts ignore the corresponding filter, preserving dependent groups.
export function filterCards<T>(rows: FilterRow<T>[], filters: FilterValue[], query: string) {
  const terms = query.trim().split(/\s+/).map(normalizeSearch);
  const visible: T[] = [];
  const counts = new Map(filters.map(({ field }) => [field, new Map<string, number>()]));
  for (const row of rows) {
    if (!terms.every((term) => row.search.includes(term))) continue;
    const failed = filters.filter(
      ({ field, value }) => value && !row.fields[field]?.includes(value),
    );
    if (!failed.length) visible.push(row.card);
    for (const { field } of filters) {
      if (
        failed.some((f) => f.field !== field && !(field === "category" && isChildFilter(f.field)))
      )
        continue;
      const values = counts.get(field)!;
      values.set("", (values.get("") ?? 0) + 1);
      for (const value of row.fields[field] ?? []) {
        if (value) values.set(value, (values.get(value) ?? 0) + 1);
      }
    }
  }
  return { visible, counts };
}

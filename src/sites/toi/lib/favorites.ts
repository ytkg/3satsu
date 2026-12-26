const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const favoriteKey = "3satsu:reading-list";
export function validFavorites(value: unknown): string[] {
  return Array.isArray(value)
    ? [
        ...new Set(
          value.filter(
            (id): id is string => typeof id === "string" && id.length <= 100 && slug.test(id),
          ),
        ),
      ].slice(0, 3000)
    : [];
}
export function transferFragment(ids: string[]): string {
  return "#" + new URLSearchParams({ favorites: JSON.stringify(validFavorites(ids)) }).toString();
}
export function importFavorites(fragment: string, catalog: Set<string>): string[] {
  try {
    if (fragment.length > 150000) return [];
    const raw = new URLSearchParams(fragment.replace(/^#/, "")).get("favorites");
    return validFavorites(JSON.parse(raw ?? "[]")).filter((id) => catalog.has(id));
  } catch {
    return [];
  }
}

export function readFavorites(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(favoriteKey) ?? "[]");
    return validFavorites(v);
  } catch {
    return [];
  }
}

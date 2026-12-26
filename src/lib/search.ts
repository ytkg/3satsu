export const normalizeSearch = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ぁ-ゖ]/g, (letter) => String.fromCharCode(letter.charCodeAt(0) + 0x60))
    .replace(/\s+/g, "");

export function matchesSearch(text: string, query: string) {
  const normalized = normalizeSearch(text);
  return query
    .trim()
    .split(/\s+/)
    .every((term) => normalized.includes(normalizeSearch(term)));
}

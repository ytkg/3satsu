import type { LegacyMetadata } from "../src/lib/metadata.ts";

// The three source repositories emit generated HTML with quoted attributes.
function decode(s: string) {
  return s.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (entity) => {
    const key = entity.slice(1, -1);
    if (key.startsWith("#"))
      return String.fromCodePoint(
        key.startsWith("#x") ? Number.parseInt(key.slice(2), 16) : Number(key.slice(1)),
      );
    return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[key] ?? entity;
  });
}
export function legacyMetadata(html: string): LegacyMetadata {
  const head = html.split(/<\/head>/i, 1)[0];
  const meta: Record<string, string> = {};
  for (const match of head.matchAll(/<meta\s+([^>]+)>/gi)) {
    const attributes = Object.fromEntries(
      [...match[1].matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)].map((a) => [
        a[1].toLowerCase(),
        decode(a[3] ?? a[4]),
      ]),
    );
    const name = attributes.name ?? attributes.property;
    if (name && attributes.content !== undefined) meta[name] = attributes.content;
  }
  return {
    title: decode(head.match(/<title>([^<]*)<\/title>/i)?.[1] ?? ""),
    description: meta.description,
    ogTitle: meta["og:title"],
    ogDescription: meta["og:description"],
    themeColor: meta["theme-color"],
  };
}

// Carry the already published structured data across the move, including nested graphs.
export function legacyStructuredData(html: string, from?: string, to?: string): unknown[] {
  return [
    ...html.matchAll(
      /<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].map(
    (match) =>
      JSON.parse(match[1], (_key, value: unknown) =>
        from && to && typeof value === "string" && (value === from || value.startsWith(from + "/"))
          ? to + value.slice(from.length)
          : value,
      ) as unknown,
  );
}

// Compare outgoing destinations, not the number or placement of identical buttons.
export function amazonDestinations(html: string) {
  const urls = [...html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)]
    .map((match) => decode(match[1]))
    .filter((url) => url.startsWith("https://www.amazon.co.jp/"));
  return [...new Set(urls)].sort();
}

// Generated cards contain no nested articles. Exclude metadata and data attributes.
export function visibleSelectionCards(html: string) {
  return [
    ...html.matchAll(
      /<article\b[^>]*class="[^"]*\bselection-card\b[^"]*"[^>]*>([\s\S]*?)<\/article>/g,
    ),
  ].map((match) => decode(match[1].replace(/<[^>]*>/g, "")));
}

// Only accept generated same-origin, directory-index aliases with a matching canonical.
export function legacyLocalRedirect(html: string, path: string, origin: string) {
  const head = html.split(/<\/head>/i, 1)[0];
  if (!head.includes('name="robots" content="noindex"')) return undefined;
  const refresh = head.match(/<meta http-equiv="refresh" content="0;url=([^"]+)">/i)?.[1];
  const canonical = head.match(/<link rel="canonical" href="([^"]+)">/i)?.[1];
  if (!refresh || !canonical) return undefined;
  const destination = new URL(decode(refresh), origin + path);
  if (
    destination.origin !== origin ||
    destination.href !== decode(canonical) ||
    destination.pathname === path ||
    !/^\/(?:[a-z0-9-]+\/)+$/.test(destination.pathname) ||
    destination.search ||
    destination.hash
  )
    return undefined;
  return destination.pathname;
}

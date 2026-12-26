import type { Site } from "../../data.ts";
export function Footer({
  site,
  sisters,
  hrefFor,
}: {
  site: Site;
  sisters: Site[];
  hrefFor: (site: Site) => string | null;
}) {
  return (
    <footer>
      <a className="brand" href="/">
        {site.name}
      </a>
      <p>{site.description}</p>
      <nav className="sisters" aria-label="姉妹サイト">
        {sisters.map((s) =>
          hrefFor(s) ? (
            <a key={s.id} href={hrefFor(s) ?? undefined}>
              {s.name} ↗
            </a>
          ) : (
            <span key={s.id}>{s.name}</span>
          ),
        )}
      </nav>
    </footer>
  );
}

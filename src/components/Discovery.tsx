import type { SiteData } from "../lib/model.ts";
import { sectionHeading } from "./styles.ts";
import { Cover } from "./Cover.tsx";
export function Discovery({
  data,
  title,
  randomLabel,
}: {
  data: SiteData;
  title: string;
  randomLabel: string;
}) {
  const groups = [...new Set(data.themes.map((t) => t.category))];
  return (
    <>
      <section className="mt-10" aria-label={title}>
        <h2 className={sectionHeading + " mb-4"}>{title}</h2>
        <div className="editorial-list grid" data-discovery>
          {groups.map((group, g) =>
            data.themes
              .filter((t) => t.category === group)
              .map((t, i) => {
                const b = data.bookById.get(t.sets[0]?.picks[0]?.legacyId);
                return (
                  <a
                    key={t.id}
                    className="editorial-row card-link flex items-center gap-4"
                    data-discovery-group={group}
                    data-random-link
                    hidden={g >= 3 || i !== 0}
                    href={t.path}
                  >
                    {b && (
                      <div className="w-12 shrink-0">
                        <Cover book={b} small />
                      </div>
                    )}
                    <div>
                      <p className="editorial-meta text-accent">{group}</p>
                      <p className="mt-1 editorial-title card-link-title">{t.title}</p>
                    </div>
                  </a>
                );
              }),
          )}
        </div>
        <button type="button" data-random className="editorial-link mt-4 text-sm text-accent">
          {randomLabel}
        </button>
      </section>
    </>
  );
}

import type { SiteData } from "../../../lib/model.ts";
import { sectionHeading } from "../../../components/styles.ts";
import { Cover } from "../../../components/Cover.tsx";
export function Discovery({ data }: { data: SiteData }) {
  const groups = [...new Set(data.themes.map((t) => t.category))];
  return (
    <>
      <section className="mt-10" aria-label="たとえば、こんな問い">
        <h2 className={sectionHeading + " mb-4"}>たとえば、こんな問い</h2>
        <div className="grid gap-4 sm:grid-cols-3" data-discovery>
          {groups.map((group, g) =>
            data.themes
              .filter((t) => t.category === group)
              .map((t, i) => {
                const b = data.bookById.get(t.sets[0]?.picks[0]?.legacyId);
                return (
                  <a
                    key={t.id}
                    className="ui-card flex items-center gap-3 hover:underline"
                    data-discovery-group={group}
                    data-random-link
                    hidden={g >= 3 || i !== 0}
                    href={t.path}
                  >
                    {b && (
                      <div className="w-14 shrink-0">
                        <Cover book={b} small />
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-accent">{group}</p>
                      <p className="mt-1 font-semibold">{t.title}</p>
                    </div>
                  </a>
                );
              }),
          )}
        </div>
        <button type="button" data-random className="ui-action ui-secondary mt-4">
          ランダムな問い
        </button>
      </section>
    </>
  );
}

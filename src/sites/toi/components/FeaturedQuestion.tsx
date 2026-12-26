import type { SiteData } from "../../../lib/model.ts";
import { heading } from "../../../components/styles.ts";
import { link } from "../../../components/styles.ts";
import { Cover } from "../../../components/Cover.tsx";
export function FeaturedQuestion({ data }: { data: SiteData }) {
  const featured = data.themes.find((t) => t.id === data.recent?.featured?.id) ?? data.themes[0];
  return (
    <>
      {featured && (
        <section
          className="editorial-lead grid gap-5 md:gap-12 md:grid-cols-[1.2fr_1fr] items-center"
          aria-label="今日の問い"
        >
          <div>
            <p className="editorial-kicker">今日の問い</p>
            <h1 className={heading + " lead-title mt-2"}>{featured.title}</h1>
            <p className="mt-4 editorial-copy">{data.recent?.featured?.teaser}</p>
            <a className={link + " mt-4 inline-block font-medium text-accent"} href={featured.path}>
              問いと3冊を読む →
            </a>
          </div>
          <div>
            <div className="grid grid-cols-3 gap-3">
              {featured.sets[0]?.picks.map((p) => (
                <a
                  key={p.legacyId}
                  href={"/books/" + p.legacyId + "/"}
                  aria-label={data.bookById.get(p.legacyId)!.title + "の詳細"}
                >
                  <Cover book={data.bookById.get(p.legacyId)!} small />
                </a>
              ))}
            </div>
            <p className="text-xs text-center mt-2 opacity-70">書影を押すと本の詳細へ</p>
          </div>
        </section>
      )}
    </>
  );
}

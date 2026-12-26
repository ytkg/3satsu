import { sectionHeading } from "../../../components/styles.ts";
import type { SiteData, Theme } from "../../../lib/model.ts";

export function RecentQuestions({ data }: { data: SiteData }) {
  const recent = (data.recent?.ids ?? [])
    .map((id) => data.themes.find((t) => t.id === id))
    .filter((t): t is Theme => !!t)
    .slice(0, 4);
  return (
    <>
      <section className="mt-8">
        <h2 className={sectionHeading + " mb-4"}>新着の問い</h2>
        <ul className="editorial-list grid sm:grid-cols-2">
          {recent.map((t) => (
            <li key={t.id}>
              <a href={t.path} className="editorial-row card-link h-full">
                <span className="editorial-meta flex items-baseline justify-between gap-3 mb-1">
                  <span>{t.category}</span>
                  {data.recent?.dates[t.id] && (
                    <time className="shrink-0" dateTime={data.recent.dates[t.id]}>
                      {data.recent.dates[t.id].slice(5).replace("-", "/")} 追加
                    </time>
                  )}
                </span>
                <span className="editorial-title card-link-title">{t.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

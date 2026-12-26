import type { SiteData, Theme } from "../../../lib/model.ts";
import { sectionHeading } from "../../../components/styles.ts";
export function RecentQuestions({ data }: { data: SiteData }) {
  const recent = (data.recent?.ids ?? [])
    .map((id) => data.themes.find((t) => t.id === id))
    .filter((t): t is Theme => !!t)
    .slice(0, 4);
  return (
    <>
      <section className="mt-8">
        <h2 className={sectionHeading + " mb-4"}>新着の問い</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {recent.map((t) => (
            <li key={t.id}>
              <a href={t.path} className="ui-card block hover:underline h-full">
                <span className="text-xs opacity-70 block mb-2">
                  {t.category}　
                  {data.recent?.dates[t.id] && (
                    <time dateTime={data.recent.dates[t.id]}>
                      {data.recent.dates[t.id].slice(5).replace("-", "/")} 追加
                    </time>
                  )}
                </span>
                <strong>{t.title}</strong>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

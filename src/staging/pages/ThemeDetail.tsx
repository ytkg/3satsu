import { goals, type SiteData, type Theme } from "../model.ts";
import { heading, sectionHeading, link } from "../../components/styles.ts";
import { BookCard } from "../../components/BookCard.tsx";
import { GoalChoice } from "../../components/GoalChoice.tsx";
import { ThemeCard } from "../../components/ThemeCard.tsx";

export function ThemeDetail({ data, theme }: { data: SiteData; theme: Theme }) {
  const related = data.themes
    .filter((t) => t.id !== theme.id && t.category === theme.category)
    .slice(0, 3);
  return (
    <>
      <a className={link + " text-sm"} href={data.site === "toi" ? "/questions/" : "/#find"}>
        {data.site === "toi"
          ? "← 問いを探す"
          : data.site === "nayami"
            ? "← 悩みを探す"
            : "← テーマ一覧へ"}
      </a>
      <section className="ui-card ui-card-spacious mt-4 mb-8" data-tone={theme.tone}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-accent">
              {theme.topic ?? [theme.category, theme.subcategory].filter(Boolean).join(" / ")}
            </p>
            <h1 className={heading + " mt-3"}>{theme.title}</h1>
          </div>
          {data.site === "ehon" && theme.icon && (
            <img
              className="w-20 shrink-0"
              src={"/assets/theme-icons/" + theme.icon + ".svg"}
              alt=""
            />
          )}
        </div>
        {theme.intro && <p className="mt-4 leading-relaxed">{theme.intro}</p>}
        {theme.ages && <p className="mt-3 text-sm">年齢の目安：{theme.ages.join("・")}</p>}
        {theme.tags && (
          <nav aria-label="タグ" className="flex flex-wrap gap-2 mt-3">
            {theme.tags.map((t) => (
              <a key={t} className="ui-chip" href={"/tags/questions/" + t + "/"}>
                {data.tags?.labels[t]}
              </a>
            ))}
          </nav>
        )}
      </section>
      {data.site === "nayami" && (
        <section className="mb-6">
          <h2 className="mb-3 font-semibold">今、この悩みとどう向き合いたいですか。</h2>
          <fieldset className="grid gap-3 sm:grid-cols-3" aria-label="読書の目的">
            {theme.sets.map((s, i) => (
              <GoalChoice key={s.goal} value={s.goal!} index={i} active={i === 0} />
            ))}
          </fieldset>
        </section>
      )}
      {theme.sets.map((s, i) => (
        <section
          key={s.goal ?? i}
          id={s.goal}
          className="my-8"
          data-goal-panel={data.site === "nayami" ? s.goal : undefined}
        >
          <h2 className={sectionHeading + " mb-4"}>
            {s.goal ? goals[s.goal] + "ときの3冊" : "選んだ3冊"}
          </h2>
          <div className="grid gap-4">
            {s.picks.map((p, i) => (
              <BookCard
                key={p.legacyId}
                data={data}
                book={data.bookById.get(p.legacyId)!}
                pick={p}
                index={i}
              />
            ))}
          </div>
        </section>
      ))}
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className={sectionHeading + " mb-4"}>こんな3冊も</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <ThemeCard key={t.id} data={data} theme={t} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

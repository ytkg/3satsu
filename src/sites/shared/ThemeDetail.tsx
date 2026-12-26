import { siteInfo, goals, type SiteData, type Theme } from "../../lib/model.ts";
import { heading, sectionHeading, link } from "../../components/styles.ts";
import { BookCard } from "../../components/BookCard.tsx";
import type { ReactNode } from "react";
import { Breadcrumb } from "../../components/Breadcrumb.tsx";
import { recommendQuestions } from "../toi/lib/recommendations.ts";
import { ThemeCard } from "../../components/ThemeCard.tsx";

export function ThemeDetail({
  data,
  theme,
  goalPicker,
}: {
  data: SiteData;
  theme: Theme;
  goalPicker?: ReactNode;
}) {
  const config = siteInfo[data.site];
  const related =
    data.site === "toi"
      ? recommendQuestions(data, theme)
      : data.themes
          .filter(
            (t) =>
              t.id !== theme.id &&
              (t.category === theme.category ||
                (data.site === "ehon" && t.ages?.some((age) => theme.ages?.includes(age)))),
          )
          .slice(0, 3);
  return (
    <div className="reading-column">
      {data.site === "toi" ? (
        <Breadcrumb parent={["問いを探す", "/questions/"]} title={theme.title} />
      ) : (
        <a className={link + " text-sm"} href={config.themeBack.href}>
          ← {config.themeBack.label}
        </a>
      )}
      <section
        className={(theme.tone ? "ui-card ui-card-spacious" : "editorial-heading") + " mt-4 mb-6"}
        data-tone={theme.tone}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="editorial-kicker">
              {data.site === "toi" && theme.categoryId ? (
                <a className={link} href={"/questions/categories/" + theme.categoryId + "/"}>
                  {theme.category}
                </a>
              ) : (
                (theme.topic ?? [theme.category, theme.subcategory].filter(Boolean).join(" / "))
              )}
            </p>
            <h1 className={heading + " mt-3"}>{theme.title}</h1>
          </div>
          {config.themeIcons && theme.icon && (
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
      {goalPicker}
      {theme.sets.some((s) => s.picks.some((p) => data.bookById.get(p.legacyId)?.amazon)) && (
        <p className="editorial-meta mt-3">
          Amazonの紹介リンクから購入されると、当サイトに紹介料が入ることがあります。
        </p>
      )}
      {theme.sets.map((s, i) => (
        <section
          key={s.goal ?? i}
          id={s.goal}
          className="my-8"
          data-goal-panel={config.goalChoices ? s.goal : undefined}
        >
          <h2 className={sectionHeading + " mb-4"}>
            {s.goal ? goals[s.goal] + "ときの3冊" : "選んだ3冊"}
          </h2>
          <div className="grid gap-4">
            {s.picks.map((p, index) => (
              <BookCard
                key={p.legacyId}
                data={data}
                book={data.bookById.get(p.legacyId)!}
                pick={p}
                index={index}
              />
            ))}
          </div>
        </section>
      ))}
      {data.site === "ehon" && (
        <p className="editorial-meta mt-6">
          年齢はこの選書の目安です。子どもの好みや読書経験に合わせて楽しんでください。
        </p>
      )}
      {data.site === "toi" && (
        <p className="editorial-meta mt-6">
          出版社などの公開情報をもとにした選書メモです。
          <a className={link} href="/about/">
            選書について
          </a>
          。価格・在庫はリンク先でご確認ください。
        </p>
      )}
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className={sectionHeading + " mb-4"}>
            {data.site === "toi" ? "次に読む問い" : "こんな3冊も"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <ThemeCard key={t.id} data={data} theme={t} />
            ))}
          </div>
        </section>
      )}
      {data.site === "toi" && (
        <a className={link + " inline-block mt-8"} href={"/questions/#q-" + theme.id}>
          ← 問い一覧へ戻る
        </a>
      )}
    </div>
  );
}

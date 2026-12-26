import { siteInfo, searchText, type SiteData, type Theme } from "../lib/model.ts";
import { goals } from "../lib/model.ts";
import { categoryPage } from "../sites/toi/lib/recommendations.ts";
import { Cover } from "./Cover.tsx";

export function ThemeCard({ data, theme }: { data: SiteData; theme: Theme }) {
  const config = siteInfo[data.site];
  return (
    <article
      className="theme-card ui-card"
      id={data.site === "toi" ? "q-" + theme.id : undefined}
      data-category-path={
        data.site === "toi" && theme.categoryId ? categoryPage(data, theme) : undefined
      }
      data-tone={theme.tone}
      data-filter-card
      data-search={searchText(data, theme)}
      data-category={theme.category}
      data-subcategory={theme.subcategory ?? ""}
      data-age={theme.ages?.join("|") ?? ""}
      data-goal={theme.sets.map((s) => s.goal ?? "").join("|")}
      data-tag={theme.tags?.join("|") ?? ""}
    >
      <a className="card-link" href={theme.path} data-random-link data-theme-path={theme.path}>
        <div className="flex items-center justify-between gap-2">
          <p className="editorial-kicker">
            {theme.topic ?? [theme.category, theme.subcategory].filter(Boolean).join(" / ")}
          </p>
          {config.themeIcons && theme.icon && (
            <img
              src={"/assets/theme-icons/" + theme.icon + ".svg"}
              className="w-16 h-12 object-contain"
              alt=""
              loading="lazy"
            />
          )}
        </div>
        <h3 className="item-title card-link-title mt-2">{theme.title}</h3>
        {theme.ages && (
          <div className="flex flex-wrap gap-1 mt-2">
            {theme.ages.map((a) => (
              <span key={a} className="ui-chip">
                {a}
              </span>
            ))}
          </div>
        )}
        {config.showGoalCount && (
          <p
            className="text-sm mt-3 opacity-70"
            data-goal-caption
            data-default-caption={
              theme.sets.length > 1
                ? theme.sets.length + "つの読書の目的から"
                : goals[theme.sets[0]?.goal ?? ""]
            }
          >
            {theme.sets.length > 1
              ? theme.sets.length + "つの読書の目的から"
              : goals[theme.sets[0]?.goal ?? ""]}
          </p>
        )}
        {config.showThemeCovers &&
          theme.sets.map((set, i) => (
            <div
              key={set.goal ?? i}
              data-goal-preview={set.goal ?? ""}
              hidden={i !== 0}
              className="grid grid-cols-3 gap-2 mt-4"
            >
              {set.picks.map((p) => {
                const b = data.bookById.get(p.legacyId)!;
                return (
                  <div key={b.id} className="min-w-0">
                    <Cover book={b} small />
                    <p className="mt-1 text-xs font-medium line-clamp-2">{b.title}</p>
                    <p className="mt-0.5 text-[10px] opacity-70 line-clamp-2">
                      {b.author}／{b.publisher}
                    </p>
                  </div>
                );
              })}
            </div>
          ))}
        <p className="card-link-action editorial-link mt-3 text-sm font-medium">
          {config.themeAction} →
        </p>
      </a>
    </article>
  );
}

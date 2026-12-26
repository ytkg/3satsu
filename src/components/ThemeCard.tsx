import { searchText, type SiteData, type Theme } from "../staging/model.ts";
import { Cover } from "./Cover.tsx";

export function ThemeCard({ data, theme }: { data: SiteData; theme: Theme }) {
  return (
    <article
      className="theme-card ui-card"
      data-tone={theme.tone}
      data-filter-card
      data-search={searchText(data, theme)}
      data-category={theme.category}
      data-subcategory={theme.subcategory ?? ""}
      data-age={theme.ages?.join("|") ?? ""}
      data-goal={theme.sets.map((s) => s.goal ?? "").join("|")}
      data-tag={theme.tags?.join("|") ?? ""}
    >
      <a
        className="block hover:opacity-90"
        href={theme.path}
        data-random-link
        data-theme-path={theme.path}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wide text-accent">
            {theme.topic ?? [theme.category, theme.subcategory].filter(Boolean).join(" / ")}
          </p>
          {data.site === "ehon" && theme.icon && (
            <img
              src={"/assets/theme-icons/" + theme.icon + ".svg"}
              className="w-16 h-12 object-contain"
              alt=""
              loading="lazy"
            />
          )}
        </div>
        <h3 className="font-bold text-lg leading-snug mt-2">{theme.title}</h3>
        {theme.ages && (
          <div className="flex flex-wrap gap-1 mt-2">
            {theme.ages.map((a) => (
              <span key={a} className="ui-chip">
                {a}
              </span>
            ))}
          </div>
        )}
        {data.site === "nayami" && (
          <p className="text-sm mt-3 opacity-70">{theme.sets.length}つの読書の目的から</p>
        )}
        {data.site === "ehon" &&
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
                    <p className="mt-1 text-xs font-semibold line-clamp-2">{b.title}</p>
                    <p className="mt-0.5 text-[10px] opacity-70 line-clamp-2">
                      {b.author}／{b.publisher}
                    </p>
                  </div>
                );
              })}
            </div>
          ))}
        <p className="mt-4 text-sm font-semibold text-accent">
          {data.site === "nayami"
            ? "読む"
            : data.site === "toi"
              ? "問いと3冊を読む"
              : "この3冊を見る"}{" "}
          →
        </p>
      </a>
    </article>
  );
}

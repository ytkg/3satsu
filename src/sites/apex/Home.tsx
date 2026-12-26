import { siteKeys } from "../config.ts";
import { SiteCard } from "./components/SiteCard.tsx";
import { heading } from "../../components/styles.ts";

export function Home({
  counts,
  legacyCategories,
}: {
  counts: Record<string, { themes: number; books: number }>;
  legacyCategories: string[];
}) {
  return (
    <>
      <section className="py-4 sm:py-9 max-w-3xl">
        <h1 className={heading + " apex-title"}>
          今日のあなたに、<span className="whitespace-nowrap">3冊。</span>
        </h1>
        <p className="mt-4 editorial-copy">
          何を読もうか迷ったら。気になる入り口から、本との出会いを。
        </p>
      </section>
      <div className="editorial-list grid" data-legacy-toi-categories={legacyCategories.join("|")}>
        {siteKeys.map((s) => (
          <SiteCard key={s} s={s} counts={counts[s]} />
        ))}
      </div>
    </>
  );
}

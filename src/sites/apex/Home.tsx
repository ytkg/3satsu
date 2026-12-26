import { siteKeys } from "../config.ts";
import { SiteCard } from "./components/SiteCard.tsx";
import { heading, link } from "../../components/styles.ts";

export function Home({ counts }: { counts: Record<string, { themes: number; books: number }> }) {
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
      {siteKeys.includes("toi") && (
        <p className="mb-5">
          <a
            hidden
            data-export-favorites
            className={link}
            href="https://toi.3satsu.com/books/reading-list/"
          >
            以前の「読みたい本」を引き継ぐ
          </a>
        </p>
      )}
      <div className="editorial-list grid">
        {siteKeys.map((s) => (
          <SiteCard key={s} s={s} counts={counts[s]} />
        ))}
      </div>
    </>
  );
}

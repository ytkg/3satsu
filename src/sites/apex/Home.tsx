import { siteKeys } from "../config.ts";
import { SiteCard } from "./components/SiteCard.tsx";
import { link } from "../../components/styles.ts";

export function Home({ counts }: { counts: Record<string, { themes: number; books: number }> }) {
  return (
    <>
      <section className="py-6 sm:py-12 max-w-3xl">
        <p className="text-accent font-semibold tracking-widest text-xs">FIND YOUR THREE</p>
        <h1 className="mt-4 text-3xl sm:text-5xl font-bold leading-tight">
          今日のあなたに、<span className="whitespace-nowrap">3冊。</span>
        </h1>
        <p className="mt-5 text-lg leading-relaxed">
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
      <div className="grid gap-5 md:grid-cols-3">
        {siteKeys.map((s) => (
          <SiteCard key={s} s={s} counts={counts[s]} />
        ))}
      </div>
    </>
  );
}

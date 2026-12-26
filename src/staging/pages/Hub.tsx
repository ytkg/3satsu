import { siteInfo, siteKeys } from "../model.ts";
import { link } from "../../components/styles.ts";

export function Hub({ counts }: { counts: Record<string, { themes: number; books: number }> }) {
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
      <div className="grid gap-5 md:grid-cols-3">
        {siteKeys.map((s) => (
          <a
            key={s}
            href={"https://" + siteInfo[s].host + "/"}
            className={"hub-card hub-" + s + " ui-card ui-card-spacious hover:underline"}
          >
            <img src={"/icons/" + s + ".png"} alt="" width="48" height="48" className="mb-4" />
            <p className="text-xs tracking-wide opacity-70">{siteInfo[s].label}</p>
            <h2 className="mt-3 text-2xl font-bold">{siteInfo[s].name}</h2>
            <p className="mt-4 leading-relaxed">{siteInfo[s].description}</p>
            <p className="mt-6 text-xs opacity-70">
              {counts[s].themes}テーマ・{counts[s].books}冊
            </p>
            <p className="mt-4 font-bold text-accent">探す →</p>
          </a>
        ))}
      </div>
    </>
  );
}

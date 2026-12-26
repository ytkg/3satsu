import { sectionHeading } from "../../../components/styles.ts";
import type { SiteData } from "../../../lib/model.ts";

export function Browse({ data }: { data: SiteData }) {
  const moods = [
    ["rest", "少し休みたい", "何もしない時間を考える"],
    ["observe", "いつもの景色を見直す", "街や身近な生きもの"],
    ["creativity", "何か作りたい", "書くこと、描くこと、作ること"],
    ["decision", "うまく決められない", "迷う時間を考える"],
    ["travel", "どこかへ出かけたい", "旅先と、近所の寄り道"],
    ["friendship", "人との距離を考えたい", "会う頻度や、話しやすい距離"],
    ["daily-records", "今日のことを残したい", "日記と小さな記録"],
    ["food-memories", "あの味を思い出したい", "食べものに残る記憶"],
    ["reading-again", "本を読み返したい", "前とは違うところに気づく"],
    ["career-choices", "働き方を見直したい", "仕事を選ぶ、続ける、変える"],
  ];
  return (
    <>
      <section className="mt-10">
        <h2 className={sectionHeading + " mb-4"} id="archive">
          探す
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="editorial-group">
            <h3 className="item-title mb-3">一覧</h3>
            <ul className="divide-y divide-line">
              {[
                ["カテゴリーから探す", "/questions/", "問いのカテゴリー一覧"],
                ["本から探す", "/books/", "書名や著者から"],
                ["著者から探す", "/authors/", "著者・編訳者別の本"],
                ["タグから問いを探す", "/tags/questions/", "テーマ別の問い"],
                ["タグから本を探す", "/tags/books/", "テーマ別の本"],
              ].map(([name, href, desc]) => (
                <li key={href}>
                  <a href={href} className="card-link py-3">
                    <span className="card-link-title font-medium">{name}</span>
                    <span className="block text-xs opacity-70">{desc}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="editorial-group">
            <h3 className="item-title mb-3">今の気分</h3>
            <ul className="divide-y divide-line">
              {moods
                .filter(([id]) => data.themes.some((t) => t.tags?.includes(id)))
                .map(([id, name, desc]) => (
                  <li key={id}>
                    <a href={"/tags/questions/" + id + "/"} className="card-link py-3">
                      <span className="card-link-title font-medium">{name}</span>
                      <span className="block text-xs opacity-70">{desc}</span>
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

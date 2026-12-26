import { type SiteData, type Theme } from "../staging/model.ts";
import { features } from "../staging/features.ts";
import { heading, sectionHeading, link, button } from "./styles.ts";
import { Cover } from "./Cover.tsx";

export function ToiHome({ data }: { data: SiteData }) {
  const featured = data.themes.find((t) => t.id === data.recent?.featured?.id) ?? data.themes[0];
  const recent = (data.recent?.ids ?? [])
    .map((id) => data.themes.find((t) => t.id === id))
    .filter((t): t is Theme => !!t)
    .slice(0, 4);
  const groups = [...new Set(data.themes.map((t) => t.category))];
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
  ];
  return (
    <>
      <p className="text-sm text-accent mb-5">ふと立ち止まった問いに、角度の違う本を3冊。</p>
      {featured && (
        <section
          className="ui-card ui-card-spacious grid gap-8 md:grid-cols-2 items-center"
          aria-label="今日の問い"
        >
          <div>
            <p className="text-xs tracking-wide font-semibold text-accent">今日の問い</p>
            <h1 className={heading + " mt-3"}>{featured.title}</h1>
            <p className="mt-4 leading-relaxed">{data.recent?.featured?.teaser}</p>
            <a className={button + " mt-5"} href={featured.path}>
              問いと3冊を読む →
            </a>
          </div>
          <div>
            <div className="grid grid-cols-3 gap-3">
              {featured.sets[0]?.picks.map((p) => (
                <a
                  key={p.legacyId}
                  href={"/books/" + p.legacyId + "/"}
                  aria-label={data.bookById.get(p.legacyId)!.title + "の詳細"}
                >
                  <Cover book={data.bookById.get(p.legacyId)!} small />
                </a>
              ))}
            </div>
            <p className="text-xs text-center mt-2 opacity-70">書影を押すと本の詳細へ</p>
          </div>
        </section>
      )}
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
      <section className="mt-10" aria-label="たとえば、こんな問い">
        <h2 className={sectionHeading + " mb-4"}>たとえば、こんな問い</h2>
        <div className="grid gap-4 sm:grid-cols-3" data-discovery>
          {groups.map((group, g) =>
            data.themes
              .filter((t) => t.category === group)
              .map((t, i) => {
                const b = data.bookById.get(t.sets[0]?.picks[0]?.legacyId);
                return (
                  <a
                    key={t.id}
                    className="ui-card flex items-center gap-3 hover:underline"
                    data-discovery-group={group}
                    data-random-link
                    hidden={g >= 3 || i !== 0}
                    href={t.path}
                  >
                    {b && (
                      <div className="w-14 shrink-0">
                        <Cover book={b} small />
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-accent">{group}</p>
                      <p className="mt-1 font-semibold">{t.title}</p>
                    </div>
                  </a>
                );
              }),
          )}
        </div>
        <button type="button" data-random className="ui-action ui-secondary mt-4">
          ランダムな問い
        </button>
      </section>
      <section className="mt-10">
        <h2 className={sectionHeading + " mb-4"}>特集</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((f) => (
            <a className="ui-card block hover:underline" key={f.id} href={"/features/#" + f.id}>
              <img src={f.art} alt="" loading="lazy" className="w-full h-32 object-contain mb-4" />
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="text-sm mt-2 leading-relaxed">{f.text}</p>
            </a>
          ))}
        </div>
        <a className={link + " mt-4 inline-block"} href="/features/">
          特集をまとめて見る →
        </a>
      </section>
      <section className="mt-10" id="find">
        <h2 className={sectionHeading + " mb-4"} id="archive">
          探す
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="ui-card">
            <h3 className="font-bold mb-3">一覧</h3>
            <ul className="divide-y divide-line">
              {[
                ["問いを探す", "/questions/", "言葉・カテゴリー"],
                ["本から探す", "/books/", "書名や著者から"],
                ["著者から探す", "/authors/", "著者・編訳者別の本"],
                ["タグから問いを探す", "/tags/questions/", "テーマ別の問い"],
                ["タグから本を探す", "/tags/books/", "テーマ別の本"],
              ].map(([name, href, desc]) => (
                <li key={href}>
                  <a href={href} className="block py-3 hover:underline">
                    <strong>{name}</strong>
                    <span className="block text-xs opacity-70">{desc}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="ui-card">
            <h3 className="font-bold mb-3">今の気分</h3>
            <ul className="divide-y divide-line">
              {moods
                .filter(([id]) => data.themes.some((t) => t.tags?.includes(id)))
                .map(([id, name, desc]) => (
                  <li key={id}>
                    <a href={"/tags/questions/" + id + "/"} className="block py-3 hover:underline">
                      <strong>{name}</strong>
                      <span className="block text-xs opacity-70">{desc}</span>
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="mt-10">
        <h2 className={sectionHeading}>このサイトについて</h2>
        <p className="mt-3 leading-relaxed">
          すぐに答えを出さなくてもいい問いを、角度の違う3冊から考えるための選書帖です。
        </p>
        <a className={link + " mt-3 inline-block"} href="/about/">
          詳しく見る →
        </a>
        <p className="text-sm mt-4 opacity-75">
          {data.themes.length}テーマ ・ {data.books.length}冊
        </p>
      </section>
    </>
  );
}

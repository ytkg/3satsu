import type { ReactNode } from "react";
import {
  siteInfo,
  siteKeys,
  goals,
  searchText,
  type SiteKey,
  type SiteData,
  type Theme,
  type Book,
} from "./model.ts";
import type { LegacyMetadata } from "../../scripts/legacy-metadata.ts";
import type { Selection } from "../../scripts/snapshot-types.ts";

const shell = "mx-auto max-w-6xl px-4 sm:px-7";
const heading = "text-3xl sm:text-4xl font-bold leading-tight tracking-tight";
const sectionHeading = "text-2xl font-bold tracking-tight";
const link = "underline underline-offset-4 decoration-line hover:decoration-accent";
const button =
  "inline-flex items-center justify-center bg-accent text-white px-5 py-3 rounded-md font-semibold hover:opacity-90";
function JSONLD({ value }: { value: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replace(/</g, "\\u003c") }}
    />
  );
}
export function Layout({
  site,
  path,
  title,
  description,
  children,
  structured,
  legacy,
  legacySchema = [],
}: {
  site: SiteKey;
  path: string;
  title?: string;
  description?: string;
  children: ReactNode;
  structured?: unknown;
  legacy?: LegacyMetadata;
  legacySchema?: unknown[];
}) {
  const config = siteInfo[site],
    full = legacy?.title || (title ? title + "｜" + config.name : config.name),
    summary = legacy?.description ?? description ?? config.description,
    canonical = "https://" + config.host + path;
  const parent =
    path.startsWith("/books/") && path !== "/books/"
      ? [site === "ehon" ? "絵本の一覧" : "本の一覧", "/books/"]
      : path.startsWith("/authors/") && path !== "/authors/"
        ? ["著者から探す", "/authors/"]
        : path.startsWith("/questions/") && path !== "/questions/"
          ? ["問いを探す", "/questions/"]
          : undefined;
  const breadcrumbs =
    title && path !== "/"
      ? {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [[config.name, "/"], ...(parent ? [parent] : []), [title, path]].map(
            ([name, href], i) => ({
              "@type": "ListItem",
              position: i + 1,
              name,
              item: "https://" + config.host + href,
            }),
          ),
        }
      : undefined;
  return (
    <html lang="ja">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex,nofollow" />
        <title>{full}</title>
        <meta name="description" content={summary} />
        {legacy?.themeColor && <meta name="theme-color" content={legacy.themeColor} />}
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={legacy?.ogTitle ?? full} />
        <meta property="og:description" content={legacy?.ogDescription ?? summary} />
        <meta property="og:url" content={canonical} />
        <meta property="og:site_name" content={config.name} />
        <meta property="og:type" content="website" />
        {site === "toi" ? (
          <>
            <meta property="og:image" content={"https://" + config.host + "/assets/ogp.png"} />
            <meta property="og:image:type" content="image/png" />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta
              property="og:image:alt"
              content="その問いに、3冊。 ふと立ち止まった問いに、角度の違う本を3冊。"
            />
            <meta name="twitter:card" content="summary_large_image" />
          </>
        ) : (
          <meta name="twitter:card" content="summary" />
        )}
        <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png" />
        <link rel="stylesheet" href="/style.css" />
        <script defer src="/mast-scroll.js" />
        <script defer src="/ui.js" />
        {legacySchema.length ? (
          legacySchema.map((value, index) => <JSONLD key={index} value={value} />)
        ) : (
          <>
            {structured ? <JSONLD value={structured} /> : null}
            {breadcrumbs && <JSONLD value={breadcrumbs} />}
          </>
        )}
      </head>
      <body className={"site-" + site}>
        <a href="#main" className="sr-only focus:not-sr-only">
          本文へ
        </a>
        <header className="mast border-b border-line">
          <div
            className={shell + " flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4"}
          >
            <a href="/" className="flex items-center gap-2 text-lg font-bold sm:text-xl">
              <img src="/favicon.png" width="34" height="34" alt="" />
              {config.name}
            </a>
            <nav
              aria-label="サイト内"
              className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold"
            >
              {config.nav.map(([label, href]) => (
                <a key={href} href={href} className="hover:underline">
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </header>
        <main id="main" className={shell + " py-8 sm:py-12"}>
          <p className="mb-5 text-xs tracking-wide opacity-60">
            統合版プレビュー・本番サイトではありません
          </p>
          {children}
        </main>
        <footer className="border-t border-line">
          <div className={shell + " py-8 grid gap-5 sm:grid-cols-2"}>
            <div>
              <a href="/" className="text-lg font-bold">
                {config.name}
              </a>
              <p className="mt-2 text-sm">{config.description}</p>
              {site !== "hub" && (
                <a
                  className={link + " mt-3 block text-sm"}
                  href={site === "nayami" ? "/about.html" : "/about/"}
                >
                  このサイトについて
                </a>
              )}
            </div>
            <nav aria-label="姉妹サイト" className="flex flex-col gap-2 text-sm">
              <p className="font-semibold">3冊シリーズ</p>
              {site !== "hub" && (
                <a href="https://3satsu.com/" className={link}>
                  3冊シリーズの入口
                </a>
              )}
              {siteKeys
                .filter((s) => s !== site)
                .map((s) => (
                  <a key={s} className={link} href={"https://" + siteInfo[s].host + "/"}>
                    {siteInfo[s].name}
                  </a>
                ))}
            </nav>
            {site !== "hub" && (
              <p className="sm:col-span-2 text-xs border-t border-line pt-4 leading-relaxed opacity-80">
                Amazonのアソシエイトとして、「{config.name}」は適格販売により収入を得ています。
                {site === "nayami" ? " 専門的な相談や治療を代替するものではありません。" : ""}
              </p>
            )}
          </div>
        </footer>
      </body>
    </html>
  );
}
export function Cover({ book, small = false }: { book: Book; small?: boolean }) {
  return (
    <div
      className={
        "cover-frame rounded-sm flex items-center justify-center " +
        (small ? "aspect-[3/4] p-2" : "aspect-[3/4] max-h-72 p-3")
      }
    >
      <img
        className="max-h-full max-w-full object-contain"
        src={book.cover}
        alt={book.title + "の表紙"}
        loading="lazy"
        referrerPolicy={book.cover.startsWith("https://") ? "no-referrer" : undefined}
      />
    </div>
  );
}
export function Purchase({ book }: { book: Book }) {
  return (
    <div className="mt-4 flex flex-col items-start gap-2">
      {book.amazon && (
        <a
          className={button}
          href={book.amazon}
          target="_blank"
          rel="sponsored noopener noreferrer"
        >
          {book.amazon.includes("/s?") ? "Amazonで電子書籍を探す" : "Amazonで見る"} ↗
        </a>
      )}
      <a className={link + " text-sm"} href={book.source} target="_blank" rel="noopener noreferrer">
        {new URL(book.source).hostname.includes("hanmoto.com")
          ? "版元ドットコムで詳細を見る"
          : "出版社で詳細を見る"}{" "}
        ↗
      </a>
      {book.amazon && (
        <p className="text-xs opacity-65">
          Amazonの紹介リンクから購入されると、当サイトに紹介料が入ることがあります。
        </p>
      )}
    </div>
  );
}
function Favorite({ data, book }: { data: SiteData; book: Book }) {
  return data.site === "toi" ? (
    <button
      type="button"
      data-favorite={book.id}
      aria-pressed="false"
      className="mt-3 rounded-md border border-line px-3 py-2 text-sm"
    >
      ♡ 読みたい本
    </button>
  ) : null;
}
function BookMeta({ book }: { book: Book }) {
  return (
    <p className="text-xs opacity-80">
      {[
        book.raw.metadata.format,
        book.published ? book.published.replaceAll("-", "/") : undefined,
        book.pages ? book.pages + "ページ" : undefined,
        book.price ? "定価 " + book.price.toLocaleString("ja-JP") + "円（税込）" : undefined,
        "ISBN " + book.isbn,
      ]
        .filter(Boolean)
        .join(" ・ ")}
    </p>
  );
}
export function BookCard({
  data,
  book,
  pick,
  index,
}: {
  data: SiteData;
  book: Book;
  pick?: Selection;
  index?: number;
}) {
  return (
    <article className="selection-card border border-line rounded-lg bg-panel p-4 sm:p-5 grid grid-cols-[minmax(0,100px)_1fr] sm:grid-cols-[160px_1fr] gap-4 sm:gap-6">
      <div className="min-w-0">
        {typeof index === "number" && (
          <span className="mb-2 block text-xs font-bold text-accent">0{index + 1} / 3</span>
        )}
        <Cover book={book} />
      </div>
      <div className="min-w-0">
        {pick?.label && <p className="text-xs font-semibold text-accent mb-1">{pick.label}</p>}
        <h2 className="text-xl font-bold leading-snug">
          <a href={"/books/" + book.id + "/"} className="hover:underline">
            {book.title}
          </a>
        </h2>
        <p className="text-sm mt-2">
          {book.author} ／ {book.publisher}
        </p>
        <BookMeta book={book} />
      </div>
      <div className="col-span-2 min-w-0">
        {(pick?.reason || data.introductions?.[book.id]) && (
          <p className="mt-3 leading-relaxed text-sm sm:text-base">
            {[data.introductions?.[book.id], pick?.reason].filter(Boolean).join("")}
          </p>
        )}
        <p className="mt-2 text-xs leading-relaxed opacity-70">{book.credit}</p>
        <Purchase book={book} />
        <Favorite data={data} book={book} />
      </div>
    </article>
  );
}
function ThemeCard({ data, theme }: { data: SiteData; theme: Theme }) {
  return (
    <article
      className="theme-card rounded-lg border border-line bg-panel p-4 shadow-sm"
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
        <p className="text-xs font-semibold tracking-wide text-accent">
          {[theme.category, theme.subcategory].filter(Boolean).join(" / ")}
        </p>
        <h3 className="font-bold text-lg leading-snug mt-2">{theme.title}</h3>
        {theme.ages && (
          <div className="flex flex-wrap gap-1 mt-2">
            {theme.ages.map((a) => (
              <span key={a} className="rounded-full border border-line px-2 py-1 text-xs">
                {a}
              </span>
            ))}
          </div>
        )}
        {data.site === "nayami" && (
          <p className="text-xs mt-2 opacity-70">
            {theme.sets.map((s) => goals[s.goal ?? ""]).join("・")}
          </p>
        )}
        {theme.sets.map((set, i) => (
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
        <p className="mt-4 text-sm font-semibold text-accent">この3冊を見る →</p>
      </a>
    </article>
  );
}
type Option = { value: string; label: string };
function Filter({ label, field, options }: { label: string; field: string; options: Option[] }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
      {label}
      <select
        data-filter={field}
        className="rounded-md border border-line bg-panel px-3 py-2 text-sm font-normal"
      >
        <option value="" data-label="すべて">
          すべて
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value} data-label={o.label}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
const options = (values: (string | undefined)[]): Option[] =>
  [...new Set(values.filter((x): x is string => !!x))].map((value) => ({ value, label: value }));
function ThemeList({
  data,
  themes = data.themes,
  title,
}: {
  data: SiteData;
  themes?: Theme[];
  title?: string;
}) {
  return (
    <section id="find" className="mt-10" data-filter-root>
      {title && <h2 className={sectionHeading + " mb-4"}>{title}</h2>}
      <div className="rounded-xl border border-line bg-panel p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.site === "ehon" && (
          <Filter label="年齢" field="age" options={options(themes.flatMap((t) => t.ages ?? []))} />
        )}
        <Filter
          label={data.site === "toi" ? "カテゴリー" : "テーマ"}
          field="category"
          options={options(themes.map((t) => t.category))}
        />
        {data.site !== "toi" && (
          <Filter
            label="もう少し絞る"
            field="subcategory"
            options={options(themes.map((t) => t.subcategory))}
          />
        )}
        {data.site === "nayami" && (
          <Filter
            label="どうしたい？"
            field="goal"
            options={Object.entries(goals).map(([value, label]) => ({ value, label }))}
          />
        )}
        {data.tags && (
          <Filter
            label="タグ"
            field="tag"
            options={Object.entries(data.tags.labels).map(([value, label]) => ({ value, label }))}
          />
        )}
        <label className="flex flex-col gap-1 text-sm font-semibold">
          キーワード
          <input
            type="search"
            data-query
            placeholder="テーマ・本・著者"
            className="rounded-md border border-line bg-panel px-3 py-2 font-normal"
          />
        </label>
      </div>
      <p data-count data-unit="テーマ" className="my-4 font-semibold" aria-live="polite">
        {themes.length}テーマ
      </p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {themes.map((t) => (
          <ThemeCard key={t.id} data={data} theme={t} />
        ))}
      </div>
      <p data-empty hidden className="py-10 text-center">
        条件に合うテーマが見つかりませんでした。
      </p>
      <button type="button" data-more hidden className={button + " mx-auto mt-6 block"}>
        もっと見る
      </button>
    </section>
  );
}
export function Home({ data }: { data: SiteData }) {
  const c = siteInfo[data.site],
    featured = data.themes.find((t) => t.id === data.recent?.featured?.id),
    recent =
      data.recent?.ids
        .map((id) => data.themes.find((t) => t.id === id))
        .filter((t): t is Theme => !!t) ?? [];
  const hero =
    data.site === "ehon"
      ? "きょう読む絵本を、いっしょに選ぼう。"
      : data.site === "nayami"
        ? "今の気持ちに、寄り添う3冊。"
        : "日々の問いから、本を3冊。";
  return (
    <>
      <section className="rounded-xl border border-line bg-panel p-6 sm:p-12">
        <p className="text-xs font-semibold tracking-widest text-accent">{c.label}</p>
        <h1 className={heading + " mt-3"}>{hero}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed">{c.description}</p>
        <a href="#find" className={button + " mt-5"}>
          {data.site === "toi" ? "問い" : data.site === "ehon" ? "絵本" : "悩み"}を探す ↓
        </a>
        {data.site === "toi" && (
          <button
            type="button"
            className="ml-3 mt-5 border border-line rounded-md px-4 py-3 font-semibold"
            data-random
          >
            ランダムな問い
          </button>
        )}
        <p className="text-sm mt-5 opacity-75">
          {data.themes.length}テーマ ・ {data.books.length}冊
        </p>
      </section>
      {featured && (
        <section className="mt-8">
          <h2 className={sectionHeading}>今日の問い</h2>
          <p className="mt-3 mb-3 text-sm leading-relaxed">{data.recent?.featured?.teaser}</p>
          <ThemeCard data={data} theme={featured} />
        </section>
      )}
      {recent.length > 0 && (
        <section className="mt-8">
          <h2 className={sectionHeading}>新着の問い</h2>
          <div className="grid gap-3 mt-3 md:grid-cols-2 lg:grid-cols-3">
            {recent.slice(0, 3).map((t) => (
              <ThemeCard key={t.id} data={data} theme={t} />
            ))}
          </div>
        </section>
      )}
      {data.site === "toi" && (
        <nav aria-label="問い・本の探し方" className="flex flex-wrap gap-4 mt-6 text-sm">
          <a className={link} href="/tags/questions/">
            タグから問いを探す
          </a>
          <a className={link} href="/tags/books/">
            タグから本を探す
          </a>
          <a className={link} href="/authors/">
            著者から本を探す
          </a>
          <a className={link} href="/questions/">
            カテゴリーから問いを探す
          </a>
        </nav>
      )}
      <ThemeList
        data={data}
        title={
          data.site === "ehon"
            ? "どんな絵本を探している？"
            : data.site === "nayami"
              ? "どんな悩みに本を探す？"
              : "気になる問いを探す"
        }
      />
    </>
  );
}
export function ThemeDetail({ data, theme }: { data: SiteData; theme: Theme }) {
  const related = data.themes
    .filter((t) => t.id !== theme.id && t.category === theme.category)
    .slice(0, 3);
  return (
    <>
      <a className={link + " text-sm"} href="/#find">
        ← テーマ一覧へ
      </a>
      <section className="mt-4 mb-8 p-5 sm:p-8 rounded-xl border border-line bg-panel">
        <p className="text-sm font-semibold text-accent">
          {[theme.category, theme.subcategory].filter(Boolean).join(" / ")}
        </p>
        <h1 className={heading + " mt-3"}>{theme.title}</h1>
        {theme.intro && <p className="mt-4 leading-relaxed">{theme.intro}</p>}
        {theme.ages && <p className="mt-3 text-sm">年齢の目安：{theme.ages.join("・")}</p>}
        {theme.tags && (
          <nav aria-label="タグ" className="flex flex-wrap gap-2 mt-3">
            {theme.tags.map((t) => (
              <a
                key={t}
                className="text-sm border border-line px-2 py-1 rounded-full"
                href={"/tags/questions/" + t + "/"}
              >
                {data.tags?.labels[t]}
              </a>
            ))}
          </nav>
        )}
      </section>
      {theme.sets.length > 1 && (
        <nav className="flex flex-wrap gap-2 mb-6" aria-label="目的別の3冊">
          {theme.sets.map((s) => (
            <a
              className="rounded-md border border-line px-3 py-2 text-sm"
              href={"#" + s.goal}
              key={s.goal}
            >
              {goals[s.goal ?? ""]}
            </a>
          ))}
        </nav>
      )}
      {theme.sets.map((s, i) => (
        <section key={s.goal ?? i} id={s.goal} className="my-8">
          <h2 className={sectionHeading + " mb-4"}>{s.goal ? goals[s.goal] : "選んだ3冊"}</h2>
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
export function Books({
  data,
  books = data.books,
  title = "本の一覧",
  favorites = false,
}: {
  data: SiteData;
  books?: Book[];
  title?: string;
  favorites?: boolean;
}) {
  return (
    <>
      <h1 className={heading}>{title}</h1>
      {favorites ? (
        <>
          <p className="mt-3" data-favorite-status aria-live="polite">
            保存した本
          </p>
          <button type="button" hidden data-import-favorites className={button + " mt-4"}>
            旧サイトの読みたい本を引き継ぐ
          </button>
        </>
      ) : (
        <p className="mt-3">{books.length}冊から探す。</p>
      )}
      <section className="mt-5" {...(!favorites ? { "data-filter-root": true } : {})}>
        {!favorites && (
          <>
            <label className="block font-semibold text-sm mb-4">
              書名・著者・出版社
              <input
                data-query
                type="search"
                className="block w-full sm:max-w-md rounded-md border border-line bg-panel px-3 py-2 mt-1"
                placeholder="キーワード"
              />
            </label>
            <p data-count data-unit="冊" aria-live="polite" className="mb-3">
              {books.length}冊
            </p>
          </>
        )}
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {books.map((b) => (
            <article
              key={b.id}
              className="bg-panel border border-line rounded-lg p-3 min-w-0"
              data-filter-card
              data-search={[b.title, b.author, b.publisher, b.isbn].join(" ")}
              data-favorite-item={favorites ? b.id : undefined}
              hidden={favorites || undefined}
            >
              <a href={"/books/" + b.id + "/"}>
                <Cover book={b} small />
                <h2 className="font-bold mt-3 text-sm leading-snug">{b.title}</h2>
                <p className="text-xs mt-1 opacity-80">
                  {b.author} ／ {b.publisher}
                </p>
              </a>
              <Favorite data={data} book={b} />
            </article>
          ))}
        </div>
        {!favorites && (
          <>
            <p hidden data-empty className="my-8 text-center">
              該当する本がありません。
            </p>
            <button type="button" data-more hidden className={button + " mx-auto mt-6 block"}>
              もっと見る
            </button>
          </>
        )}
      </section>
    </>
  );
}
export function BookDetail({
  data,
  book,
  authorLinks,
}: {
  data: SiteData;
  book: Book;
  authorLinks?: { id: string; name: string }[];
}) {
  const related = data.themes.filter((t) =>
    t.sets.some((s) => s.picks.some((p) => p.legacyId === book.id)),
  );
  return (
    <>
      <a className={link + " text-sm"} href="/books/">
        ← 本の一覧
      </a>
      <section className="mt-4 border border-line bg-panel rounded-xl p-5 sm:p-8 grid gap-6 sm:grid-cols-[220px_1fr]">
        <div>
          <Cover book={book} />
          <p className="text-xs opacity-70 mt-2">{book.credit}</p>
          {book.cover.startsWith("https://") &&
            typeof (book.raw.cover.googleBooks as { url?: unknown } | undefined)?.url ===
              "string" && (
              <a
                className={link + " text-xs"}
                href={(book.raw.cover.googleBooks as { url: string }).url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Booksで書影を見る ↗
              </a>
            )}
        </div>
        <div>
          <p className="text-accent text-sm font-semibold">BOOK</p>
          <h1 className={heading + " mt-2"}>{book.title}</h1>
          <p className="mt-3">
            {book.author} ／ {book.publisher}
          </p>
          <BookMeta book={book} />
          <p className="text-xs mt-2">
            <a
              className={link}
              href={
                typeof book.raw.metadata.source === "string"
                  ? book.raw.metadata.source
                  : book.source
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              書誌情報の出典 ↗
            </a>
          </p>
          {authorLinks && (
            <div className="flex flex-wrap gap-2 mt-3">
              {authorLinks.map((a) => (
                <a key={a.id} href={"/authors/" + a.id + "/"} className={link + " text-sm"}>
                  {a.name}
                </a>
              ))}
            </div>
          )}
          {data.tags?.books[book.id] && (
            <div className="flex flex-wrap gap-2 mt-3">
              {data.tags.books[book.id].map((t) => (
                <a className={link + " text-sm"} href={"/tags/books/" + t + "/"} key={t}>
                  {data.tags?.labels[t]}
                </a>
              ))}
            </div>
          )}
          {data.introductions?.[book.id] && (
            <p className="mt-4 leading-relaxed">{data.introductions[book.id]}</p>
          )}
          <Purchase book={book} />
          <Favorite data={data} book={book} />
        </div>
      </section>
      <section className="mt-8">
        <h2 className={sectionHeading + " mb-4"}>この本を紹介しているテーマ</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((t) => (
            <ThemeCard key={t.id} data={data} theme={t} />
          ))}
        </div>
      </section>
    </>
  );
}
export function About({ data }: { data: SiteData }) {
  return (
    <article className="max-w-3xl space-y-5 leading-relaxed">
      <h1 className={heading}>このサイトについて</h1>
      <p>{siteInfo[data.site].description}</p>
      <h2 className={sectionHeading}>選書について</h2>
      <p>3冊は順位ではなく、それぞれ違う視点から本と出会うための組み合わせです。</p>
      <h2 className={sectionHeading}>書誌・書影について</h2>
      <p>
        書誌情報と書影は版元ドットコムまたは出版社の公開情報を確認し、利用条件に従って掲載しています。書影は加工せず、書名・著者・発行元を併記しています。定価や書誌情報は確認時点のものです。
      </p>
      <h2 className={sectionHeading}>アフィリエイトについて</h2>
      <p>
        Amazonへの紹介リンクを掲載しています。リンクを経由して商品を購入されると、紹介料を受け取る場合があります。
      </p>
    </article>
  );
}
export function Directory({
  title,
  items,
}: {
  title: string;
  items: { label: string; href: string; count?: number }[];
}) {
  return (
    <>
      <h1 className={heading}>{title}</h1>
      <section data-filter-root className="mt-5">
        <label className="block text-sm font-semibold">
          キーワード
          <input
            type="search"
            data-query
            placeholder="名前・タグ"
            className="block w-full sm:max-w-md rounded-md border border-line bg-panel px-3 py-2 mt-1 font-normal"
          />
        </label>
        <p data-count className="my-3" aria-live="polite">
          {items.length}件
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <li key={i.href} data-filter-card data-search={i.label}>
              <a
                href={i.href}
                className="block rounded-md border border-line bg-panel p-4 font-semibold hover:underline"
              >
                {i.label}
                {typeof i.count === "number" && (
                  <span className="ml-2 font-normal text-xs opacity-70">{i.count}件</span>
                )}
              </a>
            </li>
          ))}
        </ul>
        <p data-empty hidden className="my-5">
          見つかりませんでした。
        </p>
        <button data-more hidden type="button" className={button + " mx-auto mt-5 block"}>
          もっと見る
        </button>
      </section>
    </>
  );
}
export function Questions({
  data,
  themes,
  title,
}: {
  data: SiteData;
  themes: Theme[];
  title: string;
}) {
  return (
    <>
      <h1 className={heading}>{title}</h1>
      <ThemeList data={data} themes={themes} />
    </>
  );
}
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
            className={
              "hub-card hub-" + s + " rounded-xl border border-line bg-panel p-6 hover:shadow-md"
            }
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

import assert from "node:assert/strict";
import { Books } from "../../shared/pages/Books.tsx";
import { Directory } from "../../shared/pages/Directory.tsx";
import { Questions } from "../pages/Questions.tsx";
import { ThemeList } from "../../../components/ThemeList.tsx";
import { heading, sectionHeading } from "../../../components/styles.ts";
import { Breadcrumb } from "../../../components/Breadcrumb.tsx";
import { authorsOf } from "./authors.ts";
import type { Book } from "../../../lib/model.ts";
import type { SiteRouteContext } from "../../types.ts";

export function registerRoutes({ data, snapshot, writePage, routeExists }: SiteRouteContext) {
  writePage(
    "/questions/",
    "問いを探す",
    <Questions data={data} themes={data.themes} title="問いを探す" />,
  );
  const groups = snapshot.sites.toi.groups;
  for (const g of groups) {
    const themes = data.themes.filter((t) => t.categoryId === g.id);
    for (let i = 0; i < Math.ceil(themes.length / 24); i++) {
      const path = "/questions/categories/" + g.id + "/" + (i ? "page/" + (i + 1) + "/" : "");
      const links = Array.from({ length: Math.ceil(themes.length / 24) }, (_, n) => ({
        label: "" + (n + 1),
        href: "/questions/categories/" + g.id + "/" + (n ? "page/" + (n + 1) + "/" : ""),
      }));
      const pagination = links.length > 1 && (
        <nav aria-label="ページ送り" className="flex flex-wrap items-center gap-3 my-3 text-sm">
          {links.map((l) => (
            <a
              className="ui-chip"
              href={l.href}
              key={l.href}
              aria-current={l.href === path ? "page" : undefined}
            >
              {l.label}ページ
            </a>
          ))}
        </nav>
      );
      writePage(
        path,
        g.title,
        <>
          <h1 className={heading}>{g.title}</h1>
          <p className="editorial-meta mt-2">
            全{themes.length}問のうち {i * 24 + 1}〜{Math.min((i + 1) * 24, themes.length)}問
          </p>
          {pagination}
          <ThemeList data={data} themes={themes.slice(i * 24, (i + 1) * 24)} fixedCategory />
          {pagination}
          <a className="editorial-link inline-block mt-6" href="/questions/">
            カテゴリー一覧へ戻る
          </a>
        </>,
      );
    }
  }
  const authorMap = new Map<string, { name: string; books: Book[] }>();
  for (const b of data.books)
    for (const a of authorsOf(b)) {
      const x = authorMap.get(a.id) ?? { name: a.name, books: [] };
      assert.equal(x.name, a.name);
      x.books.push(b);
      authorMap.set(a.id, x);
    }
  writePage(
    "/authors/",
    "著者・翻訳者",
    <>
      <Directory
        title="著者・翻訳者"
        items={[...authorMap]
          .sort((a, b) => a[1].name.localeCompare(b[1].name, "ja"))
          .map(([id, a]) => ({
            label: a.name,
            href: "/authors/" + id + "/",
            count: a.books.length,
          }))}
      />
      <a className="editorial-link inline-block mt-6" href="/books/">
        本から探す
      </a>
    </>,
  );
  for (const [id, a] of authorMap)
    writePage(
      "/authors/" + id + "/",
      a.name,
      <>
        <Breadcrumb parent={["著者から探す", "/authors/"]} title={a.name} />
        <Books data={data} books={a.books} title={a.name} listNavigation={false} />
        <section className="mt-10">
          <h2 className={sectionHeading + " mb-4"}>この著者の本が登場する問い</h2>
          <ul className="space-y-3">
            {data.themes
              .filter((t) =>
                t.sets.some((s) => s.picks.some((p) => a.books.some((b) => b.id === p.legacyId))),
              )
              .map((t) => (
                <li key={t.id}>
                  <a className="editorial-link" href={t.path}>
                    {t.title}
                  </a>
                  {a.books.length > 1 && (
                    <p className="text-xs mt-1 opacity-75">
                      {t.sets
                        .flatMap((set) => set.picks)
                        .filter((pick) => a.books.some((book) => book.id === pick.legacyId))
                        .map((pick) => data.bookById.get(pick.legacyId)?.title)
                        .join("、")}
                    </p>
                  )}
                </li>
              ))}
          </ul>
        </section>
        <a className="editorial-link inline-block mt-6" href="/authors/">
          ← 著者一覧へ戻る
        </a>
      </>,
    );
  const tags = data.tags!;
  for (const mode of ["questions", "books"] as const) {
    const entries = Object.entries(tags.labels)
      .map(([id, label]) => ({
        id,
        label,
        count:
          mode === "questions"
            ? data.themes.filter((t) => t.tags?.includes(id)).length
            : data.books.filter((b) => tags.books[b.id]?.includes(id)).length,
      }))
      .filter((x) => x.count)
      .sort((a, b) => a.label.localeCompare(b.label, "ja"));
    const alternate = mode === "questions" ? "books" : "questions";
    const alternateLabel = mode === "questions" ? "本" : "問い";
    writePage(
      "/tags/" + mode + "/",
      "タグから" + (mode === "questions" ? "問い" : "本") + "を探す",
      <>
        <a href={"/tags/" + alternate + "/"} className="editorial-link inline-block mb-4">
          タグから{alternateLabel}を探す
        </a>
        <Directory
          title={"タグから" + (mode === "questions" ? "問い" : "本") + "を探す"}
          items={entries.map((t) => ({
            label: t.label,
            href: "/tags/" + mode + "/" + t.id + "/",
            count: t.count,
          }))}
        />
      </>,
    );
    for (const t of entries)
      writePage(
        "/tags/" + mode + "/" + t.id + "/",
        t.label,
        <>
          <nav aria-label="タグの探し方" className="flex gap-4 flex-wrap mb-4 text-sm">
            <a className="editorial-link" href={"/tags/" + mode + "/"}>
              タグ一覧へ戻る
            </a>
            {(alternate === "books"
              ? data.books.some((b) => tags.books[b.id]?.includes(t.id))
              : data.themes.some((q) => q.tags?.includes(t.id))) && (
              <a className="editorial-link" href={"/tags/" + alternate + "/" + t.id + "/"}>
                同じタグの{alternateLabel}を見る
              </a>
            )}
          </nav>
          {mode === "questions" ? (
            <Questions
              data={data}
              themes={data.themes.filter((q) => q.tags?.includes(t.id))}
              title={t.label}
            />
          ) : (
            <Books
              data={data}
              books={data.books.filter((b) => tags.books[b.id]?.includes(t.id))}
              title={t.label}
            />
          )}
        </>,
      );
  }
  for (const [id, label] of Object.entries(tags.labels))
    writePage(
      "/tags/" + id + "/",
      label,
      <Directory
        title={label}
        items={[
          { label: "問いを探す", href: "/tags/questions/" + id + "/", id: "tag-questions" },
          { label: "本を探す", href: "/tags/books/" + id + "/", id: "tag-books" },
        ].filter((x) => routeExists(x.href))}
      />,
      undefined,
      false,
    );
}

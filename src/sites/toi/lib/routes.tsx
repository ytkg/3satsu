import assert from "node:assert/strict";
import type { Book } from "../../../lib/model.ts";
import type { SiteRouteContext } from "../../types.ts";
import { Books } from "../../shared/Books.tsx";
import { Directory } from "../../shared/Directory.tsx";
import { Questions } from "../Questions.tsx";
import { features } from "../features.ts";
import { authorsOf } from "./authors.ts";
export function registerRoutes({ data, snapshot, writePage, routeExists }: SiteRouteContext) {
  writePage(
    "/books/reading-list/",
    "読みたい本",
    <Books data={data} title="読みたい本" favorites />,
    undefined,
    false,
  );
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
      writePage(
        path,
        g.title,
        <>
          <nav aria-label="ページ送り" className="flex gap-3 mb-4">
            {links.map((l) => (
              <a className="underline" href={l.href} key={l.href}>
                {l.label}ページ
              </a>
            ))}
          </nav>
          <Questions data={data} themes={themes.slice(i * 24, (i + 1) * 24)} title={g.title} />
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
    <Directory
      title="著者・翻訳者"
      items={[...authorMap]
        .sort((a, b) => a[1].name.localeCompare(b[1].name, "ja"))
        .map(([id, a]) => ({
          label: a.name,
          href: "/authors/" + id + "/",
          count: a.books.length,
        }))}
    />,
  );
  for (const [id, a] of authorMap)
    writePage(
      "/authors/" + id + "/",
      a.name,
      <>
        <Books data={data} books={a.books} title={a.name} />
        <section className="mt-10">
          <h2 className="text-2xl font-bold mb-4">この著者の本が登場する問い</h2>
          <ul className="space-y-3">
            {data.themes
              .filter((t) =>
                t.sets.some((s) => s.picks.some((p) => a.books.some((b) => b.id === p.legacyId))),
              )
              .map((t) => (
                <li key={t.id}>
                  <a className="underline" href={t.path}>
                    {t.title}
                  </a>
                </li>
              ))}
          </ul>
        </section>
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
      .filter((x) => x.count);
    writePage(
      "/tags/" + mode + "/",
      "タグから" + (mode === "questions" ? "問い" : "本") + "を探す",
      <Directory
        title={"タグから" + (mode === "questions" ? "問い" : "本") + "を探す"}
        items={entries.map((t) => ({
          label: t.label,
          href: "/tags/" + mode + "/" + t.id + "/",
          count: t.count,
        }))}
      />,
    );
    for (const t of entries)
      writePage(
        "/tags/" + mode + "/" + t.id + "/",
        t.label,
        mode === "questions" ? (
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
        ),
      );
  }
  for (const [id, label] of Object.entries(tags.labels))
    writePage(
      "/tags/" + id + "/",
      label,
      <Directory
        title={label}
        items={[
          { label: "問いを探す", href: "/tags/questions/" + id + "/" },
          { label: "本を探す", href: "/tags/books/" + id + "/" },
        ].filter((x) => routeExists(x.href))}
      />,
      undefined,
      false,
    );
  writePage(
    "/features/",
    "特集",
    <>
      <h1 className="text-4xl font-bold mb-8">特集</h1>
      {features.map((f) => (
        <section key={f.id} id={f.id} className="ui-card mb-8">
          <h2 className="text-xl font-bold">{f.title}</h2>
          <p className="my-3">{f.text}</p>
          <ul className="space-y-2">
            {f.ids.map((id) => {
              const t = data.themes.find((t) => t.id === id);
              return t ? (
                <li key={id}>
                  <a className="underline" href={t.path}>
                    {t.title}
                  </a>
                </li>
              ) : null;
            })}
          </ul>
        </section>
      ))}
    </>,
  );
}

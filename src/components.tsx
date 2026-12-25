import React from "react";
import type { Book, Site } from "./data.ts";
export function Header({ site, themePath }: { site: Site; themePath: string }) {
  return (
    <header className="header mast">
      <a className="brand" href="/">
        {site.name}
      </a>
      <nav aria-label="メインメニュー">
        <a href={themePath}>テーマ</a>
        <a href="/#books">本の一覧</a>
      </nav>
    </header>
  );
}
export function Footer({
  site,
  sisters,
  hrefFor,
}: {
  site: Site;
  sisters: Site[];
  hrefFor: (site: Site) => string | null;
}) {
  return (
    <footer>
      <a className="brand" href="/">
        {site.name}
      </a>
      <p>{site.description}</p>
      <nav className="sisters" aria-label="姉妹サイト">
        {sisters.map((s) =>
          hrefFor(s) ? (
            <a key={s.id} href={hrefFor(s) ?? undefined}>
              {s.name} ↗
            </a>
          ) : (
            <span key={s.id}>{s.name}</span>
          ),
        )}
      </nav>
    </footer>
  );
}
export function BookCard({ id, index, book }: { id: string; index: number; book: Book }) {
  return (
    <article className="book-card">
      <a className="book" href={"/books/" + id + "/"} aria-label={book.title + "の詳細"}>
        <div className="book-art" style={{ backgroundColor: book.color }}>
          <span className="book-label">読書のサンプル</span>
          <strong>{book.title}</strong>
          <span>{book.author}</span>
        </div>
      </a>
      <div className="book-caption">
        <span className="number">0{index + 1}</span>
        <div>
          <h2>
            <a href={"/books/" + id + "/"}>{book.title}</a>
          </h2>
          <p>{book.author}</p>
        </div>
      </div>
    </article>
  );
}

import React from "react";
import { Header, Footer, BookCard } from "./components.jsx";
import books from "./books.json" with { type: "json" };
import sites from "./sites.json" with { type: "json" };
export const allSites = sites;
export const catalog = books;
export const demoHost = (site, suffix) =>
  suffix ? "3satsu-demo-" + site.id + "." + suffix : site.host;
export function App({ site, path, suffix }) {
  const isBook = path.startsWith("/books/");
  const bookId = isBook ? path.split("/")[2] : null;
  const book = isBook ? books[bookId] : null;
  const themePath = "/" + site.route + "/sample/";
  const origin = "https://" + demoHost(site, suffix);
  return (
    <html lang="ja">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex,nofollow" />
        <title>{(book ? book.title + " | " : "") + site.name + "（検証用）"}</title>
        <meta name="description" content={site.description} />
        <link rel="canonical" href={origin + path} />
        <meta property="og:url" content={origin + path} />
        <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png" />
        <link rel="stylesheet" href="/style.css" />
        <script defer src="/mast-scroll.js" />
      </head>
      <body className={site.id}>
        <Header site={site} themePath={themePath} />
        <main>
          <p className="demo">
            <span>PROTOTYPE</span> 構成検証用のサンプル。本番サイトではありません。
          </p>
          {book ? (
            <section className="hero">
              <a className="back" href={themePath}>
                ← テーマに戻る
              </a>
              <p className="eyebrow">{book.label}</p>
              <h1>{book.title}</h1>
              <p>{book.author}</p>
              <p>同じ共通書籍データから、各サイトの本の詳細を生成しています。</p>
            </section>
          ) : (
            <>
              <section className="hero">
                <p className="eyebrow">{site.eyebrow}</p>
                <h1>{site.headline}</h1>
                <p>{site.description}</p>
                <a className="button" href={themePath}>
                  このテーマの3冊 <span>→</span>
                </a>
              </section>
              <section className="shelf" id="books">
                <div className="section-head">
                  <div>
                    <p className="eyebrow">SELECTED THREE / SAMPLE</p>
                    <h2>{site.theme}の3冊</h2>
                  </div>
                  <span>3 BOOKS</span>
                </div>
                <div className="books">
                  {site.books.map((id, i) => (
                    <BookCard key={id} id={id} book={books[id]} index={i} />
                  ))}
                </div>
                <p className="note">書影は検証用の文字組みです。正式な選書・書影ではありません。</p>
              </section>
            </>
          )}
          <section className="architecture">
            <h2>共通アプリ、別々のサイト。</h2>
            <p>
              Reactコンポーネント、書籍データ、ページ生成は共通。配色やテーマはサイトごとの設定から切り替えています。
            </p>
            <code>{site.host}</code>
          </section>
        </main>
        <Footer
          site={site}
          sisters={sites.filter((s) => s.id !== site.id)}
          hrefFor={(s) => (suffix ? "https://" + demoHost(s, suffix) + "/" : null)}
        />
      </body>
    </html>
  );
}

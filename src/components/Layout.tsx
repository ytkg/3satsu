import { siteInfo, type SiteKey } from "../lib/model.ts";
import type { ReactNode } from "react";
import type { LegacyMetadata } from "../../scripts/legacy-metadata.ts";
import { shell } from "./styles.ts";
import { Footer } from "./Footer.tsx";
import { Header } from "./Header.tsx";
import { JSONLD } from "./JSONLD.tsx";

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
      ? [config.bookListLabel, "/books/"]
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
        {config.shareImageAlt ? (
          <>
            <meta property="og:image" content={"https://" + config.host + "/assets/ogp.png"} />
            <meta property="og:image:type" content="image/png" />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={config.shareImageAlt} />
            <meta name="twitter:card" content="summary_large_image" />
          </>
        ) : (
          <meta name="twitter:card" content="summary" />
        )}
        <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png" />
        <link rel="stylesheet" href="/style.css" />
        <script defer src="/mast-scroll.js" />
        <script defer src="/ui.js" />
        {config.clientScript && <script type="module" src={"/" + config.clientScript} />}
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
        <Header site={site} />
        <main id="main" className={shell + " py-8 sm:py-12"}>
          <p className="mb-5 text-xs tracking-wide opacity-60">
            統合版プレビュー・本番サイトではありません
          </p>
          {children}
        </main>
        <Footer site={site} />
      </body>
    </html>
  );
}

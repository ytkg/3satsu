import { siteInfo, type SiteKey } from "../lib/model.ts";
import { shell } from "./styles.ts";

export function Header({ site }: { site: SiteKey }) {
  const config = siteInfo[site];
  return (
    <header className="mast border-b border-line">
      <div className={shell + " site-mast-inner"}>
        <a href="/" className="site-brand">
          <img src="/favicon.png" width="28" height="28" alt="" />
          {config.name}
        </a>
        <nav aria-label="サイト内" className="site-nav">
          {config.nav.map(([label, href, short]) => (
            <a key={href} href={href} className="hover:underline" aria-label={label}>
              <span className="nav-label-full">{label}</span>
              {short && (
                <span aria-hidden="true" className="nav-label-short">
                  {short}
                </span>
              )}
            </a>
          ))}
          {config.favorites && (
            <a
              href="/books/reading-list/"
              className="nav-heart"
              aria-label="読みたい本"
              title="読みたい本"
            >
              <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
                <path
                  d="M12 20.2S3 15 3 8.9a4.55 4.55 0 0 1 9-1 4.55 4.55 0 0 1 9 1c0 6.1-9 11.3-9 11.3Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}

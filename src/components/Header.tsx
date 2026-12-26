import { siteInfo, type SiteKey } from "../sites/config.ts";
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
          {config.nav.map(([label, href]) => (
            <a key={href} href={href} className="editorial-link" aria-label={label}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

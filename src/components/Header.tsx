import { siteInfo, type SiteKey } from "../staging/model.ts";
import { shell } from "./styles.ts";

export function Header({ site }: { site: SiteKey }) {
  const config = siteInfo[site];
  return (
    <header className="mast border-b border-line">
      <div className={shell + " flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4"}>
        <a href="/" className="flex items-center gap-2 text-lg font-bold sm:text-xl">
          <img src="/favicon.png" width="34" height="34" alt="" />
          {config.name}
        </a>
        <nav aria-label="サイト内" className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
          {config.nav.map(([label, href]) => (
            <a key={href} href={href} className="hover:underline">
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

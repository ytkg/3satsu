import { siteInfo, siteKeys, type SiteKey } from "../lib/model.ts";
import { shell, link } from "./styles.ts";

export function Footer({ site }: { site: SiteKey }) {
  const config = siteInfo[site];
  return (
    <footer className="border-t border-line">
      <div className={shell + " py-8 grid gap-5 sm:grid-cols-2"}>
        <div>
          <a href="/" className="text-lg font-bold">
            {config.name}
          </a>
          <p className="mt-2 text-sm">{config.description}</p>
          {config.secondaryNav && (
            <nav aria-label="その他のページ" className="flex gap-4 flex-wrap mt-3 text-sm">
              {config.secondaryNav.map(([label, href]) => (
                <a key={href} href={href} className={link}>
                  {label}
                </a>
              ))}
            </nav>
          )}
          {config.aboutPath && (
            <a className={link + " mt-3 block text-sm"} href={config.aboutPath}>
              このサイトについて
            </a>
          )}
        </div>
        <nav aria-label="姉妹サイト" className="flex flex-col gap-2 text-sm">
          {site === "apex" ? (
            <p className="font-semibold">3冊シリーズ</p>
          ) : (
            <a href="https://3satsu.com/" className={link + " font-semibold self-start"}>
              3冊シリーズ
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
        {config.aboutPath && (
          <p className="sm:col-span-2 text-xs border-t border-line pt-4 leading-relaxed opacity-80">
            Amazonのアソシエイトとして、「{config.name}」は適格販売により収入を得ています。
            {config.disclaimer && " " + config.disclaimer}
          </p>
        )}
      </div>
    </footer>
  );
}

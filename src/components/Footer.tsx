import { siteInfo, linkedSiteKeys, type SiteKey } from "../sites/config.ts";
import { shell, link } from "./styles.ts";

export function Footer({ site }: { site: SiteKey }) {
  const config = siteInfo[site];
  return (
    <footer className="site-footer">
      <div className={shell + " py-8 grid gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"}>
        <div>
          <a href="/" className="text-lg font-bold">
            {config.name}
          </a>
          <p className="mt-2 text-sm">{config.description}</p>
          {config.aboutPath && (
            <a className={link + " mt-3 block text-sm"} href={config.aboutPath}>
              このサイトについて
            </a>
          )}
        </div>
        <nav
          aria-label="姉妹サイト"
          className="grid grid-cols-2 content-start justify-items-start gap-x-3 gap-y-2 text-sm lg:grid-cols-3"
        >
          <p className="col-span-full font-semibold">3冊シリーズ</p>
          {linkedSiteKeys
            .filter((s) => s !== site)
            .map((s) => (
              <a
                key={s}
                className={link}
                href={"https://" + siteInfo[s].host + "/"}
                target="_blank"
                rel="noopener noreferrer"
              >
                {siteInfo[s].name}
              </a>
            ))}
        </nav>
        {config.aboutPath && (config.affiliate ?? config.enabled) && (
          <p className="md:col-span-2 text-xs border-t border-line pt-4 leading-relaxed opacity-80">
            Amazonのアソシエイトとして、「{config.name}」は適格販売により収入を得ています。
            {config.disclaimer && " " + config.disclaimer}
          </p>
        )}
      </div>
    </footer>
  );
}

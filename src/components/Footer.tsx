import { siteInfo, siteKeys, type SiteKey } from "../staging/model.ts";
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
          {site !== "hub" && (
            <a
              className={link + " mt-3 block text-sm"}
              href={site === "nayami" ? "/about.html" : "/about/"}
            >
              このサイトについて
            </a>
          )}
        </div>
        <nav aria-label="姉妹サイト" className="flex flex-col gap-2 text-sm">
          <p className="font-semibold">3冊シリーズ</p>
          {site !== "hub" && (
            <a href="https://3satsu.com/" className={link}>
              3冊シリーズの入口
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
        {site !== "hub" && (
          <p className="sm:col-span-2 text-xs border-t border-line pt-4 leading-relaxed opacity-80">
            Amazonのアソシエイトとして、「{config.name}」は適格販売により収入を得ています。
            {site === "nayami" ? " 専門的な相談や治療を代替するものではありません。" : ""}
          </p>
        )}
      </div>
    </footer>
  );
}

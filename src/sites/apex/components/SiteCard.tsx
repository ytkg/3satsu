import { siteInfo } from "../../config.ts";
import type { SiteId } from "../../../../scripts/snapshot-types.ts";
export function SiteCard({ s, counts }: { s: SiteId; counts: { themes: number; books: number } }) {
  return (
    <a
      href={"https://" + siteInfo[s].host + "/"}
      className={"apex-card apex-" + s + " ui-card ui-card-spacious hover:underline"}
    >
      <img src={"/icons/" + s + ".png"} alt="" width="48" height="48" className="mb-4" />
      <p className="text-xs tracking-wide opacity-70">{siteInfo[s].label}</p>
      <h2 className="mt-3 text-2xl font-bold">{siteInfo[s].name}</h2>
      <p className="mt-4 leading-relaxed">{siteInfo[s].description}</p>
      <p className="mt-6 text-xs opacity-70">
        {counts.themes}テーマ・{counts.books}冊
      </p>
      <p className="mt-4 font-bold text-accent">探す →</p>
    </a>
  );
}

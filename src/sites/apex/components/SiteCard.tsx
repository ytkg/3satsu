import { siteInfo } from "../../config.ts";
import type { SiteId } from "../../../../scripts/snapshot-types.ts";
export function SiteCard({ s, counts }: { s: SiteId; counts: { themes: number; books: number } }) {
  const info = siteInfo[s];
  return (
    <a
      href={"https://" + info.host + "/"}
      className={"apex-card apex-" + s + " editorial-row apex-entry card-link"}
    >
      <img src={"/icons/" + s + ".png"} alt="" width="48" height="48" className="apex-icon" />
      <div>
        <h2 className="item-title apex-name card-link-title">{info.name}</h2>
        <p className="editorial-copy mt-1">{info.description}</p>
        <p className="editorial-meta mt-1">
          {counts.themes}テーマ・{counts.books}冊
        </p>
      </div>
      <span aria-hidden="true" className="apex-arrow">
        →
      </span>
    </a>
  );
}

import { siteInfo, type SiteData } from "../../lib/model.ts";
import { heading, sectionHeading } from "../../components/styles.ts";

export function About({ data }: { data: SiteData }) {
  return (
    <article className="max-w-3xl space-y-5 leading-relaxed">
      <h1 className={heading}>このサイトについて</h1>
      <p>{siteInfo[data.site].description}</p>
      <h2 className={sectionHeading}>選書について</h2>
      <p>3冊は順位ではなく、それぞれ違う視点から本と出会うための組み合わせです。</p>
      <h2 className={sectionHeading}>書誌・書影について</h2>
      <p>
        書誌情報と書影は版元ドットコムまたは出版社の公開情報を確認し、利用条件に従って掲載しています。書影は加工せず、書名・著者・発行元を併記しています。定価や書誌情報は確認時点のものです。
      </p>
      <h2 className={sectionHeading}>アフィリエイトについて</h2>
      <p>
        Amazonへの紹介リンクを掲載しています。リンクを経由して商品を購入されると、紹介料を受け取る場合があります。
      </p>
    </article>
  );
}

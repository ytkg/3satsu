import { type SiteData } from "../../../lib/model.ts";
import { siteInfo, linkedSiteKeys } from "../../config.ts";
import { heading, sectionHeading, link } from "../../../components/styles.ts";

export function About({ data }: { data: SiteData }) {
  return (
    <article className="max-w-3xl space-y-5 leading-relaxed">
      <h1 className={heading}>このサイトについて</h1>
      <p>{siteInfo[data.site].description}</p>
      <h2 className={sectionHeading}>選書について</h2>
      <p>3冊は順位ではなく、それぞれ違う視点から本と出会うための組み合わせです。</p>
      {data.site === "author" && (
        <p>
          作家の作品を初めて読む方へ、入りやすい作品、主要な作品、異なる面を知る作品を組み合わせています。出版社の公開情報をもとにした選書で、読了レビューではありません。
        </p>
      )}
      {data.site === "city" && (
        <p>
          小説の舞台となる土地を、都道府県・市町村・地域ごとに紹介します。作家の出身地や映画のロケ地だけでは選びません。出版社などの公開情報で舞台と書誌を確認した選書で、読了レビューではありません。
        </p>
      )}
      {data.site === "job" && (
        <p>
          職業の実際の仕事や経験を扱うノンフィクションと、その仕事が物語の中心にある小説を紹介します。ジャンルを明記し、小説は創作として楽しめるようにしています。出版社などの公開情報をもとにした選書で、資格や就職を案内するものではありません。
        </p>
      )}
      {data.site === "toi" && (
        <p>
          出版社などの公開情報をもとに、問いごとに異なる視点で考えられる3冊を選び、その理由を添えています。紹介文は読了レビューではありません。
        </p>
      )}
      {data.site === "ehon" && (
        <p>年齢表示は選書の目安であり、すべての子どもに同じ本が合うという意味ではありません。</p>
      )}
      {data.site === "nayami" && (
        <p>
          同じ悩みでも、状況を変えたい日、気持ちを整理したい日、少し休みたい日があります。本は解決を約束するものではありません。危険を感じたり、生活に支障があるときは、身近な人や専門家、公的な相談先に相談してください。
        </p>
      )}
      <h2 className={sectionHeading}>書誌・書影について</h2>
      <p>
        書誌情報と書影は版元ドットコムまたは出版社の公開情報を確認し、利用条件に従って掲載しています。書影は加工せず、書名・著者・発行元を併記しています。定価や書誌情報は確認時点のものです。
      </p>
      {data.site === "toi" && (
        <p>
          一部の書影はGoogle
          Booksから提供される画像を使用しています。書誌情報は不明な項目を省略し、価格・在庫は購入先でご確認ください。
        </p>
      )}
      {data.site === "ehon" && (
        <p>
          書影は各出版社・著作権者に帰属します。表紙以外のイラスト・本文は転載していません。サイトの装飾イラストは独自のものです。掲載定価は確認時点の出版社情報で、実際の販売価格ではありません。
        </p>
      )}
      <h2 className={sectionHeading}>アフィリエイトについて</h2>
      <p>
        {(siteInfo[data.site].affiliate ?? siteInfo[data.site].enabled)
          ? "Amazonへの紹介リンクを掲載しています。リンクを経由して商品を購入されると、紹介料を受け取る場合があります。"
          : "掲載中のAmazonリンクには紹介料が発生しません。"}
      </p>
      {data.site === "nayami" && (
        <p>選書は紹介料と切り離して行います。専門的な相談や治療を代替するものではありません。</p>
      )}
      <h2 className={sectionHeading}>姉妹サイト</h2>
      <ul className="space-y-3">
        {linkedSiteKeys
          .filter((site) => site !== data.site)
          .map((site) => (
            <li key={site}>
              <a
                className={link}
                href={"https://" + siteInfo[site].host + "/"}
                target="_blank"
                rel="noopener noreferrer"
              >
                {siteInfo[site].name}
              </a>
              <p className="text-sm mt-1">{siteInfo[site].description}</p>
            </li>
          ))}
      </ul>
    </article>
  );
}

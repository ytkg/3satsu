import type { SiteData } from "../../lib/model.ts";
import { Discovery } from "../../components/Discovery.tsx";
import { IllustratedHero } from "../../components/IllustratedHero.tsx";
import { ThemeList } from "../../components/ThemeList.tsx";
export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <IllustratedHero
        title={
          <>
            きょう読む絵本を、
            <br />
            いっしょに選ぼう。
          </>
        }
        description={
          <>
            ねるまえ。おでかけのまえ。
            <br />
            ちょっと泣きたい日。
            <br />
            その子の今日に寄り添う絵本を、3冊ずつ。
          </>
        }
        action="絵本を探す"
        caption="いっしょに、ページをめくる時間。"
      />
      <Discovery data={data} title="たとえば、こんなテーマ" randomLabel="ランダムなテーマ" />
      <ThemeList data={data} title="どんな絵本を探している？" />
    </>
  );
}

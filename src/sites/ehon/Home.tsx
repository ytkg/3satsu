import type { SiteData } from "../../lib/model.ts";
import { IllustratedHero } from "../../components/IllustratedHero.tsx";
import { ThemeList } from "../../components/ThemeList.tsx";
export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <IllustratedHero
        label="えほんの選書室"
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
      <ThemeList data={data} title="どんな絵本を探している？" />
    </>
  );
}

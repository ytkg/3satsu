import { IllustratedHero } from "../../../components/IllustratedHero.tsx";
import { FeaturedQuestion } from "../components/FeaturedQuestion.tsx";
import { RecentQuestions } from "../components/RecentQuestions.tsx";
import { Discovery } from "../../../components/Discovery.tsx";
import { ThemeList } from "../../../components/ThemeList.tsx";
import { Browse } from "../components/Browse.tsx";
import type { SiteData } from "../../../lib/model.ts";

export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <IllustratedHero
        title={
          <>
            ふとした問いから、
            <br />
            まだ知らない本へ。
          </>
        }
        description={
          <>
            すぐに答えを出さなくてもいい。
            <br />
            ひとつの問いを、角度の違う3冊から考える。
          </>
        }
        action="問いを探す"
      />
      <FeaturedQuestion data={data} />
      <RecentQuestions data={data} />
      <Discovery data={data} title="たとえば、こんな問い" randomLabel="ランダムな問い" />
      <ThemeList data={data} title="問いを探す" />
      <Browse data={data} />
    </>
  );
}

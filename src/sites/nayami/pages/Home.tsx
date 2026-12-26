import { Discovery } from "../../../components/Discovery.tsx";
import { IllustratedHero } from "../../../components/IllustratedHero.tsx";
import { GoalChoice } from "../components/GoalChoice.tsx";
import { ThemeList } from "../../../components/ThemeList.tsx";
import type { SiteData } from "../../../lib/model.ts";

export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <IllustratedHero
        title={
          <>
            答えのない日にも、
            <br />
            開ける本がある。
          </>
        }
        description={
          <>
            今の悩みから、今の気持ちに合う3冊を。
            <br />
            ひとりで抱える日にも、本を選ぶ時間を。
          </>
        }
        action="悩みから本を探す"
      />
      <Discovery data={data} title="たとえば、こんな悩み" randomLabel="ランダムな悩み" />
      <ThemeList
        data={data}
        title="今、どんなことで悩んでいますか。"
        renderGoal={(value, index) => <GoalChoice value={value} index={index} filter />}
      />
    </>
  );
}

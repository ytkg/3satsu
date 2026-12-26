import type { SiteData } from "../../lib/model.ts";
import { IllustratedHero } from "../../components/IllustratedHero.tsx";
import { GoalChoice } from "./components/GoalChoice.tsx";
import { ThemeList } from "../../components/ThemeList.tsx";
export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <IllustratedHero
        label="A SMALL LIBRARY FOR YOURSELF"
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
      <ThemeList
        data={data}
        title="今、どんなことで悩んでいますか。"
        renderGoal={(value, index) => <GoalChoice value={value} index={index} filter />}
      />
    </>
  );
}

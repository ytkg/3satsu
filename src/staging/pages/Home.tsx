import { type SiteData } from "../model.ts";
import { heading, button } from "../../components/styles.ts";
import { ThemeList } from "../../components/ThemeList.tsx";
import { ToiHome } from "../../components/ToiHome.tsx";

export function Home({ data }: { data: SiteData }) {
  if (data.site === "toi") return <ToiHome data={data} />;
  const ehon = data.site === "ehon";
  return (
    <>
      <section className="grid gap-8 md:grid-cols-2 items-center pb-8 border-b border-line">
        <div>
          <p className="text-xs font-semibold tracking-widest text-accent">
            {ehon ? "えほんの選書室" : "A SMALL LIBRARY FOR YOURSELF"}
          </p>
          <h1 className={heading + " mt-4 leading-relaxed"}>
            {ehon ? (
              <>
                きょう読む絵本を、
                <br />
                いっしょに選ぼう。
              </>
            ) : (
              <>
                答えのない日にも、
                <br />
                開ける本がある。
              </>
            )}
          </h1>
          <p className="mt-5 leading-relaxed">
            {ehon ? (
              <>
                ねるまえ。おでかけのまえ。
                <br />
                ちょっと泣きたい日。
                <br />
                その子の今日に寄り添う絵本を、3冊ずつ。
              </>
            ) : (
              <>
                今の悩みから、今の気持ちに合う3冊を。
                <br />
                ひとりで抱える日にも、本を選ぶ時間を。
              </>
            )}
          </p>
          <a href="#find" className={button + " mt-5"}>
            {ehon ? "絵本を探す" : "悩みから本を探す"} ↓
          </a>
        </div>
        <div className="text-center">
          <img
            className="mx-auto w-full max-w-md object-contain max-h-72"
            src="/assets/hero.svg"
            alt=""
          />
          {ehon && <p className="text-xs mt-2 opacity-75">いっしょに、ページをめくる時間。</p>}
        </div>
      </section>
      <ThemeList
        data={data}
        title={ehon ? "どんな絵本を探している？" : "今、どんなことで悩んでいますか。"}
      />
    </>
  );
}

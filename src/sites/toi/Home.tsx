import type { SiteData } from "../../lib/model.ts";
import { sectionHeading, link } from "../../components/styles.ts";
import { FeaturedQuestion } from "./components/FeaturedQuestion.tsx";
import { RecentQuestions } from "./components/RecentQuestions.tsx";
import { Discovery } from "../../components/Discovery.tsx";
import { ThemeList } from "../../components/ThemeList.tsx";
import { Browse } from "./components/Browse.tsx";
export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <p className="text-sm text-accent mb-5">ふと立ち止まった問いに、角度の違う本を3冊。</p>
      <FeaturedQuestion data={data} />
      <RecentQuestions data={data} />
      <Discovery data={data} title="たとえば、こんな問い" randomLabel="ランダムな問い" />
      <ThemeList data={data} title="問いを探す" />
      <Browse data={data} />
      <section className="mt-10" id="about">
        <h2 className={sectionHeading}>このサイトについて</h2>
        <p className="mt-3 leading-relaxed">
          すぐに答えを出さなくてもいい問いを、角度の違う3冊から考えるための選書帖です。
        </p>
        <a className={link + " mt-3 inline-block"} href="/about/">
          詳しく見る →
        </a>
        <p className="text-sm mt-4 opacity-75">
          {data.themes.length}テーマ ・ {data.books.length}冊
        </p>
      </section>
    </>
  );
}

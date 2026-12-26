import type { SiteData } from "../../lib/model.ts";
import { FeaturedQuestion } from "./components/FeaturedQuestion.tsx";
import { RecentQuestions } from "./components/RecentQuestions.tsx";
import { Discovery } from "../../components/Discovery.tsx";
import { ThemeList } from "../../components/ThemeList.tsx";
import { Browse } from "./components/Browse.tsx";
export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <p className="editorial-meta mb-5">ふと立ち止まった問いに、角度の違う本を3冊。</p>
      <FeaturedQuestion data={data} />
      <RecentQuestions data={data} />
      <Discovery data={data} title="たとえば、こんな問い" randomLabel="ランダムな問い" />
      <ThemeList data={data} title="問いを探す" />
      <Browse data={data} />
    </>
  );
}

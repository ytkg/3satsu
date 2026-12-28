import { IllustratedHero } from "../../../components/IllustratedHero.tsx";
import { ThemeList } from "../../../components/ThemeList.tsx";
import type { SiteData } from "../../../lib/model.ts";

export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <IllustratedHero
        title={
          <>
            物語を読んでから、
            <br />
            街を歩く。
          </>
        }
        description={
          <>
            行ったことのある街も、まだ知らない街も。
            <br />
            そこを舞台にした小説を、3冊ずつ。
          </>
        }
        action="街を探す"
      />
      <ThemeList data={data} title="物語の舞台を探す" />
    </>
  );
}

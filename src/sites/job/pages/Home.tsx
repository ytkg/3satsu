import { IllustratedHero } from "../../../components/IllustratedHero.tsx";
import { ThemeList } from "../../../components/ThemeList.tsx";
import type { SiteData } from "../../../lib/model.ts";

export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <IllustratedHero
        title={
          <>
            知らない仕事が、
            <br />
            少し身近になる。
          </>
        }
        description={
          <>
            働く人の実話と、仕事を描いた物語。
            <br />
            その職業の内側に触れられる本を、3冊ずつ。
          </>
        }
        action="仕事を探す"
      />
      <ThemeList data={data} title="職業から本を探す" />
    </>
  );
}

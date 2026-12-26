import { IllustratedHero } from "../../../components/IllustratedHero.tsx";
import { ThemeList } from "../../../components/ThemeList.tsx";
import type { SiteData } from "../../../lib/model.ts";

export function Home({ data }: { data: SiteData }) {
  return (
    <>
      <IllustratedHero
        title={
          <>
            気になる作家、
            <br />
            何から読もう。
          </>
        }
        description={
          <>
            名前は知っているけれど、まだ読んだことがない。
            <br />
            そんな作家との出会いを、3冊の本から。
          </>
        }
        action="作家を探す"
      />
      <ThemeList data={data} title="作家を探す" />
    </>
  );
}

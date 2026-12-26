import type { SiteData } from "../../../lib/model.ts";
import { heading } from "../../../components/styles.ts";
import { ThemeList } from "../../../components/ThemeList.tsx";

export function Authors({ data }: { data: SiteData }) {
  return (
    <>
      <h1 className={heading}>作家の一覧</h1>
      <ThemeList data={data} />
    </>
  );
}

import { ThemeDetail as Detail } from "../../shared/pages/ThemeDetail.tsx";
import { GoalPicker } from "../components/GoalPicker.tsx";
import type { SiteData, Theme } from "../../../lib/model.ts";

export function ThemeDetail({ data, theme }: { data: SiteData; theme: Theme }) {
  return <Detail data={data} theme={theme} goalPicker={<GoalPicker theme={theme} />} />;
}

import type { SiteData, Theme } from "../../lib/model.ts";
import { ThemeDetail as Detail } from "../shared/ThemeDetail.tsx";
import { GoalPicker } from "./components/GoalPicker.tsx";
export function ThemeDetail({ data, theme }: { data: SiteData; theme: Theme }) {
  return <Detail data={data} theme={theme} goalPicker={<GoalPicker theme={theme} />} />;
}

import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { SiteStatsCard } from "./SiteStatsCard.tsx";

test.each([
  ["toi", 3, 9, "33.3%"],
  ["ehon", 5, 6, "83.3%"],
  ["nayami", 4, 9, "44.4%"],
  ["author", 3, 3, "100.0%"],
] as const)("shows the unique ISBN rate for %s", (site, books, slots, rate) => {
  const html = renderToStaticMarkup(
    <SiteStatsCard
      stats={{ site, themes: 1, books, slots, publishers: [], progress: [], updated: "" }}
    />,
  );
  expect(html).toContain("書籍のユニーク率");
  expect(html).toContain(rate);
  expect(html).toContain(books + " ISBN ÷ " + slots + " 選書枠");
  const hasUniqueGoal = site === "ehon" || site === "nayami";
  expect(html.includes("目標 70%")).toBe(hasUniqueGoal);
  expect(html.includes("dashboard-goal-bar")).toBe(hasUniqueGoal);
});

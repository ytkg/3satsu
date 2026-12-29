import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { SiteStatsCard } from "./SiteStatsCard.tsx";

test.each([
  ["toi", 3, 9, "33.3%"],
  ["ehon", 5, 6, "83.3%"],
  ["nayami", 4, 9, "44.4%"],
  ["author", 3, 3, "100.0%"],
  ["city", 9, 9, "100.0%"],
  ["job", 6, 9, "66.7%"],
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

test("街の地域追加目標と出版社を表示し、ユニーク率目標は表示しない", () => {
  const html = renderToStaticMarkup(
    <SiteStatsCard
      stats={{
        site: "city",
        themes: 3,
        books: 9,
        slots: 9,
        publishers: [{ publisher: "新潮社", count: 9 }],
        progress: [{ label: "地域追加", count: 3, total: 100, unit: "地域" }],
        updated: "2026-12-28",
      }}
    />,
  );
  expect(html).toContain("地域");
  expect(html).toContain("出版社の内訳（1社）");
  expect(html).toContain("新潮社");
  expect(html).toContain("地域追加");
  expect(html).toContain("3 / 100");
  expect(html).not.toContain("目標 70%");
  expect(html).not.toContain("テーマ追加");
});

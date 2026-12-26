import { expect, test } from "vitest";
import { filterCards, type FilterRow } from "./filter.ts";
import { normalizeSearch } from "./search.ts";

const rows: FilterRow<number>[] = [
  {
    card: 1,
    search: normalizeSearch("仕事 休息"),
    fields: { category: ["仕事"], subcategory: ["転職"], goal: ["rest", "change"] },
  },
  {
    card: 2,
    search: normalizeSearch("仕事 考え方"),
    fields: { category: ["仕事"], subcategory: ["転職"], goal: ["understand"] },
  },
  {
    card: 3,
    search: normalizeSearch("家族 休息"),
    fields: { category: ["家族"], subcategory: ["介護"], goal: ["rest"] },
  },
];
test("category counts ignore dependent subcategory but respect search and goal", () => {
  const filters = [
    { field: "category", value: "仕事" },
    { field: "subcategory", value: "転職" },
    { field: "goal", value: "rest" },
  ];
  const { visible, counts } = filterCards(rows, filters, "");
  expect(visible).toEqual([1]);
  expect([...counts.get("category")!]).toEqual([
    ["", 2],
    ["仕事", 1],
    ["家族", 1],
  ]);
  expect(counts.get("goal")?.get("understand")).toBe(1);
  expect(filterCards(rows, filters, "休息 仕事").visible).toEqual([1]);
});
test("multi-valued age and tag filters return counts without duplicates", () => {
  const input = [
    { card: 1, search: "ネコ", fields: { age: ["0〜1歳", "2〜3歳"], tag: ["猫", "遊び"] } },
    { card: 2, search: "ネコ", fields: { age: ["2〜3歳"], tag: ["猫"] } },
  ];
  const { visible, counts } = filterCards(
    input,
    [
      { field: "age", value: "2〜3歳" },
      { field: "tag", value: "猫" },
    ],
    "ねこ",
  );
  expect(visible).toEqual([1, 2]);
  expect(counts.get("age")?.get("2〜3歳")).toBe(2);
  expect(counts.get("tag")?.get("遊び")).toBe(1);
});

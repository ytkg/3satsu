import { goals } from "../../../lib/model.ts";

const goalsCopy: Record<string, string> = {
  change: "行動のヒントを見つける",
  understand: "考え方や見方を広げる",
  rest: "物語や日々の言葉にふれる",
};
export function GoalChoice({
  value,
  index,
  filter = false,
  active = false,
}: {
  value: string;
  index: number;
  filter?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className="ui-card goal-choice text-left"
      aria-pressed={active}
      {...(filter
        ? { "data-filter-button": "goal", "data-filter-value": value }
        : { "data-goal-choice": value })}
    >
      <span className="text-xs text-accent font-bold">0{index + 1}</span>
      <strong className="block mt-2">{goals[value]}</strong>
      <span className="text-sm opacity-80 block mt-1">{goalsCopy[value]}</span>
    </button>
  );
}

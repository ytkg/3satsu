import { GoalChoice } from "./GoalChoice.tsx";
import type { Theme } from "../../../lib/model.ts";

export function GoalPicker({ theme }: { theme: Theme }) {
  if (theme.sets.length <= 1) return null;
  return (
    <section className="mb-6">
      <h2 className="mb-3 font-semibold">今、この悩みとどう向き合いたいですか。</h2>
      <fieldset className="grid gap-3 sm:grid-cols-3" aria-label="読書の目的">
        {theme.sets.map((s, i) => (
          <GoalChoice key={s.goal} value={s.goal!} index={i} active={i === 0} />
        ))}
      </fieldset>
    </section>
  );
}

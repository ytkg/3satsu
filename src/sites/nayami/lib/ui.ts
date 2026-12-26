// A worry's goal picks one panel; without JavaScript, all published sets remain readable.
const goalChoices = [...document.querySelectorAll<HTMLButtonElement>("[data-goal-choice]")];
const goalPanels = [...document.querySelectorAll<HTMLElement>("[data-goal-panel]")];
if (goalChoices.length && goalPanels.length) {
  function selectGoal(value: string, updateHash = false) {
    const selected = goalChoices.find((b) => b.dataset.goalChoice === value) ?? goalChoices[0];
    for (const b of goalChoices) b.setAttribute("aria-pressed", String(b === selected));
    for (const p of goalPanels) p.hidden = p.dataset.goalPanel !== selected.dataset.goalChoice;
    if (updateHash)
      history.replaceState(
        null,
        "",
        location.pathname + location.search + "#" + selected.dataset.goalChoice,
      );
  }
  for (const b of goalChoices)
    b.addEventListener("click", () => selectGoal(b.dataset.goalChoice ?? "", true));
  const goalFromUrl = () =>
    location.hash.slice(1) || new URLSearchParams(location.search).get("goal") || "";
  window.addEventListener("hashchange", () => selectGoal(goalFromUrl()));
  selectGoal(goalFromUrl());
}

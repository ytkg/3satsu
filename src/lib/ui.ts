const normalize = (v: string) => v.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
const filterRoot = document.querySelector<HTMLElement>("[data-filter-root]");
if (filterRoot) {
  const cards = [...filterRoot.querySelectorAll<HTMLElement>("[data-filter-card]")];
  const input = filterRoot.querySelector<HTMLInputElement>("[data-query]");
  const filters = [...filterRoot.querySelectorAll<HTMLSelectElement>("[data-filter]")];
  const filterButtons = [...filterRoot.querySelectorAll<HTMLButtonElement>("[data-filter-button]")];
  const categoryList = filterRoot.querySelector<HTMLElement>("[data-category-list]");
  const searchResults = filterRoot.querySelector<HTMLElement>("[data-search-results]");
  const childGroups = [
    ...filterRoot.querySelectorAll<HTMLElement>(
      '[data-filter-group="subcategory"], [data-filter-group="tag"]',
    ),
  ];
  const isChild = (field?: string) => field === "subcategory" || field === "tag";
  const count = filterRoot.querySelector<HTMLElement>("[data-count]");
  const more = filterRoot.querySelector<HTMLButtonElement>("[data-more]");
  const empty = filterRoot.querySelector<HTMLElement>("[data-empty]");
  let limit = 24;
  function matches(card: HTMLElement, except?: string) {
    return (
      (!input || normalize(card.dataset.search ?? "").includes(normalize(input.value))) &&
      filters.every(
        (f) =>
          f.dataset.filter === except ||
          (except === "category" && isChild(f.dataset.filter)) ||
          !f.value ||
          (card.getAttribute("data-" + f.dataset.filter) ?? "").split("|").includes(f.value),
      )
    );
  }
  function update() {
    for (const f of filters) {
      for (const o of f.options) {
        const n = cards.filter(
          (c) =>
            matches(c, f.dataset.filter) &&
            (!o.value ||
              (c.getAttribute("data-" + f.dataset.filter) ?? "").split("|").includes(o.value)),
        ).length;
        o.textContent = (o.dataset.label ?? o.value) + " (" + n + ")";
        o.disabled = !!o.value && !n && f.value !== o.value;
        const b = filterButtons.find(
          (b) => b.dataset.filterButton === f.dataset.filter && b.dataset.filterValue === o.value,
        );
        if (b) {
          b.disabled = o.disabled;
          b.setAttribute("aria-pressed", String(f.value === o.value));
          const label = b.querySelector("[data-option-count]");
          if (label) label.textContent = String(n);
          if (isChild(f.dataset.filter)) b.hidden = !!o.value && !n && f.value !== o.value;
        }
      }
    }

    for (const group of childGroups)
      group.hidden = !filters.find((f) => f.dataset.filter === "category")?.value;
    const searching = !!input?.value.trim();
    if (categoryList) categoryList.hidden = searching;
    if (searchResults) searchResults.hidden = !searching;
    const visible = cards.filter((c) => matches(c));
    const set = new Set(visible.slice(0, limit));
    const selectedGoal = filters.find((f) => f.dataset.filter === "goal")?.value;
    cards.forEach((c) => {
      c.hidden = !set.has(c);
      const previews = [...c.querySelectorAll<HTMLElement>("[data-goal-preview]")];
      const chosen =
        previews.find((p) => selectedGoal && p.dataset.goalPreview === selectedGoal) ?? previews[0];
      previews.forEach((p) => (p.hidden = p !== chosen));
      const a = c.querySelector<HTMLAnchorElement>("[data-theme-path]");
      if (a) a.href = (a.dataset.themePath ?? "") + (selectedGoal ? "#" + selectedGoal : "");
    });
    if (count) count.textContent = visible.length + (count.dataset.unit ?? "件");
    if (more) more.hidden = (!!categoryList && !searching) || visible.length <= limit;
    if (empty) empty.hidden = (!!categoryList && !searching) || visible.length !== 0;
  }
  for (const f of filters)
    f.addEventListener("change", () => {
      if (f.dataset.filter === "category") {
        for (const child of filters.filter((s) => isChild(s.dataset.filter))) child.value = "";
      }
      limit = 24;
      update();
    });
  for (const b of filterButtons)
    b.addEventListener("click", () => {
      const f = filters.find((f) => f.dataset.filter === b.dataset.filterButton);
      if (!f) return;
      const val = b.dataset.filterValue ?? "";
      f.value = f.dataset.filter === "goal" && f.value === val ? "" : val;
      f.dispatchEvent(new Event("change"));
    });
  input?.addEventListener("input", () => {
    limit = 24;
    update();
  });
  more?.addEventListener("click", () => {
    limit += 24;
    update();
  });
  update();
}

document.querySelector<HTMLButtonElement>("[data-random]")?.addEventListener("click", () => {
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>("[data-discovery] [data-random-link]"),
  ];
  if (links.length) location.href = links[Math.floor(Math.random() * links.length)].href;
});

// Show three examples from distinct categories on each editorial home.
const discovery = document.querySelector<HTMLElement>("[data-discovery]");
if (discovery) {
  const choices = [...discovery.querySelectorAll<HTMLElement>("[data-discovery-group]")];
  const groups = [...new Set(choices.map((c) => c.dataset.discoveryGroup))];
  for (let i = groups.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [groups[i], groups[j]] = [groups[j], groups[i]];
  }
  const picked = new Set(
    groups.slice(0, 3).map((group) => {
      const available = choices.filter((c) => c.dataset.discoveryGroup === group);
      return available[Math.floor(Math.random() * available.length)];
    }),
  );
  choices.forEach((c) => (c.hidden = !picked.has(c)));
}

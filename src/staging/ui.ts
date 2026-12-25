import {
  favoriteKey as key,
  importFavorites,
  transferFragment,
  validFavorites,
} from "./favorites.ts";
const normalize = (v: string) => v.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
const filterRoot = document.querySelector<HTMLElement>("[data-filter-root]");
if (filterRoot) {
  const cards = [...filterRoot.querySelectorAll<HTMLElement>("[data-filter-card]")];
  const input = filterRoot.querySelector<HTMLInputElement>("[data-query]");
  const filters = [...filterRoot.querySelectorAll<HTMLSelectElement>("[data-filter]")];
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
      }
    }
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
    if (more) more.hidden = visible.length <= limit;
    if (empty) empty.hidden = visible.length !== 0;
  }
  for (const f of filters)
    f.addEventListener("change", () => {
      if (f.dataset.filter === "category") {
        const sub = filters.find((s) => s.dataset.filter === "subcategory");
        if (sub) sub.value = "";
      }
      limit = 24;
      update();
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
function readFavorites(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return validFavorites(v);
  } catch {
    return [];
  }
}
function syncFavorites() {
  const favorites = readFavorites();
  document.querySelectorAll<HTMLButtonElement>("[data-favorite]").forEach((b) => {
    const active = favorites.includes(b.dataset.favorite ?? "");
    b.setAttribute("aria-pressed", String(active));
    b.textContent = active ? "♥ 読みたい本に保存済み" : "♡ 読みたい本";
  });
  document.querySelectorAll<HTMLElement>("[data-favorite-item]").forEach((e) => {
    e.hidden = !favorites.includes(e.dataset.favoriteItem ?? "");
  });
  const status = document.querySelector<HTMLElement>("[data-favorite-status]");
  if (status) status.textContent = favorites.length + "冊";
}
for (const b of document.querySelectorAll<HTMLButtonElement>("[data-favorite]"))
  b.addEventListener("click", () => {
    const id = b.dataset.favorite;
    if (!id) return;
    const current = readFavorites();
    try {
      localStorage.setItem(
        key,
        JSON.stringify(current.includes(id) ? current.filter((x) => x !== id) : [...current, id]),
      );
    } catch {
      return;
    }
    syncFavorites();
  });
syncFavorites();
// Old and new origins cannot read each other's localStorage; the user carries IDs in a URL fragment.
const exportButton = document.querySelector<HTMLAnchorElement>("[data-export-favorites]");
if (exportButton) {
  const ids = readFavorites();
  if (ids.length) {
    exportButton.href = exportButton.href + transferFragment(ids);
    exportButton.hidden = false;
  }
}
const importButton = document.querySelector<HTMLButtonElement>("[data-import-favorites]");
if (importButton) {
  const catalog = new Set(
    [...document.querySelectorAll<HTMLElement>("[data-favorite-item]")].map(
      (e) => e.dataset.favoriteItem!,
    ),
  );
  const incoming = importFavorites(location.hash, catalog);
  if (incoming.length) {
    importButton.hidden = false;
    importButton.textContent = `旧サイトの読みたい本 ${incoming.length}冊を引き継ぐ`;
    importButton.addEventListener("click", () => {
      try {
        localStorage.setItem(key, JSON.stringify([...new Set([...readFavorites(), ...incoming])]));
      } catch {
        importButton.textContent = "このブラウザでは保存できません。再試行してください。";
        return;
      }
      history.replaceState(null, "", location.pathname + location.search);
      importButton.hidden = true;
      syncFavorites();
    });
  }
}
window.addEventListener("storage", syncFavorites);
window.addEventListener("pageshow", syncFavorites);
document.querySelector<HTMLButtonElement>("[data-random]")?.addEventListener("click", () => {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-random-link]")];
  if (links.length) location.href = links[Math.floor(Math.random() * links.length)].href;
});

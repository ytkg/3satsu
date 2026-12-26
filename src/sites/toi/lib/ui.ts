import { favoriteKey as key, importFavorites, readFavorites } from "./favorites.ts";
function syncFavorites() {
  const favorites = readFavorites();
  document.querySelectorAll<HTMLButtonElement>("[data-favorite]").forEach((b) => {
    const active = favorites.includes(b.dataset.favorite ?? "");
    b.setAttribute("aria-pressed", String(active));
    const label = active ? "読みたい本から削除" : "読みたい本に追加";
    b.setAttribute("aria-label", label);
    b.title = label;
    const text = b.querySelector("[data-favorite-label]");
    if (text) text.textContent = label;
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

// The editorial home offers three random questions from distinct categories.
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

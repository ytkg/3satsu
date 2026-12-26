import type { SiteData, Theme } from "../../../lib/model.ts";

export function recommendQuestions(data: SiteData, current: Theme): Theme[] {
  const ownBooks = new Set(current.sets.flatMap((set) => set.picks.map((pick) => pick.legacyId)));
  const candidates = data.themes
    .filter((theme) => theme.id !== current.id)
    .map((theme) => {
      const sharedTags = (theme.tags ?? []).filter((tag) => current.tags?.includes(tag)).length;
      const sharedBook = theme.sets.some((set) =>
        set.picks.some((pick) => ownBooks.has(pick.legacyId)),
      );
      const sameCategory = theme.categoryId === current.categoryId;
      return {
        theme,
        sharedTags,
        sharedBook,
        sameCategory,
        score: sharedTags * 4 + Number(sharedBook) * 2 + Number(sameCategory),
      };
    });
  const relevant = candidates.filter((candidate) => candidate.sharedTags || candidate.sharedBook);
  if (relevant.length < 3) {
    for (const candidate of candidates.filter((candidate) => candidate.sameCategory).slice(0, 4)) {
      if (!relevant.includes(candidate)) relevant.push(candidate);
    }
  }
  relevant.sort((a, b) => b.score - a.score);
  const selected = relevant.slice(0, 3);
  if (selected.length === 3 && selected.every((candidate) => candidate.sameCategory)) {
    const bridge = relevant.find(
      (candidate) => !candidate.sameCategory && (candidate.sharedTags || candidate.sharedBook),
    );
    if (bridge) selected[2] = bridge;
  }
  return selected.map((candidate) => candidate.theme);
}

export function categoryPage(data: SiteData, theme: Theme) {
  const index = data.themes
    .filter((candidate) => candidate.categoryId === theme.categoryId)
    .findIndex((candidate) => candidate.id === theme.id);
  const page = Math.floor(index / 24) + 1;
  return "/questions/categories/" + theme.categoryId + "/" + (page > 1 ? "page/" + page + "/" : "");
}

import { readFavorites, transferFragment } from "../../toi/lib/favorites.ts";
// Old and new origins cannot read each other's localStorage; the user carries IDs in a URL fragment.
const exportButton = document.querySelector<HTMLAnchorElement>("[data-export-favorites]");
if (exportButton) {
  const ids = readFavorites();
  if (ids.length) {
    exportButton.href = exportButton.href + transferFragment(ids);
    exportButton.hidden = false;
  }
}

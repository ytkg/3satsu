/** Fragments never reach HTTP redirects, so old Toi bookmarks need a client-side bridge. */
export function legacyToiPath(fragment: string, categories: string[]): string | undefined {
  if (/^q-[a-z0-9-]+$/.test(fragment) || categories.includes(fragment)) {
    return "/questions/#" + fragment;
  }
  if (
    ["archive", "find-title", "find-index-title", "home-moods-title", "find"].includes(fragment)
  ) {
    return "/#find";
  }
  if (["about", "about-heading"].includes(fragment)) return "/about/";
  if (["editor-lead-title", "home-new-title", "examples-heading"].includes(fragment)) return "/";
}

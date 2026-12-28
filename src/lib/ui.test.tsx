// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Home as NayamiHome } from "../sites/nayami/pages/Home.tsx";
import { ThemeDetail } from "../sites/nayami/pages/ThemeDetail.tsx";
import { Questions } from "../sites/toi/pages/Questions.tsx";
import { Home as ToiHome } from "../sites/toi/pages/Home.tsx";
import { Books } from "../sites/shared/pages/Books.tsx";
import { Home as CityHome } from "../sites/city/pages/Home.tsx";
import { cityData } from "../sites/city/lib/catalog.ts";
import type { Book, SiteData, Theme } from "./model.ts";

const books: Book[] = Array.from({ length: 3 }, (_, i) => ({
  id: "book-" + i,
  isbn: "9784005010110",
  title: "本 " + i,
  author: "著者",
  publisher: "出版社",
  cover: "/covers/" + i + ".jpg",
  credit: "出典",
  source: "https://example.com/book",
  raw: { entry: { title: "本 " + i }, cover: {}, metadata: {} },
}));
const picks = books.map((book) => ({ legacyId: book.id, isbn: book.isbn, reason: "選定理由" }));
function fixture(site: SiteData["site"]): SiteData {
  const themes: Theme[] = Array.from({ length: 30 }, (_, i) => ({
    id: String(i),
    title: (i < 25 ? "カタカナ" : "休息") + " " + i,
    path: (site === "toi" ? "/questions/" : "/themes/") + i + "/",
    category: i < 25 ? "仕事" : "生活",
    categoryId: i < 25 ? "work" : "life",
    subcategory: i < 25 ? "職場" : "休息",
    sets: site === "toi" ? [{ picks }] : [{ goal: i < 25 ? "change" : "rest", picks }],
  }));
  return { site, books, themes, bookById: new Map(books.map((book) => [book.id, book])) };
}
const element = <T extends HTMLElement = HTMLElement>(selector: string) => {
  const result = document.querySelector<T>(selector);
  if (!result) throw Error("Missing element: " + selector);
  return result;
};
const visibleCards = () => [...document.querySelectorAll("[data-filter-card]:not([hidden])")];
const clickFilter = (field: string, value: string) =>
  element<HTMLButtonElement>(
    `[data-filter-button="${field}"][data-filter-value="${value}"]`,
  ).click();
const query = (value: string) => {
  const input = element<HTMLInputElement>("[data-query]");
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
};
let listeners: { type: string; listener: EventListenerOrEventListenerObject }[];
beforeEach(() => {
  vi.resetModules();
  sessionStorage.clear();
  history.replaceState(null, "", "/");
  listeners = [];
  const add = window.addEventListener.bind(window);
  vi.spyOn(window, "addEventListener").mockImplementation((type, listener, options) => {
    listeners.push({ type, listener });
    add(type, listener, options);
  });
});
afterEach(() => {
  for (const { type, listener } of listeners) window.removeEventListener(type, listener);
  document.body.innerHTML = "";
  document.body.className = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("Nayami filters, updates counts, toggles goals and paginates the actual home", async () => {
  const data = fixture("nayami");
  data.themes[0].sets.push({ goal: "rest", picks });
  document.body.innerHTML = renderToStaticMarkup(<NayamiHome data={data} />);
  await import("./ui.ts");
  expect(visibleCards()).toHaveLength(24);
  expect(element("[data-count]").textContent).toBe("30テーマ");
  expect(element("[data-more]").hidden).toBe(false);
  element("[data-more]").click();
  expect(visibleCards()).toHaveLength(30);

  clickFilter("category", "仕事");
  expect(element("[data-filter-group=subcategory]").hidden).toBe(false);
  expect(
    element("[data-filter-button=category][data-filter-value=仕事]").getAttribute("aria-pressed"),
  ).toBe("true");
  expect(element("[data-count]").textContent).toBe("25テーマ");
  clickFilter("subcategory", "職場");
  expect(element<HTMLSelectElement>("[data-filter=subcategory]").value).toBe("職場");
  clickFilter("category", "生活");
  expect(element<HTMLSelectElement>("[data-filter=subcategory]").value).toBe("");
  expect(visibleCards()).toHaveLength(5);

  clickFilter("category", "仕事");
  clickFilter("goal", "rest");
  expect(visibleCards()).toHaveLength(1);
  expect(element("[data-filter-card]:not([hidden]) [data-goal-preview=rest]").hidden).toBe(false);
  expect(element("[data-filter-card]:not([hidden]) [data-goal-caption]").textContent).toBe(
    "少し休みたい",
  );
  expect(
    element<HTMLAnchorElement>("[data-filter-card]:not([hidden]) [data-theme-path]").getAttribute(
      "href",
    ),
  ).toBe("/themes/0/#rest");
  clickFilter("goal", "rest");
  expect(element<HTMLSelectElement>("[data-filter=goal]").value).toBe("");

  query("かたかな");
  expect(element("[data-count]").textContent).toBe("25テーマ");
  query("見つからない");
  expect(visibleCards()).toHaveLength(0);
  expect(element("[data-empty]").hidden).toBe(false);
  element("[data-clear]").click();
  expect(element<HTMLInputElement>("[data-query]").value).toBe("");
  expect(element("[data-empty]").hidden).toBe(true);
  expect(visibleCards()).toHaveLength(24);
  expect(document.activeElement).toBe(element("[data-query]"));
  expect(
    new Set(
      [...document.querySelectorAll<HTMLElement>("[data-discovery-group]:not([hidden])")].map(
        (el) => el.dataset.discoveryGroup,
      ),
    ).size,
  ).toBe(2);
});

test("Toi archive switches between category navigation and search", async () => {
  const data = fixture("toi");
  history.replaceState(null, "", "/questions/");
  document.body.innerHTML = renderToStaticMarkup(
    <Questions data={data} themes={data.themes} title="問いを探す" />,
  );
  await import("./ui.ts");
  expect(element("[data-category-list]").hidden).toBe(false);
  expect(element("[data-search-results]").hidden).toBe(true);
  query("休息");
  expect(element("[data-category-list]").hidden).toBe(true);
  expect(element("[data-search-results]").hidden).toBe(false);
  expect(visibleCards()).toHaveLength(5);
  const link = element("[data-filter-card]:not([hidden]) a");
  link.addEventListener("click", (event) => event.preventDefault());
  link.click();
  expect(sessionStorage.getItem("3satsu:question-filter")).toBe("休息");
  element("[data-clear]").click();
  expect(sessionStorage.getItem("3satsu:question-filter")).toBeNull();
  expect(element("[data-category-list]").hidden).toBe(false);
});

test("book-list back links reveal the correct item even past the initial 24 results", async () => {
  const data = fixture("toi");
  data.books = Array.from({ length: 30 }, (_, i) => ({
    ...books[0],
    id: String(i),
    title: "本 " + String(i).padStart(2, "0"),
  }));
  history.replaceState(null, "", "/books/#book-29");
  sessionStorage.setItem("3satsu:book-filter", "存在しない");
  document.body.innerHTML = renderToStaticMarkup(<Books data={data} />);
  const scroll = vi.spyOn(HTMLElement.prototype, "scrollIntoView").mockImplementation(() => {});
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  await import("./ui.ts");
  expect(element("#book-29").hidden).toBe(false);
  expect(sessionStorage.getItem("3satsu:book-filter")).toBeNull();
  expect(scroll).toHaveBeenCalledWith({ block: "center" });
});

test("Nayami detail restores the URL goal and keeps the selected panel on hash changes", async () => {
  const data = fixture("nayami");
  const theme = data.themes[0];
  theme.sets.push({ goal: "rest", picks });
  history.replaceState(null, "", "/themes/0/?goal=rest");
  document.body.innerHTML = renderToStaticMarkup(<ThemeDetail data={data} theme={theme} />);
  await import("../sites/nayami/lib/ui.ts");
  expect(element("[data-goal-panel=rest]").hidden).toBe(false);
  expect(element("[data-goal-panel=change]").hidden).toBe(true);
  element("[data-goal-choice=change]").click();
  expect(location.hash).toBe("#change");
  expect(element("[data-goal-choice=change]").getAttribute("aria-pressed")).toBe("true");
  expect(element("[data-goal-panel=change]").hidden).toBe(false);
  history.replaceState(null, "", "/themes/0/#unknown");
  window.dispatchEvent(new Event("hashchange"));
  expect(element("[data-goal-panel=change]").hidden).toBe(false);
});

test("legacy category and question anchors still land on the appropriate archive page", async () => {
  const data = fixture("toi");
  history.replaceState(null, "", "/questions/#work");
  document.body.innerHTML = renderToStaticMarkup(
    <Questions data={data} themes={data.themes} title="問いを探す" />,
  );
  const replace = vi.spyOn(location, "replace").mockImplementation(() => {});
  await import("./ui.ts");
  expect(replace).toHaveBeenLastCalledWith(
    new URL("/questions/categories/work/", location.href).href,
  );
  history.replaceState(null, "", "/questions/#q-29");
  window.dispatchEvent(new Event("hashchange"));
  expect(replace).toHaveBeenLastCalledWith("/questions/categories/life/#q-29");
});

test.each(["work", "q-29"])(
  "old home anchor #%s is redirected without changing the new home filters",
  async (hash) => {
    const data = fixture("toi");
    history.replaceState(null, "", "/#" + hash);
    document.body.className = "site-toi";
    document.body.innerHTML = renderToStaticMarkup(<ToiHome data={data} />);
    const replace = vi.spyOn(location, "replace").mockImplementation(() => {});
    await import("./ui.ts");
    expect(replace).toHaveBeenCalledWith("/questions/#" + hash);
  },
);

test("random discovery opens one of the published themes", async () => {
  const data = fixture("nayami");
  document.body.innerHTML = renderToStaticMarkup(<NayamiHome data={data} />);
  const destinations = [...document.querySelectorAll<HTMLAnchorElement>("[data-random-link]")].map(
    (link) => link.href,
  );
  const navigate = vi.spyOn(location, "href", "set").mockImplementation(() => {});
  await import("./ui.ts");
  vi.spyOn(Math, "random").mockReturnValue(0.99);
  element("[data-random]").click();
  expect(navigate).toHaveBeenCalledWith(destinations.at(-1));
});

test("book links still reveal the target when browser storage is unavailable", async () => {
  const data = fixture("toi");
  history.replaceState(null, "", "/books/#book-book-2");
  const getItem = vi.fn(() => {
    throw new DOMException("Storage blocked", "SecurityError");
  });
  vi.stubGlobal("sessionStorage", { getItem });
  document.body.innerHTML = renderToStaticMarkup(<Books data={data} />);
  const scroll = vi.spyOn(HTMLElement.prototype, "scrollIntoView").mockImplementation(() => {});
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  await import("./ui.ts");
  expect(getItem).toHaveBeenCalledWith("3satsu:book-filter");
  expect(element("#book-book-2").hidden).toBe(false);
  expect(scroll).toHaveBeenCalledWith({ block: "center" });
});

test("city home lets the reader select a prefecture then its region and find books by their stage", async () => {
  const data = cityData();
  document.body.innerHTML = renderToStaticMarkup(<CityHome data={data} />);
  await import("./ui.ts");
  expect(visibleCards()).toHaveLength(Math.min(24, data.themes.length));
  const more = element<HTMLButtonElement>("[data-more]");
  for (let shown = 24; shown < data.themes.length; shown += 24) {
    expect(more.hidden).toBe(false);
    more.click();
    expect(visibleCards()).toHaveLength(Math.min(shown + 24, data.themes.length));
  }
  expect(more.hidden).toBe(true);
  expect(element("[data-filter-group=subcategory]").hidden).toBe(true);
  clickFilter("category", "静岡県");
  expect(element("[data-filter-group=subcategory]").hidden).toBe(false);
  expect(visibleCards()).toHaveLength(
    data.themes.filter((theme) => theme.category === "静岡県").length,
  );
  expect(element("[data-filter-button=subcategory][data-filter-value=京都市]").hidden).toBe(true);
  clickFilter("subcategory", "伊豆・天城");
  expect(visibleCards()[0].querySelector("[data-theme-path]")?.getAttribute("href")).toBe(
    "/cities/izu-amagi/",
  );
  clickFilter("category", "北海道");
  expect(element<HTMLSelectElement>("[data-filter=subcategory]").value).toBe("");
  clickFilter("category", "");
  query("函館");
  expect(
    visibleCards().map((card) => card.querySelector("[data-theme-path]")?.getAttribute("href")),
  ).toContain("/cities/hokkaido/");
});

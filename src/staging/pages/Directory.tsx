import { heading, button } from "../../components/styles.ts";

export function Directory({
  title,
  items,
}: {
  title: string;
  items: { label: string; href: string; count?: number }[];
}) {
  return (
    <>
      <h1 className={heading}>{title}</h1>
      <section data-filter-root className="mt-5">
        <label className="block text-sm font-semibold">
          キーワード
          <input
            type="search"
            data-query
            placeholder="名前・タグ"
            className="ui-control block w-full sm:max-w-md mt-1 font-normal"
          />
        </label>
        <p data-count className="my-3" aria-live="polite">
          {items.length}件
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => (
            <li key={i.href} data-filter-card data-search={i.label}>
              <a href={i.href} className="ui-card block font-semibold hover:underline">
                {i.label}
                {typeof i.count === "number" && (
                  <span className="ml-2 font-normal text-xs opacity-70">{i.count}件</span>
                )}
              </a>
            </li>
          ))}
        </ul>
        <p data-empty hidden className="my-5">
          見つかりませんでした。
        </p>
        <button data-more hidden type="button" className={button + " mx-auto mt-5 block"}>
          もっと見る
        </button>
      </section>
    </>
  );
}

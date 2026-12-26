import { link } from "./styles.ts";

export function Breadcrumb({
  parent,
  title,
}: {
  parent: readonly [string, string];
  title: string;
}) {
  return (
    <nav aria-label="パンくずリスト" className="flex flex-wrap items-center gap-2 text-sm mb-4">
      <a className={link} href="/">
        ホーム
      </a>
      <span aria-hidden="true">›</span>
      <a className={link} href={parent[1]}>
        {parent[0]}
      </a>
      <span aria-hidden="true" className="hidden sm:inline">
        ›
      </span>
      <span aria-current="page" className="sr-only sm:not-sr-only">
        {title}
      </span>
    </nav>
  );
}

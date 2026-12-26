import type { Site } from "../../data.ts";
export function Header({ site, themePath }: { site: Site; themePath: string }) {
  return (
    <header className="header mast">
      <a className="brand" href="/">
        {site.name}
      </a>
      <nav aria-label="メインメニュー">
        <a href={themePath}>テーマ</a>
        <a href="/#books">本の一覧</a>
      </nav>
    </header>
  );
}

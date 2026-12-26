import { link } from "./styles.ts";

export function SearchClear({ className = "" }: { className?: string }) {
  return (
    <button type="button" data-clear hidden className={link + " text-sm self-start " + className}>
      検索をクリア
    </button>
  );
}

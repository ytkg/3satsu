import { button } from "./styles.ts";

export function ListFeedback({ emptyMessage }: { emptyMessage: string }) {
  return (
    <>
      <p data-empty hidden className="py-8 text-center">
        {emptyMessage}
      </p>
      <button type="button" data-more hidden className={button + " mx-auto mt-6 block"}>
        もっと見る
      </button>
    </>
  );
}

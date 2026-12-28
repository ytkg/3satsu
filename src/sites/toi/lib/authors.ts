import { createHash } from "node:crypto";
import type { Book } from "../../../lib/model.ts";

const coCredits = new Map([
  ["向坂くじら・柳原浩紀", ["向坂くじら", "柳原浩紀"]],
  ["山下玲子・有馬明恵", ["山下玲子", "有馬明恵"]],
  ["向田邦子・向田和子", ["向田邦子", "向田和子"]],
  ["角田光代・芳川泰久", ["角田光代", "芳川泰久"]],
  ["本田創・高山英男・吉村生・三土たつお", ["本田創", "高山英男", "吉村生", "三土たつお"]],
  ["三浦篤、森村泰昌", ["三浦篤", "森村泰昌"]],
  ["ジェス・ベイカー、ロッド・ヴィンセント", ["ジェス・ベイカー", "ロッド・ヴィンセント"]],
  ["角田光代・河野丈洋", ["角田光代", "河野丈洋"]],
]);
export function authorsOf(book: Book) {
  return [
    ...new Map(
      book.author
        .split("／")
        .flatMap((part) => {
          const match = part
            .trim()
            .match(
              /\s+(著|訳|編|編著|編訳|監訳|絵|監修|構成|責任編集|解説|文・写真|写真|ファシリテータ|アドバイザー)$/,
            );
          const name = part
            .trim()
            .replace(
              /\s+(著|訳|編|編著|編訳|監訳|絵|監修|構成|責任編集|解説|文・写真|写真|ファシリテータ|アドバイザー)$/,
              "",
            );
          return (coCredits.get(name) ?? [name]).map((n) => ({
            name: n,
            role: match?.[1],
            id: createHash("sha256").update(n.normalize("NFC")).digest("hex").slice(0, 10),
          }));
        })
        .map((a) => [a.id, a]),
    ).values(),
  ];
}

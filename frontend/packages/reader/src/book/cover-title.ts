// 封面上压的书名：书库里的名字常常是文件名、带公式代码，先收拾成能印的一行字，再看怎么断、能不能全用大写。
import { plainMath } from "../shared/content/reader-find.js";

/** 下载站加在文件名后面的话。 */
const SHOPS = /[([]\s*(?:pdf\s?drive(?:\.com)?|z-?lib(?:rary)?(?:\.\w+)?|libgen(?:\.\w+)?)\s*[)\]]/giu;

/** 书名和副题：「EventGait: Towards …」→ [EventGait, Towards …]；没有名字是两个空的。 */
export function titleParts(title: string): [string, string] {
  const text = plainMath(`${title || ""}`
    // 认出来的化学式常常一个字母一个空格：\mathrm{T i}_{2} \mathrm{O B r I} 是 Ti₂OBrI。
    .replace(/\\(mathrm|mathbf)\{([^{}]*)\}/gu, (whole, name: string, body: string) =>
      (body.trim().split(/\s+/u).every((word) => word.length <= 2) ? `\\${name}{${body.replace(/\s+/gu, "")}}` : whole))
    .replace(/\}\s+(?=\\math)/gu, "}")
    .replace(/_(?![^$]*\$)/gu, " ")).replace(SHOPS, "").split(/\s+--\s+/u)[0].replace(/\s+/gu, " ").trim();
  const parts = /^(.{3,}?)(?:\s*[:;]\s+|\s*[：；]\s*|\s+[–—-]\s+|\s*(?=（[^（）]*）$)|\s+(?=[([][^()[\]]*[)\]]$))(.{2,})$/u.exec(text);
  return parts ? [parts[1].trim(), parts[2].replace(/^[([（]\s*(.*?)\s*[)\]）]$/u, "$1").trim()] : [text, ""];
}

const SHORT = new Set(["A", "I", "An", "As", "At", "By", "In", "Is", "It", "No", "Of", "On", "Or", "To", "We"]);

/** 全是普通的词，印成全大写不会变了意思（Co、pH、TiO₂、MHAT 就会）；本来就全是大写的照样算。 */
export function isPlainTitle(text: string): boolean {
  const words = text.match(/[\p{L}\p{N}₀-₉⁰¹²³⁴-⁹]+/gu) ?? [];
  if (!words.some((word) => /\p{Lu}|\p{Ll}/u.test(word))) return false;
  if (!/\p{Ll}/u.test(text)) return true;
  return words.every((word) => /^\p{Lu}?\p{Ll}+$/u.test(word) ? word.length > 2 || SHORT.has(word) || !/^\p{Lu}/u.test(word) : SHORT.has(word));
}

export type TitlePiece = { text: string; /** 前面有空格。 */ space: boolean };

/** 可以在哪儿断行：西文按词，中文按词（浏览器不会分词就按字）；标点跟着前面的字，前括号、前引号跟着后面的。 */
export function piecesOf(text: string): TitlePiece[] {
  const pieces: TitlePiece[] = [];
  for (const run of text.split(/\s+/u).filter(Boolean)) {
    const parts = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(run) ? segments(run) : [run];
    let space = pieces.length > 0;
    let held = "";
    for (const part of parts) {
      const last = pieces[pieces.length - 1];
      if (/^[《（「『【“‘(\[]+$/u.test(part)) held += part;
      else if (!space && last && !held && /^[\p{P}\p{S}\p{No}]+$/u.test(part)) last.text += part;
      else {
        pieces.push({ text: held + part, space });
        held = "";
        space = false;
      }
    }
    if (held) pieces.push({ text: held, space });
  }
  return pieces;
}

function segments(run: string): string[] {
  if (typeof Intl.Segmenter !== "function") return run.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{P}]+|\p{P}/gu) ?? [run];
  return [...new Intl.Segmenter("zh", { granularity: "word" }).segment(run)].map((part) => part.segment);
}

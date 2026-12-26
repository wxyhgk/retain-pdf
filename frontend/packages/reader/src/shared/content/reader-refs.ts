// 书里的文献号「[12]」「[13, 18]」「[3–5]」（2026-12-26）：点了把那条文献写在页边。
// 认得准的才标：条目是 [n] 开头的一段（参考文献里的一条），编号在整本书里只出现一次；每章各编各的号、分不清是哪一条的整本都不标。
import type { ReaderRegion } from "../data/reader-regions.js";
import type { ReaderTextMark } from "./reader-text-marks.js";

export type ReaderRef = { number: number; itemId: string; page: number; /** 那一条的原文，不带前面的号。 */ text: string };
export type RefIndex = ReadonlyMap<number, ReaderRef>;

export const READER_REF_CLASS = "reader-ref";
export const READER_REF_ATTR = "data-ref";

const ENTRY = /^\s*[[［]\s*(\d{1,4})\s*[\]］]\s*(\S[\s\S]*)$/;
const CITED = /[[［]\s*(\d{1,4}(?:\s*[-–—~,，、;；]\s*\d{1,4})*)\s*[\]］]/g;
/** 一本书至少有这么多条才算参考文献；重号的多过这个比例，就是每章各编各的。 */
const LEAST = 3;
const REPEATED = 0.05;
/** 「[3–40]」这样的一大串不展开。 */
const LONGEST = 12;

export function buildRefIndex(regions: readonly ReaderRegion[]): RefIndex {
  const entries: ReaderRef[] = [];
  regions.forEach((region, at) => {
    const match = ENTRY.exec(region.source.text || "");
    if (!match) return;
    // 数据标了是文献，或者前后挨着的也是一条一条编号的；正文里碰巧拿 [12] 起头的不算。
    const listed = /reference|bibliograph/i.test(`${region.subType ?? ""} ${region.regionType ?? ""}`);
    const beside = [regions[at - 1], regions[at + 1]].some((other) => {
      const number = Number(ENTRY.exec(other?.source.text || "")?.[1]);
      return Math.abs(number - Number(match[1])) === 1;
    });
    if (listed || beside) entries.push({ number: Number(match[1]), itemId: region.itemId, page: region.source.page, text: match[2]!.replace(/\s+/g, " ").trim() });
  });
  const counts = new Map<number, number>();
  for (const { number } of entries) counts.set(number, (counts.get(number) ?? 0) + 1);
  const repeated = [...counts.values()].filter((count) => count > 1).length;
  if (entries.length < LEAST || repeated > counts.size * REPEATED) return new Map();
  return new Map(entries.filter(({ number }) => counts.get(number) === 1).map((entry) => [entry.number, entry]));
}

/** 「13, 18」「3–5」→ 一个个号；有一个认不出就整个不要。 */
export function citedNumbers(text: string, index: RefIndex): number[] {
  const numbers: number[] = [];
  for (const part of text.split(/\s*[,，、;；]\s*/)) {
    const [from, to = from] = part.split(/\s*[-–—~]\s*/).map(Number) as [number, number?];
    if (!(to >= from) || to - from >= LONGEST) return [];
    for (let number = from; number <= to; number += 1) numbers.push(number);
  }
  return numbers.every((number) => index.has(number)) ? [...new Set(numbers)] : [];
}

/** 一段字里认得出的文献号。文献表自己那几条开头的号不标。 */
export function refTextMarks(text: string, page: number, index: RefIndex): ReaderTextMark[] {
  if (!index.size) return [];
  return [...text.matchAll(CITED)].flatMap((match) => {
    const numbers = citedNumbers(match[1]!, index);
    const own = numbers.length === 1 && !text.slice(0, match.index).trim() && index.get(numbers[0]!)!.page === page;
    if (!numbers.length || own) return [];
    return [{ start: match.index, end: match.index + match[0].length, className: READER_REF_CLASS, attrs: { [READER_REF_ATTR]: numbers.join(",") } }];
  });
}

// 页边写着哪几条、各是几号（纯函数）：页边和笔记单子（annotations/）用同一份号码，说的是同一条。
import type { ReaderContributions } from "../extensions/registry.js";
import type { ReaderMarginEntry, ReaderPageLayerProps } from "../extensions/types.js";

/** 点了「[12]」临时写出来的文献不算记过的：不编号，书页不为它挪。 */
export const isKept = ({ kind }: Pick<ReaderMarginEntry, "kind">): boolean => kind !== "ref";

export const marginEntries = (contributions: ReaderContributions): ReaderMarginEntry[] => contributions.flatMap(({ contribution }) => contribution.margin ?? []);

/** 这本书页边写着东西。 */
export const marginWritten = (contributions: ReaderContributions): boolean => marginEntries(contributions).some(isKept);

/** 这一页的旁注，按高低排；对照时只写在它自己那一栏旁边，只看一栏时两栏的都写。 */
export function marginOnPage(entries: readonly ReaderMarginEntry[], page: number, pane: ReaderPageLayerProps["pane"], single: boolean): ReaderMarginEntry[] {
  return entries.filter((entry) => entry.page === page && (single || entry.pane === pane)).sort((a, b) => a.y - b.y);
}

/** 一条是它那一页的几号。 */
export function marginNumbers(entries: readonly ReaderMarginEntry[], single: boolean): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  const numbers = new Map<string, number>();
  for (const entry of [...entries].filter(isKept).sort((a, b) => a.y - b.y)) {
    const place = single ? `${entry.page}` : `${entry.page}:${entry.pane}`;
    const number = (counts.get(place) ?? 0) + 1;
    counts.set(place, number);
    numbers.set(entry.key, number);
  }
  return numbers;
}

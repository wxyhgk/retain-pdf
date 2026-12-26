import type { ReaderContributions } from "../extensions/registry.js";
import type { ReaderMarginEntry, ReaderPageLayerProps } from "../extensions/types.js";
/** 点了「[12]」临时写出来的文献不算记过的：不编号，书页不为它挪。 */
export declare const isKept: ({ kind }: Pick<ReaderMarginEntry, "kind">) => boolean;
export declare const marginEntries: (contributions: ReaderContributions) => ReaderMarginEntry[];
/** 这本书页边写着东西。 */
export declare const marginWritten: (contributions: ReaderContributions) => boolean;
/** 这一页的旁注，按高低排；对照时只写在它自己那一栏旁边，只看一栏时两栏的都写。 */
export declare function marginOnPage(entries: readonly ReaderMarginEntry[], page: number, pane: ReaderPageLayerProps["pane"], single: boolean): ReaderMarginEntry[];
/** 一条是它那一页的几号。 */
export declare function marginNumbers(entries: readonly ReaderMarginEntry[], single: boolean): ReadonlyMap<string, number>;
//# sourceMappingURL=margin-order.d.ts.map
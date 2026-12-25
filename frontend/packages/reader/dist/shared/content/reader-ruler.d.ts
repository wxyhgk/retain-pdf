import type { ReaderAnnotation } from "./reader-annotations.js";
import { type ReaderTocChapter } from "./reader-toc.js";
export type RulerKind = "note" | "highlight" | "ask";
/** 尺子上的一条：写过的、划过的、问过的。 */
export type RulerEntry = {
    key: string;
    kind: RulerKind;
    page: number;
    pane: "source" | "translated";
    /** 在这一页多高（0–1）。 */
    y: number;
    title: string;
    /** 标成了重点：尺子上画黄线，旁边一直写着名字。 */
    important: boolean;
    /** 批注面板里的同一条；问过的没有。 */
    annotation: ReaderAnnotation | null;
};
export type RulerFilter = "all" | "important" | "note" | "highlight" | "ask" | "copied";
/** 问过的一处（页边旁注里 kind 是 ask 的那些）。 */
export type RulerAsked = {
    key: string;
    page: number;
    pane: "source" | "translated";
    y: number;
    title: string;
};
export declare function rulerEntries(annotations: readonly ReaderAnnotation[], asked: readonly RulerAsked[], titleOf: (body: string) => string): RulerEntry[];
/** 一处在尺子上多高（0–1）。 */
export declare function rulerAt(page: number, y: number, pageCount: number): number;
/** 每隔这么多像素一根灰线；没记过的地方不画。 */
export declare const RULER_STEP = 7;
export type RulerTick = {
    row: number; /** 多长（0–1，1 是最长）。 */
    weight: number; /** 里头有标成重点的。 */
    important: boolean;
};
export declare function rulerTicks(entries: readonly RulerEntry[], pageCount: number, height: number): RulerTick[];
/** 名字一行多高（像素）：排得再密也不叠。 */
export declare const NAME_ROW = 20;
export type RulerName = {
    entry: RulerEntry;
    row: number; /** 挨得太近、没写出来的还有几条。 */
    more: number;
};
/** 标成重点的一直写着名字；和上一个挨得太近的不另写，只在它后面记个数，所以标得再多也只有尺子这么高。 */
export declare function rulerNames(entries: readonly RulerEntry[], pageCount: number, height: number): RulerName[];
export type RulerSpot = {
    from: number;
    to: number;
};
/** 停在尺子这么高（0–1）的地方说的是哪几页：上下各一根线的距离。 */
export declare function rulerSpot(ratio: number, pageCount: number, height: number): RulerSpot;
/** 停住出的卡片最多列几条。 */
export declare const SPOT_MOST = 5;
/** 这几页的笔记：多了先留重点，再是自己写的，再是问过的、划过的；留下的照旧按书页排。more 是没列出来的几条。 */
export declare function spotEntries(entries: readonly RulerEntry[], { from, to }: RulerSpot): {
    shown: RulerEntry[];
    more: number;
};
/** 往上、往下最近的记过的那一页（键盘上下键）；没有是 null。 */
export declare function nextRecordedPage(entries: readonly RulerEntry[], page: number, dir: 1 | -1): number | null;
/** 找笔记：几个词都要有，不分大小写；书上的字和自己写的都搜。 */
export declare function findRulerEntries(entries: readonly RulerEntry[], filter: RulerFilter, query: string): RulerEntry[];
/** 这一页在哪一节（没有目录是空的）。 */
export declare function sectionAt(chapters: readonly ReaderTocChapter[], page: number): string;
export type RulerGroup = {
    id: string;
    title: string;
    entries: RulerEntry[];
};
/** 按章分组；没有目录、或者在第一章前面的，归在没有名字的一组里。 */
export declare function groupByChapter(entries: readonly RulerEntry[], chapters: readonly ReaderTocChapter[]): RulerGroup[];
//# sourceMappingURL=reader-ruler.d.ts.map
import { type ReaderAnnotation } from "./reader-annotations.js";
import { type ReaderTocChapter } from "./reader-toc.js";
export type RulerKind = "note" | "highlight" | "ask" | "quiz";
/** 记过的一条：写过的、划过的、问过的、做过的题。 */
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
    /** 什么时候记的（ISO）；不知道是空的。 */
    at: string;
    /** 划过的、写过的那一条；问过的、做过的题没有。 */
    annotation: ReaderAnnotation | null;
};
/** 只看哪一种；copied 是最近从书上复制的，不算记过的，不上尺子。 */
export type RulerFilter = "all" | "important" | RulerKind | "copied";
/** 问过的一处、做过题的一处（页边旁注里的那些）。 */
export type RulerAsked = {
    key: string;
    kind: "ask" | "quiz";
    page: number;
    pane: "source" | "translated";
    y: number;
    title: string;
    at?: string;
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
/** 这几页的笔记：多了先留重点，再是自己写的，再是问过的、做过的题、划过的；留下的照旧按书页排。more 是没列出来的几条。 */
export declare function spotEntries(entries: readonly RulerEntry[], { from, to }: RulerSpot): {
    shown: RulerEntry[];
    more: number;
};
/** 往上、往下最近的记过的那一页（键盘上下键）；没有是 null。 */
export declare function nextRecordedPage(entries: readonly RulerEntry[], page: number, dir: 1 | -1): number | null;
/** 在单子里找：几个词都要有，不分大小写；书上的字和自己写的都搜。 */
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
/** 导出、复制全部用的 Markdown：一页一个小标题；问过的、做过的题写问的那句、题干。 */
export declare function notesMarkdown(entries: readonly RulerEntry[], title?: string): string;
/** 单子里写的日期：今天、昨天、几月几日，去年以前的带年份。 */
export declare function noteDate(at: string, now?: Date): string;
//# sourceMappingURL=reader-ruler.d.ts.map
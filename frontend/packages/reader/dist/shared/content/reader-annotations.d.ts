import type { ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import type { ReaderHighlight } from "../../contracts/highlights.js";
import type { ReaderFavorite } from "../state/reader-favorites.js";
export type ReaderAnnotationKind = "highlight" | "note" | "favorite";
/** 「写了字的」：写过批注的高亮和笔记（只划了没写的多了，写过字的会被淹没）。 */
export type ReaderAnnotationFilter = "all" | "written";
export type ReaderAnnotation = {
    /** 列表里认它的键：种类加库里的编号。 */
    key: string;
    kind: ReaderAnnotationKind;
    page: number;
    pane: "source" | "translated";
    /** 在这一页多高（0–1），同一页按它排；不知道的排在这一页最前面。 */
    y: number;
    /** 书上的那段字；在空白处记的笔记没有。 */
    quote: string;
    /** 自己写的（Markdown）；只划了没写是空的。 */
    body: string;
    /** 标成了重点：高亮带批注的记在高亮上（认成一条以前笔记自己标过的也算）。 */
    important: boolean;
    highlight: ReaderHighlight | null;
    note: ReaderNote | null;
    favorite: ReaderFavorite | null;
};
/** 这条笔记是不是写在这条高亮上的批注。 */
export declare function annotatesHighlight(note: ReaderNote, highlight: ReaderHighlight): boolean;
/** 给一条高亮写批注时，那条笔记钉在哪（和高亮同一处，字一样，回头认得出来）。 */
export declare function noteAnchorOfHighlight(highlight: Pick<ReaderHighlight, "page" | "pane" | "versionId" | "itemId" | "rects" | "text">): ReaderNoteAnchor;
/** 三份合成一张：按页、页内高低、先后排。一条高亮只收一条批注，多出来的笔记自己排一条。 */
export declare function buildAnnotations({ highlights, notes, favorites }: {
    highlights: readonly ReaderHighlight[];
    notes: readonly ReaderNote[];
    favorites?: readonly ReaderFavorite[];
}): ReaderAnnotation[];
/** 筛、搜字（书上的字和自己写的都搜，不分大小写；空格隔开的几个词都要有）。 */
export declare function filterAnnotations(annotations: readonly ReaderAnnotation[], filter: ReaderAnnotationFilter, query?: string): ReaderAnnotation[];
export declare function groupByPage(annotations: readonly ReaderAnnotation[]): {
    page: number;
    items: ReaderAnnotation[];
}[];
/** 一条的 Markdown：书上的字是引用，自己写的跟在下面。 */
export declare function annotationText(entry: ReaderAnnotation): string;
/** 导出、复制全部用的 Markdown：一页一个小标题。 */
export declare function annotationsMarkdown(annotations: readonly ReaderAnnotation[], title?: string): string;
//# sourceMappingURL=reader-annotations.d.ts.map
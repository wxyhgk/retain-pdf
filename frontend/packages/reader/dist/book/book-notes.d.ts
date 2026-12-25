import type { ReaderNote, ReaderNoteAnchor } from "../contracts/ask.js";
/** 尺寸都按页宽的比例。 */
export declare const NOTE: {
    wide: number;
    font: number;
    line: number;
    pad: number;
    minLines: number;
    maxLines: number;
};
export declare const NOTE_FONT = "system-ui, -apple-system, \"PingFang SC\", \"Microsoft YaHei\", sans-serif";
export type NoteBox = {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** 摆在一页上的一张；box 是这一页宽高的比例。 */
export type PlacedNote = {
    id: string;
    kind: "sheet" | "tab";
    lines: readonly string[];
    box: NoteBox;
    lifted?: boolean;
    pointed?: number; /** 掀起来多少，0 贴平、1 全掀开。 */
    up?: number; /** 翘着的小角。 */
    corner?: NoteBox;
};
/** 整张贴在书页上，还是只露一个头。 */
export declare const isSheet: (note: Pick<ReaderNote, "source" | "anchor">) => boolean;
/** 有公式、代码、出处角标、表格的，点开先看排好的样子；别的点开就能改。 */
export declare const isRich: (body: string) => boolean;
/** 画在便签上的字：Markdown 的记号去掉，项目符号留个点。 */
export declare function noteText(body: string): string;
/** 按宽折行：西文按词，中文按字；太长的截到最后一行末尾。measure 给一段字有几个字号宽。 */
export declare function wrapNote(text: string, measure: (text: string) => number, wide?: number, most?: number): string[];
/** 便签占这一页的哪一块；aspect 是这一页的高 ÷ 宽。出了页边的推回来。 */
export declare function sheetBox(point: {
    x: number;
    y: number;
} | null | undefined, lines: number, aspect: number): NoteBox;
/** 露在外边的小头；right：外边在右（右手那页）。 */
export declare function tabBox(point: {
    y: number;
} | null | undefined, aspect: number, right: boolean): NoteBox;
/** 这一页上的便签，后面的压在前面的上面。hidden：正开着写的那张，由输入框代替；moved：正拖着的那张现在在哪。 */
export declare function placeNotes({ notes, page, aspect, right, measure, hidden, moved, pointed, up }: {
    notes: readonly ReaderNote[];
    page: number;
    aspect: number;
    right: boolean;
    measure: (text: string) => number;
    hidden?: string | null;
    moved?: {
        id: string;
        page: number;
        x: number;
        y: number;
    } | null;
    pointed?: {
        id: string;
        serial: number;
    } | null;
    up?: (id: string) => number;
}): PlacedNote[];
/** 点中了哪张；小头、掀开的细边不好点，四周多算一点。 */
export declare function noteAt(placed: readonly PlacedNote[], x: number, y: number): PlacedNote | null;
/** 点在翘着的小角上（往里多算一圈，手指才点得中）。 */
export declare function onCorner({ corner }: PlacedNote, x: number, y: number): boolean;
/** 新贴的一张钉在哪。 */
export declare function sheetAnchor(at: {
    page: number;
    x: number;
    y: number;
}, pane: "source" | "translated", versionId: string | null): ReaderNoteAnchor;
/** 一段字有几个字号宽。 */
export declare function measureNote(text: string): number;
//# sourceMappingURL=book-notes.d.ts.map
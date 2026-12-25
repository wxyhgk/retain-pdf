import { type InkStroke, type ReaderInk } from "../hooks/use-reader-ink.js";
import { type PlacedNote } from "./book-notes.js";
import type { ReaderBookMarker } from "../extensions/types.js";
import type { BookStage } from "./book-stage.js";
import { type BookText } from "./book-text.js";
import type { BookHistory } from "./use-book-history.js";
export type HandEvent = {
    pointerId: number;
    pointerType: string;
    buttons: number;
    width: number;
    height: number;
    timeStamp: number;
    type: string;
    clientX: number;
    clientY: number;
};
type PageSpot = {
    page: number;
    x: number;
    y: number;
};
/** 便签那边（ReaderBookView 给）：这一处是哪张、开着没有、挪、点开、贴一张新的。 */
export type HandNotes = {
    /** 手里拿着一张新的。 */
    sheet: boolean;
    at: (spot: PageSpot) => PlacedNote | null;
    /** 有一张开着：收起来，返回 true。 */
    leave: () => boolean;
    open: (id: string) => void;
    /** 掀起来，或者放下。 */
    flip: (id: string) => void;
    stick: (spot: PageSpot) => void;
    drag: (to: ({
        id: string;
    } & PageSpot) | null) => void;
    drop: () => void;
};
export type HandTools = {
    notes: HandNotes | null;
    ink: ReaderInk | null;
    marker: ReaderBookMarker | null;
    words?: (page: number, pane: "source" | "translated") => RegExp | null;
    history: BookHistory;
    pane: "source" | "translated";
};
export declare class BookHand {
    private stage;
    private text;
    private tools;
    private changed;
    private doing;
    /** 正在画的这一笔（还没收进笔迹）。 */
    live: {
        page: number;
        stroke: Omit<InkStroke, "id" | "page">;
    } | null;
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    dragged: boolean;
    /** 上一次选字用的是手指（画把手）。 */
    touch: boolean;
    private start;
    constructor(stage: BookStage, text: BookText, tools: () => HandTools, changed: () => void);
    /** 荧光笔正顺着字走：选区画成黄的。 */
    get marking(): boolean;
    down(event: HandEvent): void;
    move(event: HandEvent): void;
    up(event: HandEvent): void;
    /** 鼠标离开了画布。 */
    leave(): void;
    /** 离开书本、换了书：手里的都放下。 */
    drop(): void;
    /** 鼠标在字上：光标换成选字的，页角也不翘起来。 */
    private hover;
    /** 点了有反应的词：不翻页。 */
    private onWord;
    /** 手指按住不动：选上那个词。 */
    private hold;
    private extend;
    /** 按在选区的把手上：另一头不动。 */
    private gripAt;
    private mark;
    private finishStroke;
    private erase;
    private finishErase;
}
export {};
//# sourceMappingURL=book-hand.d.ts.map
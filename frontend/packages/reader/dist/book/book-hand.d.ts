import { type InkStroke, type ReaderInk } from "../hooks/use-reader-ink.js";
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
export type HandTools = {
    ink: ReaderInk | null;
    marker: ReaderBookMarker | null;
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
    /** 离开书本、换了书：手里的都放下。 */
    drop(): void;
    /** 鼠标在字上：光标换成选字的，页角也不翘起来。 */
    private hover;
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
//# sourceMappingURL=book-hand.d.ts.map
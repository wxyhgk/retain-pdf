import { type RefObject } from "react";
export declare const LINE_ZONE_PX = 72;
export declare const LINE_HIDE_DELAY_MS = 900;
export declare const LINE_FLASH_MS = 1200;
export type LineState = {
    open: boolean;
    near: boolean;
    keyboard: boolean;
    /** 正在闪："show" 闪完收起，"keep" 本来就展开着、闪完照旧；闪的时候不认滚动。 */
    flash: "" | "show" | "keep";
};
export type LineEvent = "near" | "away" | "focus" | "blur" | "read" | "mode" | "tap" | "outside" | "timeout";
export declare const LINE_AT_START: LineState;
/** 鼠标离书页区底多近算「到底下了」。 */
export declare function isInLineZone(pointerY: number, stageBottom: number): boolean;
/** 下一刻的样子；wait：多久之后来一次 "timeout"（null 不用了，不写照旧等着）。 */
export declare function nextLine(state: LineState, event: LineEvent): {
    state: LineState;
    wait?: number | null;
};
/** 底下这时露不露着，和「点了一下页码」。`line` 是那几个角的外框，它的父元素（书页区）上听鼠标。 */
export declare function useLineReveal(line: RefObject<HTMLElement | null>, mode: string): {
    open: boolean;
    tap: () => void;
};
//# sourceMappingURL=use-line-reveal.d.ts.map
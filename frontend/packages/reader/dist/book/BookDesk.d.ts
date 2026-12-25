import { type ReactElement, type RefObject } from "react";
import type { ReaderInk } from "../hooks/use-reader-ink.js";
import type { BookStage } from "./book-stage.js";
import type { DeskHeld } from "./desk.js";
/** 画笔状态 → 手里是桌上的哪一样。桌上没有黄钢笔（黄的是荧光笔），选着黄的按红的算。 */
export declare function heldOf(ink: ReaderInk | null): DeskHeld;
type BookDeskProps = {
    stage: RefObject<BookStage | null>;
    ink: ReaderInk | null;
    lit: boolean;
    onLamp: () => void;
    /** 画完一帧叫它一次：按钮跟到东西现在的位置。 */
    frame: {
        current: (() => void) | null;
    };
};
export declare function BookDesk({ stage, ink, lit, onLamp, frame }: BookDeskProps): ReactElement;
export {};
//# sourceMappingURL=BookDesk.d.ts.map
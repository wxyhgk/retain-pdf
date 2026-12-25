import { type ReactElement, type RefObject } from "react";
import type { ReaderInk } from "../hooks/use-reader-ink.js";
import { type RoomLamp } from "../shared/state/reader-book-light.js";
import type { BookStage } from "./book-stage.js";
type BookDeskProps = {
    stage: RefObject<BookStage | null>;
    ink: ReaderInk | null;
    lit: boolean;
    lamp: RoomLamp;
    onLamp: () => void;
    /** 有地方存便签：桌上摆一叠。 */
    pad: boolean;
    /** 手里拿着一张要贴的便签。 */
    sheet: boolean;
    onSheet: (sheet: boolean) => void;
    /** 登记一个「画完一帧叫我」：按钮跟到东西现在的位置。 */
    onFrame: (listener: () => void) => () => void;
};
export declare function BookDesk({ stage, ink, lit, lamp: kind, onLamp, pad, sheet, onSheet, onFrame }: BookDeskProps): ReactElement;
export {};
//# sourceMappingURL=BookDesk.d.ts.map
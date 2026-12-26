import type { ReaderAskAnchor } from "../contracts/ask.js";
export type MarginView = {
    shellEl: HTMLElement | null;
    /** 眼前是对照。 */
    comparing: boolean;
    /** 旁注钉在右边：对照时两栏的都写在译文那一栏外面。 */
    pinned: boolean;
    /** 窗口放得下旁注那一条。 */
    fits: boolean;
};
export declare function roomInMargin({ shellEl, comparing, pinned, fits }: MarginView, { page, pane }: Pick<ReaderAskAnchor, "page" | "pane">): boolean;
//# sourceMappingURL=margin-room.d.ts.map
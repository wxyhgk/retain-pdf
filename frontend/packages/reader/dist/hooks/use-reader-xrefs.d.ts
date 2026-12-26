import type { ReaderPaneId } from "../pdf/reader-dom-contract.js";
import { type XrefIndex, type XrefTarget } from "../shared/content/reader-xrefs.js";
export declare const XREF_PREVIEW_DELAY_MS = 250;
export type XrefPreview = {
    target: XrefTarget;
    pane: ReaderPaneId;
    /** 引用那几个字在屏幕上的位置（预览挂在它旁边）。 */
    anchor: {
        left: number;
        top: number;
        right: number;
        bottom: number;
    };
};
export declare function useReaderXrefs({ shellEl, index, primaryPane, follow, }: {
    shellEl: HTMLElement | null;
    index: XrefIndex;
    primaryPane: ReaderPaneId;
    /** 跳到这一块（阅读页的 jumpToAnchor）。 */
    follow: (target: XrefTarget, pane: ReaderPaneId) => void;
}): XrefPreview;
//# sourceMappingURL=use-reader-xrefs.d.ts.map
import { type CSSProperties } from "react";
import type { ReaderReactController } from "../hooks/use-reader-react-controller.js";
export type PageFrame = {
    /** 钉在两边的占了多宽（页宽按没钉住时算）。 */
    keptWidth: number;
    /** 这会儿默认该多大（自己调过缩放是 null）；书页区变了它先变，书页等停稳了才变。 */
    fit: number | null;
    /** 钉住的旁注上面写不写「旁注」那一行。 */
    notesHead: boolean;
    /** 给 .reader-stage：旁注那一条垫多宽、右边一共空多宽。 */
    style: CSSProperties | undefined;
};
export declare function usePageFrame(c: ReaderReactController, { comparing, tocDocked, sideDocked, panelWidth, written }: {
    /** 眼前是对照。 */
    comparing: boolean;
    tocDocked: boolean;
    /** 右边停着面板；panelWidth 是它自己定的宽度，0 是分栏线拖出来的那种（Markdown，和书页平分）。 */
    sideDocked: boolean;
    panelWidth: number;
    /** 这本书页边写着东西（批注、问过的、题）。 */
    written: boolean;
}): PageFrame;
//# sourceMappingURL=use-page-frame.d.ts.map
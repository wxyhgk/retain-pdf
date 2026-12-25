import type { ReaderExtension } from "../types.js";
type Anchor = Pick<DOMRect, "left" | "right" | "top" | "bottom">;
/** 写在词的上面、对着正中；上面放不下就放下面。 */
export declare function placeMeaning(anchor: Anchor, size: {
    width: number;
    height: number;
}, viewport: {
    width: number;
}): {
    left: number;
    top: number;
};
export declare const readerStudyExtension: ReaderExtension;
export {};
//# sourceMappingURL=study.d.ts.map
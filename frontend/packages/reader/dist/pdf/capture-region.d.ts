import type { RegionFraction, RegionPdfDocument } from "./RegionCanvas.js";
export type CaptureDocuments = {
    source: RegionPdfDocument | null;
    translated: RegionPdfDocument | null;
    /** 译文栏用 HTML 画时没有译文 PDF：截译文时现下一份，不从屏幕上截（屏幕的画布是底下的原文页）。 */
    loadTranslated?: () => Promise<RegionPdfDocument | null>;
};
export declare function captureRegion(docs: CaptureDocuments, { page, pane, region, canvas }: {
    page: number;
    pane: "source" | "translated";
    region: RegionFraction;
    canvas?: HTMLCanvasElement | null;
}): Promise<Blob>;
//# sourceMappingURL=capture-region.d.ts.map
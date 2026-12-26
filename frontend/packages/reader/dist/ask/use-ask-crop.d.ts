import { type ReactElement } from "react";
import type { AskAttachTool } from "@retainpdf/ask";
import type { ReaderAskAnchor } from "../contracts/ask.js";
import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
import type { PageRect } from "../pdf/selection-bands.js";
export declare function useAskCrop({ pdfDocuments, loadTranslatedPdf, currentPage, visibleMode, pending, anchorAt, openAsk, openDock }: {
    pdfDocuments: {
        source: RegionPdfDocument | null;
        translated: RegionPdfDocument | null;
    };
    loadTranslatedPdf?: () => Promise<RegionPdfDocument | null>;
    currentPage: () => number;
    visibleMode: "source" | "compare" | "translated";
    /** 现在问的是哪儿：「带上这一页」截的是它那一页。 */
    pending: ReaderAskAnchor | null;
    anchorAt: (target: Element | null, clientX: number, clientY: number, selection: string) => ReaderAskAnchor | null;
    openAsk: (anchor: ReaderAskAnchor, spot?: readonly PageRect[]) => void;
    openDock: () => Promise<void>;
}): {
    attachTools: AskAttachTool[];
    attachRequest: {
        id: number;
        files: File[];
    };
    cropping: boolean;
    startCrop: () => void;
    toggleCrop: () => void;
    cropOverlay: ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
};
//# sourceMappingURL=use-ask-crop.d.ts.map
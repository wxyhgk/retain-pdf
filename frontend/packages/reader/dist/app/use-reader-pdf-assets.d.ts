import type { ReaderReactController } from "../hooks/use-reader-react-controller.js";
import type { PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { RegionPdfDocument } from "../pdf/RegionCanvas.js";
/** 要的时候才下的一份 PDF：同一个地址只下一次，没下成下回再试；没有地址是 null。 */
export declare function useLazyPdf(url: string, name: string): () => Promise<RegionPdfDocument | null>;
export declare function useReaderPdfAssets(c: ReaderReactController): {
    loadTranslatedPdf: () => Promise<RegionPdfDocument | null>;
    loadSourcePdf: () => Promise<RegionPdfDocument | null>;
    bookmarks: PdfOutlineNode[];
    onPdfOutline: (nodes: PdfOutlineNode[], pane: "source" | "translated") => void;
    onPdfDocument: (pdf: RegionPdfDocument, pane: "source" | "translated") => void;
    zoomItem: string;
    setZoomItem: import("react").Dispatch<import("react").SetStateAction<string>>;
    zoomBlock: (itemId: string) => void;
    closeZoom: () => void;
    zoomDocuments: {
        source: RegionPdfDocument;
        translated: RegionPdfDocument;
    };
};
//# sourceMappingURL=use-reader-pdf-assets.d.ts.map
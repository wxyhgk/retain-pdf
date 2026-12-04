import { type ReactElement } from "react";
import type { AskCitations } from "@retainpdf/ask";
import type { ReaderAskPort } from "../../contracts/ask.js";
import { type RegionFraction, type RegionPdfDocument } from "../../pdf/RegionCanvas.js";
import { type ReaderMetadata, type ReaderRegion } from "../../shared/data/reader-regions.js";
import type { JumpSource } from "../../shared/types/reader-jump.js";
/** pane：亮在哪一栏（没写是原文栏）。 */
export type CitationFlash = {
    pane?: "source" | "translated";
    page: number;
    boxes: RegionFraction[];
    serial: number;
};
/** 书页上那几句的高亮（跳过去的那一栏、那一页）。 */
export declare function ReaderCitationFlash({ flash, page, pane, width, height }: {
    flash: CitationFlash | null;
    page: number;
    pane?: "source" | "compare" | "translated";
    width: number;
    height: number;
}): ReactElement | null;
export declare function useReaderCitations({ port, jobId, regions, metadata, goToPage, pdf, visibleMode }: {
    port: ReaderAskPort | null;
    jobId: string;
    regions: readonly ReaderRegion[];
    metadata: ReaderMetadata | null;
    goToPage: (page: number, pane?: "source" | "translated", source?: JumpSource) => void;
    pdf: RegionPdfDocument | null;
    /** 阅读页现在看的是原文、对照还是译文：只看译文时跳译文栏。 */
    visibleMode?: "source" | "compare" | "translated";
}): {
    citations: AskCitations;
    flash: CitationFlash;
    openRef: (ref: string) => Promise<void>;
};
//# sourceMappingURL=use-reader-citations.d.ts.map
import { type ReactElement } from "react";
import type { AskCitations } from "@retainpdf/ask";
import type { ReaderAskPort } from "../../contracts/ask.js";
import { type RegionFraction, type RegionPdfDocument } from "../../pdf/RegionCanvas.js";
import { type ReaderMetadata, type ReaderRegion } from "../../shared/data/reader-regions.js";
import type { JumpSource } from "../../shared/types/reader-jump.js";
export type CitationFlash = {
    page: number;
    boxes: RegionFraction[];
    serial: number;
};
/** 书页上那几句的高亮（原文栏，那一页）。 */
export declare function ReaderCitationFlash({ flash, page, width, height }: {
    flash: CitationFlash | null;
    page: number;
    width: number;
    height: number;
}): ReactElement | null;
export declare function useReaderCitations({ port, jobId, regions, metadata, goToPage, pdf }: {
    port: ReaderAskPort | null;
    jobId: string;
    regions: readonly ReaderRegion[];
    metadata: ReaderMetadata | null;
    goToPage: (page: number, pane?: "source" | "translated", source?: JumpSource) => void;
    pdf: RegionPdfDocument | null;
}): {
    citations: AskCitations;
    flash: CitationFlash;
    openRef: (ref: string) => Promise<void>;
};
//# sourceMappingURL=use-reader-citations.d.ts.map
import type { ReaderApi, ReaderMenuContext, ReaderMenuItem } from "../extensions/types.js";
import { type ReaderMetadata, type ReaderRegion } from "../shared/data/reader-regions.js";
import type { BoardDrop } from "./board-inbox.js";
type Pane = "source" | "translated";
export type BoardMenuApi = Pick<ReaderApi, "regions" | "metadata" | "hoveredItemId" | "pdfDocuments" | "translatedPane">;
/** 这一点落在哪个公式、图、表里（套着的取最小的）；不在里面是 null。 */
export declare function pictureRegionAt(regions: readonly ReaderRegion[], metadata: ReaderMetadata | null, pane: Pane, page: number, point: {
    x: number;
    y: number;
}): ReaderRegion | null;
export declare function boardMenuItems(api: BoardMenuApi, context: ReaderMenuContext, { put, teachBlocked }: {
    put: (drop: BoardDrop) => void;
    /** 现在不能让 AI 讲的原因；能讲是空的。 */
    teachBlocked: string;
}): ReaderMenuItem[];
export {};
//# sourceMappingURL=board-menu.d.ts.map
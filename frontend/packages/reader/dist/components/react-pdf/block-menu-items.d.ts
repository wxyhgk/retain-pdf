import type { ReaderMenuItem } from "../../extensions/types.js";
import { type ReaderRegion } from "../../shared/data/reader-regions.js";
export declare function blockMenuItems({ regions, itemId, page, pane, editBlock, zoomBlock }: {
    regions: readonly ReaderRegion[];
    /** 鼠标底下是哪一段；没有就没有这一行。 */
    itemId: string | null;
    page: number;
    pane: "source" | "translated";
    editBlock?: ((itemId: string) => void) | null;
    zoomBlock?: (itemId: string) => void;
}): ReaderMenuItem[];
//# sourceMappingURL=block-menu-items.d.ts.map
import { type ReactElement } from "react";
import { type ReaderMetadata, type ReaderRegionRect } from "../shared/data/reader-regions.js";
import type { ReaderTextHoverTarget } from "./ReaderTextHoverLayer.js";
/** 这一段的原文画在这一页哪儿：译文的框和原文的框合起来。原文在别的页、图和公式（两边一样）不换。 */
export declare function sourceBlockRect(target: ReaderTextHoverTarget, metadata: ReaderMetadata | null, page: {
    number: number;
    width: number;
    height: number;
}): ReaderRegionRect | null;
export type SourceBlocks = {
    /** 换成了原文的那几段。 */
    shown: ReadonlySet<string>;
    can: (target: ReaderTextHoverTarget | null) => boolean;
    toggle: (itemId: string) => void;
};
/** 一页记一份：翻远了这一页卸掉，回来又是译文。 */
export declare function useSourceBlocks(on: boolean, page: {
    number: number;
    width: number;
    height: number;
}): SourceBlocks;
export declare function SourceBlocksLayer({ blocks, targets, page }: {
    blocks: SourceBlocks;
    targets: readonly ReaderTextHoverTarget[];
    page: {
        number: number;
        width: number;
        height: number;
    };
}): ReactElement | null;
//# sourceMappingURL=SourceBlocks.d.ts.map
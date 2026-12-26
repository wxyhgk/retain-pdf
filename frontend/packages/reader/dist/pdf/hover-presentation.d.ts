import { type RefObject } from "react";
import { type ReaderRegionRect } from "../shared/data/reader-regions.js";
import type { ReaderTextHoverTarget } from "./ReaderTextHoverLayer.js";
import { type HoverWordsPlace } from "./hover-words-placement.js";
/**
 * 收到字的范围：中心落在原块里的字取并集，四边各留 pad。没有字就照原块。
 * 最多比原块往外多出 slack：排版有时把首行画得比原块上沿还高一点，线不能压在字上。
 */
export declare function tightenHoverRect(rect: ReaderRegionRect, glyphs: readonly ReaderRegionRect[], pad?: number, slack?: number): ReaderRegionRect;
export type HoverPresentation = {
    rect: ReaderRegionRect;
    place: HoverWordsPlace;
} | null;
/** count：要写几个词（没有就不用找地方，照样给出范围）。画面绘制前量好（layout effect）。 */
export declare function useHoverPresentation(hostRef: RefObject<HTMLElement | null>, target: ReaderTextHoverTarget | null, targets: readonly ReaderTextHoverTarget[], pageWidth: number, count: number): HoverPresentation;
//# sourceMappingURL=hover-presentation.d.ts.map
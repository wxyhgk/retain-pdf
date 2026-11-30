import type { ReaderCitation } from "../../contracts/ask.js";
import type { RegionFraction } from "../../pdf/RegionCanvas.js";
type Box = [number, number, number, number];
export declare function toFraction([x0, y0, x1, y1]: Box, size: {
    width: number;
    height: number;
}): RegionFraction;
/** 那几句的框（没有行框就用整块的框）。 */
export declare function citationBoxes(citation: ReaderCitation, size: {
    width: number;
    height: number;
} | null): RegionFraction[];
/** 缩略图画哪一块：那几句的行，上下各多留两行看上下文，左右按整段的宽；不画整段（长段落会撑满屏，2026-11-30 真机）。
 * 没有行框时退回整段的框，太扁的上下撑开到至少 minHeight。 */
export declare function previewRegion(citation: ReaderCitation, size: {
    width: number;
    height: number;
} | null, minHeight?: number): RegionFraction | null;
/** 框在缩略图里的位置（占缩略图的百分比）。 */
export declare function boxInRegion(box: RegionFraction, region: RegionFraction): {
    left: string;
    top: string;
    width: string;
    height: string;
};
export {};
//# sourceMappingURL=citation-geometry.d.ts.map
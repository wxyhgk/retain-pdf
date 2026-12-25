import type { ReaderHighlight } from "../../contracts/highlights.js";
import type { ReaderHighlights } from "../../hooks/use-reader-highlights.js";
import type { ReaderApi, ReaderExtension, ReaderMenuItem } from "../types.js";
type HighlightApi = Pick<ReaderApi, "regions" | "metadata" | "versionId">;
type HighlightStore = Pick<ReaderHighlights, "highlights" | "add" | "setImportant">;
/** 右键 / 浮条上的「高亮」「批注」：现在选着书页上的字才有；选区跨页就一页划一条，批注写在第一条上。对比版本的左栏不划。
 *  annotate 不给（这里写不了字）就没有「批注」。 */
export declare function highlightMenuItems(api: HighlightApi, store: HighlightStore, annotate?: ((highlight: ReaderHighlight) => void) | null): ReaderMenuItem[];
export declare const readerHighlightsExtension: ReaderExtension;
export {};
//# sourceMappingURL=highlights.d.ts.map
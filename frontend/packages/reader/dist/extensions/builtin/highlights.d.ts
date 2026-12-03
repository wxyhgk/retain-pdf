import { type ReaderHighlights } from "../../hooks/use-reader-highlights.js";
import type { ReaderApi, ReaderExtension, ReaderMenuItem } from "../types.js";
/** 右键 / 浮条上的「高亮」：现在选着书页上的字才有；选区跨页就一页划一条。对比版本的左栏不划。 */
export declare function highlightMenuItems(api: Pick<ReaderApi, "regions" | "metadata" | "versionId">, store: Pick<ReaderHighlights, "highlights" | "add">): ReaderMenuItem[];
export declare const readerHighlightsExtension: ReaderExtension;
//# sourceMappingURL=highlights.d.ts.map
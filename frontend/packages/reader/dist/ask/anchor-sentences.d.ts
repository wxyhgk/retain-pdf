import type { ReaderAskAnchor, ReaderCitation } from "../contracts/ask.js";
import { type ReaderMetadata, type ReaderRegion } from "../shared/data/reader-regions.js";
type Box = [number, number, number, number];
type Rect = {
    left: number;
    top: number;
    width: number;
    height: number;
};
/** 一句：第几句（从 1 起）、原文里的 [start, end)（UTF-16）、译文里的（对不上是 null）、原文页上的框（PDF 点）。 */
export type AskSentence = {
    index: number;
    source: [number, number];
    translated: [number, number] | null;
    boxes: Box[];
};
/** 前后各多带几句。 */
export declare const SENTENCE_CONTEXT = 1;
/** 出处接口逐句查回来的 → 每句的位置；有一句没查到就当拿不到（返回空）。 */
export declare function askSentences(citations: readonly ReaderCitation[], count: number): AskSentence[];
/** 选的字在这段里的 [start, end)（UTF-16）：整段对得上最好；对不上（选区跨出这一块、连字写法不同）就各找最长对得上的开头、结尾。找不到 null。 */
export declare function locateSelection(text: string, selection: string): [number, number] | null;
/** 点（占块框的比例 fx、fy）落在哪一句：原文栏看每句的框，译文栏按译文的字数比例估（译文是重新排的，没有逐句的框）。 */
export declare function sentenceAtPoint(sentences: readonly AskSentence[], blockBox: Box | null, pane: "source" | "translated", fx: number, fy: number, translatedLength?: number): number | null;
/** 收窄：把出处里的原文、译文换成那几句（前后各多一句）；已经是整块就原样返回。 */
export declare function narrowAnchor(anchor: ReaderAskAnchor, sentences: readonly AskSentence[], picked: [number, number]): ReaderAskAnchor;
/** 选的字 / 点到的位置 → 第几句到第几句；认不出 null（照旧带整块）。 */
export declare function pickSentences(anchor: ReaderAskAnchor, sentences: readonly AskSentence[], where: {
    blockBox: Box | null;
    rect: Rect | null;
}): [number, number] | null;
/**
 * 出处收窄到那几句：问后端这一块有几句、每句在哪（两次 reader/citations），挑出选的 / 点到的那几句。
 * 任何一步不行（没端口、块短、公式表格、请求失败）都原样返回，问照常发。
 */
type FocusDeps = {
    citations: ((jobId: string, refs: readonly string[]) => Promise<ReaderCitation[]>) | null | undefined;
    jobId: string;
    regions: readonly ReaderRegion[];
    metadata: ReaderMetadata | null;
};
/** 打开提问窗前等收窄最多这么久（毫秒），超了照旧带整块，窗口不能因为查切句卡住。 */
export declare const FOCUS_WAIT_MS = 1200;
export declare function focusAnchorWithin(anchor: ReaderAskAnchor, deps: FocusDeps, waitMs?: number): Promise<ReaderAskAnchor>;
export declare function focusAnchor(anchor: ReaderAskAnchor, { citations, jobId, regions, metadata }: FocusDeps): Promise<ReaderAskAnchor>;
export {};
//# sourceMappingURL=anchor-sentences.d.ts.map
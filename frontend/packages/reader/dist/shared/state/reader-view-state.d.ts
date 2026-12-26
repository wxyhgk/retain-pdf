import type { PageScrollProgress } from "../types/reader-scroll.js";
import { type ReaderBookPaper } from "./reader-book-paper.js";
import { type ReaderSpread } from "./reader-spread.js";
export type StoredReaderPaneContent = "source" | "translated" | "markdown" | "ai";
export type StoredReaderSplitLayout = {
    left: StoredReaderPaneContent;
    right: StoredReaderPaneContent;
};
export type StoredReaderMode = "source" | "compare" | "translated";
import { type ReaderAssistantPanel } from "../types/reader-assistant-panels.js";
export type ReaderViewState = {
    schema: "retainpdf_reader_view_v1";
    anchor?: PageScrollProgress;
    /** 用户自己调过的缩放：只看一栏、两页并排（对照、双页）各记各的；没有就是没调过，用默认的大小。 */
    pageZoom?: number;
    pairZoom?: number;
    mode?: StoredReaderMode;
    /** 双页阅读（只在原文 / 译文里起作用）；没有当关。 */
    spread?: ReaderSpread;
    /** 「书本」开着（只在原文 / 译文里起作用）。 */
    book?: boolean;
    /** 「书本」用哪种纸；没有是米白。 */
    bookPaper?: ReaderBookPaper;
    /** 「书本」一次看一页时放多大（1 是整页刚好放下）；没有是 1。 */
    bookZoom?: number;
    splitLayout?: StoredReaderSplitLayout | null;
    assistantPanel?: ReaderAssistantPanel | null;
    updatedAt: number;
};
type ReaderViewStatePatch = Partial<Pick<ReaderViewState, "anchor" | "pageZoom" | "pairZoom" | "mode" | "spread" | "book" | "bookPaper" | "bookZoom" | "splitLayout" | "assistantPanel">>;
type StorageLike = Pick<Storage, "getItem" | "setItem">;
export declare function readerViewStateScope({ documentId, jobId, }: {
    documentId?: unknown;
    jobId?: unknown;
}): string;
export declare function readerViewStateStorageKey(scope: string): string;
export declare function normalizeReaderViewState(value: unknown): ReaderViewState | null;
export declare function loadReaderViewState(scope: string, storage?: StorageLike | null): ReaderViewState | null;
export declare function saveReaderViewState(scope: string, patch: ReaderViewStatePatch, storage?: StorageLike | null): ReaderViewState | null;
export {};
//# sourceMappingURL=reader-view-state.d.ts.map
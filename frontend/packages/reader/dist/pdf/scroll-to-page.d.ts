import { type ReaderPaneId } from "./reader-dom-contract.js";
import type { PageScrollProgress } from "../shared/types/reader-scroll.js";
export type { PageScrollProgress } from "../shared/types/reader-scroll.js";
/** 视口内「阅读线」相对滚动容器顶的偏移（与 measure/apply / HUD 当前页必须一致）。
 * 跳到某一页时页顶停在这儿：2026-12-25 书页顶上不再浮着东西（四个角上的那一行不盖着书页，书页从它下面开始），56 → 16，和第一页上面留的一样
 * （react-pdf.css 的 --reader-page-top-room 同一个数）。 */
export declare const READER_SCROLL_FOCUS_PX = 16;
/** Y coordinate of reading focus line in viewport coords */
export declare function readingFocusY(root: HTMLElement, readingOffsetPx?: number): number;
/**
 * Pick best page element under focus line from a list of [data-reader-page] elements.
 * Focus rule: last page with size>=8 whose top <= focusY+1 (pages sharing a top — a two-page row — resolve to the first one); else first below / last above.
 */
export declare function pickPageAtFocus(pages: HTMLElement[], focusY: number): {
    el: HTMLElement;
    page: number;
    fraction: number;
} | null;
export declare function measurePageScrollProgress(root: HTMLElement | null | undefined, pane?: ReaderPaneId | null, readingOffsetPx?: number): PageScrollProgress | null;
export declare function applyPageScrollProgress(root: HTMLElement | null | undefined, progress: PageScrollProgress, behavior?: ScrollBehavior, pane?: ReaderPaneId | null, readingOffsetPx?: number): boolean;
export declare function scrollShellToPage(root: HTMLElement | null | undefined, pageNumber: number, behavior?: ScrollBehavior, pane?: ReaderPaneId | null): boolean;
/**
 * 用锁定的 progress 恢复位置。
 * 布局未稳时重试；同一 progress 反复 apply 是幂等的（不会越滚越远）。
 */
export declare function alignShellToProgress(getRoot: () => HTMLElement | null | undefined, progress: PageScrollProgress, options?: {
    behavior?: ScrollBehavior;
    pane?: ReaderPaneId | null;
    delaysMs?: number[];
    onDone?: () => void;
}): () => void;
export declare function alignShellToPage(getRoot: () => HTMLElement | null | undefined, pageNumber: number, options?: {
    behavior?: ScrollBehavior;
    pane?: ReaderPaneId | null;
    delaysMs?: number[];
    onDone?: () => void;
}): () => void;
export declare function clampPageNumber(page: number, numPages: number): number;
export declare function cloneProgress(p: PageScrollProgress): PageScrollProgress;
//# sourceMappingURL=scroll-to-page.d.ts.map
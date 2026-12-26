import { type ReaderRegionHighlight, type ReaderRegionRect } from "../shared/data/reader-regions.js";
import type { HoverWordsPlace } from "./hover-words-placement.js";
export type ReaderTextHoverTarget = {
    itemId: string;
    highlight: ReaderRegionHighlight;
    rect: ReaderRegionRect;
};
export declare function projectReaderTextHoverTargets(regions: readonly ReaderRegionHighlight[], width: number, height: number): ReaderTextHoverTarget[];
export declare function hitTestReaderTextHoverTarget(targets: readonly ReaderTextHoverTarget[], x: number, y: number): ReaderTextHoverTarget | null;
/**
 * 写剪贴板。`navigator.clipboard` 在非安全上下文（局域网 IP 打开的 http 页面）里不存在，
 * 退回 execCommand("copy")；两条都失败返回 false，不假装成功。
 */
export declare function copyReaderText(text: string): Promise<boolean>;
/**
 * 白边里要不要写翻译编号（和翻译调试、日志里的 item_id 同一个）：读者用不上，默认不显示；排查翻译问题时在阅读页地址后
 * 加 `?debug=1`（或 `&debug=1`）就出来，点一下复制。2026-11-12 以前每个读者都看得到。
 */
export declare function readerShowsItemIds(search?: string): boolean;
/** 白边里的那几个小字（停在上面、按上去不算离开这一段）。 */
export declare const READER_TEXT_HOVER_WORDS_CLASS = "reader-text-hover-words";
export type HoverWord = "id" | "source" | "edit" | "copy" | "zoom";
/**
 * 停在一段上写哪几个词。鼠标：只看译文时「原文」（就地换成原文，SourceBlocks.tsx），译文的正文、公式「改」，
 * 图、公式、表格「放大」；复制、放大一段字在右键菜单里（block-menu-items.ts）。手指没有右键：都写。
 */
export declare function hoverWords(target: ReaderTextHoverTarget | null, { pane, touch, canSource, canEdit, canZoom, showId }: {
    pane: "source" | "translated";
    /** 手指点出来的。 */
    touch: boolean;
    /** 能就地换成原文。 */
    canSource?: boolean;
    canEdit: boolean;
    canZoom: boolean;
    showId?: boolean;
}): HoverWord[];
/**
 * 停在内容块上（2026-12-26 用户同意去掉灰框和三颗圆钮）：停住约半秒，左边白边里淡淡写出「改」「放大」；
 * 只是路过什么都不出（出来的早晚在 CSS 里，react-pdf.css）。对照时左右两栏的同一段各有一条细线，看得出哪段对哪段
 * （悬停的 itemId 由 ReaderCompareGrid 共享）。双击 / 三击留给浏览器选词选段。
 */
export declare function ReaderTextHoverLayer({ target, pane, words, rect, place, touch, revisedCount, sourceShown, onSource, onEdit, onZoom }: {
    target: ReaderTextHoverTarget | null;
    pane?: "source" | "translated";
    words: readonly HoverWord[];
    /** 这一段贴着字的范围（不给就是原块）。 */
    rect?: ReaderRegionRect | null;
    place?: HoverWordsPlace | null;
    touch?: boolean;
    /** 这一块改过几次（精修、手改、助手改），写在「改」的提示里。 */
    revisedCount?: number;
    /** 这一段正换成原文看着。 */
    sourceShown?: boolean;
    onSource?: (itemId: string) => void;
    onEdit?: (itemId: string) => void;
    onZoom?: (itemId: string) => void;
}): import("react").JSX.Element;
//# sourceMappingURL=ReaderTextHoverLayer.d.ts.map
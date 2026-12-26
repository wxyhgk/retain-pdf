// 书页上选着的字，和把它复制出去（⌘C、浮条、右键三处共用；2026-12-26 从 ReaderSelectionLayer 分出来）。
import type { ReaderMenuItem } from "../../extensions/types.js";
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "../../pdf/reader-dom-contract.js";
import { selectionCleanText, selectionLayerOf } from "../../pdf/page-selection.js";
import { announceReaderCopy } from "../../shared/state/reader-copies.js";

export type ReaderPageSelection = {
  /** 收拾过的字。 */
  text: string;
  page: number;
  pane: "source" | "translated";
  /** 选区开头所在的文字层（给扩展的右键项认是哪一页）。 */
  layer: Element;
};

/** 现在书页上选着的字（pdf.js 文字层、HTML 页的两层，page-selection.ts）；没选着、选的不是书页上的字是 null。 */
export function readPageSelection(selection: Selection | null = globalThis.getSelection?.() ?? null): ReaderPageSelection | null {
  if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
  const range = selection.getRangeAt(0);
  const layer = selectionLayerOf(range);
  if (!layer) return null;
  const text = selectionCleanText(selection);
  if (!text) return null;
  const slot = layer.closest(`[${READER_PAGE_ATTR}]`);
  return {
    text,
    page: Math.max(1, Number(slot?.getAttribute(READER_PAGE_ATTR)) || 1),
    pane: slot?.getAttribute(READER_PANE_ATTR) === "translated" ? "translated" : "source",
    layer,
  };
}

/** 写剪贴板：先用 clipboard API；不行（局域网 http 打开的页面没有）就让浏览器复制现在的选区，copy 事件里换成收拾过的字。 */
export async function copySelectionText(text: string): Promise<boolean> {
  try {
    if (globalThis.navigator?.clipboard?.writeText) {
      await globalThis.navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 落到下面
  }
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  }
}

/** 复制书页上选的字，复制成了记进「最近复制」（右边的尺子里）。 */
export async function copyPicked({ text, page, pane }: Pick<ReaderPageSelection, "text" | "page" | "pane">): Promise<boolean> {
  const ok = await copySelectionText(text);
  if (ok) announceReaderCopy({ text, page, pane });
  return ok;
}

export const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");

/** 右键时选着书页上的字：菜单最上面的「复制」（「高亮这段」「批注这段」「问这段」是扩展的，跟在后面）。 */
export function selectionMenuItems(): ReaderMenuItem[] {
  const picked = readPageSelection();
  if (!picked) return [];
  return [{ key: "copy", label: "复制", hint: IS_MAC ? "⌘C" : "Ctrl+C", onSelect: () => { void copyPicked(picked); } }];
}

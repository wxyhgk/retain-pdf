// 这一处的回答写不写得进页边（2026-12-26 回答写在页边）：写不下就照旧开右边那一栏。
import type { ReaderAskAnchor } from "../contracts/ask.js";
import { inPlace, measureMargin } from "../margin/margin-place.js";
import { NOTES_WRITTEN_PX } from "../pdf/notes-column.js";
import { pageSelector, READER_PDF_PANE_CLASS } from "../pdf/reader-dom-contract.js";

/** 书页左右的留白，挪到头也还在。 */
const PAGE_EDGE = 16;

export type MarginView = {
  shellEl: HTMLElement | null;
  /** 眼前是对照。 */
  comparing: boolean;
  /** 旁注钉在右边：对照时两栏的都写在译文那一栏外面。 */
  pinned: boolean;
  /** 窗口放得下旁注那一条。 */
  fits: boolean;
};

export function roomInMargin({ shellEl, comparing, pinned, fits }: MarginView, { page, pane }: Pick<ReaderAskAnchor, "page" | "pane">): boolean {
  // 「书本」盖着平铺的书页时页边看不见。
  if (!shellEl || shellEl.closest(".reader-stage")?.querySelector(":scope > .reader-book")) return false;
  const slot = shellEl.querySelector(pageSelector(page, comparing && pinned ? "translated" : pane)) ?? (comparing ? null : shellEl.querySelector(pageSelector(page)));
  if (!slot) return false;
  if (inPlace(measureMargin(slot).room)) return true;
  // 单页、这本书还没写过东西：写上去书页就往左靠（app/use-page-frame.ts），算靠过去以后够不够。
  const area = slot.closest(`.${READER_PDF_PANE_CLASS}`);
  if (comparing || !fits || !area || slot.closest("[data-reader-spread]")) return false;
  return area.clientWidth - slot.getBoundingClientRect().width >= NOTES_WRITTEN_PX + PAGE_EDGE;
}

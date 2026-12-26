// 右键一段时菜单最上面那一行：改这段、复制这段、放大看（2026-12-26；以前是鼠标一停就出来的三颗圆钮）。
// 选着字时不出：那时说的是选中的字，不是整段。
import { copyReaderText } from "../../pdf/ReaderTextHoverLayer.js";
import type { ReaderMenuItem } from "../../extensions/types.js";
import { canEditReaderKind } from "../../shared/data/block-edit.js";
import { readerRegionCopyText, readerRegionKindForRegion, type ReaderRegion } from "../../shared/data/reader-regions.js";
import { announceReaderCopy } from "../../shared/state/reader-copies.js";

export function blockMenuItems({ regions, itemId, page, pane, editBlock, zoomBlock }: {
  regions: readonly ReaderRegion[];
  /** 鼠标底下是哪一段；没有就没有这一行。 */
  itemId: string | null;
  page: number;
  pane: "source" | "translated";
  editBlock?: ((itemId: string) => void) | null;
  zoomBlock?: (itemId: string) => void;
}): ReaderMenuItem[] {
  const region = itemId ? regions.find((item) => item.itemId === itemId) : undefined;
  if (!itemId || !region) return [];
  const kind = readerRegionKindForRegion(region);
  const text = readerRegionCopyText(region, pane);
  const items: ReaderMenuItem[] = [];
  if (editBlock && canEditReaderKind(kind)) items.push({ key: "block-edit", label: "改这段译文", hint: "E", onSelect: () => editBlock(itemId) });
  if (text) {
    items.push({
      key: "block-copy",
      label: kind === "formula" ? "复制 LaTeX" : kind === "table" ? "复制表格" : "复制这段",
      onSelect: () => { void copyReaderText(text).then((ok) => { if (ok) announceReaderCopy({ text, page, pane }); }); },
    });
  }
  if (zoomBlock) items.push({ key: "block-zoom", label: "放大看", onSelect: () => zoomBlock(itemId) });
  return items;
}

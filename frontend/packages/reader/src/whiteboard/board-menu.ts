// 右键菜单、选字浮条上的「放上白板」「在白板上讲」：选着字放字；对着公式放公式（能改的），对着图、表放截图。
// 都不是的时候「放上白板」灰着，悬停写着怎样才能放。
import { BoardIcon } from "@retainpdf/icons";

import { nearestRegion } from "../ask/anchor.js";
import { readPageSelection } from "../components/react-pdf/ReaderSelectionLayer.js";
import { zoomRegionIn } from "../components/react-pdf/ReaderZoomViewer.js";
import type { ReaderApi, ReaderMenuContext, ReaderMenuItem } from "../extensions/types.js";
import { captureRegion } from "../pdf/capture-region.js";
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "../pdf/reader-dom-contract.js";
import { selectionPageRects } from "../pdf/selection-bands.js";
import {
  extractReaderFormulaLatex, isStructuredReaderRegion, projectReaderRegion, readerRegionContent, readerRegionKindForRegion, resolveReaderRegionHighlight,
  type ReaderMetadata, type ReaderRegion,
} from "../shared/data/reader-regions.js";
import type { BoardDrop, SourceRef } from "./board-inbox.js";

type Pane = "source" | "translated";
export type BoardMenuApi = Pick<ReaderApi, "regions" | "metadata" | "hoveredItemId" | "pdfDocuments" | "translatedPane">;

/** 板上一张卡片放得下这么多字；再长就不是摘录了。 */
const TEXT_LIMIT = 4000;

/** 这一点落在哪个公式、图、表里（套着的取最小的）；不在里面是 null。 */
export function pictureRegionAt(regions: readonly ReaderRegion[], metadata: ReaderMetadata | null, pane: Pane, page: number, point: { x: number; y: number }): ReaderRegion | null {
  let best: ReaderRegion | null = null;
  let smallest = Infinity;
  for (const region of regions) {
    if (!isStructuredReaderRegion(region)) continue;
    const highlight = resolveReaderRegionHighlight(region, metadata, pane);
    const rect = highlight?.box.page === page ? projectReaderRegion(highlight, 1, 1) : null;
    if (!rect || point.x < rect.left || point.x > rect.left + rect.width || point.y < rect.top || point.y > rect.top + rect.height) continue;
    if (rect.width * rect.height < smallest) {
      best = region;
      smallest = rect.width * rect.height;
    }
  }
  return best;
}

function regionUnder(api: BoardMenuApi, { target, clientX, clientY, page }: ReaderMenuContext): { region: ReaderRegion; pane: Pane } | null {
  const slot = target.closest(`[${READER_PAGE_ATTR}]`);
  if (!slot || page < 1) return null;
  const pane: Pane = slot.getAttribute(READER_PANE_ATTR) === "translated" ? "translated" : "source";
  const hovered = api.regions.find((region) => region.itemId === api.hoveredItemId());
  if (hovered && isStructuredReaderRegion(hovered)) return { region: hovered, pane };
  const box = slot.getBoundingClientRect();
  if (box.width <= 0 || box.height <= 0) return null;
  const region = pictureRegionAt(api.regions, api.metadata, pane, page, { x: (clientX - box.left) / box.width, y: (clientY - box.top) / box.height });
  return region ? { region, pane } : null;
}

/** 这一块的图：译文栏没有译文 PDF 可画时用原文那一份（图、公式两边一样）。 */
async function pictureOf(api: BoardMenuApi, region: ReaderRegion, pane: Pane): Promise<Blob> {
  const translated = pane === "translated" ? api.pdfDocuments.translated ?? await api.translatedPane.loadPdf().catch(() => null) : null;
  const from: Pane = translated ? "translated" : "source";
  const place = zoomRegionIn(region, api.metadata, from);
  if (!place) throw new Error("这一块在书页上的位置认不出来");
  return captureRegion({ source: api.pdfDocuments.source, translated }, { page: place.page, pane: from, region: place.fraction });
}

export function boardMenuItems(api: BoardMenuApi, context: ReaderMenuContext, { put, teachBlocked }: {
  put: (drop: BoardDrop) => void;
  /** 现在不能让 AI 讲的原因；能讲是空的。 */
  teachBlocked: string;
}): ReaderMenuItem[] {
  const item = { key: "whiteboard", label: "放上白板", icon: BoardIcon };
  const picked = readPageSelection();
  if (picked) {
    const text = picked.text.slice(0, TEXT_LIMIT);
    const first = selectionPageRects()[0]?.rects[0];
    const region = first ? nearestRegion(api.regions, api.metadata, picked.pane, picked.page, { x: first.x + Math.min(first.w, 0.01), y: first.y + first.h / 2 }) : null;
    const source: SourceRef = { page: picked.page, pane: picked.pane, ...(region ? { itemId: region.itemId } : {}) };
    // 放上去就收掉选区：白板打开时书页会变窄，留着的色带对不上字。
    const take = (drop: BoardDrop) => {
      globalThis.getSelection?.()?.removeAllRanges();
      put(drop);
    };
    return [
      { ...item, inSelectionBar: "白板", onSelect: () => take({ kind: "quote", text, source }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...(teachBlocked ? { disabled: teachBlocked } : {}), onSelect: () => take({ kind: "teach", text, source }) },
    ];
  }
  const under = regionUnder(api, context);
  if (!under) return [{ ...item, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {} }];
  const { region, pane } = under;
  const source: SourceRef = { page: zoomRegionIn(region, api.metadata, pane)?.page ?? context.page, pane, itemId: region.itemId };
  const picture = () => pictureOf(api, region, pane);
  const tex = readerRegionKindForRegion(region) === "formula" ? extractReaderFormulaLatex(readerRegionContent(region, "source")) : "";
  return [{ ...item, onSelect: () => put(tex ? { kind: "formula", tex, source, picture } : { kind: "picture", source, picture }) }];
}

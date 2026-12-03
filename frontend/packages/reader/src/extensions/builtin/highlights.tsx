// 选中高亮作为内置扩展（2026-12-03 用户：「增加选中高亮」，定了存数据库、只要黄色；方案 docs/ops/planning/reader-redesign/20261203-选中高亮.md）。
// 登记：右键菜单「高亮这段」（选字浮条上写「高亮」，荧光笔图标）、每页一层黄色（按页宽高的比例画，不接鼠标、不挡选字）。
// 点在已有的高亮上（没在拖选）：那里浮一条「复制 · 删除高亮」。宿主没给高亮端口、没有书编号就什么都不登记。
import { useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import { Copy, Highlighter, Trash2 } from "lucide-react";
import { Button } from "@retainpdf/ui";

import { nearestRegion } from "../../ask/anchor.js";
import { copySelectionText, readPageSelection } from "../../components/react-pdf/ReaderSelectionLayer.js";
import type { ReaderHighlight, ReaderHighlightsPort } from "../../contracts/highlights.js";
import { readerSessionDataPort } from "../../external.js";
import { useReaderHighlights, type ReaderHighlights } from "../../hooks/use-reader-highlights.js";
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "../../pdf/reader-dom-contract.js";
import { pageBoxOf, selectionPageRects } from "../../pdf/selection-bands.js";
import { findSameHighlight, highlightsOnPage, hitHighlight } from "../../shared/content/reader-highlights.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderApi, ReaderContribution, ReaderExtension, ReaderMenuItem } from "../types.js";

/** 一条高亮最多这么多字（后端上限 4000）。 */
const TEXT_LIMIT = 4000;

type Picked = { highlight: ReaderHighlight; left: number; top: number };

function highlightsPort(): ReaderHighlightsPort | null {
  try {
    return readerSessionDataPort().highlights ?? null;
  } catch {
    return null;
  }
}

/** 右键 / 浮条上的「高亮」：现在选着书页上的字才有；选区跨页就一页划一条。对比版本的左栏不划。 */
export function highlightMenuItems(api: Pick<ReaderApi, "regions" | "metadata" | "versionId">, store: Pick<ReaderHighlights, "highlights" | "add">): ReaderMenuItem[] {
  const picked = readPageSelection();
  if (!picked) return [];
  const groups = selectionPageRects().filter((group) => group.pane === "source" || group.pane === "translated");
  if (!groups.length) return [];
  const text = picked.text.slice(0, TEXT_LIMIT);
  const done = groups.every((group) => findSameHighlight(store.highlights, group.page, group.pane, text));
  return [{
    key: "highlight",
    label: done ? "已高亮" : "高亮这段",
    inSelectionBar: done ? undefined : "高亮",
    icon: Highlighter,
    onSelect: () => {
      if (done) return;
      for (const group of groups) {
        const pane = group.pane as "source" | "translated";
        const first = group.rects[0];
        const region = nearestRegion(api.regions, api.metadata, pane, group.page, { x: first.x + Math.min(first.w, 0.01), y: first.y + first.h / 2 });
        void store.add({
          page: group.page,
          pane,
          versionId: pane === "translated" ? api.versionId : null,
          itemId: region?.itemId ?? null,
          rects: group.rects.slice(0, 200),
          text,
          color: "yellow",
        });
      }
      globalThis.getSelection?.()?.removeAllRanges();
    },
  }];
}

function HighlightLayer({ highlights, width, height }: { highlights: readonly ReaderHighlight[]; width: number; height: number }): ReactElement | null {
  if (!highlights.length) return null;
  return (
    <div className="reader-highlight-layer" style={{ width, height }} aria-hidden="true">
      {highlights.flatMap((highlight) => highlight.rects.map((rect, index) => (
        <div
          key={`${highlight.id}-${index}`}
          className={`reader-highlight is-${highlight.color}`}
          style={{ left: rect.x * width, top: rect.y * height, width: rect.w * width, height: rect.h * height }}
        />
      )))}
    </div>
  );
}

function HighlightBar({ picked, onRemove, onClose }: { picked: Picked; onRemove: () => void; onClose: () => void }): ReactElement {
  const [copied, setCopied] = useState(false);
  return (
    <div
      className="reader-selection-bar reader-highlight-bar"
      role="toolbar"
      aria-label="高亮"
      style={{ left: picked.left, top: picked.top }}
      onPointerDown={(event) => event.preventDefault()}
    >
      <Button className="reader-selection-action" title="复制这段" onClick={() => { void copySelectionText(picked.highlight.text).then((ok) => { setCopied(ok); if (ok) setTimeout(onClose, 600); }); }}>
        <Copy size={14} strokeWidth={1.75} aria-hidden />
        <span>{copied ? "已复制" : "复制"}</span>
      </Button>
      <Button className="reader-selection-action" title="删除这条高亮" onClick={onRemove}>
        <Trash2 size={14} strokeWidth={1.75} aria-hidden />
        <span>删除高亮</span>
      </Button>
    </div>
  );
}

function HighlightsExtension(): ReactElement | null {
  const api = useReaderApi();
  const port = useMemo(highlightsPort, []);
  const store = useReaderHighlights(port, api.documentId);
  const [picked, setPicked] = useState<Picked | null>(null);
  const { shellEl, versionId } = api;
  const enabled = Boolean(port && api.documentId);

  // 点在高亮上：浮条放在点的那一处上面（固定定位）；拖选、点别处、滚动、Esc 收起。
  useEffect(() => {
    if (!shellEl || !enabled) return undefined;
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || !globalThis.getSelection?.()?.isCollapsed) return;
      const slot = (event.target as Element | null)?.closest?.(`[${READER_PAGE_ATTR}][${READER_PANE_ATTR}]`);
      const box = slot ? pageBoxOf(slot) : null;
      if (!box) return;
      const onPage = highlightsOnPage(store.highlights, box.page, box.pane, versionId);
      const hit = hitHighlight(onPage, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
      setPicked(hit ? { highlight: hit, left: event.clientX, top: Math.max(8, event.clientY - 42) } : null);
    };
    const close = () => setPicked(null);
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    shellEl.addEventListener("click", onClick);
    shellEl.addEventListener("scroll", close, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      shellEl.removeEventListener("click", onClick);
      shellEl.removeEventListener("scroll", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [shellEl, enabled, store.highlights, versionId]);

  const { highlights, add } = store;
  const { regions, metadata } = api;
  const menuItems = useCallback(() => highlightMenuItems({ regions, metadata, versionId }, { highlights, add }), [regions, metadata, versionId, highlights, add]);
  const contribution = useMemo<ReaderContribution>(() => (enabled ? {
    menuItems,
    pageLayer: ({ page, pane, width, height, active }) => (active && pane !== "compare"
      ? <HighlightLayer highlights={highlightsOnPage(highlights, page, pane, versionId)} width={width} height={height} />
      : null),
  } : {}), [enabled, menuItems, highlights, versionId]);
  useReaderContribution(contribution);

  return (
    <>
      {picked ? (
        <HighlightBar
          picked={picked}
          onClose={() => setPicked(null)}
          onRemove={() => { setPicked(null); void store.remove(picked.highlight.id); }}
        />
      ) : null}
      {store.error ? <div className="reader-highlight-error" role="status">{store.error}</div> : null}
    </>
  );
}

export const readerHighlightsExtension: ReaderExtension = { id: "highlights", title: "高亮", Component: HighlightsExtension };

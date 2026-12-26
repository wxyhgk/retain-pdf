// 选中高亮作为内置扩展（2026-12-03 用户：「增加选中高亮」，定了存数据库、只要黄色；方案 docs/ops/planning/reader-redesign/20261203-选中高亮.md）。
// 登记：右键菜单「高亮这段」（选字浮条上写「高亮」，荧光笔图标）、每页一层黄色（按页宽高的比例画，不接鼠标、不挡选字）。
// 点在已有的高亮上（没在拖选）：那里浮一条「批注 · 重点 · 复制 · 删除」；右键点在上面也能标重点（2026-12-26）。宿主没给高亮端口、没有书编号就什么都不登记。
// 2026-12-24 加「批注」：划上黄色、打开批注面板接着写；这本书的高亮列在那里（annotations/）。
import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { AnnotateIcon, CopyIcon, DeleteIcon, HighlightIcon, ImportantIcon, ImportantOnIcon, ITEM_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";

import { nearestRegion } from "../../ask/anchor.js";
import { copyPicked, readPageSelection } from "../../components/react-pdf/selection-copy.js";
import { useReaderAnnotations, type AnnotationFocus } from "../../annotations/annotations-state.js";
import type { ReaderHighlight } from "../../contracts/highlights.js";
import type { ReaderHighlights } from "../../hooks/use-reader-highlights.js";
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "../../pdf/reader-dom-contract.js";
import { pagePointOf, pageSurfaceOf } from "../../pdf/page-surface.js";
import { pageBoxOf, selectionPageRects } from "../../pdf/selection-bands.js";
import { findSameHighlight, highlightsOnPage, hitHighlight } from "../../shared/content/reader-highlights.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderApi, ReaderBookMarker, ReaderContribution, ReaderExtension, ReaderMenuContext, ReaderMenuItem } from "../types.js";

/** 一条高亮最多这么多字（后端上限 4000）。 */
const TEXT_LIMIT = 4000;

/** 浮条半个宽（它按点的那一处横向居中）：靠窗口两边的高亮，浮条不伸出去。 */
const BAR_HALF = 146;

type Picked = { highlight: ReaderHighlight; left: number; top: number };

type HighlightApi = Pick<ReaderApi, "regions" | "metadata" | "versionId">;
type HighlightStore = Pick<ReaderHighlights, "highlights" | "add" | "setImportant">;

/** 现在选着的书页上的字，一页一条；done 是都划过了。mark 划上（划完选区收掉）：每页那条，划过的是原来那条，没存成的是 null；important 新划的直接标成重点。 */
function selectionToMark(api: HighlightApi, store: Pick<HighlightStore, "highlights" | "add">) {
  const picked = readPageSelection();
  if (!picked) return null;
  const groups = selectionPageRects().filter((group) => group.pane === "source" || group.pane === "translated");
  if (!groups.length) return null;
  const text = picked.text.slice(0, TEXT_LIMIT);
  const sames = groups.map((group) => findSameHighlight(store.highlights, group.page, group.pane, text));
  const mark = (important = false): Promise<ReaderHighlight | null>[] => {
    const marked = groups.map(async (group, index) => {
      const pane = group.pane as "source" | "translated";
      if (sames[index]) return sames[index];
      const first = group.rects[0];
      const region = nearestRegion(api.regions, api.metadata, pane, group.page, { x: first.x + Math.min(first.w, 0.01), y: first.y + first.h / 2 });
      return store.add({
        page: group.page,
        pane,
        versionId: pane === "translated" ? api.versionId : null,
        itemId: region?.itemId ?? null,
        rects: group.rects.slice(0, 200),
        text,
        color: "yellow",
        important,
      });
    });
    globalThis.getSelection?.()?.removeAllRanges();
    return marked;
  };
  return { mark, sames, done: sames.every(Boolean) };
}

/** 右键 / 浮条上的「高亮」「批注」：现在选着书页上的字才有；选区跨页就一页划一条，批注写在第一条上。对比版本的左栏不划。
 *  annotate 不给（这里写不了字）就没有「批注」。 */
export function highlightMenuItems(
  api: HighlightApi,
  store: HighlightStore,
  annotate: ((highlight: ReaderHighlight) => void) | null = null,
): ReaderMenuItem[] {
  const found = selectionToMark(api, store);
  if (!found) return [];
  const { done, mark, sames } = found;
  const marked = sames.every((highlight) => highlight?.important);
  let fresh: Promise<ReaderHighlight | null>[] = [];
  return [{
    key: "highlight",
    label: done ? "已高亮" : "高亮这段",
    inSelectionBar: done ? undefined : "高亮",
    icon: HighlightIcon,
    onSelect: () => {
      if (!done) fresh = mark();
    },
    // 浮条上先高亮，原地再问一声要不要标成重点；划过的那段浮条上直接是「重点」。
    then: {
      label: "重点",
      icon: ImportantIcon,
      onSelect: () => {
        for (const highlight of fresh) void highlight.then((saved) => { if (saved && !saved.important) return store.setImportant(saved.id, true); });
      },
    },
  }, {
    key: "important",
    label: marked ? "取消重点" : "标为重点",
    inSelectionBar: done ? (marked ? "取消重点" : "重点") : undefined,
    icon: marked ? ImportantOnIcon : ImportantIcon,
    onSelect: () => {
      for (const highlight of mark(true)) void highlight.then((saved) => { if (saved && saved.important === marked) return store.setImportant(saved.id, !marked); });
    },
  }, ...(annotate ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: AnnotateIcon,
    onSelect: () => void mark()[0].then((highlight) => { if (highlight) annotate(highlight); }),
  }] : [])];
}

function HighlightLayer({ highlights, width, height, focus, shown }: { highlights: readonly ReaderHighlight[]; width: number; height: number; focus: AnnotationFocus | null; shown: { current: number } }): ReactElement | null {
  const host = useRef<HTMLDivElement | null>(null);
  // 在批注面板里点了这一条：滚到屏幕中间、亮一下（翻页只到页顶，那几行可能不在眼前）。
  // 指过一次就算（shown 几页共用）：翻走再翻回来，这一层重新画出来，不能又把书页拉回去。
  const here = useRef(0);
  const fresh = focus !== null && (shown.current !== focus.serial || here.current === focus.serial);
  const pointed = fresh && focus?.from === "list" ? highlights.find((highlight) => `highlight:${highlight.id}` === focus.key)?.id : undefined;
  useEffect(() => {
    if (!pointed) return undefined;
    const serial = focus!.serial;
    if (here.current === serial) return undefined;
    const timer = setTimeout(() => {
      shown.current = serial;
      here.current = serial;
      host.current?.querySelector(".is-pointed")?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(timer);
  }, [pointed, focus?.serial]);
  if (!highlights.length) return null;
  return (
    <div ref={host} className="reader-highlight-layer" style={{ width, height }} aria-hidden="true">
      {highlights.flatMap((highlight) => highlight.rects.map((rect, index) => (
        <div
          key={`${highlight.id}-${index}${highlight.id === pointed ? `-${focus?.serial}` : ""}`}
          className={`reader-highlight is-${highlight.color}${highlight.id === pointed ? " is-pointed" : ""}`}
          style={{ left: rect.x * width, top: rect.y * height, width: rect.w * width, height: rect.h * height }}
        />
      )))}
    </div>
  );
}

function HighlightBar({ picked, important, onAnnotate, onImportant, onRemove, onClose }: { picked: Picked; important: boolean; onAnnotate: (() => void) | null; onImportant: () => void; onRemove: () => void; onClose: () => void }): ReactElement {
  const [copied, setCopied] = useState(false);
  return (
    <div
      className="reader-selection-bar reader-highlight-bar"
      role="toolbar"
      aria-label="高亮"
      style={{ left: picked.left, top: picked.top }}
      onPointerDown={(event) => event.preventDefault()}
    >
      {onAnnotate ? (
        <Button className="reader-selection-action" title="给这段写批注" onClick={onAnnotate}>
          <AnnotateIcon {...ITEM_ICON} aria-hidden />
          <span>批注</span>
        </Button>
      ) : null}
      <Button className="reader-selection-action" title={important ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字"} onClick={onImportant}>
        {important ? <ImportantOnIcon {...ITEM_ICON} aria-hidden /> : <ImportantIcon {...ITEM_ICON} aria-hidden />}
        <span>{important ? "取消重点" : "重点"}</span>
      </Button>
      <Button className="reader-selection-action" title="复制这段" onClick={() => { void copyPicked(picked.highlight).then((ok) => { setCopied(ok); if (ok) setTimeout(onClose, 600); }); }}>
        <CopyIcon {...ITEM_ICON} aria-hidden />
        <span>{copied ? "已复制" : "复制"}</span>
      </Button>
      <Button className="reader-selection-action" title="删除这条高亮" onClick={onRemove}>
        <DeleteIcon {...ITEM_ICON} aria-hidden />
        <span>删除</span>
      </Button>
    </div>
  );
}

function HighlightsExtension(): ReactElement | null {
  const api = useReaderApi();
  const { highlights: store, annotations, canHighlight: enabled, canWrite, focus, point, annotate, setImportant, remove } = useReaderAnnotations();
  const [picked, setPicked] = useState<Picked | null>(null);
  const shown = useRef(0);
  const barOpen = useRef(false);
  barOpen.current = Boolean(picked);
  const { shellEl, versionId } = api;

  // 点在高亮上：浮条放在点的那一处上面（固定定位）；拖选、点别处、滚动、Esc 收起。
  useEffect(() => {
    if (!shellEl || !enabled) return undefined;
    // 书页区整个听着：「书本」盖在滚动外壳旁边，点在它上面的换成平铺的书页上的同一处。
    const stage = shellEl.closest(".reader-stage") ?? shellEl;
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || globalThis.getSelection?.()?.isCollapsed === false) return;
      const at = pagePointOf(event);
      const slot = at.target?.closest?.(`[${READER_PAGE_ATTR}][${READER_PANE_ATTR}]`);
      const box = slot ? pageBoxOf(slot) : null;
      if (!box) {
        if (pageSurfaceOf(at.target)) setPicked(null);
        return;
      }
      const onPage = highlightsOnPage(store.highlights, box.page, box.pane, versionId);
      const hit = hitHighlight(onPage, (at.clientX - box.left) / box.width, (at.clientY - box.top) / box.height);
      setPicked(hit ? { highlight: hit, left: Math.max(BAR_HALF, Math.min(event.clientX, globalThis.innerWidth - BAR_HALF)), top: Math.max(8, event.clientY - 42) } : null);
      if (hit) point(`highlight:${hit.id}`, "page");
    };
    const close = () => setPicked(null);
    // 浮条开着时 Esc 只收浮条，不把右边的面板也关了（面板在 window 上听，这里先拦下）。
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !barOpen.current) return;
      event.stopPropagation();
      close();
    };
    stage.addEventListener("click", onClick as EventListener);
    stage.addEventListener("scroll", close, { capture: true, passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      stage.removeEventListener("click", onClick as EventListener);
      stage.removeEventListener("scroll", close, { capture: true });
      document.removeEventListener("keydown", onKey);
    };
  }, [shellEl, enabled, store.highlights, versionId, point]);

  const { highlights, add, setImportant: markHighlight, remove: drop } = store;
  const { regions, metadata } = api;
  const menuItems = useCallback((context: ReaderMenuContext): ReaderMenuItem[] => {
    const picked = highlightMenuItems({ regions, metadata, versionId }, { highlights, add, setImportant: markHighlight }, canWrite ? annotate : null);
    if (picked.length) return picked;
    // 没选着字、右键点在划过的那段上。
    const at = pagePointOf(context);
    const slot = at.target?.closest?.(`[${READER_PAGE_ATTR}][${READER_PANE_ATTR}]`);
    const box = slot ? pageBoxOf(slot) : null;
    const hit = box ? hitHighlight(highlightsOnPage(highlights, box.page, box.pane, versionId), (at.clientX - box.left) / box.width, (at.clientY - box.top) / box.height) : null;
    const entry = hit ? annotations.find(({ highlight }) => highlight?.id === hit.id) : null;
    return entry ? [{
      key: "important",
      label: entry.important ? "取消重点" : "标为重点",
      icon: entry.important ? ImportantOnIcon : ImportantIcon,
      onSelect: () => void setImportant(entry, !entry.important),
    }] : [];
  }, [regions, metadata, versionId, highlights, add, markHighlight, canWrite, annotate, annotations, setImportant]);
  const marker = useMemo<ReaderBookMarker>(() => ({
    mark: async () => {
      const found = selectionToMark({ regions, metadata, versionId }, { highlights, add });
      if (!found) return [];
      const marked = await Promise.all(found.mark());
      return marked.filter((highlight, index): highlight is ReaderHighlight => Boolean(highlight) && !found.sames[index]);
    },
    at: (page, pane, x, y) => hitHighlight(highlightsOnPage(highlights, page, pane, versionId), x, y),
    erasable: ({ id }) => !id.startsWith("pending-") && !annotations.some(({ highlight, note }) => highlight?.id === id && note),
    remove: ({ id }) => drop(id),
    restore: ({ id: _id, createdAt: _createdAt, ...input }) => add(input),
  }), [regions, metadata, versionId, highlights, add, drop, annotations]);
  const contribution = useMemo<ReaderContribution>(() => (enabled ? {
    menuItems,
    pageLayer: ({ page, pane, width, height, active }) => (active && pane !== "compare"
      ? <HighlightLayer highlights={highlightsOnPage(highlights, page, pane, versionId)} width={width} height={height} focus={focus} shown={shown} />
      : null),
    book: {
      marker,
      paint: (page, pane) => highlightsOnPage(highlights, page, pane, versionId).map(({ id, rects }) => ({
        kind: "highlight", id, rects, pointed: focus?.from === "list" && focus.key === `highlight:${id}` ? focus.serial : undefined,
      })),
    },
  } : {}), [enabled, menuItems, highlights, versionId, focus, marker]);
  useReaderContribution(contribution);

  const chosen = picked ? annotations.find(({ highlight }) => highlight?.id === picked.highlight.id) : null;
  return (
    <>
      {picked ? (
        <HighlightBar
          picked={picked}
          important={chosen?.important ?? false}
          onImportant={() => {
            setPicked(null);
            if (chosen) void setImportant(chosen, !chosen.important);
          }}
          onClose={() => setPicked(null)}
          onAnnotate={canWrite ? () => { setPicked(null); annotate(picked.highlight); } : null}
          onRemove={() => {
            setPicked(null);
            if (chosen) void remove(chosen).catch(() => {});
          }}
        />
      ) : null}
      {store.error ? <div className="reader-highlight-error" role="status">{store.error}</div> : null}
    </>
  );
}

export const readerHighlightsExtension: ReaderExtension = { id: "highlights", title: "高亮", Component: HighlightsExtension };

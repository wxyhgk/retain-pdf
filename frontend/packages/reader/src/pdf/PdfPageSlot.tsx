// 单页：对齐旧 createManualPageElement + setManualPageSize（固定宽高）
// 对照时 syncedMinHeight 来自 syncReaderPageRows 的 max 高度

import { renderMarkedText } from "../shared/content/reader-text-marks.js";
import { readerRegionKindForRegion } from "../shared/data/reader-regions.js";
import {
  Fragment,
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Page } from "react-pdf";
import {
  READER_NATURAL_HEIGHT_ATTR,
  READER_PAGE_ATTR,
  READER_PAGE_SLOT_CLASS,
  READER_PANE_ATTR,
  READER_PDF_PAGE_CLASS,
  READER_PDF_PAGE_PLACEHOLDER_CLASS,
  type ReaderPaneId,
} from "./reader-dom-contract.js";
import {
  projectReaderRegion,
  type ReaderRegionHighlight,
} from "../shared/data/reader-regions.js";
import {
  hitTestReaderTextHoverTarget,
  hoverWords,
  projectReaderTextHoverTargets,
  READER_TEXT_HOVER_WORDS_CLASS,
  ReaderTextHoverLayer,
  readerShowsItemIds,
} from "./ReaderTextHoverLayer.js";
import { SourceBlocksLayer, useSourceBlocks } from "./SourceBlocks.js";
import { EditedTranslationOverlay } from "./EditedTranslationOverlay.js";
import { useHoverPresentation } from "./hover-presentation.js";
import { inWordsLane } from "./hover-words-placement.js";
import { READER_INLINE_EDIT_CLASS, ReaderInlineBlockEditor } from "./ReaderInlineBlockEditor.js";
import { LiveTranslationOverlay } from "./LiveTranslationOverlay.js";
import { LayoutPageHost } from "./LayoutPageLayer.js";
import { useReaderContext } from "../components/react-pdf/reader-context.js";
import { highlightFindTerm } from "../shared/content/reader-find.js";
import type { ReaderLiveTranslationLayoutPage as LiveTranslationLayoutPage } from "../contracts/live-translation.js";
import type { LiveTranslationPageState } from "../shared/data/live-translation-state.js";

export const DEFAULT_ASPECT = 1.414;

type PdfPageSlotProps = {
  pageNumber: number;
  width: number;
  devicePixelRatio: number;
  pane?: ReaderPaneId;
  /** pane-level windowing decides whether the page canvas should be mounted */
  active?: boolean;
  /** 眼前的页才挂文字层和实时译文框（PdfDocumentPane 的 TEXT_ROOT_MARGIN）；不给就挂（单测、没有 IntersectionObserver）。 */
  textLayer?: boolean;
  /** 对照左右同页 max 高度 */
  syncedMinHeight?: number;
  onMetrics?: () => void;
  /** windowed rendering: aspect cache from pane to keep placeholder height correct */
  cachedAspect?: number;
  onAspectChange?: (pageNumber: number, aspect: number) => void;
  /** pane-level windowing sentinel registration (the pane observer owns activeness) */
  sentinelRef?: (el: HTMLDivElement | null) => void;
  regionHighlight?: ReaderRegionHighlight | null;
  regionTargets?: ReaderRegionHighlight[];
  /**
   * 对照阅读时左右两栏共享的悬停块（itemId）。给了 onHoverRegion 就由外面管，
   * 鼠标在哪栏，两栏都画同一块的框；没给（单栏）就用本页自己的状态。
   */
  hoveredRegionId?: string | null;
  onHoverRegion?: (itemId: string | null) => void;
  liveTranslationLayout?: LiveTranslationLayoutPage;
  liveTranslationPage?: LiveTranslationPageState;
  showLiveTranslation?: boolean;
  /** 叠层开着、别的页有译文、这一页还没有：页顶提示「还没翻到」。 */
  liveTranslationMissing?: boolean;
};

function PdfPageSlotInner({
  pageNumber,
  width,
  devicePixelRatio,
  pane,
  active = false,
  textLayer = true,
  syncedMinHeight = 0,
  onMetrics,
  cachedAspect,
  onAspectChange,
  sentinelRef,
  regionHighlight = null,
  regionTargets = [],
  hoveredRegionId,
  onHoverRegion,
  liveTranslationLayout,
  liveTranslationPage,
  showLiveTranslation = pane === "source",
  liveTranslationMissing = false,
}: PdfPageSlotProps) {
  // 改过的块（来自阅读器上下文；单测里直接渲染时没有，就不画标记）。
  const readerContext = useReaderContext();
  const revisedBlocks = readerContext?.revisedBlocks;
  const blockEdit = readerContext?.blockEdit;
  const pendingEdits = blockEdit?.pendingEdits;
  const editBlock = readerContext?.editBlock;
  // 左栏搜索的词：文字层里每处命中包一个 <mark>（reader-find.ts 的 highlightFindTerm）。没有词时不给 renderer，
  // react-pdf 照原样画文字层，不多一遍 innerHTML。
  const findTerm = readerContext?.findTerm || "";
  // 扩展的页面层看的栏：对比版本时左栏放的是另一份译文（"compare"），画笔按栏存笔迹要分开。
  const layerPane = pane === "translated" ? "translated" : readerContext?.compareVersion ? "compare" : "source";
  // 译文栏用 HTML 画：这一页在版面里就盖上版面、不挂原文的文字层（不然选中、搜到的是底下的原文）。
  const translatedLayout = pane === "translated" ? readerContext?.translatedLayout ?? null : null;
  const layoutCovers = Boolean(translatedLayout?.source.pages.has(pageNumber));
  // 扩展标出来的几段（贡献表的 textMarks，例如书里的引用「图 2.1」）包成 <mark>（reader-text-marks.ts）；悬停、点了怎样由扩展自己接。
  const textMarks = readerContext?.textMarks;
  const customTextRenderer = useMemo(
    () => (textMarks
      ? ({ str }: { str: string }) => renderMarkedText(str, textMarks(str, { page: pageNumber, pane: layerPane }), findTerm)
      : findTerm ? ({ str }: { str: string }) => highlightFindTerm(str, findTerm) : undefined),
    [findTerm, textMarks, pageNumber, layerPane],
  );
  const aspectRef = useRef(cachedAspect ?? DEFAULT_ASPECT);
  const [aspect, setAspect] = useState(aspectRef.current);

  // keep local aspect in sync with pane-level cache (e.g. after remount)
  useEffect(() => {
    if (cachedAspect != null && Math.abs(cachedAspect - aspectRef.current) >= 0.001) {
      aspectRef.current = cachedAspect;
      setAspect(cachedAspect);
    }
  }, [cachedAspect]);

  const sentinelRefRef = useRef(sentinelRef);
  sentinelRefRef.current = sentinelRef;
  // Stable callback ref that forwards the slot node to the pane's per-page
  // sentinel registration. Keeping its identity stable avoids re-attaching the
  // observer on every render.
  const pageBoxRef = useRef<HTMLDivElement | null>(null);
  const sentinelCallbackRef = useRef<(el: HTMLDivElement | null) => void>((el: HTMLDivElement | null) => {
    pageBoxRef.current = el;
    sentinelRefRef.current?.(el);
  }).current;

  // 页宽（或像素比）一变，react-pdf 先把画布清掉、藏起来，新的画好才露出来（Page/Canvas.js）；拖分隔线时宽度
  // 一路在变，每次都没画完就被下一次取消，页一直是白的。照 pdf.js 阅读器：清之前把眼前这张拷一份盖在上面、
  // 按新宽度用 CSS 缩放显示，新的画好（onRenderSuccess）再拿掉。layout effect 在 react-pdf 清画布的 effect 之前跑。
  const keptRef = useRef<HTMLDivElement | null>(null);
  const paintedAt = useRef(`${width}@${devicePixelRatio}`);
  useLayoutEffect(() => {
    const key = `${width}@${devicePixelRatio}`;
    if (paintedAt.current === key) return;
    paintedAt.current = key;
    if (active) keepLastPaint(pageBoxRef.current, keptRef.current);
  }, [active, devicePixelRatio, width]);
  useEffect(() => {
    if (!active) dropKeptPaint(keptRef.current);
  }, [active]);
  useEffect(() => () => dropKeptPaint(keptRef.current), []);

  // 旧引擎 page 固定 height = viewport * scale
  const naturalHeight = Math.max(120, Math.floor(width * aspect));
  const boxHeight = Math.max(naturalHeight, Math.ceil(syncedMinHeight || 0));
  const regionRect = projectReaderRegion(regionHighlight, width, naturalHeight);
  const textHoverTargets = useMemo(
    () => projectReaderTextHoverTargets(regionTargets, width, naturalHeight),
    [naturalHeight, regionTargets, width],
  );
  const [localHoveredTextId, setLocalHoveredTextId] = useState<string | null>(null);
  const controlled = typeof onHoverRegion === "function";
  const hoveredTextId = controlled ? hoveredRegionId ?? null : localHoveredTextId;
  const setHoveredTextId = (next: string | null) => {
    if (controlled) {
      if (next !== (hoveredRegionId ?? null)) onHoverRegion?.(next);
    } else {
      setLocalHoveredTextId((current) => (current === next ? current : next));
    }
  };
  const hoveredTextTarget = useMemo(
    () => textHoverTargets.find((target) => target.itemId === hoveredTextId) || null,
    [hoveredTextId, textHoverTargets],
  );
  // 正在框里改的那一段（只在译文栏、只在它所在的那一页）。
  const editingItemId = pane === "translated" ? blockEdit?.target?.itemId || "" : "";
  const editingTarget = useMemo(
    () => (editingItemId ? textHoverTargets.find((target) => target.itemId === editingItemId) || null : null),
    [editingItemId, textHoverTargets],
  );

  // 停在一段上：白边里写「改」「放大」（ReaderTextHoverLayer），正在框里改的那一段不写。
  const [touched, setTouched] = useState(false);
  const [showItemId] = useState(() => readerShowsItemIds());
  const wordsTarget = active && !readerContext?.pointerTaken && hoveredTextTarget?.itemId !== editingTarget?.itemId ? hoveredTextTarget : null;
  const textPane = pane === "translated" ? "translated" : "source";
  const slotPage = { number: pageNumber, width, height: naturalHeight };
  const sourceBlocks = useSourceBlocks(active && pane === "translated", slotPage);
  const words = hoverWords(wordsTarget, { pane: textPane, touch: touched, canSource: sourceBlocks.can(wordsTarget), canEdit: Boolean(editBlock), canZoom: Boolean(readerContext?.zoomBlock), showId: showItemId });
  const hoverPresentation = useHoverPresentation(pageBoxRef, wordsTarget, textHoverTargets, width, words.length);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    // 触屏没有悬停：手指滑动（滚动）不该换一段，由点按决定（见 handlePointerDown）。
    if (event.pointerType === "touch") return;
    setTouched(false);
    // 有扩展占着指针（画笔模式：拖动是画），不出小字。
    if (readerContext?.pointerTaken) {
      setHoveredTextId(null);
      return;
    }
    // 拖选正文时收起来，绝不接管 PDF textLayer 的事件。
    if (event.buttons !== 0) {
      setHoveredTextId(null);
      return;
    }
    // 鼠标在那几个小字上：它们写在白边里，按坐标命中会当成离开了这一段，就点不到了。
    if ((event.target as HTMLElement | null)?.closest?.(`.${READER_TEXT_HOVER_WORDS_CLASS}`)) return;
    // 鼠标在编辑框里：底下是别的段，不换。
    if ((event.target as HTMLElement | null)?.closest?.(`.${READER_INLINE_EDIT_CLASS}`)) return;
    const hostRect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - hostRect.left;
    const y = event.clientY - hostRect.top;
    if (words.length && hoverPresentation && inWordsLane(hoverPresentation.rect, hoverPresentation.place, x, y)) return;
    const target = hitTestReaderTextHoverTarget(textHoverTargets, x, y);
    setHoveredTextId(target?.itemId || null);
  };

  // 触屏 / 笔：点一下块就写出「改」「复制」「放大」（没有悬停、没有右键可用）。点那几个字本身不算（它们自己
  // 拦了 pointerdown）。
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    setTouched(true);
    const hostRect = event.currentTarget.getBoundingClientRect();
    const target = hitTestReaderTextHoverTarget(
      textHoverTargets,
      event.clientX - hostRect.left,
      event.clientY - hostRect.top,
    );
    setHoveredTextId(target?.itemId || null);
  };

  // notify pane of aspect so placeholder heights stay correct when windowed out.
  // onLoadSuccess is an async react-pdf callback, not render, so notifying the
  // parent directly is safe; the ref guard keeps StrictMode double-loads quiet.
  const handleAspect = (next: number) => {
    if (!Number.isFinite(next) || next <= 0) return;
    if (Math.abs(aspectRef.current - next) < 0.001) return;
    aspectRef.current = next;
    setAspect(next);
    onAspectChange?.(pageNumber, next);
  };

  return (
    <div
      ref={sentinelCallbackRef}
      {...{
        [READER_PAGE_ATTR]: pageNumber,
        [READER_PANE_ATTR]: pane,
        [READER_NATURAL_HEIGHT_ATTR]: naturalHeight,
      }}
      className={READER_PAGE_SLOT_CLASS}
      // pdf.js text spans may handle pointer events themselves. Capture at the
      // page boundary so source-PDF hover hit testing stays active without
      // placing an interactive overlay above the native text selection layer.
      onPointerMoveCapture={handlePointerMove}
      onPointerDown={handlePointerDown}
      // 双击图片放大看（文字块的双击留给浏览器选词）。
      onDoubleClick={(event) => {
        const zoom = readerContext?.zoomBlock;
        if (!zoom || readerContext?.pointerTaken || !hoveredTextTarget) return;
        if (readerRegionKindForRegion(hoveredTextTarget.highlight.region) !== "figure") return;
        event.preventDefault();
        zoom(hoveredTextTarget.itemId);
      }}
      // 触屏抬手也会触发 pointerleave：那时得留着，不然「复制」一闪就没了。
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHoveredTextId(null);
      }}
      style={{
        width,
        height: boxHeight,
        minHeight: boxHeight,
      }}
    >
      {active ? (
        <Page
          pageNumber={pageNumber}
          width={width}
          devicePixelRatio={devicePixelRatio}
          renderTextLayer={textLayer && !layoutCovers}
          customTextRenderer={customTextRenderer}
          renderAnnotationLayer={false}
          className={READER_PDF_PAGE_CLASS}
          loading={
            <div
              className={READER_PDF_PAGE_PLACEHOLDER_CLASS}
              style={{ width, height: naturalHeight }}
            />
          }
          onLoadSuccess={(page) => {
            try {
              const viewport = page.getViewport({ scale: 1 });
              if (viewport.width > 0) {
                const next = viewport.height / viewport.width;
                handleAspect(next);
              }
            } catch {
              // ignore
            }
            onMetrics?.();
          }}
          onRenderSuccess={() => {
            dropKeptPaint(keptRef.current);
            onMetrics?.();
          }}
        />
      ) : (
        <div
          className={READER_PDF_PAGE_PLACEHOLDER_CLASS}
          style={{ width, height: naturalHeight }}
          aria-hidden
        />
      )}
      {active ? <div ref={keptRef} className="reader-react-pdf-kept-paint" aria-hidden="true" /> : null}
      {regionRect ? (
        <div
          className="reader-react-pdf-region-highlight"
          data-reader-region-id={regionHighlight?.itemId}
          style={regionRect}
          aria-hidden="true"
        />
      ) : null}
      {active && textLayer && showLiveTranslation ? (
        <LiveTranslationOverlay
          layoutPage={liveTranslationLayout}
          pageState={liveTranslationPage}
          width={width}
          height={naturalHeight}
        />
      ) : null}
      {active && showLiveTranslation && liveTranslationMissing ? (
        <div className="reader-live-translation-page-note" role="note">
          这一页还没翻到，译好后会自动出现
        </div>
      ) : null}
      {active && pane === "translated" && pendingEdits?.size ? (
        <EditedTranslationOverlay targets={textHoverTargets} edits={pendingEdits} width={width} excludeId={editingTarget?.itemId} />
      ) : null}
      {active && editingTarget && blockEdit ? (
        <ReaderInlineBlockEditor
          target={editingTarget}
          page={{ width, height: naturalHeight }}
          edit={blockEdit}
          showSource={Boolean(readerContext?.editShowsSource)}
          regions={readerContext?.regions}
          jumpToBlock={readerContext?.jumpToBlock}
        />
      ) : null}
      {active && pane === "translated" && revisedBlocks?.size ? (
        <div className="reader-revised-markers" aria-hidden="true">
          {textHoverTargets.filter((target) => revisedBlocks.has(target.itemId)).map((target) => (
            <span
              key={target.itemId}
              className="reader-revised-marker"
              data-reader-revised-id={target.itemId}
              style={{ left: target.rect.left, top: target.rect.top, height: target.rect.height }}
            />
          ))}
        </div>
      ) : null}
      {active && translatedLayout && layoutCovers ? (
        <LayoutPageHost
          source={translatedLayout.source}
          page={pageNumber}
          width={width}
          height={naturalHeight}
          fontFamily={translatedLayout.fontFamily}
          arrivedAt={0}
          backgroundPdf={null}
          findTerm={findTerm}
          textMarks={textMarks}
          coverWhileLoading
        />
      ) : null}
      {readerContext?.pageLayers?.map((layer) => (
        <Fragment key={layer.id}>
          {layer.render({ page: pageNumber, width, height: naturalHeight, pane: layerPane, active })}
        </Fragment>
      ))}
      <SourceBlocksLayer blocks={sourceBlocks} targets={textHoverTargets} page={slotPage} />
      <ReaderTextHoverLayer
        target={wordsTarget}
        pane={textPane}
        words={words}
        rect={hoverPresentation?.rect}
        place={hoverPresentation?.place}
        touch={touched}
        revisedCount={hoveredTextTarget ? revisedBlocks?.get(hoveredTextTarget.itemId) || 0 : 0}
        sourceShown={Boolean(wordsTarget && sourceBlocks.shown.has(wordsTarget.itemId))}
        onSource={sourceBlocks.toggle}
        onEdit={editBlock}
        onZoom={readerContext?.zoomBlock}
      />
    </div>
  );
}

export const PdfPageSlot = memo(PdfPageSlotInner);

/** 把这一页眼下画好的那张拷进 `host`。已经留着一张（上一次的新画布还没画好）就接着用它，不拷还没画完的。 */
function keepLastPaint(slot: HTMLElement | null, host: HTMLElement | null): void {
  if (!slot || !host || host.firstChild) return;
  const canvas = slot.querySelector<HTMLCanvasElement>(".react-pdf__Page__canvas");
  if (!canvas || !canvas.width || !canvas.height || canvas.style.visibility === "hidden") return;
  const copy = slot.ownerDocument.createElement("canvas");
  copy.width = canvas.width;
  copy.height = canvas.height;
  const context = copy.getContext("2d");
  if (!context) return;
  context.drawImage(canvas, 0, 0);
  host.appendChild(copy);
}

function dropKeptPaint(host: HTMLElement | null): void {
  if (!host?.firstChild) return;
  for (const canvas of Array.from(host.querySelectorAll("canvas"))) {
    // 宽高置 0 浏览器马上放掉这块显存（和 react-pdf 卸画布时一样）。
    canvas.width = 0;
    canvas.height = 0;
  }
  host.replaceChildren();
}

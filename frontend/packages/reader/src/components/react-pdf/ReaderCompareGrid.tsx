import { useCallback, useState, useSyncExternalStore, type ReactElement } from "react";
import type { ReactNode } from "react";
import { Button } from "@retainpdf/ui";
import { PdfDocumentPane, type ReaderMissingPart } from "../../pdf/PdfDocumentPane.js";
import type { ReaderPaneId } from "../../pdf/reader-dom-contract.js";
import type { ProtectedPdfFile } from "../../pdf/useProtectedPdfFile.js";
import type { PageRowHeights } from "../../pdf/usePageRowSync.js";
import { READER_ZOOM_DEFAULT } from "../../pdf/reader-zoom.js";
import { useKeepPageOnResize } from "../../hooks/use-keep-page-on-resize.js";
import { useMiddleDragScroll } from "../../hooks/use-middle-drag-scroll.js";
import { usePaneHorizontalSync } from "../../hooks/use-pane-horizontal-sync.js";
import {
  READER_GRID_CLASS,
  READER_SCROLL_SHELL_CLASS,
} from "../../pdf/reader-dom-contract.js";
import {
  isStructuredReaderRegion,
  type ReaderMetadata,
  type ReaderRegion,
} from "../../shared/data/reader-regions.js";
import type { LiveTranslationState } from "../../shared/data/live-translation-state.js";
import type { ReaderPaneComposition } from "../../app/pane-composition.js";
import type { ReaderSpread } from "../../shared/state/reader-spread.js";
import { useReaderContext } from "./reader-context.js";
import { ReaderPaneScrollbars } from "./ReaderPaneScrollbars.js";
import { VersionWatermarks } from "./ReaderVersionCompare.js";


const noopSubscribe = () => () => {};
const nullSnapshot = (): string | null => null;

export type ReaderCompareGridProps = {
  mode?: string; // ReaderMode
  /** 以下 controller 透传值缺省时从 reader context 取 */
  bindShell?: (node: HTMLDivElement | null) => void;
  shellEl?: HTMLElement | null;
  userZoom?: number;
  /** 双页（见 shared/state/reader-spread）；缺省从 context 取。 */
  spread?: ReaderSpread;
  compareMode?: boolean;
  /** 阅读区全宽（shell），用于 zoom% 相对整屏计算 */
  shellWidth?: number;
  rowHeights?: PageRowHeights;
  mountSource?: boolean;
  mountTranslated?: boolean;
  showSource?: boolean;
  showTranslated?: boolean;
  /** 「无可并排的最终译文」；仅决定源文件缺失文案，不是 FAB 的 sourceOnly */
  sourceViewOnly?: boolean;
  sourceUrl?: string;
  translatedUrl?: string;
  sourceFile?: ProtectedPdfFile | null;
  translatedFile?: ProtectedPdfFile | null;
  onMetrics?: () => void;
  onNumPagesChange?: (pages: number, pane: "source" | "translated") => void;
  activeRegion?: ReaderRegion | null;
  regions?: ReaderRegion[];
  readerMetadata?: ReaderMetadata | null;
  /** 右边停着 Markdown 面板。 */
  markdownSplit?: boolean;
  /** 右边停着东西（面板，或扩展贴右边的浮层）：单栏读时页宽按两倍书页区算，50% 正好铺满剩下的那一栏。 */
  assistantSplit?: boolean;
  /** 停着的面板自己定的宽度（px），见 resolveReaderPageWidthBasis。 */
  fixedPanelWidth?: number;
  /** 钉在两边的目录、旁注一共占多宽：单栏时书页按没钉住时的宽度算，钉上去书页不变小。 */
  keptWidth?: number;
  /** 没自己调过缩放时这会儿该多大（app/use-page-frame）：变了停在原来那一页。 */
  fit?: number | null;
  liveTranslation?: LiveTranslationState;
  /** 源栏右上角动作（如「译文」叠加开关）；挂在 pane="source" 容器内。 */
  sourcePaneAction?: ReactNode;
  /**
   * 单一真值：是否把流式实时译文叠加到原文 PDF 上。
   * 仅当实时译文可用（最终译文 PDF 未就绪）时为 true；就绪后恒为 false。
   */
  overlayOnSource?: boolean;
  /**
   * 可见台面判别联合（单一真源）。提供时覆盖 mode/compareMode/
   * showSource/showTranslated/overlayOnSource 这几个散落输入。
   */
  paneComposition?: ReaderPaneComposition;
};

export function resolveReaderGridPresentation({
  mode,
  compareMode,
  showSource,
  showTranslated,
  markdownSplit,
  overlayOnSource = false,
}: Pick<ReaderCompareGridProps, "mode" | "compareMode" | "showSource" | "showTranslated"> & {
  markdownSplit: boolean;
  overlayOnSource?: boolean;
}) {
  // 对照态叠加不再「消栏」：overlayOnSource 只决定源栏是否挂流式画布，
  // 不再强制单栏。右栏（最终译文 PDF）由 paneComposition.showTranslated
  // 保留，避免右栏消失像对照坏了。overlayOnSource 保留在签名中以兼容
  // 旧调用方（未使用）。
  //
  // 开着 Markdown 面板也不再在这里收成单栏（2026-11-27）：放不放得下两栏由 paneComposition 按书页区宽度定
  // （compareFitsStage），这里照它排。markdownSplit 留在签名里给旧调用方。
  void overlayOnSource;
  void markdownSplit;
  return { mode, compareMode, showSource, showTranslated };
}

/** 页宽的基准。
 *
 * 开着侧栏时用双倍 shell 宽 —— 这样 50% 缩放恰好铺满 PDF 那一栏（见调用处的
 * 注释）。
 *
 * # 原来那个 viewport 封顶是错的
 *
 * 曾经是 `Math.min(shellWidth * 2, viewportWidth)`，注释说封顶是为了压掉
 * 「ResizeObserver 晚一帧」造成的一次闪动。但分栏是**可拖的**（30%–65%），
 * 于是在 30%–50% 这半个区间里 `shellWidth * 2 > viewport`，基准被钳成常量：
 *
 *     面板 30%  shell 1344  基准 1920(封顶)  50%页宽 936   栏宽 1344
 *     面板 40%  shell 1152  基准 1920(封顶)  50%页宽 936   栏宽 1152
 *     面板 50%  shell  960  基准 1920        50%页宽 936   栏宽  960  ← 只有这里对
 *     面板 65%  shell  672  基准 1344        50%页宽 648   栏宽  672
 *
 * 用户看到的：把分隔条往右拖给 PDF 更多地方，**页面一点都不变大**，两侧白边
 * 越拖越宽；反方向拉却会跟着缩小。同一根分隔条，两个方向行为不对称。
 *
 * 一个**瞬态**护栏被写成了稳态上限。那一帧的闪动现在由 PdfDocumentPane 的
 * 200ms settle 吸收（见 resolveReaderWidthCommit），不需要在这里封顶。
 *
 * viewportWidth 参数保留：调用方仍然传，但只在 shell 还没量出来时兜底。
 */
export function resolveReaderPageWidthBasis(
  shellWidth: number,
  sidePanelSplit: boolean,
  viewportWidth = shellWidth * 2,
  /** 右边停的面板自己定了多宽（批注）；0 是分栏线拖出来的那种。 */
  fixedPanelWidth = 0,
  /** 钉在两边的占了多宽：一样按没钉住时的宽度算。 */
  keptWidth = 0,
): number {
  if (!sidePanelSplit) return keptWidth > 0 && shellWidth > 0 ? Math.min(shellWidth + keptWidth, viewportWidth) : shellWidth;
  // shell 还没量出来（首帧）时才用 viewport 兜底，别让页宽算成 0。
  if (!Number.isFinite(shellWidth) || shellWidth <= 0) return viewportWidth;
  // 窄面板只占一条边：按它没开时的宽度算，开关面板书页不变大小（窄屏面板盖在书页上，本来就是整宽）。
  if (fixedPanelWidth > 0) return Math.min(shellWidth + fixedPanelWidth + keptWidth, viewportWidth);
  return shellWidth * 2;
}

export function liveTranslationPendingCopy(state: LiveTranslationState | undefined): string {
  if (!state) return "";
  if (state.connection === "terminal" && state.jobStatus === "failed") {
    return state.pagesByPage.size > 0
      ? `翻译已暂停，已保留 ${state.pagesByPage.size} 页译文`
      : "翻译已暂停，原始 PDF 仍可阅读";
  }
  if (state.connection === "terminal" && ["cancelled", "canceled"].includes(state.jobStatus)) {
    return state.pagesByPage.size > 0
      ? `翻译已取消，已保留 ${state.pagesByPage.size} 页译文`
      : "翻译已取消，原始 PDF 仍可阅读";
  }
  if (state.pagesByPage.size > 0) return "";
  if (state.connection === "unavailable") {
    return state.error || "实时译文暂不可用，原始 PDF 仍可阅读";
  }
  if (state.error) return state.error;
  if (state.layoutByPage.size === 0) {
    return "正在完成 OCR，译文将在这里逐页出现";
  }
  return "版面已就绪，正在等待首个译文页面";
}

export function ReaderCompareGrid(props: ReaderCompareGridProps): ReactElement {
  const ctx = useReaderContext();
  const {
    markdownSplit = false,
    assistantSplit = false,
    fixedPanelWidth = 0,
    keptWidth = 0,
    fit = null,
    liveTranslation,
    paneComposition,
  } = props;
  // 可见台面以 paneComposition 为单一真源；缺省时回退到显式 props（直接单测）。
  const mode = paneComposition?.visibleMode ?? props.mode ?? "compare";
  const compareMode = paneComposition?.compareMode ?? props.compareMode ?? mode === "compare";
  const showSource = paneComposition?.showSource ?? props.showSource ?? true;
  const showTranslated = paneComposition?.showTranslated
    ?? props.showTranslated
    ?? (mode === "compare" || mode === "translated");
  const overlayOnSource = paneComposition?.overlayOnSource ?? props.overlayOnSource ?? false;
  const bindShell = props.bindShell ?? ctx?.bindShell;
  const shellEl = props.shellEl ?? ctx?.shellEl ?? null;
  const userZoom = props.userZoom ?? ctx?.userZoom ?? READER_ZOOM_DEFAULT;
  // 双页只在单栏（原文 / 译文）里排；对照时 controller 已经给 off，这里再挡一道。
  const spread: ReaderSpread = compareMode ? "off" : props.spread ?? ctx?.spread ?? "off";
  const shellWidth = props.shellWidth ?? ctx?.shellWidth ?? 0;
  const rowHeights = props.rowHeights ?? ctx?.rowHeights;
  const mountSource = props.mountSource ?? ctx?.mountSource ?? false;
  const mountTranslated = props.mountTranslated ?? ctx?.mountTranslated ?? false;
  // 源文件缺失文案要的是「无可并排的最终译文」，显式取 sourceViewOnly。
  const sourceViewOnly = props.sourceViewOnly ?? ctx?.sourceViewOnly ?? false;
  // 「对比版本」开着：左栏换成另一份译文（hooks/use-reader-version-compare）。
  const compareVersion = ctx?.compareVersion ?? null;
  const sourceUrl = compareVersion?.url ?? props.sourceUrl ?? ctx?.sourceUrl ?? "";
  // 译文栏用 HTML 画（translatedLayout）：挂原文 PDF（左栏已经下好的那份），版面盖在上面（PdfPageSlot）。
  const translatedLayout = ctx?.translatedLayout ?? null;
  const translatedUrl = translatedLayout ? props.sourceUrl ?? ctx?.sourceUrl ?? "" : props.translatedUrl ?? ctx?.translatedUrl ?? "";
  const sourceFile = compareVersion ? null : props.sourceFile ?? ctx?.sourceFile ?? null;
  const translatedFile = translatedLayout ? props.sourceFile ?? ctx?.sourceFile ?? null : props.translatedFile ?? ctx?.translatedFile ?? null;
  const onMetrics = props.onMetrics ?? ctx?.onMetrics;
  const onNumPagesChange = props.onNumPagesChange ?? ctx?.onNumPagesChange;
  const onPdfOutline = ctx?.onPdfOutline;
  const onPdfDocument = ctx?.onPdfDocument;
  const activeRegion = props.activeRegion ?? ctx?.activeRegion;
  const regions = props.regions ?? ctx?.regions ?? [];


  const readerMetadata = props.readerMetadata ?? ctx?.readerMetadata;
  // 悬停的内容块两栏共享：鼠标在哪栏，左右都画同一块的红框（各自复制本栏的文字）。
  // 外壳给了共享 store 时 Markdown 面板也在同一个圈里（PDF 悬停 → 面板跟着高亮）。
  const hoverStore = ctx?.regionHover ?? null;
  const [localHoveredRegionId, setLocalHoveredRegionId] = useState<string | null>(null);
  const sharedHoveredRegionId = useSyncExternalStore(
    hoverStore ? hoverStore.subscribe : noopSubscribe,
    hoverStore ? () => hoverStore.get().itemId : nullSnapshot,
    hoverStore ? () => hoverStore.get().itemId : nullSnapshot,
  );
  const hoveredRegionId = hoverStore ? sharedHoveredRegionId : localHoveredRegionId;
  const handleHoverRegion = useCallback((itemId: string | null) => {
    if (hoverStore) hoverStore.set(itemId, "pdf");
    else setLocalHoveredRegionId(itemId);
  }, [hoverStore]);

  const presentation = resolveReaderGridPresentation({
    mode,
    compareMode,
    showSource,
    showTranslated,
    markdownSplit,
    overlayOnSource,
  });
  // zoom 的产品语义一直相对完整阅读器宽度：Markdown / AI 分栏后 shell
  // 只有半屏，因此用双倍基准保持 50% 恰好铺满左栏。
  // shell 还没量到（首帧，shellWidth 是 0）时**不传 override** —— 让
  // PdfDocumentPane 自己去量 scrollRoot.clientWidth。传一个假基准的后果见
  // use-reader-shell.ts 上面那段：第一次画错、200ms 后整页跳一次。
  const shellMeasured = Number.isFinite(shellWidth) && shellWidth > 0;
  const pageWidthBasis = shellMeasured
    ? resolveReaderPageWidthBasis(
      shellWidth,
      // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
      // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
      (markdownSplit || assistantSplit) && !presentation.compareMode && spread === "off",
      typeof document === "undefined" ? shellWidth * 2 : document.documentElement.clientWidth,
      fixedPanelWidth,
      // 翻译还在跑时点「对照」只有一栏，也按对照算。
      mode !== "compare" && spread === "off" ? keptWidth : 0,
    )
    : null;
  // 阅读区变宽变窄（开关侧栏、拖分栏）时停在原来那一页，不让页高变化把眼前换成别的页。
  useKeepPageOnResize(shellEl, pageWidthBasis, fit, `${presentation.mode}:${spread}`);
  // 对照时两栏横向一起滚（滚一栏另一栏跟着），两边看的始终是同一块。
  usePaneHorizontalSync(shellEl, presentation.compareMode);
  useMiddleDragScroll(shellEl);

  // 大 PDF 有几段没取到：两栏合成一条提示，「重试」一起补取；没露出来的那栏不提。
  const [missingParts, setMissingParts] = useState<Partial<Record<ReaderPaneId, ReaderMissingPart | null>>>({});
  const onMissingPart = useCallback((pane: ReaderPaneId, missing: ReaderMissingPart | null) => {
    setMissingParts((parts) => ({ ...parts, [pane]: missing }));
  }, []);
  const missing = [presentation.showSource && missingParts.source, presentation.showTranslated && missingParts.translated]
    .filter((part): part is ReaderMissingPart => Boolean(part));

  return (
    <>
    <div
      ref={bindShell}
      className={READER_SCROLL_SHELL_CLASS}
      data-reader-region-count={regions.length}
      data-reader-structured-region-count={regions.filter(isStructuredReaderRegion).length}
      data-reader-metadata-ready={readerMetadata ? "true" : "false"}
    >
      <main
        className={`${READER_GRID_CLASS} reader-mode-${presentation.mode}`}
        data-reader-mode={presentation.compareMode ? mode : markdownSplit ? "markdown-split" : assistantSplit ? "assistant-split" : mode}
      >
        {mountSource ? (
          <PdfDocumentPane
            pane="source"
            url={sourceUrl}
            preloadedFile={sourceFile}
            key={compareVersion ? `compare:${compareVersion.url}` : "source"}
            userZoom={userZoom}
            visible={presentation.showSource}
            scrollRoot={shellEl}
            pageWidthOverride={pageWidthBasis}
            spread={spread}
            rowHeights={presentation.compareMode ? rowHeights : undefined}
            onMetrics={onMetrics}
            emptyLabel={
              sourceViewOnly
                ? "源文件不可用：该文档没有可读取的源 PDF。"
                : "暂无原文 PDF"
            }
            onNumPagesChange={onNumPagesChange}
            // 「对比版本」把左栏换成另一份译文时不读它的书签。
            onOutline={compareVersion ? undefined : onPdfOutline}
            onDocument={compareVersion ? undefined : onPdfDocument}
            onMissingPart={onMissingPart}
            activeRegion={activeRegion}
            regions={compareVersion?.regions ?? regions}
            readerMetadata={readerMetadata}
            hoveredRegionId={hoveredRegionId}
            onHoverRegion={handleHoverRegion}
            // 流式译文直接叠加在源栏原文 PDF 上（overlayOnSource，用户主动触发）。
            // 对照态不再消栏：右栏（最终译文 PDF）照常保留。叠加 badge 由
            // sourcePaneAction 组合透出，避免与「左右都是中文」混淆。
            liveTranslation={overlayOnSource ? liveTranslation : undefined}
            showLiveTranslation={overlayOnSource}
            liveTranslationPendingLabel={overlayOnSource
              ? liveTranslationPendingCopy(liveTranslation)
              : ""}
            // 旁边有最终译文那一栏时才标「原文+实时译文叠加」，免得以为左右都是译文；
            // 只有一栏（翻译中还没有最终 PDF）时不用标。
            paneAction={overlayOnSource && presentation.showTranslated ? (
              <>
                {props.sourcePaneAction}
                <span
                  className="reader-source-overlay-badge"
                  data-source-overlay-badge="true"
                  title="源栏正在叠加实时译文，右栏为最终译文 PDF"
                >
                  原文+实时译文叠加
                </span>
              </>
            ) : props.sourcePaneAction}
          />
        ) : null}
        {mountTranslated ? (
          <PdfDocumentPane
            pane="translated"
            key={translatedLayout ? "translated-html" : "translated"}
            url={translatedUrl}
            preloadedFile={translatedFile}
            userZoom={userZoom}
            visible={presentation.showTranslated}
            scrollRoot={shellEl}
            pageWidthOverride={pageWidthBasis}
            spread={spread}
            rowHeights={presentation.compareMode ? rowHeights : undefined}
            onMetrics={onMetrics}
            emptyLabel="暂无译文 PDF"
            onNumPagesChange={onNumPagesChange}
            // 译文栏挂的是原文 PDF 时，书签、放大查看不拿它当译文 PDF。
            onOutline={translatedLayout ? undefined : onPdfOutline}
            onDocument={translatedLayout ? undefined : onPdfDocument}
            onMissingPart={onMissingPart}
            activeRegion={activeRegion}
            regions={regions}
            readerMetadata={readerMetadata}
            hoveredRegionId={hoveredRegionId}
            onHoverRegion={handleHoverRegion}
            // 译文 PDF 栏就是最终译文本身，绝不叠加流式画布。
            liveTranslation={undefined}
            showLiveTranslation={false}
          />
        ) : null}
      </main>
      {/* 页比栏宽时（对照超过 50%）每栏底部一条一直看得见的横向滚动条 */}
      <ReaderPaneScrollbars shellEl={shellEl} />
      {compareVersion ? <VersionWatermarks shellEl={shellEl} left={compareVersion.left} right={compareVersion.right} /> : null}
    </div>
    {missing.length ? (
      <div className="reader-pdf-missing" role="alert">
        <span>{missing.every((part) => part.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了"}</span>
        <Button variant="ghost" size="sm" onClick={() => missing.forEach((part) => part.retry())}>重试</Button>
      </div>
    ) : null}
    </>
  );
}

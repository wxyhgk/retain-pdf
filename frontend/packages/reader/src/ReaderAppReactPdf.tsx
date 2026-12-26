// 从 frontend/web 迁入的 React-pdf 视图真值，现为 @retainpdf/reader 主入口。
// 2026-11-27 拆开：这里只把各块接起来（谁和谁共享什么状态、context、渲染顺序）；各块的状态和 effect 在 ./app/ 下，
// 可见台面的纯函数在 app/pane-composition.ts（这里照旧导出，老的引用不用改）。
import { useCallback, useMemo, useRef, useState, type CSSProperties } from "react";
import { loadLayoutBackground } from "./pdf/layout-background.js";
import type { RegionPdfDocument } from "./pdf/RegionCanvas.js";
import { useReaderReactController } from "./hooks/use-reader-react-controller.js";
import { useReaderKeyboard } from "./hooks/use-reader-keyboard.js";
import {
  ReaderAssistantSplitResizeHandle,
  ReaderAssistantDock,
  ReaderCloseHome,
  ReaderWorkspaceTabs,
  ReaderReactBoot,
  ReaderCompareGrid,
  ReaderZoomHud,
} from "./components/react-pdf/index.js";
import type { ReaderAssistantPanel, ReaderWorkspaceMode } from "./components/react-pdf/index.js";
import { useReaderAssistantPanel } from "./hooks/use-reader-assistant-panel.js";
import { DownloadToastHost } from "./shared/react/DownloadToastHost.jsx";
import { READER_PANE_ATTR, READER_ROOT_CLASS } from "./pdf/reader-dom-contract.js";
import {
  ReaderProvider,
  type ReaderContextValue,
  type ReaderHudContextValue,
} from "./components/react-pdf/reader-context.js";
import { createRegionHoverStore } from "./shared/state/region-hover-store.js";
import { ReaderBarTools } from "./components/react-pdf/ReaderBarTools.js";
import { readerPanelWidth } from "./components/react-pdf/reader-dock-tabs.js";
import { ReaderFinderToggles } from "./components/react-pdf/ReaderFinder.js";
import { ReaderToc } from "./components/react-pdf/ReaderToc.js";
import { ReaderCornerMenu } from "./components/react-pdf/ReaderCornerMenu.js";
import { ReaderSelectionLayer } from "./components/react-pdf/ReaderSelectionLayer.js";
import { selectionMenuItems } from "./components/react-pdf/selection-copy.js";
import { useReaderIssueNav } from "./hooks/use-reader-issues.js";
import { blockMenuItems } from "./components/react-pdf/block-menu-items.js";
import { ReaderPageMenu, pageMenuFromContextMenu, type ReaderPageMenuState } from "./components/react-pdf/ReaderPageMenu.js";
import { ReaderPendingEditsPill } from "./components/react-pdf/ReaderPendingEditsPill.js";
import { useReaderDocTheme } from "./hooks/use-reader-doc-theme.js";
import { ReaderFinderArea } from "./app/ReaderFinderArea.js";
import { ReaderOverlays } from "./app/ReaderOverlays.js";
import { useLiveTranslationControls, useLiveTranslationOverlay } from "./app/use-live-translation-overlay.js";
import { BUILTIN_READER_EXTENSIONS } from "./extensions/builtin.js";
import { ReaderAnnotationsRoot } from "./annotations/annotations-state.js";
import { collectMenuItems, ReaderExtensionsProvider } from "./extensions/registry.js";
import type { ReaderMenuItem } from "./extensions/types.js";
import { useReaderContributionTable, useReaderExtensionHost, useRightDockSlot } from "./app/use-reader-extension-host.js";
import { useReaderBlockEditing } from "./app/use-reader-block-editing.js";
import { useReaderTranslationVersions } from "./hooks/use-reader-version-compare.js";
import { useStudyVersion } from "./study/use-study-version.js";
import { useReaderFinder } from "./app/use-reader-finder.js";
import { useJumpJournal } from "./app/use-jump-journal.js";
import { ReaderPeekHint, useHoldPeek } from "./app/use-hold-peek.js";
import type { JumpSource } from "./shared/types/reader-jump.js";
import { useReaderModePersistence } from "./app/use-reader-mode-persistence.js";
import { useReaderPdfAssets } from "./app/use-reader-pdf-assets.js";
import { BookTray } from "./book/BookTray.js";
import { ReaderBookView } from "./book/ReaderBookView.js";
import { useReaderBook, type ReaderBookHandle } from "./book/use-reader-book.js";
import { pagePointOf, type PagePoint } from "./pdf/page-surface.js";
import { useSidePins } from "./hooks/use-side-pins.js";
import { NotesHead } from "./margin/NotesHead.js";
import { usePageFrame } from "./app/use-page-frame.js";
import { compareFitsStage, resolveLiveTranslationVisibleOnWorkspaceChange } from "./app/pane-composition.js";

export {
  resolveLiveTranslationVisibleOnWorkspaceChange,
  resolveReaderPaneComposition,
  type ReaderPaneComposition,
} from "./app/pane-composition.js";


/** 「书本」开着时底栏右边不画、变灰的：画笔在中间那排；截图还没接到书上。 */
const BAR_ASK = ["ask"];
const BOOK_HAS_OWN = ["ink"];
const BOOK_OFF = { crop: "截图：书本里还不能用" };

export function ReaderAppReactPdf() {
  const pins = useSidePins();
  const c = useReaderReactController(pins.notes);
  const { boot, panes, session } = c;
  // 足迹（2026-11-30）：用户点的跳转跳之前记下读到的地方，Alt+← 回去、左栏「去过」；按住能跳的地方看一眼，松手回来（app/use-hold-peek）。
  const journal = useJumpJournal({ shellEl: c.shell.shellEl, pane: c.panes.primaryPane, resetKey: c.viewStateKey });
  const { mark } = journal;
  const peek = useHoldPeek(journal);
  // 「书本」开着时（book/），跳页也直接叫书翻过去。
  const bookHandle = useRef<ReaderBookHandle | null>(null);
  const goToPageFrom = useCallback((page: number, pane?: "source" | "translated", source: JumpSource = "跳转") => {
    mark(source);
    bookHandle.current?.goToPage(page);
    c.goToPage(page, pane);
  }, [mark, c.goToPage]);
  const jumpToBlockFrom = useCallback((itemId: string, pane?: "source" | "translated", source: JumpSource = "跳转") => {
    mark(source);
    c.jumpToAnchor({ block_id: itemId }, pane);
  }, [mark, c.jumpToAnchor]);
  const tocJumpPage = useCallback((page: number) => goToPageFrom(page, undefined, "目录"), [goToPageFrom]);
  const tocJumpBlock = useCallback((itemId: string) => jumpToBlockFrom(itemId, undefined, "目录"), [jumpToBlockFrom]);
  const hudJumpPage = useCallback((page: number) => goToPageFrom(page, undefined, "页码"), [goToPageFrom]);
  // 「开着哪个面板」的恢复 / 持久化整段在 use-reader-assistant-panel 里 ——
  // 那是 effect 顺序的事，只有真渲染才测得到，所以单独成 hook 好被真渲染。
  const assistant = useReaderAssistantPanel(c.viewStateKey);
  const assistantPanel = assistant.panel;
  const setAssistantPanel = assistant.setPanel;

  const assistantOpen = assistantPanel !== null;
  // 扩展登记的表（extensions/）。右边停着东西（面板，或扩展贴右边的浮层）时，中间工作区的横排里多一栏，书页区（.reader-stage）自然变窄；
  // 右边只停一个，后来的留下（useRightDockSlot）。剩下的书页区放不下两栏时对照收成单栏原文。
  const table = useReaderContributionTable();
  const { reserveRight } = table;
  const sideDocked = assistantOpen || reserveRight > 0;
  // 停靠栏多宽：面板自己定了宽度（批注）就用它的，不给拖；没定的（Markdown）是分栏线拖出来的；没开面板时是扩展贴右边要的。
  const panelWidth = assistantPanel ? readerPanelWidth(assistantPanel) : 0;
  const dockWidth = assistantOpen ? panelWidth : reserveRight;
  // 左栏（搜索 / 书签 / 待改，app/use-reader-finder）：开着、屏够宽时书页区左边也让出一栏。
  const finderState = useReaderFinder(c, mark);
  const { finder, findTerm } = finderState;
  const leftDocked = Boolean(finder) && finderState.pinned;
  // 目录固定了（目录卡顶上的图钉；2026-11-28 顶栏的「目录」按钮去掉了）：屏够宽（和左栏同一条线，finderState.pinned）时是中间工作区最左边实占的一栏，窄屏只是卡片一直开着。
  // 2026-12-26 起记在本机，下次打开还在（hooks/use-side-pins）。
  const { pinned: tocPinned, set: setTocPinned } = pins.tocAt(finderState.pinned);
  const tocDocked = tocPinned && finderState.pinned;
  // 旁注钉在右边（右缘尺子卡片上的图钉）：不另占一栏，书页区里给它留一条，写在书页外面，和书页一起滚。
  const { notesRoom } = c.shell;
  const closeAssistant = useCallback(() => {
    setAssistantPanel(null);
  }, []);
  useRightDockSlot(reserveRight, assistantPanel, closeAssistant);
  // 实时译文叠不叠、可见台面（Grid / Tabs / 键盘 / HUD 的唯一真源）、两个开关摆哪：app/use-live-translation-overlay。
  const { liveTranslationVisible, setLiveTranslationVisible, paneComposition, liveToggles, sourceViewOnly, visiblePdfMode } = useLiveTranslationOverlay(
    c, assistantOpen, compareFitsStage(c.shell.shellWidth, sideDocked || leftDocked || tocDocked || notesRoom > 0),
  );
  useReaderModePersistence(c, sourceViewOnly);
  const workspaceView = assistantPanel || (c.mode === "compare" ? "compare" : "reading");
  // 键盘与 UI 共用同一「可见模式」真源：paneComposition.visibleMode。
  // 「0」重置缩放据此取模式默认，避免与 HUD/网格显示的模式脱节。
  const { docDark, toggleDocDark } = useReaderDocTheme();
  const { latestLivePage, jumpToLatestLivePage, offerCompletion, setCompletionDismissedKey, sourcePaneAction } = useLiveTranslationControls(c, {
    liveTranslationVisible,
    setLiveTranslationVisible,
    liveToggles,
    sourceViewOnly,
    visiblePdfMode,
  });
  const changeWorkspace = useCallback((next: ReaderWorkspaceMode) => {
    // A running translation can provide the compare workspace before the
    // immutable translated PDF exists. Keep the visible workspace and the
    // top-bar selection in sync instead of asking the session mode (which is
    // correctly source-only until the final artifact arrives) to represent
    // this temporary live pair.
    const autoEnable = resolveLiveTranslationVisibleOnWorkspaceChange(next, c.liveTranslationAvailable);
    if (autoEnable !== null) setLiveTranslationVisible(autoEnable);
    c.setModeKeepingPage(next);
  }, [c.liveTranslationAvailable, c.setModeKeepingPage]);

  const selectAssistant = useCallback((next: ReaderAssistantPanel) => {
    setAssistantPanel(next);
    // 栏锁的语义是「这一次从某栏的选区问 AI」，生命周期跟着那次提问。
    //
    // 清它的路原来覆盖了「关面板」「切顶栏页签」「换文档」，**唯独漏了换面板**
    // —— 而换面板是 dock 上最常用的动作。漏掉的表现：在译文栏问过 AI 之后点
    // Markdown，面板换了，PDF 那半边却还只剩译文栏，顶栏还挂着「对照被面板挤掉」。
  }, []);

  // 外壳 Context：只装频繁下钻、且此前纯透传的值；currentPage/numPages 走 HUD
  // context，避免滚动带动整棵外壳重渲染。
  const [regionHover] = useState(createRegionHoverStore);
  // 书页外壳 Context 里的跳到某一块（改译文时 Alt+↑/↓ 挪到上一段、下一段）：不是用户点的跳转，不记足迹。
  const jumpToBlock = useCallback((itemId: string) => c.jumpToAnchor({ block_id: itemId }), [c.jumpToAnchor]);
  const issueJump = useCallback((itemId: string) => jumpToBlockFrom(itemId, undefined, "待改"), [jumpToBlockFrom]);
  // 待处理（没翻成、内容问题、版面放不下）：顶栏左栏开关的角标和左栏「待处理」页签用同一份；N / Shift+N 在里面监听。
  const issueNav = useReaderIssueNav(c.sourceOnly ? "" : session.jobId, c.currentPage, issueJump);
  // 右边停靠栏里放面板的元素（扩展从 api.panelHost 拿，用 createPortal 画进去）。
  const [panelHost, setPanelHost] = useState<HTMLDivElement | null>(null);
  const jumpToBlockIn = jumpToBlockFrom;
  // PDF 自带的书签、各栏读好的 PDF 和放大查看（app/use-reader-pdf-assets）。
  const { bookmarks, onPdfOutline, onPdfDocument, zoomItem, setZoomItem, zoomBlock, closeZoom, zoomDocuments } = useReaderPdfAssets(c);
  // 改译文（app/use-reader-block-editing）。
  const { blockEdit, editBlock, revisedBlocks } = useReaderBlockEditing(c, visiblePdfMode, regionHover);
  // 右键书页的菜单：开在哪、第几页（菜单项和下面那几块是扩展登记的）。
  const [pageMenu, setPageMenu] = useState<ReaderPageMenuState>(null);
  const closePageMenu = useCallback(() => setPageMenu(null), []);
  // 这本书的几份译文、正在读哪一份（提问记读的是哪份；对比版本扩展列出来挑）。
  const translationVersions = useReaderTranslationVersions({ documentId: session.documentId, jobId: session.jobId });
  // 译文栏用 HTML 画（原文 PDF + 排版引擎的版面，hooks/reader-session/translated-layout.ts）；用户可以在 HTML 页菜单里退回译文 PDF。
  const [translatedUsePdf, setTranslatedUsePdf] = useState(false);
  const translatedLayout = translatedUsePdf ? null : session.translatedLayout;
  // 译文 PDF 现下一份（截图带进提问要译文的图时；HTML 画的译文栏没下载它）：同一个地址只下一次。
  const translatedPdfUrl = c.sessionFiles.translatedUrl;
  const translatedPdfLoad = useRef<{ url: string; promise: Promise<RegionPdfDocument | null> } | null>(null);
  const loadTranslatedPdf = useCallback(() => {
    if (!translatedPdfUrl) return Promise.resolve(null);
    if (translatedPdfLoad.current?.url !== translatedPdfUrl) {
      const promise = loadLayoutBackground(translatedPdfUrl).catch((error) => {
        console.warn("[reader] 译文 PDF 没读到：", error);
        translatedPdfLoad.current = null;
        return null;
      });
      translatedPdfLoad.current = { url: translatedPdfUrl, promise };
    }
    return translatedPdfLoad.current.promise;
  }, [translatedPdfUrl]);
  // 「书本」：盖在书页区上的一本书（book/）；「双页」（S）关着一次看一页，开着摊开两页。
  const book = useReaderBook({
    documentId: session.documentId,
    jobTitle: session.title || "",
    persistenceKey: c.viewStateKey,
    available: visiblePdfMode !== "compare" && c.showHud,
    single: c.spread === "off",
    pane: visiblePdfMode === "translated" ? "translated" : "source",
    documents: zoomDocuments,
    loadTranslatedPdf,
    currentPage: c.currentPage,
    goToPage: c.goToPage,
    handle: bookHandle,
  });
  useReaderKeyboard({
    toggleDocDark: book.on ? undefined : toggleDocDark,
    mode: visiblePdfMode,
    sourceOnly: c.sourceOnly,
    setMode: c.setModeKeepingPage,
    userZoom: c.userZoom,
    onZoomChange: c.onZoomChange,
    resetZoom: c.resetZoom,
    zoomBook: book.on ? bookHandle : undefined,
    currentPage: book.on ? book.page : c.currentPage,
    numPages: panes.hudNumPages,
    goToPage: hudJumpPage,
    spread: book.on && !book.single ? "cover" : c.layoutSpread,
    toggleSpread: c.toggleSpread,
    enabled: c.showHud,
  });
  const translatedPane = useMemo(
    () => ({
      canHtml: Boolean(session.translatedLayout),
      usePdf: translatedUsePdf,
      setUsePdf: setTranslatedUsePdf,
      layout: translatedLayout,
      loadPdf: loadTranslatedPdf,
    }),
    [session.translatedLayout, translatedUsePdf, translatedLayout, loadTranslatedPdf],
  );
  // 贡献表（extensions/，app/use-reader-extension-host）：扩展读的阅读页接口、它们登记的右键菜单项 / 每页一层 / 文字层标记 /
  // 对照左栏 / 占着指针。
  const {
    readerApi, contributionStore, contributions, pageLayers, compareVersion, textMarks, menuSections, pointerTakenId,
  } = useReaderExtensionHost(c, table, {
    translationVersions, bookmarks, regionHover, assistantPanel, closeAssistant, openAssistant: selectAssistant, visiblePdfMode, changeWorkspace, jumpToBlockIn, zoomDocuments,
    editBlock: blockEdit.available && !blockEdit.blockedReason ? editBlock : null,
    translatedPane,
    panelHost,
    goToPage: goToPageFrom,
    setNotesPinned: pins.setNotes,
  });
  const pointerTaken = Boolean(pointerTakenId);
  // 右键那一下各扩展给的菜单项（右键时算好，菜单开着时不再变）。
  const [menuItems, setMenuItems] = useState<readonly ReaderMenuItem[]>([]);
  const [menuBlockItems, setMenuBlockItems] = useState<readonly ReaderMenuItem[]>([]);
  const readerContext = useMemo<ReaderContextValue>(() => ({
    bindShell: c.shell.bindShell,
    shellEl: c.shell.shellEl,
    shellWidth: c.shell.shellWidth,
    userZoom: c.userZoom,
    onZoomChange: c.onZoomChange,
    resetZoom: c.resetZoom,
    spread: c.layoutSpread,
    rowHeights: c.rowHeights,
    mountSource: c.panes.mountSource,
    mountTranslated: c.panes.mountTranslated,
    onMetrics: c.panes.onMetrics,
    onNumPagesChange: c.panes.onNumPages,
    sourceUrl: c.sessionFiles.sourceUrl,
    translatedUrl: c.sessionFiles.translatedUrl,
    sourceFile: c.sessionFiles.sourceFile,
    translatedFile: c.sessionFiles.translatedFile,
    regions: session.regions,
    readerMetadata: session.readerMetadata,
    activeRegion: c.activeRegion,
    regionHover,
    jumpToBlock,
    revisedBlocks,
    onPdfOutline,
    onPdfDocument,
    zoomBlock,
    textMarks,
    pageLayers,
    editBlock: blockEdit.available ? editBlock : undefined,
    blockEdit,
    editShowsSource: visiblePdfMode !== "compare",
    findTerm: finder === "search" ? findTerm : "",
    compareVersion,
    translatedLayout,
    pointerTaken,
    sourceOnly: c.sourceOnly,
    sourceViewOnly,
    download: c.download,
    goToPage: hudJumpPage,
    assistant: { select: selectAssistant, close: closeAssistant },
    docDark,
    toggleDocDark,
  }), [
    c.shell,
    c.userZoom,
    c.onZoomChange,
    c.resetZoom,
    c.layoutSpread,
    c.rowHeights,
    c.panes,
    c.sessionFiles,
    session.regions,
    session.readerMetadata,
    c.activeRegion,
    regionHover,
    jumpToBlock,
    revisedBlocks,
    onPdfOutline,
    onPdfDocument,
    zoomBlock,
    textMarks,
    pageLayers,
    blockEdit,
    editBlock,
    visiblePdfMode,
    finder,
    findTerm,
    compareVersion,
    translatedLayout,
    pointerTaken,
    c.sourceOnly,
    sourceViewOnly,
    c.download,
    hudJumpPage,
    selectAssistant,
    closeAssistant,
    docDark,
    toggleDocDark,
  ]);

  const readerHud = useMemo<ReaderHudContextValue>(() => ({
    currentPage: book.on ? book.page : c.currentPage,
    numPages: panes.hudNumPages,
  }), [book.on, book.page, c.currentPage, panes.hudNumPages]);

  const rootClasses = [
    READER_ROOT_CLASS,
    `is-workspace-${workspaceView}`,
    assistantOpen ? "is-assistant-open" : "",
    finder ? "is-finder-open" : "",
    leftDocked ? "is-sidebar-pinned" : "",
    tocDocked ? "is-toc-docked" : "",
    notesRoom ? "is-notes-pinned" : "",
    book.on ? "is-book-open" : "",
    paneComposition.overlayOnSource ? "is-live-translation-overlay" : "",
  ].filter(Boolean).join(" ");

  // 书页排多大、放哪儿：默认的字大一些，页边写着东西就往左靠，钉在两边的不让书页跟着变小（app/use-page-frame）。
  const frame = usePageFrame(c, {
    comparing: visiblePdfMode === "compare", tocDocked, sideDocked, panelWidth,
    written: contributions.some(({ contribution }) => Boolean(contribution.margin?.length)),
  });

  // 换到学习版、换回来：停在现在读的页。
  const study = useStudyVersion({ documentId: session.documentId, jobId: session.jobId, versions: translationVersions, page: readerHud.currentPage, mode: visiblePdfMode, translated: !sourceViewOnly });
  return (
    <ReaderExtensionsProvider api={readerApi} store={contributionStore}>
      <ReaderProvider value={readerContext} hud={readerHud}>
        <div
          className={rootClasses}
          data-reader-engine="react-pdf"
          data-reader-workspace={workspaceView}
          data-pointer-taken={pointerTakenId || undefined}
          onContextMenu={(event) => {
            const menu = pageMenuFromContextMenu(event);
            if (!menu) return;
            // 选着书页上的字：最上面是「复制」（ReaderSelectionLayer），扩展的（「高亮这段」「批注这段」「问这段」）跟在后面。
            // 没选字：另有一行说这一段的（改、复制、放大）。
            const point = pagePointOf(event) as PagePoint;
            const picked = selectionMenuItems();
            const items = [...picked, ...collectMenuItems(contributions, { ...point, page: menu.page })];
            const blockItems = picked.length || pointerTaken ? [] : blockMenuItems({
              regions: session.regions,
              itemId: regionHover.get().itemId,
              page: menu.page,
              pane: point.target?.closest(`[${READER_PANE_ATTR}]`)?.getAttribute(READER_PANE_ATTR) === "translated" ? "translated" : "source",
              editBlock: blockEdit.available && !blockEdit.blockedReason ? editBlock : null,
              zoomBlock,
            });
            // 没有扩展往菜单里放东西：照旧是浏览器自己的菜单。
            if (!items.length && !blockItems.length && !menuSections.length) return;
            event.preventDefault();
            setMenuItems(items);
            setMenuBlockItems(blockItems);
            setPageMenu(menu);
          }}
        >
          {/* 壳层（2026-11-28）：根节点里只有中间工作区一行（左栏、书页区、右边停靠栏），不再拿 --reader-stage-* 去算谁让谁。
              顶栏、底栏 11-28 下午起都不占行，浮在书页区的顶上、底下（ReaderWorkspaceTabs、ReaderZoomHud 画在 .reader-stage 里）。 */}
          <div className="reader-workspace">
            {tocDocked ? <ReaderToc bookmarks={bookmarks} onJumpPage={tocJumpPage} onJumpBlock={tocJumpBlock} pinned docked onPinChange={setTocPinned} /> : null}
            <ReaderFinderArea state={finderState} bookmarkScope={c.viewStateKey} issues={issueNav} journal={journal} outline={bookmarks} />
            <div className="reader-stage" style={frame.style}>
              {/* 顶栏悬浮在书页区上（2026-11-28 用户：「顶部栏改成悬浮状态而不是占一栏」）：左上返回一颗、正中页签一颗。
                  目录在书页区左缘，提问、批注、Markdown、下载在右上角，全书的尺子在右缘（扩展 ruler 画进来），搜索、书签在底栏左边。 */}
              <ReaderWorkspaceTabs
                mode={visiblePdfMode}
                documentReady={Boolean(session.jobId)}
                sourceViewOnly={sourceViewOnly}
                onModeChange={changeWorkspace}
                compareExtra={<ReaderBarTools place="compare" />}
                study={study}
                liveTranslation={liveToggles.topBarPill ? {
                  visible: liveTranslationVisible,
                  state: c.liveTranslation,
                  onToggle: () => setLiveTranslationVisible((visible) => !visible),
                  latestPage: liveTranslationVisible ? latestLivePage : null,
                  currentPage: c.currentPage,
                  onJumpToLatest: jumpToLatestLivePage,
                } : null}
                completion={offerCompletion ? {
                  onOpenCompare: () => {
                    setCompletionDismissedKey(c.viewStateKey);
                    changeWorkspace("compare");
                  },
                } : null}
                start={<ReaderCloseHome onBeforeClose={session.prepareClose} />}
              />
              {/* 目录：书页区左缘一排短横线，鼠标移上去出目录卡；固定成一栏时画在上面工作区最左边。 */}
              {tocDocked ? null : <ReaderToc bookmarks={bookmarks} onJumpPage={tocJumpPage} onJumpBlock={tocJumpBlock} pinned={tocPinned} onPinChange={setTocPinned} />}
              {frame.notesHead && !book.on ? <NotesHead onUnpin={() => pins.setNotes(false)} /> : null}
              {/* 右上角：提问，「⋯」里是批注、Markdown、白板、下载（2026-12-26；以前是右缘一条竖着的图标）。 */}
              <ReaderCornerMenu active={assistantPanel} margins={visiblePdfMode !== "compare" && !book.on} />
              {/* 选字：清洗复制的字、对照时锁住按下的那一栏、行内公式整个选、每行一条浅冷色色带、松手出「复制 · 高亮 · 批注 · 提问」浮条。 */}
              <ReaderSelectionLayer menuItemsAt={(context) => collectMenuItems(contributions, context)} />
              <ReaderCompareGrid paneComposition={paneComposition} markdownSplit={assistantOpen} assistantSplit={sideDocked}
              fixedPanelWidth={panelWidth} keptWidth={frame.keptWidth} fit={frame.fit} liveTranslation={c.liveTranslation} sourcePaneAction={sourcePaneAction} />
              {book.on ? <ReaderBookView book={book} /> : null}
              <ReaderReactBoot loading={boot.loading} failed={boot.failed} text={boot.text} percent={boot.percent} regionsError={Boolean(session.readerErrors.regions)} metadataError={Boolean(session.readerErrors.metadata)} onRetry={session.refreshJobArtifacts} />
              {/* 底栏悬浮在书页区底下（2026-11-28 用户：顶栏改成悬浮之后「继续往下做底部栏的」），只盖书页区，不盖左边两栏和右边停靠栏。 */}
              <ReaderZoomHud
                mode={visiblePdfMode}
                modeControls={null}
                bookmarkScope={c.viewStateKey}
                startSlot={<ReaderFinderToggles open={finder} onToggle={finderState.toggleSidebar} issueCount={issueNav.issues.length} />}
                leftSlot={<ReaderPendingEditsPill edit={blockEdit} />}
                askSlot={<ReaderBarTools place="side" only={BAR_ASK} />}
                toolsSlot={<ReaderBarTools place="bottom" without={book.on ? BOOK_HAS_OWN : undefined} off={book.on ? BOOK_OFF : undefined} />}
                spread={{ on: c.spread !== "off", fits: c.spread === "off" || c.layoutSpread !== "off", available: visiblePdfMode !== "compare", onToggle: c.toggleSpread }}
                book={{
                  on: book.on,
                  available: visiblePdfMode !== "compare",
                  zoom: book.zoom,
                  pageTo: book.pageTo,
                  shut: book.shut,
                  tray: <BookTray history={book.history} desk={book.desk} lit={book.lit} onLamp={book.toggleLamp} sheet={book.sheet} onSheet={book.setSheet} light={{ lamp: book.lamp, window: book.window }} onLight={book.setLight} paper={book.paper} onPaper={book.setPaper} shut={book.shut} onShut={book.toggleShut} />,
                  onTurn: (dir) => bookHandle.current?.turn(dir),
                  onToggle: book.toggle,
                  onZoom: (dir) => bookHandle.current?.zoomBy(dir),
                  onZoomReset: () => bookHandle.current?.zoomReset(),
                }}
              />
            </div>
            {/* 右边停靠栏：Markdown 面板开着、或提问窗贴右边时实占一栏，扩展把面板画进 .reader-dock-body（api.panelHost）。
                同一时间只停一个（useRightDockSlot）。Markdown 的宽度拖分栏线改（--reader-ai-split-width），提问窗的宽度它自己记、
                左边缘拖（reserveRight）。都没开时这一栏只是藏起来不卸掉：Markdown 面板第一次打开后一直挂着，留着滚动位置。 */}
            <aside
              className="reader-dock"
              hidden={!sideDocked}
              data-dock={dockWidth ? "extension" : assistantOpen ? "panel" : undefined}
              style={dockWidth ? ({ "--reader-dock-width": `${dockWidth}px` } as CSSProperties) : undefined}
              aria-label="阅读辅助面板"
            >
              <ReaderAssistantDock active={assistantPanel} />
              <div className="reader-dock-body" ref={setPanelHost} />
            </aside>
          </div>
          {assistantOpen && !panelWidth ? <ReaderAssistantSplitResizeHandle /> : null}
          <ReaderOverlays
            session={session}
            zoomDocuments={zoomDocuments}
            translatedLayout={translatedLayout}
            zoomItem={zoomItem}
            setZoomItem={setZoomItem}
            closeZoom={closeZoom}
            visiblePdfMode={visiblePdfMode}
          />
          <ReaderPageMenu menu={pageMenu} onClose={closePageMenu} blockActions={menuBlockItems} actions={menuItems} sections={menuSections} />
          <ReaderAnnotationsRoot extensions={BUILTIN_READER_EXTENSIONS} />
          <DownloadToastHost />
          <ReaderPeekHint page={peek.peekingFrom} />
        </div>
      </ReaderProvider>
    </ReaderExtensionsProvider>
  );
}
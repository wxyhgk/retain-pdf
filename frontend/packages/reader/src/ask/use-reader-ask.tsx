// 阅读页提问接到阅读页上的那一层（扩展 ask/ReaderAskExtension 只调这一个，2026-11-27 起经贡献表接进阅读页）：
// - 问的是哪儿：右键（「在这里提问 / 问这段」）、选字浮条上的「提问」、选着书页上的字按 ?（选字本身不往提问里带东西，2026-11-28）。
// - 书页上的「?」（use-ask-marks）：主对话里的点了打开主对话，以前按书存的只读地看。
// - 提问窗（ReaderAskPanel，第一次提问才加载）。
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { AttachPageIcon, ITEM_ICON } from "@retainpdf/icons";
import type { AskAttachTool, AskContextOffer } from "@retainpdf/ask";

import type { ReaderAskAnchor, ReaderAskMessage, ReaderAskPort } from "../contracts/ask.js";
import type { ReaderMenuContext, ReaderMenuItem } from "../extensions/types.js";
import type { PdfOutlineNode } from "../pdf/pdf-outline.js";
import { READER_PAGE_ATTR, READER_PANE_ATTR } from "../pdf/reader-dom-contract.js";
import type { RegionFraction, RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { FULL_PAGE, cropCanvasImage, regionImageName, renderRegionImage } from "../pdf/region-image.js";
import { projectReaderRegion, resolveReaderRegionHighlight, type ReaderMetadata, type ReaderRegion } from "../shared/data/reader-regions.js";
import { isEditableReaderBlock } from "../shared/data/block-edit.js";
import { buildAskAnchor, selectedPageText } from "./anchor.js";
import { focusAnchorWithin } from "./anchor-sentences.js";
import { ReaderAskCrop, type AskCropResult } from "./ReaderAskCrop.js";
import type { AskMark } from "./ReaderAskMarks.js";
import { MAX_EXTRAS, useAskConversation } from "./use-ask-conversation.js";
import { useAskMarks } from "./use-ask-marks.js";
import { SavedNoteChip, anchorOfContext, answerNoteAction, toNoteAnchor } from "./notes/note-actions.js";
import type { ReaderNotesState } from "./notes/use-reader-notes.js";
import type { ReaderNote } from "../contracts/ask.js";

import { useReaderCitations } from "./citations/use-reader-citations.js";
import type { JumpSource } from "../shared/types/reader-jump.js";
const ReaderAskPanel = lazy(() => import("./ReaderAskPanel.js"));

type Legacy = { anchor: ReaderAskAnchor; messages: readonly ReaderAskMessage[]; mark: AskMark };

export function useReaderAsk({
  port,
  notes,
  documentId,
  jobId,
  versionId,
  regions,
  metadata,
  bookmarks,
  hoveredItemId,
  resetKey,
  goToPage,
  pageCount,
  editBlock,
  jumpToBlock,
  pdfDocuments,
  loadTranslatedPdf,
  currentPage,
  visibleMode,
  activePanel = null,
  panelHost = null,
}: {
  port: ReaderAskPort | null;
  /** 这本书的笔记（annotations/annotations-state 里开的那一份，批注面板也用它）。 */
  notes: ReaderNotesState;
  documentId: string;
  jobId: string;
  versionId: string | null;
  regions: readonly ReaderRegion[];
  metadata: ReaderMetadata | null;
  bookmarks: readonly PdfOutlineNode[];
  /** 悬停框现在认出的块。 */
  hoveredItemId: () => string | null;
  resetKey: string;
  goToPage: (page: number, pane?: "source" | "translated", source?: JumpSource) => void;
  pageCount: number;
  /** 改这一块的译文（这本书现在不能改是 null）。 */
  editBlock: ((itemId: string, draft?: string) => void) | null;
  jumpToBlock: (itemId: string, pane?: "source" | "translated") => void;
  /** 各栏读好的 PDF（截图按要的清晰度重新画）。 */
  pdfDocuments: { source: RegionPdfDocument | null; translated: RegionPdfDocument | null };
  /** 译文栏用 HTML 画时没有译文 PDF（pdfDocuments.translated 是 null）：截译文时现下一份，不从屏幕上截（屏幕的画布是底下的原文页）。 */
  loadTranslatedPdf?: () => Promise<RegionPdfDocument | null>;
  currentPage: () => number;
  visibleMode: "source" | "compare" | "translated";
  /** 阅读页右边停着的面板（Markdown）；停上了提问窗就不贴右边（右边只停一个）。 */
  activePanel?: string | null;
  /** 阅读页右边停靠栏里放面板的元素：提问窗贴右边时画进去。 */
  panelHost?: HTMLElement | null;
}) {
  const book = useMemo(() => ({ documentId, jobId, versionId }), [documentId, jobId, versionId]);
  const pointOf = useCallback((itemId: string | null, pane: "source" | "translated", page: number) => {
    const region = itemId ? regions.find((entry) => entry.itemId === itemId) : null;
    const highlight = region ? resolveReaderRegionHighlight(region, metadata, pane) : null;
    const rect = highlight && highlight.box.page === page ? projectReaderRegion(highlight, 1, 1) : null;
    return rect ? { x: rect.left, y: rect.top } : null;
  }, [regions, metadata]);
  const marks = useAskMarks({ port, documentId, resetKey, pointOf });
  const ask = useAskConversation({ port, book, onAppended: marks.addRecords });
  // 回答里的出处 [[段号#句号]]：角标、浮卡、点了跳过去高亮那几句（2026-11-30）。
  const cite = useReaderCitations({ port, jobId, regions, metadata, goToPage, pdf: pdfDocuments.source, visibleMode });
  const [savedNote, setSavedNote] = useState<{ note: ReaderNote | null; error: string; serial: number } | null>(null);
  const [legacy, setLegacy] = useState<Legacy | null>(null);

  const anchorAt = useCallback(
    (target: Element | null, clientX: number, clientY: number, selection: string) => buildAskAnchor({
      pageElement: target?.closest(`[${READER_PAGE_ATTR}]`) ?? null,
      clientX,
      clientY,
      itemId: hoveredItemId(),
      selection,
      regions,
      bookmarks,
      metadata,
    }),
    [hoveredItemId, regions, bookmarks, metadata],
  );
  /** 现在书页上选着的字 → 出处；没选着是 null。 */
  const selectionAnchor = useCallback(() => {
    const picked = selectedPageText(globalThis.getSelection?.() ?? null);
    if (!picked.text || !picked.element || !picked.rect) return null;
    return anchorAt(picked.element, picked.rect.left + picked.rect.width / 2, picked.rect.top + picked.rect.height / 2, picked.text);
  }, [anchorAt]);

  // 窗口开着、已经带着一段时又点了「提问 / 问这段 / ?」：不直接换掉，输入框上面问「换成这段 / 再加一段」（2026-11-29 接回来；
  // 11-28 拿掉的是选字时自动塞，这里只认用户自己点的）。同一段再点一次不问。
  const [offer, setOffer] = useState<ReaderAskAnchor | null>(null);
  // 点书页上的「?」要滚到的那一问（窗口里的消息编号）；serial 让同一问再点也滚。
  const [focus, setFocus] = useState<{ id: string; serial: number } | null>(null);
  const live = useRef({ visible: ask.visible, pending: ask.pending, legacy });
  live.current = { visible: ask.visible, pending: ask.pending, legacy };
  // 先收窄到选的 / 点到的那几句（anchor-sentences，2026-12-02），再打开；连点几次只认最后一次。
  const focusSerial = useRef(0);
  const openAsk = useCallback((whole: ReaderAskAnchor) => {
    const serial = ++focusSerial.current;
    void focusAnchorWithin(whole, { citations: port?.citations, jobId, regions, metadata }).then((anchor) => {
      if (serial === focusSerial.current) openFocused(anchor);
    });
  }, [port, jobId, regions, metadata, ask.ask]); // eslint-disable-line react-hooks/exhaustive-deps
  const openFocused = (anchor: ReaderAskAnchor) => {
    const { visible, pending, legacy: viewingLegacy } = live.current;
    if (visible && !viewingLegacy && pending && !sameSpot(pending, anchor)) {
      setOffer(anchor);
      return;
    }
    setOffer(null);
    setLegacy(null);
    ask.ask(anchor);
  };
  useEffect(() => {
    if (!ask.pending || !ask.visible) setOffer(null);
  }, [ask.pending, ask.visible]);
  const contextOffer = useMemo<AskContextOffer | null>(() => (offer ? {
    label: offerLabel(offer),
    replace: () => {
      setOffer(null);
      ask.setPending(offer);
    },
    ...(ask.extras.length < MAX_EXTRAS ? {
      add: () => {
        setOffer(null);
        ask.addExtra(offer);
      },
    } : {}),
    dismiss: () => setOffer(null),
  } : null), [offer, ask.extras.length, ask.setPending, ask.addExtra]); // eslint-disable-line react-hooks/exhaustive-deps

  // 选着书页上的字按 ? → 问这段。只在选着字时拦（不然 ? 照旧是快捷键帮助），捕获阶段先拿到、拦下帮助。
  useEffect(() => {
    if (!port) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "?" || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      const anchor = selectionAnchor();
      if (!anchor) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      openAsk(anchor);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [port, selectionAnchor, openAsk]);

  // 以前窗口开着时在书页上选字，下一问就悄悄带上它（11-27 改成已带着一处时问「换成这段 / 再加一段」）。2026-11-28 用户：
  // 「取消开着 AI 时 selectionchange 自动偷塞出处」——选字只是选字；要问就点选字浮条上的「提问」、右键「问这段」或按 ?。

  // 截图带进提问（2026-11-27）：输入框那一行「带上这一页」、右键「截一块问」。有这一栏的 pdf.js 文档就重新画（清楚），
  // 没有就从屏幕上那张画布裁。
  const docs = useRef(pdfDocuments);
  docs.current = pdfDocuments;
  const loadTranslated = useRef(loadTranslatedPdf);
  loadTranslated.current = loadTranslatedPdf;
  const capture = useCallback(async ({ page, pane, region, canvas }: { page: number; pane: "source" | "translated"; region: RegionFraction; canvas?: HTMLCanvasElement | null }) => {
    const pdf = docs.current[pane] ?? (pane === "translated" ? await loadTranslated.current?.() ?? null : null);
    let blob: Blob;
    if (pdf) {
      blob = await renderRegionImage(pdf, page, region);
    } else {
      const onScreen = canvas ?? document.querySelector<HTMLCanvasElement>(`[${READER_PANE_ATTR}="${pane}"] [${READER_PAGE_ATTR}="${page}"] canvas`);
      if (!onScreen) throw new Error(`第 ${page} 页还没画出来，翻到那一页再试`);
      blob = await cropCanvasImage(onScreen, region);
    }
    return new File([blob], regionImageName(page, region), { type: "image/png" });
  }, []);
  const [attachRequest, setAttachRequest] = useState<{ id: number; files: File[] } | null>(null);
  const pendingRef = useRef(ask.pending);
  pendingRef.current = ask.pending;
  const attachTools = useMemo<AskAttachTool[]>(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: <AttachPageIcon {...ITEM_ICON} aria-hidden />,
    run: () => {
      const pending = pendingRef.current;
      const pane = pending?.pane || (visibleMode === "translated" ? "translated" : "source");
      return capture({ page: pending?.page || currentPage() || 1, pane, region: FULL_PAGE });
    },
  }], [capture, currentPage, visibleMode]);
  const [cropping, setCropping] = useState(false);
  const [cropError, setCropError] = useState("");
  const onCrop = useCallback(async (result: AskCropResult) => {
    setCropping(false);
    setCropError("");
    try {
      const file = await capture(result);
      const anchor = anchorAt(result.point.target, result.point.x, result.point.y, "");
      setAttachRequest((current) => ({ id: (current?.id || 0) + 1, files: [file] }));
      if (anchor) openAsk({ ...anchor, itemId: null, sourceText: "", translatedText: "" });
      else void ask.openMain();
    } catch (failure) {
      setCropError(failure instanceof Error ? failure.message : String(failure));
    }
  }, [capture, anchorAt, openAsk]); // eslint-disable-line react-hooks/exhaustive-deps
  const cancelCrop = useCallback(() => setCropping(false), []);
  // 底栏右边的「截图」和右键「截一块问」都从这里开始框选；再点一下收起。
  const toggleCrop = useCallback(() => {
    setCropError("");
    setCropping((value) => !value);
  }, []);

  const onMark = useCallback(async (mark: AskMark) => {
    if (mark.threadId && port?.threads && documentId) {
      try {
        const thread = await port.threads.get(documentId, mark.threadId);
        setLegacy({ anchor: thread.anchor || mark.anchor, messages: thread.messages || [], mark });
      } catch {
        setLegacy({ anchor: mark.anchor, messages: [], mark });
      }
      return;
    }
    // 主对话里的「?」：滚到当时那一问（2026-11-29，以前只是打开主对话）。
    await focusQuestion(mark.messageId);
  }, [port, documentId]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 打开主对话、滚到这一问（库里的编号；没有就只打开）：书页上的「?」、笔记卡上的「回到对话」。 */
  const focusQuestion = async (storedId?: string) => {
    setLegacy(null);
    await ask.openMain();
    const found = storedId ? await ask.locate(storedId) : null;
    if (found) setFocus((current) => ({ id: found, serial: (current?.serial || 0) + 1 }));
  };
  const focusRef = useRef(focusQuestion);
  focusRef.current = focusQuestion;
  const backToConversation = useCallback((note: ReaderNote) => void focusRef.current(note.source?.messageId), []);

  // 回答底下「存成笔记」：钉在问的那一处、记下哪条对话哪一问；存好浮一句。
  const noteAction = useMemo(() => (notes.enabled ? answerNoteAction({
    anchorOf: (target) => anchorOfContext(target, pointOf, visibleMode === "translated" ? "translated" : "source"),
    sourceOf: (questionId) => {
      const conversationId = ask.view.conversation?.conversation_id;
      const messageId = questionId ? ask.storedIdOf(questionId) : null;
      return conversationId && messageId ? { conversationId, messageId } : null;
    },
    save: (anchor, body, source) => {
      notes.create(anchor, body, source).then(
        (note) => setSavedNote((current) => ({ note, error: "", serial: (current?.serial || 0) + 1 })),
        (failure) => setSavedNote((current) => ({ note: null, error: failure instanceof Error ? failure.message : String(failure), serial: (current?.serial || 0) + 1 })),
      );
    },
  }) : null), [notes.enabled, notes.create, pointOf, visibleMode, ask.view.conversation, ask.storedIdOf]); // eslint-disable-line react-hooks/exhaustive-deps
  /** 翻到笔记那一页、打开它（「看一眼」）。 */
  const showNote = useCallback((note: ReaderNote) => {
    goToPage(note.anchor.page, note.anchor.pane, "笔记");
    notes.setOpen({ id: note.id, editing: false });
    setSavedNote(null);
  }, [goToPage, notes.setOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 右键菜单里的「在这里提问 / 问这段」：右键那一下就记下问的是哪儿（选着书页上的字就问这段）。 */
  const menuItems = useCallback((context: ReaderMenuContext): ReaderMenuItem[] => {
    if (!port) return [];
    const picked = selectedPageText(globalThis.getSelection?.() ?? null);
    const anchor = anchorAt(context.target, context.clientX, context.clientY, picked.element ? picked.text : "");
    return anchor ? [{
      key: "ask",
      label: anchor.selection ? "问这段" : "在这里提问",
      hint: anchor.selection ? "?" : undefined,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: anchor.selection ? "提问" : undefined,
      onSelect: () => openAsk(anchor),
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        setCropError("");
        setCropping(true);
      },
    // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...(notes.enabled && !anchor.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => notes.startDraft(toNoteAnchor(anchor, versionId)),
    }] : [])] : [];
  }, [port, anchorAt, openAsk, notes.enabled, notes.startDraft, versionId]); // eslint-disable-line react-hooks/exhaustive-deps

  const legacyView = legacy ? {
    anchor: legacy.anchor,
    messages: legacy.messages,
    onClose: () => setLegacy(null),
    onDelete: port?.threads && legacy.mark.threadId ? () => {
      void port.threads!.remove(documentId, legacy.mark.threadId!).catch(() => {});
      marks.removeMark(legacy.mark.key);
      setLegacy(null);
    } : undefined,
  } : null;
  // 主对话还没读回来时先不画窗口：不然先画一个空窗口、开一个会话，读回来换成主对话又重开一个（白开一个会话，11-27 真机看到）。
  // 回答底下的「改这段译文」：先打开编辑框（只开着原文时会切到对照），排好版再跳到那一块。
  const onEditBlock = useMemo(() => (editBlock ? (itemId: string, draft: string | null) => {
    editBlock(itemId, draft ?? undefined);
    requestAnimationFrame(() => jumpToBlock(itemId, "translated"));
  } : null), [editBlock, jumpToBlock]);
  const canEditBlock = useCallback((itemId: string) => isEditableReaderBlock(regions, itemId), [regions]);

  // 提问窗贴右边：画进阅读页右边停靠栏（dockHost），停靠栏那么宽、书页自然让开（2026-11-28 起是页面的一栏，不是浮窗）。
  // 窄屏停靠栏铺满中间工作区（assistant-dock.css），所以不再按宽度判断让不让。
  const [docked, setDocked] = useState(0);
  const onLayout = useCallback(({ mode, width }: { mode: string; width: number }) => {
    setDocked(mode === "dock" ? Math.round(width) : 0);
  }, []);
  const ready = !ask.persistent || Boolean(ask.view.conversation) || Boolean(ask.error);
  // 现在读到第几页（2026-11-29）：没选字时输入框上面写「第 N 页」、下一问带它。只在提问窗开着时跟着滚动取（一帧一次）。
  const [readingPage, setReadingPage] = useState(0);
  // 滚动在捕获阶段从 document 上听（书页的滚动外壳不止一个，对照时两栏）；停下 200ms 再读：阅读页自己算页码比滚动事件晚一拍。
  useEffect(() => {
    if (!ask.visible) return;
    setReadingPage(currentPage());
    let timer = 0;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setReadingPage(currentPage()), 200);
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.clearTimeout(timer);
    };
  }, [ask.visible, currentPage]);
  const panel: ReactElement | null = port && ((ask.visible && ready) || legacy) ? (
    <Suspense fallback={null}>
      <ReaderAskPanel
        port={port}
        jobId={jobId}
        book={book}
        ask={ask}
        legacy={legacyView}
        onShowSelection={({ page, pane }) => goToPage(page, pane, "提问")}
        onJumpToPage={(page) => goToPage(page, undefined, "提问")}
        pageCount={pageCount}
        onLayout={onLayout}
        dockTaken={activePanel !== null}
        dockHost={panelHost}
        onEditBlock={onEditBlock}
        canEditBlock={canEditBlock}
        attachTools={attachTools}
        attachRequest={attachRequest}
        reading={readingPage > 0 ? { page: readingPage, pane: visibleMode === "translated" ? "translated" : "source" } : null}
        contextOffer={contextOffer}
        focusMessage={focus}
        extraAnswerActions={noteAction ? [noteAction] : undefined}
        citations={cite.citations}
      />
    </Suspense>
  ) : null;
  const clearSaved = useCallback(() => setSavedNote(null), []);
  const overlay: ReactElement | null = cropping || cropError || savedNote ? (
    <>
      {cropping ? <ReaderAskCrop onDone={(result) => void onCrop(result)} onCancel={cancelCrop} /> : null}
      {cropError ? (
        <p className="reader-ask-crop-error" role="alert" onClick={() => setCropError("")}>截图没成：{cropError}</p>
      ) : null}
      <SavedNoteChip saved={savedNote} onShow={showNote} onDone={clearSaved} />
    </>
  ) : null;

  /** 底栏工具里的「提问」：开着就关，关着就打开这本书的主对话（不带出处，问整本书、翻以前的对话）。 */
  const showing = (ask.visible && ready) || Boolean(legacy);
  const closeAsk = ask.close;
  const toggle = useCallback(() => {
    if (showing) {
      setLegacy(null);
      closeAsk();
      return;
    }
    void ask.openMain();
  }, [showing, closeAsk, ask.openMain]); // eslint-disable-line react-hooks/exhaustive-deps

  return { marks: marks.marks, onMark, menuItems, panel, overlay, cropping, toggleCrop, open: ask.openMain, toggle, showing, reserveRight: showing ? docked : 0, enabled: Boolean(port), backToConversation, citationFlash: cite.flash, openCitation: cite.openRef };
}

/** 是不是同一处（同一页、同一栏、同一块、选的字一样）：同一段再点「提问」不问换不换。 */
export function sameSpot(a: ReaderAskAnchor, b: ReaderAskAnchor): boolean {
  return a.page === b.page && a.pane === b.pane && a.itemId === b.itemId && a.selection === b.selection;
}

/** 「换成这段 / 再加一段」那一行写的：第几页、选了多少字（没选字写那一块）。 */
export function offerLabel(anchor: ReaderAskAnchor): string {
  const size = [...anchor.selection].length;
  const range = anchor.sentences;
  return `第 ${anchor.page} 页 · ${size ? `${size} 字` : range ? `第 ${range.from === range.to ? range.from : `${range.from}–${range.to}`} 句` : "这一块"}`;
}

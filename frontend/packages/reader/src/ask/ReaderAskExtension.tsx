// 阅读页提问作为内置扩展（贡献表的第一个，2026-11-27）：宿主给了 ACP 端口才有。
// 登记右键「在这里提问 / 问这段」、写在页边的问过的地方、顶栏右边的「提问」（不带出处地打开这本书的主对话：问整本书、翻以前的对话、开记忆）、底栏右边的「截图」、
// 快捷键说明（选着字按 ? 在 use-reader-ask 里自己监听）；提问窗也是这个组件画的，写在页边或放在右边。
import { useEffect, useMemo, type ReactElement } from "react";
import { AskIcon, CropIcon } from "@retainpdf/icons";

import { readerSessionDataPort } from "../external.js";
import { useReaderApi, useReaderContribution } from "../extensions/registry.js";
import type { ReaderContribution, ReaderExtension } from "../extensions/types.js";
import { askMargin, liveMargin } from "./AskMargin.js";
import { AskSpot } from "./AskSpot.js";
import { useReaderAnnotations } from "../annotations/annotations-state.js";
import { ReaderCitationFlash } from "./citations/use-reader-citations.js";
import { useReaderAsk } from "./use-reader-ask.js";

const SHORTCUTS = [{ keys: "选字 + ?", desc: "问选中的这段" }] as const;

function ReaderAskExtension(): ReactElement | null {
  const api = useReaderApi();
  const port = useMemo(() => {
    try {
      return readerSessionDataPort().ask ?? null;
    } catch {
      return null;
    }
  }, []);
  const { notes, bridge, margin } = useReaderAnnotations();
  const { shellEl, notesPin, visibleMode } = api;
  const marginView = useMemo(() => ({ shellEl, comparing: visibleMode === "compare", pinned: Boolean(notesPin?.on), fits: Boolean(notesPin?.fits) }), [shellEl, visibleMode, notesPin?.on, notesPin?.fits]);
  const ask = useReaderAsk({
    port,
    notes,
    documentId: api.documentId,
    jobId: api.jobId,
    versionId: api.versionId,
    regions: api.regions,
    metadata: api.metadata,
    bookmarks: api.bookmarks,
    hoveredItemId: api.hoveredItemId,
    resetKey: api.resetKey,
    goToPage: api.goToPage,
    pageCount: api.pageCount,
    editBlock: api.editBlock,
    jumpToBlock: api.jumpToBlock,
    pdfDocuments: api.pdfDocuments,
    loadTranslatedPdf: api.translatedPane.loadPdf,
    currentPage: api.currentPage,
    visibleMode: api.visibleMode,
    activePanel: api.activePanel,
    panelHost: api.panelHost,
    marginView,
    margin,
    bridge,
  });
  const { marks, pointOf, onMark, onFollow, place, menuItems, panel, overlay, cropping, toggleCrop, enabled, toggle, showing, reserveRight, backToConversation, citationFlash, openCitation } = ask;
  // 笔记面板里的「回到对话」、出处角标：只有这里做得到。
  useEffect(() => {
    if (!enabled) return undefined;
    Object.assign(bridge.current, { backToConversation, openCitation });
    return () => { Object.assign(bridge.current, { backToConversation: undefined, openCitation: undefined }); };
  }, [bridge, enabled, backToConversation, openCitation]);
  const { documentId } = api;
  const { live } = place;
  const entries = useMemo(() => {
    if (!port) return [];
    // 正在问的那一处自己是一条，里面已经有以前问的、刚存好的。
    const rest = live ? marks.filter(({ messageId }) => !messageId || !live.stored.includes(messageId)) : marks;
    return [
      ...liveMargin({ place, setOpen: margin.setOpen, port, documentId, onCite: openCitation }),
      ...askMargin({ marks: rest, pointOf, port, documentId, open: margin.open, setOpen: margin.setOpen, onMark, onFollow, onCite: openCitation }),
    ];
  }, [marks, live, place.progress, place.opened, place.docked, pointOf, port, documentId, margin, onMark, onFollow, openCitation]); // eslint-disable-line react-hooks/exhaustive-deps
  const spot = place.opened ? live : null;
  const contribution = useMemo<ReaderContribution>(() => (enabled ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: AskIcon,
      pressed: showing,
      onClick: toggle,
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: CropIcon,
      place: "bottom",
      pressed: cropping,
      onClick: toggleCrop,
    }],
    menuItems,
    margin: entries,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: citationFlash || spot
      ? ({ page, width, height, pane }) => (
        <>
          {spot ? <AskSpot live={spot} page={page} pane={pane} width={width} height={height} /> : null}
          <ReaderCitationFlash flash={citationFlash} page={page} pane={pane} width={width} height={height} />
        </>
      )
      : undefined,
    shortcuts: SHORTCUTS,
    reserveRight,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: cropping,
  } : {}), [enabled, menuItems, entries, toggle, showing, reserveRight, cropping, toggleCrop, citationFlash, spot]);
  useReaderContribution(contribution);
  return <>{panel}{overlay}</>;
}

export const readerAskExtension: ReaderExtension = { id: "ask", title: "提问", Component: ReaderAskExtension };

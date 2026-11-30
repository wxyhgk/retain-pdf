// 阅读页提问作为内置扩展（贡献表的第一个，2026-11-27）：宿主给了 ACP 端口才有。
// 登记右键「在这里提问 / 问这段」、书页白边上的「?」、顶栏右边的「提问」（不带出处地打开这本书的主对话：问整本书、翻以前的对话、开记忆）、底栏右边的「截图」、
// 快捷键说明（选着字按 ? 在 use-reader-ask 里自己监听）；提问窗是这个组件自己画的浮层。
import { useMemo, type ReactElement } from "react";
import { MessageCircle, NotebookPen, Scan } from "lucide-react";

import { readerSessionDataPort } from "../external.js";
import { useReaderApi, useReaderContribution } from "../extensions/registry.js";
import type { ReaderContribution, ReaderExtension } from "../extensions/types.js";
import { ReaderAskMarks } from "./ReaderAskMarks.js";
import { ReaderNotesList } from "./notes/note-actions.js";
import { ReaderNotePins } from "./notes/ReaderNotePins.js";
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
  const ask = useReaderAsk({
    port,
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
  });
  const { marks, onMark, menuItems, panel, overlay, cropping, toggleCrop, enabled, toggle, showing, reserveRight, notes, showNote, backToConversation, citationFlash, openCitation } = ask;
  const hasNotes = notes.enabled;
  const contribution = useMemo<ReaderContribution>(() => (enabled ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: MessageCircle,
      pressed: showing,
      onClick: toggle,
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Scan,
      place: "bottom",
      pressed: cropping,
      onClick: toggleCrop,
    }, ...(hasNotes ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: notes.notes.length ? `笔记（${notes.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: NotebookPen,
      place: "bottom" as const,
      popup: (done: () => void) => <ReaderNotesList notes={notes} onPick={(note) => { done(); showNote(note); }} />,
    }] : [])],
    menuItems,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: marks.length || notes.notes.length || notes.draft || citationFlash
      ? ({ page, width, height, pane }) => (
        <>
          {/* 点了回答里的出处角标：原文栏那一页上那几句亮几秒。 */}
          {pane === "source" ? <ReaderCitationFlash flash={citationFlash} page={page} width={width} height={height} /> : null}
          {marks.length ? <ReaderAskMarks marks={marks} page={page} height={height} onOpen={onMark} /> : null}
          {hasNotes ? <ReaderNotePins notes={notes} page={page} height={height} onBack={backToConversation} onCite={openCitation} pane={pane} single={api.visibleMode !== "compare"} /> : null}
        </>
      )
      : undefined,
    shortcuts: SHORTCUTS,
    reserveRight,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: cropping,
  } : {}), [enabled, menuItems, marks, onMark, toggle, showing, reserveRight, cropping, toggleCrop, hasNotes, notes, showNote, backToConversation, api.visibleMode, citationFlash, openCitation]);
  useReaderContribution(contribution);
  return <>{panel}{overlay}</>;
}

export const readerAskExtension: ReaderExtension = { id: "ask", title: "提问", Component: ReaderAskExtension };

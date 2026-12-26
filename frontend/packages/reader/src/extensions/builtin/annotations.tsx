// 笔记面板作为内置扩展（2026-12-24）：右边停靠的一个面板，第一次打开才加载；按钮在书页区右上角外面（2026-12-26，以前在「⋯」里叫「批注」）。写在页边的在 annotations/AnnotationMargin，书页上的黄色、浮条在 highlights.tsx，
// 几处共用的状态在 annotations/annotations-state.tsx。
import { lazy, Suspense, useCallback, useMemo, useRef, type ReactElement } from "react";
import { createPortal } from "react-dom";

import { AnnotateIcon } from "@retainpdf/icons";
import { useAnnotationMargin } from "../../annotations/AnnotationMargin.js";
import { AnnotationUndo } from "../../annotations/AnnotationUndo.js";
import { ANNOTATIONS_PANEL_ID, useReaderAnnotations } from "../../annotations/annotations-state.js";
import { useNoteList } from "../../annotations/use-note-list.js";
import { findRulerEntries } from "../../shared/content/reader-ruler.js";
import { useMountedSinceFirstOpen } from "../../shared/react/use-mounted-since-first-open.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension, ReaderPanelTab } from "../types.js";

const ReaderAnnotationsPanel = lazy(() => import("../../annotations/AnnotationsPanel.js").then((m) => ({ default: m.ReaderAnnotationsPanel })));

// 一张单子用不着和 Markdown 一样占半个屏幕，固定 340px。
export const ANNOTATIONS_PANEL: ReaderPanelTab = { id: ANNOTATIONS_PANEL_ID, label: "笔记", short: "笔记", Icon: AnnotateIcon, needsJob: false, outside: true, width: 340 };

function AnnotationsDock(): ReactElement | null {
  const api = useReaderApi();
  const open = api.activePanel === ANNOTATIONS_PANEL.id;
  const mounted = useMountedSinceFirstOpen(open);
  if (!mounted) return null;
  const panel = (
    <Suspense fallback={null}>
      <ReaderAnnotationsPanel open={open} onClose={api.closePanel} />
    </Suspense>
  );
  return api.panelHost ? createPortal(panel, api.panelHost) : panel;
}

function AnnotationsExtension(): ReactElement {
  const { activePanel, versionId, openPanel } = useReaderApi();
  const { removed, undo, problem, canWrite, notes, focus, bridge, point, setFind, margin: opened } = useReaderAnnotations();
  const { entries } = useNoteList();
  const margin = useAnnotationMargin();
  // 表里只放函数：单子一变就换一份贡献的话，表 → 单子 → 贡献会转不停。
  const latest = useRef(entries);
  latest.current = entries;
  const listOpen = activePanel === ANNOTATIONS_PANEL_ID;
  const { setOpen } = opened;
  const pointNote = useCallback((key: string) => {
    point(key, "page");
    setOpen(latest.current.some((entry) => entry.key === key && !entry.annotation) ? key : null);
  }, [point, setOpen]);
  const noteList = useMemo<NonNullable<ReaderContribution["noteList"]>>(() => ({
    open: listOpen,
    point: pointNote,
    count: (query) => findRulerEntries(latest.current, "all", query).length,
    search: (query) => {
      setFind({ query, filter: "all" });
      openPanel(ANNOTATIONS_PANEL_ID);
    },
  }), [listOpen, pointNote, setFind, openPanel]);
  const contribution = useMemo<ReaderContribution>(() => (canWrite ? {
    noteList,
    margin,
    book: {
      notes: {
        state: notes,
        versionId,
        pointed: focus?.from === "list" && focus.key.startsWith("note:") ? { id: focus.key.slice(5), serial: focus.serial } : null,
        onBack: (note) => bridge.current.backToConversation?.(note),
        onCite: (ref) => bridge.current.openCitation?.(ref),
      },
    },
  } : { noteList }), [canWrite, noteList, margin, notes, versionId, focus, bridge]);
  useReaderContribution(contribution);
  return (
    <>
      <AnnotationsDock />
      <AnnotationUndo removed={removed} onUndo={undo} />
      {problem && activePanel !== ANNOTATIONS_PANEL_ID ? <div className="reader-highlight-error" role="status">{problem}</div> : null}
    </>
  );
}

export const readerAnnotationsExtension: ReaderExtension = {
  id: "annotations",
  title: "笔记",
  Component: AnnotationsExtension,
  panels: [ANNOTATIONS_PANEL],
};

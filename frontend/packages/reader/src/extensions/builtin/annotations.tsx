// 批注面板作为内置扩展（2026-12-24）：右边停靠的一个面板，第一次打开才加载。写在页边的在 annotations/AnnotationMargin，书页上的黄色、浮条在 highlights.tsx，
// 几处共用的状态在 annotations/annotations-state.tsx。
import { lazy, Suspense, useMemo, type ReactElement } from "react";
import { createPortal } from "react-dom";

import { AnnotateIcon } from "@retainpdf/icons";
import { useAnnotationMargin } from "../../annotations/AnnotationMargin.js";
import { AnnotationUndo } from "../../annotations/AnnotationUndo.js";
import { ANNOTATIONS_PANEL_ID, useReaderAnnotations } from "../../annotations/annotations-state.js";
import { useMountedSinceFirstOpen } from "../../shared/react/use-mounted-since-first-open.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension, ReaderPanelTab } from "../types.js";

const ReaderAnnotationsPanel = lazy(() => import("../../annotations/AnnotationsPanel.js").then((m) => ({ default: m.ReaderAnnotationsPanel })));

// 一张单子用不着和 Markdown 一样占半个屏幕，固定 340px。
export const ANNOTATIONS_PANEL: ReaderPanelTab = { id: ANNOTATIONS_PANEL_ID, label: "批注", short: "批注", Icon: AnnotateIcon, needsJob: false, width: 340 };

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
  const { activePanel, versionId } = useReaderApi();
  const { removed, undo, problem, canWrite, notes, focus, bridge, annotations, view, toggleView } = useReaderAnnotations();
  const margin = useAnnotationMargin();
  const { length: count } = annotations;
  const inPanel = activePanel === ANNOTATIONS_PANEL_ID;
  const contribution = useMemo<ReaderContribution>(() => (canWrite ? {
    margin,
    toolbarItems: [{
      key: "notes",
      label: "笔记",
      title: "笔记：这本书上划过的、写过的",
      Icon: AnnotateIcon,
      place: "corner",
      count,
      pressed: inPanel && view !== "quiz",
      onClick: () => toggleView("notes"),
    }],
    book: {
      notes: {
        state: notes,
        versionId,
        pointed: focus?.from === "list" && focus.key.startsWith("note:") ? { id: focus.key.slice(5), serial: focus.serial } : null,
        onBack: (note) => bridge.current.backToConversation?.(note),
        onCite: (ref) => bridge.current.openCitation?.(ref),
      },
    },
  } : {}), [canWrite, margin, notes, versionId, focus, bridge, count, inPanel, view, toggleView]);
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
  title: "批注",
  Component: AnnotationsExtension,
  panels: [ANNOTATIONS_PANEL],
};

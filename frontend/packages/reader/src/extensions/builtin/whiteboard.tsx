// 白板作为内置扩展（2026-12-25，docs/ops/planning/learning-system/）：右边停靠的一个面板，第一次打开才加载（连 Excalidraw）。
// 登记：选字浮条、右键菜单里的「放上白板」「在白板上讲」。点了先放进筐里、打开白板，白板好了自己来拿（whiteboard/board-inbox.ts）。
import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import { createPortal } from "react-dom";

import { BoardIcon } from "@retainpdf/icons";
import { ReaderAskCrop, type AskCropResult } from "../../ask/ReaderAskCrop.js";
import { readerSessionDataPort } from "../../external.js";
import { captureRegion } from "../../pdf/capture-region.js";
import { useMountedSinceFirstOpen } from "../../shared/react/use-mounted-since-first-open.js";
import { createBoardInbox, type BoardDrop } from "../../whiteboard/board-inbox.js";
import { boardMenuItems } from "../../whiteboard/board-menu.js";
import { boardCoversPage } from "../../whiteboard/covers-page.js";
import { useReaderApi, useReaderContribution } from "../registry.js";
import type { ReaderContribution, ReaderExtension, ReaderMenuContext, ReaderPanelTab } from "../types.js";

const ReaderWhiteboardPanel = lazy(() => import("../../whiteboard/ReaderWhiteboardPanel.js").then((m) => ({ default: m.ReaderWhiteboardPanel })));

export const WHITEBOARD_PANEL: ReaderPanelTab = { id: "whiteboard", label: "白板", short: "白板", Icon: BoardIcon, needsJob: false };

function WhiteboardExtension(): ReactElement | null {
  const api = useReaderApi();
  const open = api.activePanel === WHITEBOARD_PANEL.id;
  const mounted = useMountedSinceFirstOpen(open);
  const { resetKey, regions, metadata, hoveredItemId, pdfDocuments, translatedPane, openPanel } = api;
  const inbox = useMemo(() => createBoardInbox(), [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const askPort = useMemo(() => {
    try {
      return readerSessionDataPort().ask ?? null;
    } catch {
      return null;
    }
  }, []);
  const put = useCallback((drop: BoardDrop) => {
    inbox.put(drop);
    openPanel(WHITEBOARD_PANEL.id);
  }, [inbox, openPanel]);

  const [cropping, setCropping] = useState(false);
  const cancelCrop = useCallback(() => setCropping(false), []);
  useEffect(() => { if (!open) setCropping(false); }, [open]);
  const onCrop = ({ page, pane, region, canvas }: AskCropResult) => {
    setCropping(false);
    put({ kind: "picture", source: { page, pane }, picture: () => captureRegion({ ...pdfDocuments, loadTranslated: translatedPane.loadPdf }, { page, pane, region, canvas }) });
  };
  const crop = useMemo(() => ({
    onCrop: () => setCropping(true),
    ...(open && boardCoversPage() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}),
  }), [open]);
  const [unsaved, setUnsaved] = useState("");

  const menuItems = useCallback((context: ReaderMenuContext) => boardMenuItems({ regions, metadata, hoveredItemId, pdfDocuments, translatedPane }, context, {
    put,
    teachBlocked: askPort ? "" : "还没接上 AI",
  }), [regions, metadata, hoveredItemId, pdfDocuments, translatedPane, put, askPort]);
  const contribution = useMemo<ReaderContribution>(() => ({ menuItems, takesPointer: cropping }), [menuItems, cropping]);
  useReaderContribution(contribution);

  if (!mounted) return null;
  const panel = (
    <Suspense fallback={null}>
      <ReaderWhiteboardPanel open={open} onClose={api.closePanel} inbox={inbox} askPort={askPort} crop={crop} onUnsaved={setUnsaved} />
    </Suspense>
  );
  return (
    <>
      {api.panelHost ? createPortal(panel, api.panelHost) : panel}
      {cropping ? <ReaderAskCrop then="放上白板" onDone={onCrop} onCancel={cancelCrop} /> : null}
      {unsaved && !open ? <div className="reader-highlight-error" role="status">白板没存上：{unsaved}。再打开白板会接着存</div> : null}
    </>
  );
}

export const readerWhiteboardExtension: ReaderExtension = {
  id: "whiteboard",
  title: "白板",
  Component: WhiteboardExtension,
  panels: [WHITEBOARD_PANEL],
};

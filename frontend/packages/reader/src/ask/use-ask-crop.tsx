// 截图带进提问（2026-11-27）：输入框那一行「带上这一页」、右键「截一块问」、底栏的「截图」。2026-12-26 从 use-reader-ask 分出来。
import { useCallback, useMemo, useRef, useState, type ReactElement } from "react";
import { AttachPageIcon, ITEM_ICON } from "@retainpdf/icons";
import type { AskAttachTool } from "@retainpdf/ask";

import type { ReaderAskAnchor } from "../contracts/ask.js";
import { captureRegion } from "../pdf/capture-region.js";
import type { RegionFraction, RegionPdfDocument } from "../pdf/RegionCanvas.js";
import { FULL_PAGE, regionImageName } from "../pdf/region-image.js";
import type { PageRect } from "../pdf/selection-bands.js";
import { ReaderAskCrop, type AskCropResult } from "./ReaderAskCrop.js";

export function useAskCrop({ pdfDocuments, loadTranslatedPdf, currentPage, visibleMode, pending, anchorAt, openAsk, openDock }: {
  pdfDocuments: { source: RegionPdfDocument | null; translated: RegionPdfDocument | null };
  loadTranslatedPdf?: () => Promise<RegionPdfDocument | null>;
  currentPage: () => number;
  visibleMode: "source" | "compare" | "translated";
  /** 现在问的是哪儿：「带上这一页」截的是它那一页。 */
  pending: ReaderAskAnchor | null;
  anchorAt: (target: Element | null, clientX: number, clientY: number, selection: string) => ReaderAskAnchor | null;
  openAsk: (anchor: ReaderAskAnchor, spot?: readonly PageRect[]) => void;
  openDock: () => Promise<void>;
}) {
  const docs = useRef(pdfDocuments);
  docs.current = pdfDocuments;
  const loadTranslated = useRef(loadTranslatedPdf);
  loadTranslated.current = loadTranslatedPdf;
  const capture = useCallback(async ({ page, pane, region, canvas }: { page: number; pane: "source" | "translated"; region: RegionFraction; canvas?: HTMLCanvasElement | null }) => {
    const blob = await captureRegion({ ...docs.current, loadTranslated: () => loadTranslated.current?.() ?? Promise.resolve(null) }, { page, pane, region, canvas });
    return new File([blob], regionImageName(page, region), { type: "image/png" });
  }, []);
  const [attachRequest, setAttachRequest] = useState<{ id: number; files: File[] } | null>(null);
  const pendingRef = useRef(pending);
  pendingRef.current = pending;
  const attachTools = useMemo<AskAttachTool[]>(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: <AttachPageIcon {...ITEM_ICON} aria-hidden />,
    run: () => {
      const at = pendingRef.current;
      const pane = at?.pane || (visibleMode === "translated" ? "translated" : "source");
      return capture({ page: at?.page || currentPage() || 1, pane, region: FULL_PAGE });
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
      const { left, top, width, height } = result.region;
      if (anchor) openAsk({ ...anchor, itemId: null, sourceText: "", translatedText: "" }, [{ x: left, y: top, w: width, h: height }]);
      else void openDock();
    } catch (failure) {
      setCropError(failure instanceof Error ? failure.message : String(failure));
    }
  }, [capture, anchorAt, openAsk, openDock]);
  const cancelCrop = useCallback(() => setCropping(false), []);
  // 底栏右边的「截图」和右键「截一块问」都从这里开始框选；再点一下收起。
  const toggleCrop = useCallback(() => {
    setCropError("");
    setCropping((value) => !value);
  }, []);
  /** 右键「截一块问」。 */
  const startCrop = useCallback(() => {
    setCropError("");
    setCropping(true);
  }, []);

  const cropOverlay: ReactElement | null = cropping || cropError ? (
    <>
      {cropping ? <ReaderAskCrop onDone={(result) => void onCrop(result)} onCancel={cancelCrop} /> : null}
      {cropError ? (
        <p className="reader-ask-crop-error" role="alert" onClick={() => setCropError("")}>截图没成：{cropError}</p>
      ) : null}
    </>
  ) : null;

  return { attachTools, attachRequest, cropping, startCrop, toggleCrop, cropOverlay };
}

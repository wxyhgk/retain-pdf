// 书页排多大、放哪儿（2026-12-26 从 ReaderAppReactPdf 拆出来）：没自己调过缩放时排到正文约 18px（comfortZoom），
// 右边给旁注留一条——钉住的、这本书页边写着东西的、左边钉着目录的都留，书页往左靠；别的书照旧在正中间。
import { useLayoutEffect, useRef, type CSSProperties } from "react";

import { resolveReaderPageWidthBasis } from "../components/react-pdf/ReaderCompareGrid.js";
import type { ReaderReactController } from "../hooks/use-reader-react-controller.js";
import { NOTES_COLUMN_PX, NOTES_WRITTEN_PX, notesPad, TOC_COLUMN_PX } from "../pdf/notes-column.js";
import { comfortZoom, isNarrowReaderViewport, pageWidthFromShell, READER_WIDTH_SETTLE_MS, READER_ZOOM_DEFAULT, READER_ZOOM_MAX, readerViewportWidth } from "../pdf/reader-zoom.js";

export type PageFrame = {
  /** 钉在两边的占了多宽（页宽按没钉住时算）。 */
  keptWidth: number;
  /** 这会儿默认该多大（自己调过缩放是 null）；书页区变了它先变，书页等停稳了才变。 */
  fit: number | null;
  /** 钉住的旁注上面写不写「旁注」那一行。 */
  notesHead: boolean;
  /** 给 .reader-stage：旁注那一条垫多宽、右边一共空多宽。 */
  style: CSSProperties | undefined;
};

export function usePageFrame(c: ReaderReactController, { comparing, tocDocked, sideDocked, panelWidth, written }: {
  /** 眼前是对照。 */
  comparing: boolean;
  tocDocked: boolean;
  /** 右边停着面板；panelWidth 是它自己定的宽度，0 是分栏线拖出来的那种（Markdown，和书页平分）。 */
  sideDocked: boolean;
  panelWidth: number;
  /** 这本书页边写着东西（批注、问过的、题）。 */
  written: boolean;
}): PageFrame {
  const { shellWidth, notesRoom, notesFit } = c.shell;
  const paired = comparing || c.layoutSpread !== "off";
  const keptWidth = notesRoom + (tocDocked ? TOC_COLUMN_PX : 0);
  const basis = resolveReaderPageWidthBasis(shellWidth, sideDocked && !paired, globalThis.document?.documentElement.clientWidth, panelWidth, paired ? 0 : keptWidth);

  const room = shellWidth + notesRoom;
  const fallback = paired || shellWidth <= 0 ? READER_ZOOM_DEFAULT
    : isNarrowReaderViewport(readerViewportWidth()) ? READER_ZOOM_MAX
      : comfortZoom({ basis, stage: room + panelWidth, room });
  const { setZoomFrame } = c;
  const measured = shellWidth > 0;
  const applied = useRef<boolean | null>(null);
  // 刚打开、换了排法马上换大小；只是书页区变宽变窄（窗口、钉住的目录）时等布局停稳，和页宽同一拍（PdfDocumentPane），
  // 停在哪一页在那之前就量好（use-keep-page-on-resize 看的是 fit，不是真用上的缩放）。
  useLayoutEffect(() => {
    if (!measured) return undefined;
    const apply = () => setZoomFrame({ paired, zoom: fallback });
    if (applied.current !== paired) {
      applied.current = paired;
      apply();
      return undefined;
    }
    const timer = setTimeout(apply, READER_WIDTH_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [setZoomFrame, measured, paired, fallback]);

  const pages = pageWidthFromShell(basis, c.userZoom) * (c.layoutSpread !== "off" ? 2 : 1);
  const lean = !paired && notesFit && (tocDocked || written);
  const wanted = notesRoom || (lean ? NOTES_COLUMN_PX : 0);
  const space = notesPad({ width: room - wanted, room: wanted, pages, compare: comparing });
  // 没钉住、挪过去也写不下：不挪，书页还在正中间。
  const kept = notesRoom > 0 || space.blank >= NOTES_WRITTEN_PX;
  return {
    keptWidth,
    fit: c.autoZoom === null ? null : fallback,
    notesHead: notesRoom > 0 && space.blank >= NOTES_COLUMN_PX - 10,
    style: wanted && kept ? ({ "--reader-notes-pad": `${space.pad}px`, "--reader-notes-blank": `${space.blank}px` } as CSSProperties) : undefined,
  };
}

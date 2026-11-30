// 回答里的出处接到阅读页上（2026-11-30，后端 #264）：查（宿主端口 citations）、点了跳到那一块并把那几句在书页上高亮几秒、
// 浮卡里画原文页那一块的缩略图（那几句框出来）。
import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import type { AskCitation, AskCitations } from "@retainpdf/ask";

import type { ReaderCitation, ReaderAskPort } from "../../contracts/ask.js";
import { RegionCanvas, type RegionFraction, type RegionPdfDocument } from "../../pdf/RegionCanvas.js";
import { resolveReaderRegionHighlight, type ReaderMetadata, type ReaderRegion } from "../../shared/data/reader-regions.js";
import { boxInRegion, citationBoxes, previewRegion } from "./citation-geometry.js";

/** 书页上高亮多久（毫秒）。 */
const FLASH_MS = 4200;
const PREVIEW_WIDTH = 314;

export type CitationFlash = { page: number; boxes: RegionFraction[]; serial: number };

function toAsk(citation: ReaderCitation): AskCitation {
  return {
    ref: citation.ref,
    found: citation.found,
    page: citation.page,
    sentences: citation.sentences,
    sentenceCount: citation.sentenceCount,
    sourceText: citation.sourceText,
    sourceRange: citation.sourceRange ?? null,
    translatedText: citation.translatedText,
    translatedRange: citation.translatedRange ?? null,
  };
}

type PageSize = { width: number; height: number };

function CitationPreview({ pdf, citation, sizeOf }: { pdf: RegionPdfDocument; citation: ReaderCitation; sizeOf: (citation: ReaderCitation) => Promise<PageSize | null> }): ReactElement | null {
  const [size, setSize] = useState<PageSize | null>(null);
  useEffect(() => {
    let alive = true;
    void sizeOf(citation).then((value) => { if (alive) setSize(value); });
    return () => { alive = false; };
  }, [citation, sizeOf]);
  const region = size ? previewRegion(citation, size) : null;
  if (!citation.page || !region) return null;
  return (
    <div className="reader-cite-preview">
      <RegionCanvas pdf={pdf} page={citation.page} region={region} cssWidth={PREVIEW_WIDTH} label={`第 ${citation.page} 页上的出处`} />
      {citationBoxes(citation, size).map((box, index) => <span key={index} className="reader-cite-preview-box" style={boxInRegion(box, region)} />)}
    </div>
  );
}

/** 书页上那几句的高亮（原文栏，那一页）。 */
export function ReaderCitationFlash({ flash, page, width, height }: { flash: CitationFlash | null; page: number; width: number; height: number }): ReactElement | null {
  if (!flash || flash.page !== page) return null;
  return (
    <div className="reader-cite-flash" key={flash.serial} aria-hidden>
      {flash.boxes.map((box, index) => (
        <span key={index} style={{ left: box.left * width, top: box.top * height, width: box.width * width, height: box.height * height }} />
      ))}
    </div>
  );
}

export function useReaderCitations({ port, jobId, regions, metadata, jumpToBlock, goToPage, pdf }: {
  port: ReaderAskPort | null;
  jobId: string;
  regions: readonly ReaderRegion[];
  metadata: ReaderMetadata | null;
  jumpToBlock: (itemId: string, pane?: "source" | "translated") => void;
  goToPage: (page: number, pane?: "source" | "translated") => void;
  pdf: RegionPdfDocument | null;
}) {
  const records = useRef(new Map<string, ReaderCitation>());
  const [flash, setFlash] = useState<CitationFlash | null>(null);
  const lookup = port?.citations ?? null;
  // 那一块所在页的大小（PDF 点），框换成比例用：先看段落数据和元数据，没有（演示的样例书、没元数据的书）就问 pdf.js。
  const sizes = useRef(new Map<number, Promise<PageSize | null>>());
  const known = useRef<(citation: ReaderCitation) => PageSize | null>(() => null);
  known.current = (citation: ReaderCitation) => {
    const region = citation.itemId ? regions.find((entry) => entry.itemId === citation.itemId) : null;
    return resolveReaderRegionHighlight(region, metadata, "source")?.pageSize
      ?? metadata?.source?.pages.find((entry) => entry.page === citation.page)
      ?? null;
  };
  const sizeOf = useCallback(async (citation: ReaderCitation): Promise<PageSize | null> => {
    const direct = known.current(citation);
    if (direct || !citation.page || !pdf) return direct;
    const page = citation.page;
    if (!sizes.current.has(page)) {
      sizes.current.set(page, pdf.getPage(page).then((proxy) => proxy.getViewport({ scale: 1 }), () => null));
    }
    return sizes.current.get(page)!;
  }, [pdf]);

  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), FLASH_MS);
    return () => clearTimeout(timer);
  }, [flash]);
  useEffect(() => {
    records.current.clear();
    sizes.current.clear();
  }, [jobId, pdf]);

  /** 跳到那一块，原文栏那几句亮几秒。 */
  const jump = useCallback((citation: ReaderCitation) => {
    if (!citation.found || !citation.page) return;
    if (citation.itemId) jumpToBlock(citation.itemId, "source");
    else goToPage(citation.page, "source");
    const page = citation.page;
    void sizeOf(citation).then((size) => setFlash({ page, boxes: citationBoxes(citation, size), serial: Date.now() }));
  }, [jumpToBlock, goToPage, sizeOf]);

  /** 按段号跳（笔记里的出处角标：没在提问窗里查过的先查）。 */
  const openRef = useCallback(async (ref: string) => {
    let citation = records.current.get(ref);
    if (!citation && lookup && jobId) {
      [citation] = await lookup(jobId, [ref]).catch(() => []);
      if (citation) records.current.set(ref, citation);
    }
    if (citation) jump(citation);
  }, [lookup, jobId, jump]);

  const citations = useMemo<AskCitations | undefined>(() => (lookup && jobId ? {
    resolve: async (refs) => {
      const list = await lookup(jobId, refs);
      for (const citation of list) records.current.set(citation.ref, citation);
      return list.map(toAsk);
    },
    open: (asked) => {
      const citation = records.current.get(asked.ref);
      if (citation) jump(citation);
    },
    preview: pdf ? (asked) => {
      const citation = records.current.get(asked.ref);
      return citation?.page ? <CitationPreview pdf={pdf} citation={citation} sizeOf={sizeOf} /> : null;
    } : undefined,
  } : undefined), [lookup, jobId, jump, pdf, sizeOf]);

  return { citations, flash, openRef: lookup && jobId ? openRef : null };
}

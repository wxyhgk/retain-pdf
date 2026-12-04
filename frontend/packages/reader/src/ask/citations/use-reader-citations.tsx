// 回答里的出处接到阅读页上（2026-11-30，后端 #264）：查（宿主端口 citations）、点了跳到那一块并把那几句在书页上高亮几秒、
// 浮卡里画原文页那一块的缩略图（那几句框出来）。
// 2026-12-04（用户：「ai 回答的时候点击上标的不能跳转」）：只看译文时原文栏不在屏幕上，以前照样跳原文栏、亮原文页，什么都看不到；
// 改成跳译文栏那一页、亮整段（译文按段重排，那几句在译文页上的行对不上原文的行框）。
import { useCallback, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import type { AskCitation, AskCitations } from "@retainpdf/ask";

import type { ReaderCitation, ReaderAskPort } from "../../contracts/ask.js";
import { RegionCanvas, type RegionFraction, type RegionPdfDocument } from "../../pdf/RegionCanvas.js";
import { projectReaderRegion, resolveReaderRegionHighlight, type ReaderMetadata, type ReaderRegion } from "../../shared/data/reader-regions.js";
import type { JumpSource } from "../../shared/types/reader-jump.js";
import { boxInRegion, citationBoxes, citationTarget, previewRegion, toFraction } from "./citation-geometry.js";

/** 书页上高亮多久（毫秒）。 */
const FLASH_MS = 4200;
const PREVIEW_WIDTH = 314;
/** 缩略图每 PDF 点画几像素。 */
const PREVIEW_SCALE = 1.1;

/** pane：亮在哪一栏（没写是原文栏）。 */
export type CitationFlash = { pane?: "source" | "translated"; page: number; boxes: RegionFraction[]; serial: number };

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
  if (!citation.page || !region || !size) return null;
  // 按书上差不多的大小画（窄栏的论文放大到满宽字太大、卡片太高，2026-11-30 真机），最宽 PREVIEW_WIDTH。
  const width = Math.min(PREVIEW_WIDTH, Math.round(region.width * size.width * PREVIEW_SCALE));
  return (
    <div className="reader-cite-preview" style={{ width }}>
      <RegionCanvas pdf={pdf} page={citation.page} region={region} cssWidth={width} label={`第 ${citation.page} 页上的出处`} />
      {citationBoxes(citation, size).map((box, index) => <span key={index} className="reader-cite-preview-box" style={boxInRegion(box, region)} />)}
    </div>
  );
}

/** 书页上那几句的高亮（跳过去的那一栏、那一页）。 */
export function ReaderCitationFlash({ flash, page, pane = "source", width, height }: { flash: CitationFlash | null; page: number; pane?: "source" | "compare" | "translated"; width: number; height: number }): ReactElement | null {
  const host = useRef<HTMLDivElement | null>(null);
  const here = Boolean(flash && flash.page === page && (flash.pane ?? "source") === pane);
  // 亮起来时把那几句滚到屏幕中间（长页、放大了看时那几句可能不在眼前）。
  useEffect(() => {
    if (!here) return;
    const first = host.current?.querySelector("span");
    const timer = setTimeout(() => first?.scrollIntoView?.({ block: "center", behavior: "smooth" }), 120);
    return () => clearTimeout(timer);
  }, [here, flash?.serial]);
  if (!flash || !here) return null;
  return (
    <div ref={host} className="reader-cite-flash" key={flash.serial} aria-hidden>
      {flash.boxes.map((box, index) => (
        <span key={index} style={{ left: box.left * width, top: box.top * height, width: box.width * width, height: box.height * height }} />
      ))}
    </div>
  );
}

export function useReaderCitations({ port, jobId, regions, metadata, goToPage, pdf, visibleMode = "source" }: {
  port: ReaderAskPort | null;
  jobId: string;
  regions: readonly ReaderRegion[];
  metadata: ReaderMetadata | null;
  goToPage: (page: number, pane?: "source" | "translated", source?: JumpSource) => void;
  pdf: RegionPdfDocument | null;
  /** 阅读页现在看的是原文、对照还是译文：只看译文时跳译文栏。 */
  visibleMode?: "source" | "compare" | "translated";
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
  /** 译文栏那一页上整段的框（占整页的比例）：先看段落数据，没有就按原文那一块的框（译文页照原文页的版面排）。 */
  const translatedBoxes = useRef<(citation: ReaderCitation, page: number) => RegionFraction[] | null>(() => null);
  translatedBoxes.current = (citation: ReaderCitation, page: number) => {
    const region = citation.itemId ? regions.find((entry) => entry.itemId === citation.itemId) : null;
    const highlight = resolveReaderRegionHighlight(region, metadata, "translated");
    const rect = highlight && highlight.box.page === page ? projectReaderRegion(highlight, 1, 1) : null;
    return rect ? [rect] : null;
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

  /** 跳到那一块：原文栏那几句亮几秒；只看译文时译文栏整段亮几秒。 */
  const jump = useCallback((citation: ReaderCitation) => {
    const target = citationTarget(citation, visibleMode);
    if (!target) return;
    const { pane, page } = target;
    // 只翻到那一页，再把亮起来的那几句滚到屏幕中间（ReaderCitationFlash）；不用 jumpToBlock，免得整段也框成橙色，盖过句子的高亮。
    goToPage(page, pane, "出处");
    const serial = Date.now();
    if (pane === "translated") {
      const boxes = translatedBoxes.current(citation, page);
      if (boxes) setFlash({ pane, page, boxes, serial });
      else void sizeOf(citation).then((size) => setFlash({ pane, page, boxes: size && citation.blockBox ? [toFraction(citation.blockBox, size)] : [], serial }));
      return;
    }
    void sizeOf(citation).then((size) => setFlash({ pane, page, boxes: citationBoxes(citation, size), serial }));
  }, [goToPage, sizeOf, visibleMode]);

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

// 演示模式的回答出处（2026-11-30）：照后端 reader/citations 的规矩，拿样例书（live-sample.ts）切句、算框。
// 原文按「. ! ?」后的空白切句；框按行算（一句占了哪几行就框哪几行，box_precision 是 line_estimate）；译文按「。！？」切，句数一样才给对应位置。
import type { ReaderCitation } from "@retainpdf/reader/contracts";

import { BODY_LEADING, MARGIN_X, PAGE_WIDTH, placePage, SAMPLE_PAGES } from "./live-sample.js";

const REF = /^([\w.:-]+?)(?:#(\d+)(?:-(\d+))?)?$/;

/** 切句，返回每句在原文里的 [start, end)。 */
function sentenceRanges(text: string, end: RegExp): [number, number][] {
  const ranges: [number, number][] = [];
  let start = 0;
  for (const match of text.matchAll(end)) {
    const stop = (match.index ?? 0) + match[0].length;
    ranges.push([start, stop]);
    start = stop;
    while (text[start] === " ") start += 1;
  }
  if (start < text.length) ranges.push([start, text.length]);
  return ranges;
}

function citeOne(ref: string): ReaderCitation {
  const match = REF.exec(ref);
  const block = match ? SAMPLE_PAGES.flatMap((_, pageIdx) => placePage(pageIdx).map((entry) => ({ ...entry, pageIdx }))).find((entry) => entry.itemId === match[1]) : null;
  if (!match || !block) return { ref, found: false, translatedRange: null };
  const source = sentenceRanges(block.source, /[.!?](?=\s|$)/g);
  const translated = sentenceRanges(block.translated, /[。！？]/g);
  const from = match[2] ? Number(match[2]) : 1;
  const to = match[3] ? Number(match[3]) : match[2] ? from : source.length;
  if (from < 1 || to > source.length || from > to) return { ref, found: false, translatedRange: null };
  const sourceRange: [number, number] = [source[from - 1][0], source[to - 1][1]];
  const leading = block.kind === "title" ? 24 : BODY_LEADING;
  // 一句占哪几行：按每行的字数累加，看 [start, end) 落在哪几行。
  let offset = 0;
  const lineSpans = block.lines.map((line) => {
    const span: [number, number] = [offset, offset + line.length];
    offset += line.length + 1;
    return span;
  });
  const sentenceBoxes = lineSpans
    .map((span, index) => ({ span, index }))
    .filter(({ span }) => span[1] > sourceRange[0] && span[0] < sourceRange[1])
    .map(({ index }) => [MARGIN_X - 2, block.top + index * leading, PAGE_WIDTH - MARGIN_X + 2, block.top + (index + 1) * leading] as [number, number, number, number]);
  return {
    ref,
    found: true,
    itemId: block.itemId,
    sentences: [from, to],
    sentenceCount: source.length,
    page: block.pageIdx + 1,
    blockBox: [MARGIN_X - 2, block.top, PAGE_WIDTH - MARGIN_X + 2, block.bottom],
    sentenceBoxes,
    boxPrecision: "line_estimate",
    sourceText: block.source,
    sourceRange,
    translatedText: block.translated,
    translatedRange: translated.length === source.length ? [translated[from - 1][0], translated[to - 1][1]] : null,
    translatedPage: block.pageIdx + 1,
  };
}

export async function mockReaderCitations(_jobId: string, refs: readonly string[]): Promise<ReaderCitation[]> {
  return refs.map(citeOne);
}

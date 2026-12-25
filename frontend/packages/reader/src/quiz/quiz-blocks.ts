// 书的块 → 题库要的样子：出题用的材料、认习题用的原文、正读的这一节是哪几页、一道题的出处画在哪一页哪一处。
import type { ExerciseBlock, MaterialBlock, PageRange, Question, QuestionSource, QuizPane } from "@retainpdf/quiz";

import { flattenOutline, type PdfOutlineNode } from "../pdf/pdf-outline.js";
import type { PageRect, PageRects } from "../pdf/selection-bands.js";
import { extractReaderFormulaLatex, projectReaderRegion, readerRegionKindForRegion, resolveReaderRegionHighlight, type ReaderMetadata, type ReaderRegion } from "../shared/data/reader-regions.js";
import type { ReaderPaneId } from "../shared/types/reader-dom.js";

const FURNITURE = new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]);
const HEADINGS = new Set(["title", "heading", "doc_title", "paragraph_title"]);
const subOf = (region: ReaderRegion): string => `${region.subType || ""}`.toLowerCase();

/** 这一块正在读的那一栏的字；译文栏没译文的（公式、保留原文的）给原文。公式包成 $$…$$。 */
export function blockText(region: ReaderRegion, pane: QuizPane): string {
  const source = `${region.source.text || region.markdown || ""}`.trim();
  const text = pane === "translated" ? `${region.translatedBlockText || region.translated.text || ""}`.trim() || source : source;
  return readerRegionKindForRegion(region) === "formula" && text ? `$$${extractReaderFormulaLatex(text)}$$` : text;
}

/** 整本书能出题的块，按阅读顺序；页眉页脚、目录、参考文献、没有字的图不要。 */
export function materialBlocks(regions: readonly ReaderRegion[], pane: QuizPane): MaterialBlock[] {
  return regions.flatMap((region) => {
    const sub = subOf(region);
    if (FURNITURE.has(sub) || (readerRegionKindForRegion(region) === "figure" && !region.source.text.trim())) return [];
    const text = blockText(region, pane);
    return text ? [{ ref: region.itemId, page: (pane === "translated" ? region.translated : region.source).page, text, ...(HEADINGS.has(sub) || region.headingLevel ? { heading: true } : {}) }] : [];
  });
}

export function exerciseBlocks(regions: readonly ReaderRegion[]): ExerciseBlock[] {
  return regions.map((region) => ({ ref: region.itemId, page: region.source.page, sub: subOf(region) || (region.headingLevel ? "heading" : region.regionType), text: blockText(region, "source") }));
}

/** 这一块在那一栏的哪一页、占哪儿（页宽高的比例）。 */
function boxOf(region: ReaderRegion | undefined, metadata: ReaderMetadata | null, pane: ReaderPaneId): { page: number; rect: PageRect } | null {
  const highlight = resolveReaderRegionHighlight(region, metadata, pane);
  const rect = highlight ? projectReaderRegion(highlight, 1, 1) : null;
  return highlight && rect ? { page: highlight.box.page, rect: { x: rect.left, y: rect.top, w: rect.width, h: rect.height } } : null;
}

/** 选区碰到了哪几块。 */
export function blocksUnder(regions: readonly ReaderRegion[], metadata: ReaderMetadata | null, pages: readonly PageRects[]): string[] {
  return regions.flatMap((region) => {
    const hit = pages.some(({ page, pane, rects }) => {
      if (pane !== "source" && pane !== "translated") return false;
      const box = boxOf(region, metadata, pane);
      return box?.page === page && rects.some((rect) => {
        const y = rect.y + rect.h / 2;
        return y > box.rect.y && y < box.rect.y + box.rect.h && rect.x < box.rect.x + box.rect.w && rect.x + rect.w > box.rect.x;
      });
    });
    return hit ? [region.itemId] : [];
  });
}

/** 出处画在哪：哪一栏、哪一页、那一块的框；quote 是空的就标整块。 */
export type QuizSpot = { ref: string; pane: QuizPane; page: number; box: PageRect | null; quote: string };

/** 眼前没开着出处那一栏时画在开着的那一栏（那边的字对不上引文，标整块）。 */
export function spotOf(source: QuestionSource, { regions, metadata, visibleMode }: { regions: readonly ReaderRegion[]; metadata: ReaderMetadata | null; visibleMode: "source" | "compare" | "translated" }): QuizSpot {
  const own = source.pane ?? "source";
  const pane = visibleMode === "compare" ? own : visibleMode;
  const found = boxOf(regions.find((region) => region.itemId === source.ref), metadata, pane);
  return { ref: source.ref, pane, page: found?.page ?? source.page, box: found?.rect ?? null, quote: pane === own ? source.quote : "" };
}

export type QuizDot = { key: string; page: number; pane: QuizPane; box: PageRect; ids: string[]; left: number };

/** 页边的小圆点：做过的题按出处那一块合成一个；left 是里面还不会的有几道。 */
export function quizDots(questions: readonly Question[], known: (id: string) => boolean | null, view: Parameters<typeof spotOf>[1]): QuizDot[] {
  const dots = new Map<string, QuizDot>();
  for (const question of questions) {
    const right = known(question.id);
    if (right === null || !question.sources.length) continue;
    const spot = spotOf(question.sources[0], view);
    if (!spot.box) continue;
    const key = `${spot.pane}:${spot.ref}`;
    const dot = dots.get(key) ?? { key, page: spot.page, pane: spot.pane, box: spot.box, ids: [], left: 0 };
    // 还不会的排前面：点开先看它。
    if (right) dot.ids.push(question.id);
    else dot.ids.splice(dot.left, 0, question.id);
    dot.left += right ? 0 : 1;
    dots.set(key, dot);
  }
  return [...dots.values()];
}

/** 正读的这一页在哪一节：从最小的一节到整章。有书签用书签，没有用标题块。 */
export function sectionRanges(bookmarks: readonly PdfOutlineNode[], regions: readonly ReaderRegion[], page: number): PageRange[] {
  const marks = bookmarks.length
    ? flattenOutline(bookmarks).flatMap((node) => (node.page ? [{ title: node.title, page: node.page, level: node.level }] : []))
    : regions.flatMap((region) => (region.headingLevel ? [{ title: region.source.text.replace(/\s+/g, " ").trim(), page: region.source.page, level: region.headingLevel }] : []));
  return marks.flatMap((mark, index) => {
    if (mark.page > page) return [];
    // 到下一个同级（或更高）的标题那一页为止，那一页也算：一节常常在页中间结束。
    const next = marks.slice(index + 1).find((later) => later.level <= mark.level);
    return !next || next.page >= page ? [{ title: mark.title, from: mark.page, to: next?.page ?? Number.MAX_SAFE_INTEGER, level: mark.level }] : [];
  }).sort((a, b) => b.level - a.level || b.from - a.from).map(({ title, from, to }) => ({ title, from, to }));
}

// 学习版里的英文词：在书页的字里认出来（文字层的标记）、点的是哪一处、它在哪句话里。纯函数。
import type { ReaderTextMark } from "../shared/content/reader-text-marks.js";
import {
  projectReaderRegion, resolveReaderRegionHighlight, type ReaderMetadata, type ReaderRegion, type ReaderStudyWord,
} from "../shared/data/reader-regions.js";

export const STUDY_WORD_CLASS = "reader-study-word";
export const STUDY_WORD_ATTR = "data-study-word";
/** 重排以后字和原来的框对不齐：离这一块再远一点（页高的比例）就不认。 */
const NEAR = 0.06;
const SENTENCE_MAX = 1000;

/** 书里的一处。 */
export type StudyPlace = StudyWordAt & { region: ReaderRegion };
export type StudyWordAt = { word: ReaderStudyWord; page: number };
export type StudyIndex = ReadonlyMap<number, readonly StudyPlace[]>;

const norm = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** 每一页换进了哪些词；没有就是空的（不是学习版）。 */
export function buildStudyIndex(regions: readonly ReaderRegion[]): StudyIndex {
  const pages = new Map<number, StudyPlace[]>();
  for (const region of regions) {
    for (const word of region.studyWords ?? []) {
      const { page } = region.translated;
      const list = pages.get(page) ?? [];
      list.push({ word, region, page });
      pages.set(page, list);
    }
  }
  return pages;
}

/** 这一页的词的查找式：长的在前（molecular dynamics 先于 molecular）；前后挨着字母的不算（不认 simulations 里的 simulation）。 */
export function studyPattern(places: readonly StudyPlace[]): RegExp | null {
  const words = [...new Set(places.map(({ word }) => norm(word.word)))].sort((a, b) => b.length - a.length);
  return words.length ? new RegExp(`(?<![A-Za-z])(?:${words.map((word) => escape(word).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}

export function studyTextMarks(text: string, pattern: RegExp): ReaderTextMark[] {
  return [...text.matchAll(pattern)].map((found) => ({
    start: found.index,
    end: found.index + found[0].length,
    className: STUDY_WORD_CLASS,
    attrs: { [STUDY_WORD_ATTR]: norm(found[0]) },
  }));
}

/** 点在这一页的 point（0–1）、写着 text 的那一处是哪一处：落在（或最挨着）哪一块；同一块里有几处就取高低最接近的。附近没有是 null。 */
export function studyPlaceAt(places: readonly StudyPlace[], metadata: ReaderMetadata | null, text: string, point: { x: number; y: number }): StudyPlace | null {
  let best: { place: StudyPlace; cost: number } | null = null;
  for (const place of places) {
    if (norm(place.word.word) !== norm(text)) continue;
    const highlight = resolveReaderRegionHighlight(place.region, metadata, "translated");
    const rect = highlight ? projectReaderRegion(highlight, 1, 1) : null;
    if (!rect) continue;
    const away = Math.max(rect.left - point.x, point.x - rect.left - rect.width, 0) + Math.max(rect.top - point.y, point.y - rect.top - rect.height, 0);
    if (away > NEAR) continue;
    const length = Math.max(1, studyText(place.region).length);
    const guess = rect.top + rect.height * (place.word.range[0] / length);
    // 先看挨不挨着，再看高低：away 的份量压过块里的先后。
    const cost = away * 100 + Math.abs(guess - point.y);
    if (!best || cost < best.cost) best = { place, cost };
  }
  return best?.place ?? null;
}

/** range 是在哪段字里数的：一段拆成几块时是自己那一截。 */
export function studyText(region: ReaderRegion): string {
  return region.translatedBlockText ?? region.translated.text;
}

/** 那个词所在的一句。 */
export function studySentence({ region, word }: Pick<StudyPlace, "region" | "word">): string {
  const text = studyText(region);
  const [start, end] = word.range;
  const from = Math.max(...["。", "！", "？", "\n"].map((mark) => text.lastIndexOf(mark, start - 1))) + 1;
  const stop = text.slice(end).search(/[。！？\n]/);
  return text.slice(from, stop < 0 ? undefined : end + stop + 1).trim().slice(0, SENTENCE_MAX);
}

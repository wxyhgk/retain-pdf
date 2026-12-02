// 提问只带那几句（2026-12-02，用户：AI 问答带的都是一整段，不是框里那一小处）：选了字就带选的字所在的那几句，
// 没选字（右键「在这里提问」）就带点到的那一句，前后各多带一句看上下文；整块的原文、译文不再整段塞进去，
// 接了读书工具的 agent 照旧能按块号去读整块。切句用后端那一套（reader/citations 的 段号#n，和 AI 回答的出处同一套），前端不自己切。
// 拿不到切句（没有出处端口、块只有一两句、找不到选的字、公式表格图）就照旧带整块。纯函数在前，测试在 frontend/web/tests/reader/reader-ask-sentences.test.mjs。

import type { ReaderAskAnchor, ReaderCitation } from "../contracts/ask.js";
import { isStructuredReaderRegion, projectReaderRegion, resolveReaderRegionHighlight, type ReaderMetadata, type ReaderRegion } from "../shared/data/reader-regions.js";

type Box = [number, number, number, number];
type Rect = { left: number; top: number; width: number; height: number };

/** 一句：第几句（从 1 起）、原文里的 [start, end)（UTF-16）、译文里的（对不上是 null）、原文页上的框（PDF 点）。 */
export type AskSentence = { index: number; source: [number, number]; translated: [number, number] | null; boxes: Box[] };

/** 一次最多查这么多句（出处接口一次 50 个）。 */
const MAX_SENTENCES = 50;
/** 前后各多带几句。 */
export const SENTENCE_CONTEXT = 1;
/** 原文短于这么多字的块整块带（本来就不长）。 */
const SHORT_BLOCK = 200;

/** 出处接口逐句查回来的 → 每句的位置；有一句没查到就当拿不到（返回空）。 */
export function askSentences(citations: readonly ReaderCitation[], count: number): AskSentence[] {
  const out: AskSentence[] = [];
  for (let index = 1; index <= count; index += 1) {
    const hit = citations.find((entry) => entry.found && entry.sentences?.[0] === index && entry.sentences?.[1] === index);
    if (!hit?.sourceRange) return [];
    out.push({ index, source: hit.sourceRange, translated: hit.translatedRange ?? null, boxes: hit.sentenceBoxes ?? [] });
  }
  return out;
}

/** 去掉空白、软连字符后的字和原文位置的对照：PDF 选出来的字断行、空格和段落数据不一样，比的时候都不看。 */
function compact(text: string): { chars: string; at: number[] } {
  let chars = "";
  const at: number[] = [];
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (/\s|­/.test(char)) continue;
    chars += char;
    at.push(index);
  }
  return { chars, at };
}

/** 最长能在 hay 里找到的开头（fromEnd 是结尾）：找得到长的一定找得到短的，二分。返回在 hay 里的 [start, end) 和长度。 */
function longestPiece(hay: string, needle: string, fromEnd: boolean): { start: number; end: number; length: number } {
  const find = (length: number) => {
    const piece = fromEnd ? needle.slice(needle.length - length) : needle.slice(0, length);
    return fromEnd ? hay.lastIndexOf(piece) : hay.indexOf(piece);
  };
  let low = 0;
  let high = needle.length;
  while (low < high) {
    const mid = Math.floor((low + high + 1) / 2);
    if (find(mid) >= 0) low = mid;
    else high = mid - 1;
  }
  const start = low ? find(low) : -1;
  return { start, end: start + low, length: low };
}

/** 开头 / 结尾至少对上这么多个字（去掉空白后）才算找到，免得几个字母碰巧对上。 */
const MIN_PIECE = 8;

/** 选的字在这段里的 [start, end)（UTF-16）：整段对得上最好；对不上（选区跨出这一块、连字写法不同）就各找最长对得上的开头、结尾。找不到 null。 */
export function locateSelection(text: string, selection: string): [number, number] | null {
  const hay = compact(text);
  const needle = compact(selection).chars;
  if (!needle || !hay.chars) return null;
  const whole = hay.chars.indexOf(needle);
  if (whole >= 0) return [hay.at[whole], hay.at[whole + needle.length - 1] + 1];
  const head = longestPiece(hay.chars, needle, false);
  const tail = longestPiece(hay.chars, needle, true);
  const least = Math.min(MIN_PIECE, needle.length);
  const hasHead = head.length >= least;
  const hasTail = tail.length >= least;
  if (hasHead && hasTail && tail.start >= head.start) return [hay.at[head.start], hay.at[tail.end - 1] + 1];
  // 选区跨出这一块：只有开头或结尾落在块里，就从那里算到块尾 / 块头。
  if (hasHead) return [hay.at[head.start], text.length];
  if (hasTail) return [0, hay.at[tail.end - 1] + 1];
  return null;
}

function overlapping(sentences: readonly AskSentence[], range: [number, number], side: "source" | "translated"): [number, number] | null {
  const hit = sentences.filter((sentence) => {
    const span = sentence[side];
    return span && span[1] > range[0] && span[0] < range[1];
  });
  return hit.length ? [hit[0].index, hit[hit.length - 1].index] : null;
}

/** 点（占块框的比例 fx、fy）落在哪一句：原文栏看每句的框，译文栏按译文的字数比例估（译文是重新排的，没有逐句的框）。 */
export function sentenceAtPoint(sentences: readonly AskSentence[], blockBox: Box | null, pane: "source" | "translated", fx: number, fy: number, translatedLength = 0): number | null {
  if (!sentences.length) return null;
  if (pane === "translated" && translatedLength > 0 && sentences.every((sentence) => sentence.translated)) {
    const offset = Math.min(translatedLength - 1, Math.max(0, Math.floor(fy * translatedLength)));
    return sentences.find((sentence) => sentence.translated![1] > offset)?.index ?? sentences[sentences.length - 1].index;
  }
  if (!blockBox || !sentences.some((sentence) => sentence.boxes.length)) return null;
  const x = blockBox[0] + fx * (blockBox[2] - blockBox[0]);
  const y = blockBox[1] + fy * (blockBox[3] - blockBox[1]);
  let best: { index: number; distance: number } | null = null;
  for (const sentence of sentences) {
    for (const [x0, y0, x1, y1] of sentence.boxes) {
      const dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
      const dx = x < x0 ? x0 - x : x > x1 ? x - x1 : 0;
      // 同一行里一句结束、下一句开头：先看上下，再看左右。
      const distance = dy * 4 + dx;
      if (!best || distance < best.distance) best = { index: sentence.index, distance };
    }
  }
  return best?.index ?? null;
}

/** 收窄：把出处里的原文、译文换成那几句（前后各多一句）；已经是整块就原样返回。 */
export function narrowAnchor(anchor: ReaderAskAnchor, sentences: readonly AskSentence[], picked: [number, number]): ReaderAskAnchor {
  const count = sentences.length;
  const from = Math.max(1, picked[0] - SENTENCE_CONTEXT);
  const to = Math.min(count, picked[1] + SENTENCE_CONTEXT);
  if (from <= 1 && to >= count) return anchor;
  const first = sentences[from - 1];
  const last = sentences[to - 1];
  const sourceText = anchor.sourceText.slice(first.source[0], last.source[1]).trim();
  const translatedText = first.translated && last.translated && anchor.translatedText
    ? anchor.translatedText.slice(first.translated[0], last.translated[1]).trim()
    : "";
  return { ...anchor, sourceText, translatedText, sentences: { from, to, count } };
}

/** 选的字 / 点到的位置 → 第几句到第几句；认不出 null（照旧带整块）。 */
export function pickSentences(anchor: ReaderAskAnchor, sentences: readonly AskSentence[], where: { blockBox: Box | null; rect: Rect | null }): [number, number] | null {
  if (anchor.selection) {
    const sourceHit = locateSelection(anchor.sourceText, anchor.selection);
    if (sourceHit) return overlapping(sentences, sourceHit, "source");
    const translatedHit = sentences.every((sentence) => sentence.translated) ? locateSelection(anchor.translatedText, anchor.selection) : null;
    return translatedHit ? overlapping(sentences, translatedHit, "translated") : null;
  }
  if (!anchor.point || !where.rect || where.rect.width <= 0 || where.rect.height <= 0) return null;
  const fx = Math.min(1, Math.max(0, (anchor.point.x - where.rect.left) / where.rect.width));
  const fy = Math.min(1, Math.max(0, (anchor.point.y - where.rect.top) / where.rect.height));
  const index = sentenceAtPoint(sentences, where.blockBox, anchor.pane, fx, fy, anchor.translatedText.length);
  return index ? [index, index] : null;
}

/**
 * 出处收窄到那几句：问后端这一块有几句、每句在哪（两次 reader/citations），挑出选的 / 点到的那几句。
 * 任何一步不行（没端口、块短、公式表格、请求失败）都原样返回，问照常发。
 */
type FocusDeps = {
  citations: ((jobId: string, refs: readonly string[]) => Promise<ReaderCitation[]>) | null | undefined;
  jobId: string;
  regions: readonly ReaderRegion[];
  metadata: ReaderMetadata | null;
};

/** 打开提问窗前等收窄最多这么久（毫秒），超了照旧带整块，窗口不能因为查切句卡住。 */
export const FOCUS_WAIT_MS = 1200;

export function focusAnchorWithin(anchor: ReaderAskAnchor, deps: FocusDeps, waitMs = FOCUS_WAIT_MS): Promise<ReaderAskAnchor> {
  return Promise.race([focusAnchor(anchor, deps), new Promise<ReaderAskAnchor>((resolve) => { setTimeout(() => resolve(anchor), waitMs); })]);
}

export async function focusAnchor(anchor: ReaderAskAnchor, { citations, jobId, regions, metadata }: FocusDeps): Promise<ReaderAskAnchor> {
  if (!citations || !anchor.itemId || anchor.sentences || [...anchor.sourceText].length < SHORT_BLOCK) return anchor;
  const region = regions.find((entry) => entry.itemId === anchor.itemId);
  if (!region || isStructuredReaderRegion(region)) return anchor;
  try {
    const [whole] = await citations(jobId, [anchor.itemId]);
    const count = whole?.found ? whole.sentenceCount ?? 0 : 0;
    if (count < 2 + SENTENCE_CONTEXT || count > MAX_SENTENCES || whole.sourceText !== anchor.sourceText) return anchor;
    const refs = Array.from({ length: count }, (_, index) => `${anchor.itemId}#${index + 1}`);
    const found = askSentences(await citations(jobId, refs), count);
    if (!found.length) return anchor;
    // 译文的位置是对后端那份整段译文说的；和出处里的译文不是同一份（改过译文还没刷新）就不收窄译文。
    const sentences = whole.translatedText === anchor.translatedText ? found : found.map((sentence) => ({ ...sentence, translated: null }));
    const highlight = resolveReaderRegionHighlight(region, metadata, anchor.pane);
    const rect = highlight ? projectReaderRegion(highlight, 1, 1) : null;
    const picked = pickSentences(anchor, sentences, { blockBox: whole.blockBox ?? null, rect });
    return picked ? narrowAnchor(anchor, sentences, picked) : anchor;
  } catch {
    return anchor;
  }
}

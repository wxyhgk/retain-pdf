// 「书本」上的便签（2026-12-25 用户：「我们书本身就可以当做笔记本，是不是？直接在书上做笔记」「同意，先做便签」）：
// 自己写的笔记是一张贴在书页上的黄纸，画进纸里，跟着弯、跟着翻；从 AI 回答存的、写在高亮上的（往往很长，或者就压着那段字）
// 只在书页外边露一个小头，点开看。这里只管排字、摆在哪、点中了哪张；画在 book-paint.ts，写字在 BookNotes.tsx。
// 存的还是阅读页那份笔记（ask/notes，后端 reader-notes.v1）：位置的那一点是便签上边的正中。
import type { ReaderNote, ReaderNoteAnchor } from "../contracts/ask.js";

/** 尺寸都按页宽的比例。 */
export const NOTE = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 };
/** 右下角翘着的小角（点它掀起来）；掀开以后只剩粘着的这一条细边，底下的字都看得见（2026-12-25 用户：「最好可以掀开不遮挡书的文字」）。 */
const CORNER = 0.03;
const EDGE = 0.005;
const TAB = { wide: 0.03, high: 0.034 };
export const NOTE_FONT = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';

export type NoteBox = { x: number; y: number; w: number; h: number };
/** 摆在一页上的一张；box 是这一页宽高的比例。 */
export type PlacedNote = { id: string; kind: "sheet" | "tab"; lines: readonly string[]; box: NoteBox; lifted?: boolean; pointed?: number; /** 掀起来多少，0 贴平、1 全掀开。 */ up?: number; /** 翘着的小角。 */ corner?: NoteBox };

/** 整张贴在书页上，还是只露一个头。 */
export const isSheet = (note: Pick<ReaderNote, "source" | "anchor">): boolean => !note.source && !note.anchor.selectedText;

/** 有公式、代码、出处角标、表格的，点开先看排好的样子；别的点开就能改。 */
export const isRich = (body: string): boolean => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(body);

/** 画在便签上的字：Markdown 的记号去掉，项目符号留个点。 */
export function noteText(body: string): string {
  return body
    .replace(/\[\[[^\]]*\]\]/g, "")
    .split("\n")
    .map((line) => line.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd())
    .join("\n")
    .trim();
}

/** 一次放进一行里的一小块：西文一个词、中文一个字；句读跟着前面的字、开括号跟着后面的字（和输入框里浏览器的折法一样，不会单独落在行首行尾）。 */
const PIECE = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;

/** 按宽折行：西文按词，中文按字；太长的截到最后一行末尾。measure 给一段字有几个字号宽。 */
export function wrapNote(text: string, measure: (text: string) => number, wide = (NOTE.wide - 2 * NOTE.pad) / NOTE.font, most = NOTE.maxLines): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const piece of paragraph.match(PIECE) ?? []) {
      if (!line || measure((line + piece).trimEnd()) <= wide) {
        line += piece;
        // 比一行还长的词：拆开。
        while (measure(line.trimEnd()) > wide && [...line].length > 1) {
          let cut = [...line].length - 1;
          while (cut > 1 && measure([...line].slice(0, cut).join("")) > wide) cut -= 1;
          lines.push([...line].slice(0, cut).join(""));
          line = [...line].slice(cut).join("");
        }
        continue;
      }
      lines.push(line.trimEnd());
      line = piece.trimStart();
    }
    lines.push(line.trimEnd());
    if (lines.length > most) break;
  }
  if (lines.length <= most) return lines;
  const kept = lines.slice(0, most);
  let last = [...kept[most - 1]];
  while (last.length && measure(`${last.join("")}…`) > wide) last = last.slice(0, -1);
  kept[most - 1] = `${last.join("")}…`;
  return kept;
}

const clamp = (value: number, least: number, most: number) => Math.min(Math.max(value, least), Math.max(least, most));

/** 便签占这一页的哪一块；aspect 是这一页的高 ÷ 宽。出了页边的推回来。 */
export function sheetBox(point: { x: number; y: number } | null | undefined, lines: number, aspect: number): NoteBox {
  const h = (2 * NOTE.pad + Math.max(NOTE.minLines, lines) * NOTE.font * NOTE.line) / aspect;
  const at = point ?? { x: 1 - NOTE.wide / 2 - 0.02, y: 0.04 };
  return { x: clamp(at.x - NOTE.wide / 2, 0, 1 - NOTE.wide), y: clamp(at.y, 0, 1 - h), w: NOTE.wide, h };
}

/** 露在外边的小头；right：外边在右（右手那页）。 */
export function tabBox(point: { y: number } | null | undefined, aspect: number, right: boolean): NoteBox {
  const h = TAB.high / aspect;
  return { x: right ? 1 - TAB.wide : 0, y: clamp((point?.y ?? 0.04) - h / 2, 0, 1 - h), w: TAB.wide, h };
}

/** 这一页上的便签，后面的压在前面的上面。hidden：正开着写的那张，由输入框代替；moved：正拖着的那张现在在哪。 */
export function placeNotes({ notes, page, aspect, right, measure, hidden = null, moved = null, pointed = null, up = () => 0 }: {
  notes: readonly ReaderNote[];
  page: number;
  aspect: number;
  right: boolean;
  measure: (text: string) => number;
  hidden?: string | null;
  moved?: { id: string; page: number; x: number; y: number } | null;
  pointed?: { id: string; serial: number } | null;
  up?: (id: string) => number;
}): PlacedNote[] {
  const placed: PlacedNote[] = [];
  for (const note of notes) {
    const lifted = moved?.id === note.id;
    if (note.id === hidden || (lifted ? moved!.page : note.anchor.page) !== page) continue;
    const mark = pointed?.id === note.id ? { pointed: pointed.serial } : {};
    if (!isSheet(note)) {
      placed.push({ id: note.id, kind: "tab", lines: [], box: tabBox(note.anchor.point, aspect, right), ...mark });
      continue;
    }
    const lines = wrapNote(noteText(note.body), measure);
    const box = sheetBox(lifted ? moved : note.anchor.point, lines.length, aspect);
    const raised = up(note.id);
    const more = raised > 0
      // 绕着上边翻起来，从上面看越来越扁。
      ? { up: raised, box: { ...box, h: Math.max(EDGE / aspect, box.h * Math.cos((raised * Math.PI) / 2)) } }
      : { box, corner: { x: box.x + box.w - CORNER, y: box.y + box.h - CORNER / aspect, w: CORNER, h: CORNER / aspect } };
    placed.push({ id: note.id, kind: "sheet", lines, ...more, ...(lifted ? { lifted } : {}), ...mark });
  }
  // 拖着的那张在最上面。
  return placed.sort((a, b) => Number(a.lifted ?? false) - Number(b.lifted ?? false));
}

/** 点中了哪张；小头、掀开的细边不好点，四周多算一点。 */
export function noteAt(placed: readonly PlacedNote[], x: number, y: number): PlacedNote | null {
  return [...placed].reverse().find(({ kind, box, up }) => {
    const more = kind === "tab" || up ? 0.012 : 0;
    return x >= box.x - more && x <= box.x + box.w + more && y >= box.y - more && y <= box.y + box.h + more;
  }) ?? null;
}

/** 点在翘着的小角上（往里多算一圈，手指才点得中）。 */
export function onCorner({ corner }: PlacedNote, x: number, y: number): boolean {
  return Boolean(corner && x >= corner.x - corner.w / 2 && y >= corner.y - corner.h / 2);
}

/** 新贴的一张钉在哪。 */
export function sheetAnchor(at: { page: number; x: number; y: number }, pane: "source" | "translated", versionId: string | null): ReaderNoteAnchor {
  return {
    page: at.page,
    pane,
    ...(pane === "translated" && versionId ? { translationVersion: versionId } : {}),
    itemId: null,
    point: { x: clamp(at.x, 0, 1), y: clamp(at.y, 0, 1) },
    selectedText: "",
  };
}

let context: CanvasRenderingContext2D | null | undefined;
const known = new Map<string, number>();
/** 一段字有几个字号宽。 */
export function measureNote(text: string): number {
  const seen = known.get(text);
  if (seen !== undefined) return seen;
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) return [...text].length;
  context.font = `100px ${NOTE_FONT}`;
  const wide = context.measureText(text).width / 100;
  if (known.size > 5000) known.clear();
  known.set(text, wide);
  return wide;
}

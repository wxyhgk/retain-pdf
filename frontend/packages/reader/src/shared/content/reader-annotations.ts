// 批注面板的纯函数（2026-12-24）：高亮（存库）、笔记（存库）、收藏（本机）三份合成一张按书页排的单子，筛、搜、导出都在这张单子上做。
//
// 高亮的批注文字存在哪：后端的高亮没有备注字段，写的批注是一条普通笔记，位置照抄高亮，选中的字和高亮一字不差。
// 所以「哪条笔记是哪条高亮的批注」靠同一页、同一栏、同一段字认出来（annotatesHighlight）；从 AI 回答存下来的笔记不算批注，自己排一条。
import type { ReaderNote, ReaderNoteAnchor } from "../../contracts/ask.js";
import type { ReaderHighlight } from "../../contracts/highlights.js";
import type { ReaderFavorite } from "../state/reader-favorites.js";

export type ReaderAnnotationKind = "highlight" | "note" | "favorite";
/** 「写了字的」：写过批注的高亮和笔记（只划了没写的多了，写过字的会被淹没）。 */
export type ReaderAnnotationFilter = "all" | "written";

export type ReaderAnnotation = {
  /** 列表里认它的键：种类加库里的编号。 */
  key: string;
  kind: ReaderAnnotationKind;
  page: number;
  pane: "source" | "translated";
  /** 在这一页多高（0–1），同一页按它排；不知道的排在这一页最前面。 */
  y: number;
  /** 书上的那段字；在空白处记的笔记没有。 */
  quote: string;
  /** 自己写的（Markdown）；只划了没写是空的。 */
  body: string;
  /** 标成了重点：高亮带批注的记在高亮上（认成一条以前笔记自己标过的也算）。 */
  important: boolean;
  highlight: ReaderHighlight | null;
  note: ReaderNote | null;
  favorite: ReaderFavorite | null;
};

const compact = (text: string | undefined | null) => `${text || ""}`.replace(/\s+/g, " ").trim();

/** 这条笔记是不是写在这条高亮上的批注。 */
export function annotatesHighlight(note: ReaderNote, highlight: ReaderHighlight): boolean {
  const quote = compact(note.anchor.selectedText);
  return !note.source && Boolean(quote) && note.anchor.page === highlight.page && note.anchor.pane === highlight.pane
    && quote === compact(highlight.text)
    && !(note.anchor.translationVersion && highlight.versionId && note.anchor.translationVersion !== highlight.versionId);
}

/** 给一条高亮写批注时，那条笔记钉在哪（和高亮同一处，字一样，回头认得出来）。 */
export function noteAnchorOfHighlight(highlight: Pick<ReaderHighlight, "page" | "pane" | "versionId" | "itemId" | "rects" | "text">): ReaderNoteAnchor {
  const first = highlight.rects[0];
  return {
    page: highlight.page,
    pane: highlight.pane,
    ...(highlight.versionId ? { translationVersion: highlight.versionId } : {}),
    itemId: highlight.itemId,
    point: first ? { x: first.x, y: first.y } : null,
    selectedText: highlight.text,
  };
}

/** 三份合成一张：按页、页内高低、先后排。一条高亮只收一条批注，多出来的笔记自己排一条。 */
export function buildAnnotations({ highlights, notes, favorites = [] }: {
  highlights: readonly ReaderHighlight[];
  notes: readonly ReaderNote[];
  favorites?: readonly ReaderFavorite[];
}): ReaderAnnotation[] {
  const taken = new Set<string>();
  const out: ReaderAnnotation[] = highlights.map((highlight) => {
    const note = notes.find((entry) => !taken.has(entry.id) && annotatesHighlight(entry, highlight)) ?? null;
    if (note) taken.add(note.id);
    return {
      key: `highlight:${highlight.id}`, kind: "highlight", page: highlight.page, pane: highlight.pane, y: highlight.rects[0]?.y ?? 0,
      quote: compact(highlight.text), body: note?.body ?? "", important: highlight.important === true || note?.important === true, highlight, note, favorite: null,
    };
  });
  for (const note of notes) {
    if (taken.has(note.id)) continue;
    out.push({
      key: `note:${note.id}`, kind: "note", page: note.anchor.page, pane: note.anchor.pane, y: note.anchor.point?.y ?? 0,
      quote: compact(note.anchor.selectedText), body: note.body, important: note.important === true, highlight: null, note, favorite: null,
    });
  }
  for (const favorite of favorites) {
    out.push({
      key: `favorite:${favorite.id}`, kind: "favorite", page: favorite.page, pane: favorite.pane, y: 0,
      quote: compact(favorite.text), body: "", important: false, highlight: null, note: null, favorite,
    });
  }
  const at = (entry: ReaderAnnotation) => entry.highlight?.createdAt || entry.note?.createdAt || entry.favorite?.createdAt || "";
  return out.sort((a, b) => a.page - b.page || a.y - b.y || at(a).localeCompare(at(b)));
}

/** 筛、搜字（书上的字和自己写的都搜，不分大小写；空格隔开的几个词都要有）。 */
export function filterAnnotations(annotations: readonly ReaderAnnotation[], filter: ReaderAnnotationFilter, query = ""): ReaderAnnotation[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return annotations.filter((entry) => {
    if (filter === "written" && !entry.body) return false;
    const text = `${entry.quote}\n${entry.body}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export function groupByPage(annotations: readonly ReaderAnnotation[]): { page: number; items: ReaderAnnotation[] }[] {
  const groups: { page: number; items: ReaderAnnotation[] }[] = [];
  for (const entry of annotations) {
    const last = groups[groups.length - 1];
    if (last?.page === entry.page) last.items.push(entry);
    else groups.push({ page: entry.page, items: [entry] });
  }
  return groups;
}

/** 一条的 Markdown：书上的字是引用，自己写的跟在下面。 */
export function annotationText(entry: ReaderAnnotation): string {
  // 回答里带来的出处记号 [[段号#句号]] 出了阅读页没有用，去掉。
  const body = entry.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [entry.quote ? `> ${entry.quote}${entry.pane === "translated" ? "（译文）" : ""}` : "", body].filter(Boolean).join("\n\n");
}

/** 导出、复制全部用的 Markdown：一页一个小标题。 */
export function annotationsMarkdown(annotations: readonly ReaderAnnotation[], title = ""): string {
  const parts = title.trim() ? [`# ${title.trim()}`] : [];
  for (const { page, items } of groupByPage(annotations)) {
    parts.push(`## 第 ${page} 页`);
    for (const entry of items) parts.push(annotationText(entry));
  }
  return parts.length ? `${parts.join("\n\n")}\n` : "";
}

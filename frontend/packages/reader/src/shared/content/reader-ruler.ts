// 右边那把「全书的尺子」的纯函数（2026-12-26，docs/ops/planning/reader-redesign/20261226-全书的尺子.md）：
// 尺子从上到下就是整本书，长度固定；哪几页记得多，那里的灰线就长。这里算灰线、鼠标停的那一段是哪几页。
// 记过的只有一份单子（RulerEntry，2026-12-26）：尺子、卡片、笔记面板、⌘F 里说的「N 处」都是它，数对得上。
import { annotatedAt, annotationText, filterAnnotations, groupByPage, type ReaderAnnotation } from "./reader-annotations.js";
import { tocCurrent, type ReaderTocChapter } from "./reader-toc.js";

export type RulerKind = "note" | "highlight" | "ask" | "quiz";
/** 记过的一条：写过的、划过的、问过的、做过的题。 */
export type RulerEntry = {
  key: string;
  kind: RulerKind;
  page: number;
  pane: "source" | "translated";
  /** 在这一页多高（0–1）。 */
  y: number;
  title: string;
  /** 标成了重点：尺子上画黄线，旁边一直写着名字。 */
  important: boolean;
  /** 什么时候记的（ISO）；不知道是空的。 */
  at: string;
  /** 划过的、写过的那一条；问过的、做过的题没有。 */
  annotation: ReaderAnnotation | null;
};
/** 只看哪一种；copied 是最近从书上复制的，不算记过的，不上尺子。 */
export type RulerFilter = "all" | "important" | RulerKind | "copied";

/** 问过的一处、做过题的一处（页边旁注里的那些）。 */
export type RulerAsked = { key: string; kind: "ask" | "quiz"; page: number; pane: "source" | "translated"; y: number; title: string; at?: string };

export function rulerEntries(annotations: readonly ReaderAnnotation[], asked: readonly RulerAsked[], titleOf: (body: string) => string): RulerEntry[] {
  const kept = annotations.map((entry): RulerEntry => ({
    key: entry.key, kind: entry.body ? "note" : "highlight", page: entry.page, pane: entry.pane, y: entry.y,
    title: entry.body ? titleOf(entry.body) : entry.quote, important: entry.important, at: annotatedAt(entry), annotation: entry,
  }));
  const questions = asked.map(({ key, kind, page, pane, y, title, at = "" }): RulerEntry => ({ key, kind, page, pane, y, title, important: false, at, annotation: null }));
  return [...kept, ...questions].sort((a, b) => a.page - b.page || a.y - b.y);
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** 一处在尺子上多高（0–1）。 */
export function rulerAt(page: number, y: number, pageCount: number): number {
  return pageCount > 0 ? clamp((page - 1 + clamp(y, 0, 1)) / pageCount, 0, 1) : 0;
}

/** 每隔这么多像素一根灰线；没记过的地方不画。 */
export const RULER_STEP = 7;
/** 一处记了这么多条才算「多」：整本只记了一条时，那根线不会是最长的。 */
const FULL_FROM = 4;

export type RulerTick = { row: number; /** 多长（0–1，1 是最长）。 */ weight: number; /** 里头有标成重点的。 */ important: boolean };

const rowOf = ({ page, y }: RulerEntry, pageCount: number, rows: number) => Math.min(rows - 1, Math.floor(rulerAt(page, y, pageCount) * rows));

export function rulerTicks(entries: readonly RulerEntry[], pageCount: number, height: number): RulerTick[] {
  const rows = Math.floor(height / RULER_STEP);
  if (rows < 1 || pageCount < 1) return [];
  const counts = new Map<number, number>();
  const important = new Set<number>();
  for (const entry of entries) {
    const row = rowOf(entry, pageCount, rows);
    counts.set(row, (counts.get(row) ?? 0) + 1);
    if (entry.important) important.add(row);
  }
  const most = Math.max(FULL_FROM, ...counts.values());
  return [...counts].sort(([a], [b]) => a - b).map(([row, count]) => ({ row, weight: count / most, important: important.has(row) }));
}

/** 名字一行多高（像素）：排得再密也不叠。 */
export const NAME_ROW = 20;
export type RulerName = { entry: RulerEntry; row: number; /** 挨得太近、没写出来的还有几条。 */ more: number };

/** 标成重点的一直写着名字；和上一个挨得太近的不另写，只在它后面记个数，所以标得再多也只有尺子这么高。 */
export function rulerNames(entries: readonly RulerEntry[], pageCount: number, height: number): RulerName[] {
  const rows = Math.floor(height / RULER_STEP);
  if (rows < 1 || pageCount < 1) return [];
  const names: RulerName[] = [];
  for (const entry of entries) {
    if (!entry.important) continue;
    const row = rowOf(entry, pageCount, rows);
    const last = names[names.length - 1];
    if (last && (row - last.row) * RULER_STEP < NAME_ROW) last.more += 1;
    else names.push({ entry, row, more: 0 });
  }
  return names;
}

export type RulerSpot = { from: number; to: number };

/** 停在尺子这么高（0–1）的地方说的是哪几页：上下各一根线的距离。 */
export function rulerSpot(ratio: number, pageCount: number, height: number): RulerSpot {
  const reach = height > 0 ? RULER_STEP / height : 0;
  const pageAt = (value: number) => clamp(Math.floor(value * pageCount) + 1, 1, Math.max(1, pageCount));
  return { from: pageAt(ratio - reach), to: pageAt(ratio + reach) };
}

/** 停住出的卡片最多列几条。 */
export const SPOT_MOST = 5;
const RANK: Record<RulerKind, number> = { note: 0, ask: 1, quiz: 2, highlight: 3 };

/** 这几页的笔记：多了先留重点，再是自己写的，再是问过的、做过的题、划过的；留下的照旧按书页排。more 是没列出来的几条。 */
export function spotEntries(entries: readonly RulerEntry[], { from, to }: RulerSpot): { shown: RulerEntry[]; more: number } {
  const here = entries.filter(({ page }) => page >= from && page <= to);
  const kept = new Set(here.map((entry, index) => ({ entry, index })).sort((a, b) => Number(b.entry.important) - Number(a.entry.important) || RANK[a.entry.kind] - RANK[b.entry.kind] || a.index - b.index).slice(0, SPOT_MOST).map(({ entry }) => entry));
  return { shown: here.filter((entry) => kept.has(entry)), more: here.length - kept.size };
}

/** 往上、往下最近的记过的那一页（键盘上下键）；没有是 null。 */
export function nextRecordedPage(entries: readonly RulerEntry[], page: number, dir: 1 | -1): number | null {
  const pages = entries.map((entry) => entry.page).filter((at) => (dir > 0 ? at > page : at < page));
  if (!pages.length) return null;
  return dir > 0 ? Math.min(...pages) : Math.max(...pages);
}

/** 在单子里找：几个词都要有，不分大小写；书上的字和自己写的都搜。 */
export function findRulerEntries(entries: readonly RulerEntry[], filter: RulerFilter, query: string): RulerEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matched = new Set(filterAnnotations(entries.flatMap(({ annotation }) => annotation ?? []), query));
  return entries.filter(({ kind, title, important, annotation }) => {
    if (filter === "important" ? !important : filter !== "all" && filter !== kind) return false;
    return annotation ? matched.has(annotation) : words.every((word) => title.toLowerCase().includes(word));
  });
}

/** 这一页在哪一节（没有目录是空的）。 */
export function sectionAt(chapters: readonly ReaderTocChapter[], page: number): string {
  const { nodeId } = tocCurrent(chapters, page);
  if (!nodeId) return "";
  for (const chapter of chapters) {
    if (chapter.id === nodeId) return chapter.title;
    const child = chapter.children.find(({ id }) => id === nodeId);
    if (child) return child.title;
  }
  return "";
}

export type RulerGroup = { id: string; title: string; entries: RulerEntry[] };

/** 按章分组；没有目录、或者在第一章前面的，归在没有名字的一组里。 */
export function groupByChapter(entries: readonly RulerEntry[], chapters: readonly ReaderTocChapter[]): RulerGroup[] {
  const groups: RulerGroup[] = [];
  const chapterOf = new Map<number, string | null>();
  for (const entry of entries) {
    if (!chapterOf.has(entry.page)) chapterOf.set(entry.page, tocCurrent(chapters, entry.page).chapterId);
    const id = chapterOf.get(entry.page) ?? "";
    const last = groups[groups.length - 1];
    if (last?.id === id) last.entries.push(entry);
    else groups.push({ id, title: chapters.find((chapter) => chapter.id === id)?.title ?? "", entries: [entry] });
  }
  return groups;
}

const SAID = { ask: "问过", quiz: "做过的题" } as const;

/** 导出、复制全部用的 Markdown：一页一个小标题；问过的、做过的题写问的那句、题干。 */
export function notesMarkdown(entries: readonly RulerEntry[], title = ""): string {
  const parts = title.trim() ? [`# ${title.trim()}`] : [];
  for (const { page, items } of groupByPage(entries)) {
    parts.push(`## 第 ${page} 页`);
    for (const { kind, title: said, annotation } of items) parts.push(annotation ? annotationText(annotation) : `${SAID[kind as keyof typeof SAID]}：${said}`);
  }
  return parts.length ? `${parts.join("\n\n")}\n` : "";
}

/** 单子里写的日期：今天、昨天、几月几日，去年以前的带年份。 */
export function noteDate(at: string, now = new Date()): string {
  const time = new Date(at);
  if (!at || Number.isNaN(time.getTime())) return "";
  const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const ago = Math.round((day(now) - day(time)) / 86_400_000);
  if (ago === 0 || ago === 1) return ago ? "昨天" : "今天";
  return `${time.getFullYear() === now.getFullYear() ? "" : `${time.getFullYear()} 年 `}${time.getMonth() + 1} 月 ${time.getDate()} 日`;
}

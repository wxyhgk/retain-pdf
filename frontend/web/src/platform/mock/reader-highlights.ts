// 演示模式的阅读页高亮（2026-12-03）：存在内存里（刷新就没了），照方案里给后端定的规矩：按页、第一条矩形的高低排；
// 矩形 1–200 条、字不能空、最多 4000 字。
import type { ReaderHighlight, ReaderHighlightsPort } from "@retainpdf/reader/contracts";

const store = new Map<string, ReaderHighlight[]>();
let seq = 0;

const byPage = (a: ReaderHighlight, b: ReaderHighlight) => a.page - b.page || (a.rects[0]?.y ?? 0) - (b.rects[0]?.y ?? 0);

export const mockReaderHighlights: ReaderHighlightsPort = {
  list: async (documentId) => [...(store.get(documentId) ?? [])].sort(byPage).map((highlight) => ({ ...highlight })),
  create: async (documentId, input) => {
    const text = input.text.trim();
    if (!text) throw new Error("高亮的字不能空");
    if ([...text].length > 4000) throw new Error("一条高亮最多 4000 字");
    if (!input.rects.length || input.rects.length > 200) throw new Error("高亮的位置不对");
    seq += 1;
    const highlight: ReaderHighlight = { ...input, important: input.important ?? false, text, id: `hl-${seq}`, createdAt: new Date().toISOString().replace(/\.\d+Z$/, "Z") };
    store.set(documentId, [...(store.get(documentId) ?? []), highlight]);
    return { ...highlight };
  },
  update: async (documentId, highlightId, { important }) => {
    const highlight = (store.get(documentId) ?? []).find(({ id }) => id === highlightId);
    if (!highlight) throw new Error("没有这条高亮");
    highlight.important = important;
    return { ...highlight };
  },
  remove: async (documentId, highlightId) => {
    const list = store.get(documentId) ?? [];
    if (!list.some((highlight) => highlight.id === highlightId)) throw new Error("没有这条高亮");
    store.set(documentId, list.filter((highlight) => highlight.id !== highlightId));
  },
};

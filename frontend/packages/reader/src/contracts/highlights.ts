// 阅读页高亮（2026-12-03 用户：「增加选中高亮」，定了存数据库、只要黄色）：选一段字涂黄，存成这一页上的几条矩形。
// 方案 docs/ops/planning/reader-redesign/20261203-选中高亮.md；宿主不给端口就没有高亮。

/** 一条矩形：x、y、w、h 都是这一页宽高的比例（0–1）。 */
export type ReaderHighlightRect = { x: number; y: number; w: number; h: number };

/** 现在只有黄色；先写成枚举，以后加颜色不改结构。 */
export type ReaderHighlightColor = "yellow";

export type ReaderHighlight = {
  id: string;
  page: number;
  pane: "source" | "translated";
  /** 划在译文上时是哪一版译文；没有是 null（换了版本就不画别的版本的）。 */
  versionId: string | null;
  /** 选区开头那一块的块编号；没有是 null。 */
  itemId: string | null;
  rects: ReaderHighlightRect[];
  /** 选中的字（收拾过断行）。 */
  text: string;
  color: ReaderHighlightColor;
  /** 用户标成了重点。 */
  important: boolean;
  createdAt: string;
};

export type ReaderHighlightInput = Omit<ReaderHighlight, "id" | "createdAt" | "important"> & { important?: boolean };

/** 按书列、划、标重点、删。错误照抛（Error 的 message 是给用户看的话）。 */
export type ReaderHighlightsPort = {
  list: (documentId: string) => Promise<ReaderHighlight[]>;
  create: (documentId: string, input: ReaderHighlightInput) => Promise<ReaderHighlight>;
  update: (documentId: string, highlightId: string, patch: { important: boolean }) => Promise<ReaderHighlight>;
  remove: (documentId: string, highlightId: string) => Promise<void>;
};

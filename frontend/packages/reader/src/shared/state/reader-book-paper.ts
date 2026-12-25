// 「书本」用的纸（2026-12-25 用户：「同意，先做换纸，四种纸就这样」）：按书记住，没选过是米白。
// 纸的样子（颜色、纤维、厚薄、反光）在 book/folio/paper.js，名字和它那边一样。
export const READER_BOOK_PAPERS = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" },
] as const;

export type ReaderBookPaper = (typeof READER_BOOK_PAPERS)[number]["key"];

export const DEFAULT_BOOK_PAPER: ReaderBookPaper = "wove";

export function normalizeBookPaper(value: unknown): ReaderBookPaper | undefined {
  return READER_BOOK_PAPERS.find(({ key }) => key === value)?.key;
}

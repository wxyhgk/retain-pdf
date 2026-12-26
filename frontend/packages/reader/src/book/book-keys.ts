// 「书本」管的键：← → 一定翻页；↓ ↑、PageDown、PageUp、空格往下、往上看，放大着就先滚，到头了才翻（one-page.ts 的 readOn）。
// 别的键（首页、末页、缩放……）照旧归 hooks/use-reader-keyboard.ts。

export type BookKey = { dir: 1 | -1; turn: boolean; far: boolean };

const KEYS: Record<string, BookKey> = {
  ArrowRight: { dir: 1, turn: true, far: false },
  ArrowLeft: { dir: -1, turn: true, far: false },
  ArrowDown: { dir: 1, turn: false, far: false },
  ArrowUp: { dir: -1, turn: false, far: false },
  PageDown: { dir: 1, turn: false, far: true },
  PageUp: { dir: -1, turn: false, far: true },
  " ": { dir: 1, turn: false, far: true },
};

export function bookKey({ key, shiftKey, metaKey, ctrlKey, altKey }: Pick<KeyboardEvent, "key" | "shiftKey" | "metaKey" | "ctrlKey" | "altKey">): BookKey | null {
  const act = KEYS[key];
  if (!act || metaKey || ctrlKey || altKey) return null;
  if (!shiftKey) return act;
  return key === " " ? { ...act, dir: -1 } : null;
}

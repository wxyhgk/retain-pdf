// 最近从书上复制的几段（2026-12-26，右边尺子的「找笔记」里列着）：只存在本机，按书分开，最多留 30 段。
// 复制的地方有好几处（⌘C、浮条、右键、一整块的「复制」），它们只管说一声 announceReaderCopy，记下来由尺子做（use-copies.ts）。

export type ReaderCopy = { text: string; page: number; pane: "source" | "translated"; at: string };

type StorageLike = Pick<Storage, "getItem" | "setItem">;

const STORAGE_PREFIX = "retainpdf:reader:copies:v1:";
export const COPIES_MOST = 30;
export const COPY_TEXT_LIMIT = 2000;

function defaultStorage(): StorageLike | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function clean(value: unknown): ReaderCopy | null {
  const raw = (value ?? {}) as Partial<ReaderCopy>;
  const text = `${raw.text || ""}`.trim().slice(0, COPY_TEXT_LIMIT);
  const page = Math.floor(Number(raw.page));
  return text && page >= 1 ? { text, page, pane: raw.pane === "translated" ? "translated" : "source", at: `${raw.at || ""}` } : null;
}

/** 新复制的在前。 */
export function readReaderCopies(scope: string, storage: StorageLike | null = defaultStorage()): ReaderCopy[] {
  if (!scope || !storage) return [];
  try {
    const parsed: unknown = JSON.parse(storage.getItem(STORAGE_PREFIX + scope) || "[]");
    return Array.isArray(parsed) ? parsed.flatMap((entry) => clean(entry) ?? []).slice(0, COPIES_MOST) : [];
  } catch {
    return [];
  }
}

/** 同一页同一段又复制一次：只留一条，挪到最前面。 */
export function addReaderCopy(scope: string, entry: Omit<ReaderCopy, "at">, { storage = defaultStorage(), now = () => new Date().toISOString() }: { storage?: StorageLike | null; now?: () => string } = {}): ReaderCopy[] {
  const current = readReaderCopies(scope, storage);
  const copy = clean({ ...entry, at: now() });
  if (!copy) return current;
  const next = [copy, ...current.filter(({ text, page }) => text !== copy.text || page !== copy.page)].slice(0, COPIES_MOST);
  try {
    if (scope) storage?.setItem(STORAGE_PREFIX + scope, JSON.stringify(next));
  } catch {
    // 存不下就只在这次打开里有效。
  }
  return next;
}

const listeners = new Set<(entry: Omit<ReaderCopy, "at">) => void>();

export function announceReaderCopy(entry: Omit<ReaderCopy, "at">): void {
  for (const listener of [...listeners]) listener(entry);
}

export function onReaderCopy(listener: (entry: Omit<ReaderCopy, "at">) => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

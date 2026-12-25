// 边改边存：停手半秒存一次，一次只存一个；没存上说原因，下次改动或点重试再存。关面板、切走、关页面前把没存的冲掉。
import type { BoardDoc } from "./board-doc.js";
import { storageProblem, type BoardStore, type SavedBoard } from "./board-store.js";

const DELAY_MS = 500;

/** 每本书还没写完的那一次：关了面板马上又开，要等它写完再读。 */
const writing = new Map<string, Promise<void>>();
/** 关面板时没存上的：留在内存里，再打开时接着用、接着存。 */
const unsaved = new Map<string, { doc: BoardDoc; base: number }>();

export async function openBoard(store: BoardStore, book: string): Promise<SavedBoard & { dirty: boolean }> {
  await writing.get(book);
  const left = unsaved.get(book);
  if (left) return { doc: left.doc, revision: left.base, dirty: true };
  const saved = await store.load(book);
  return { revision: saved?.revision ?? 0, doc: saved?.doc ?? { elements: [], images: {}, lessons: [], view: null }, dirty: false };
}

export type BoardSaver = {
  changed(): void;
  /** 马上存（没改过什么都不做）。 */
  flush(): Promise<void>;
  readonly dirty: boolean;
  readonly revision: number;
};

export function createBoardSaver({ store, book, base, read, onProblem, onMerged, delayMs = DELAY_MS }: {
  store: BoardStore;
  book: string;
  /** 从第几版改起。 */
  base: number;
  /** 现在板上是什么。 */
  read: () => BoardDoc;
  /** 没存上的原因；又存上了是空的。 */
  onProblem: (problem: string) => void;
  /** 另一个窗口也改过，两边合好了：把合好的放到板上。 */
  onMerged: (doc: BoardDoc) => void;
  delayMs?: number;
}): BoardSaver {
  let revision = base;
  let dirty = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void> | null = null;

  const run = async () => {
    while (dirty) {
      dirty = false;
      const doc = read();
      try {
        const saved = await store.save(book, doc, revision);
        revision = saved.revision;
        unsaved.delete(book);
        onProblem("");
        if (saved.merged) onMerged(saved.merged);
      } catch (error) {
        dirty = true;
        unsaved.set(book, { doc, base: revision });
        onProblem(storageProblem(error));
        return;
      }
    }
  };
  const flush = () => {
    clearTimeout(timer);
    if (!running) {
      if (!dirty) return Promise.resolve();
      const current = run().finally(() => {
        running = null;
        if (writing.get(book) === current) writing.delete(book);
      });
      running = current;
      writing.set(book, current);
    }
    return running;
  };
  return {
    changed() {
      dirty = true;
      clearTimeout(timer);
      timer = setTimeout(() => void flush(), delayMs);
    },
    flush,
    get dirty() { return dirty || running !== null; },
    get revision() { return revision; },
  };
}

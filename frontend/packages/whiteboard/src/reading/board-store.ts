// 白板存哪儿：一个端口，现在是本机 IndexedDB，以后要换成后端就另写一份 BoardStore。
import { mergeBoards, type BoardDoc, type BoardImage } from "./board-doc.js";

export type SavedBoard = { revision: number; doc: BoardDoc };

export interface BoardStore {
  /** 没存过是 null。 */
  load(book: string): Promise<SavedBoard | null>;
  /** base：这边是从第几版改起的。库里已经是更新的一版（另一个窗口存过）就合起来存，merged 是合好的那份。 */
  save(book: string, doc: BoardDoc, base: number): Promise<{ revision: number; merged: BoardDoc | null }>;
  /** 库里现在第几版（切回这个窗口时看要不要重读）；没存过是 0。 */
  revision(book: string): Promise<number>;
}

const DB_NAME = "retainpdf-board";
const BOARDS = "boards";
const IMAGES = "images";

type BoardRow = Omit<BoardDoc, "images"> & { book: string; revision: number; savedAt: number };
type ImageRow = BoardImage & { book: string; id: string };

function done<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** 给用户看的原因。 */
export function storageProblem(error: unknown): string {
  const name = (error as { name?: string } | null)?.name;
  if (name === "QuotaExceededError") return "这台机器给网页存东西的地方满了";
  const message = error instanceof Error ? error.message : `${error ?? ""}`;
  return message.trim() || "浏览器没说原因";
}

export function createIndexedDbBoardStore(factory: IDBFactory | undefined = globalThis.indexedDB): BoardStore {
  let opening: Promise<IDBDatabase> | null = null;
  const open = () => {
    opening ??= new Promise<IDBDatabase>((resolve, reject) => {
      if (!factory) {
        reject(new Error("这个浏览器不让网页在本机存东西"));
        return;
      }
      const request = factory.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(BOARDS, { keyPath: "book" });
        request.result.createObjectStore(IMAGES, { keyPath: ["book", "id"] }).createIndex("book", "book");
      };
      request.onsuccess = () => {
        const db = request.result;
        // 断了（浏览器清了数据、以后升级表）：下次重新开。
        db.onclose = () => { opening = null; };
        db.onversionchange = () => { db.close(); opening = null; };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
    });
    opening.catch(() => { opening = null; });
    return opening;
  };
  /** 一次事务里做完；中途出错整个不算。 */
  const within = async <T>(mode: IDBTransactionMode, work: (boards: IDBObjectStore, images: IDBObjectStore) => Promise<T>): Promise<T> => {
    const db = await open();
    const tx = db.transaction([BOARDS, IMAGES], mode);
    const committed = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error("没写进去"));
    });
    committed.catch(() => {});
    let result: T;
    try {
      result = await work(tx.objectStore(BOARDS), tx.objectStore(IMAGES));
    } catch (error) {
      try { tx.abort(); } catch { /* 已经断了 */ }
      throw error;
    }
    await committed;
    return result;
  };
  const read = async (boards: IDBObjectStore, images: IDBObjectStore, book: string): Promise<SavedBoard | null> => {
    const [row, rows] = await Promise.all([
      done(boards.get(book) as IDBRequest<BoardRow | undefined>),
      done(images.index("book").getAll(book) as IDBRequest<ImageRow[]>),
    ]);
    if (!row) return null;
    return {
      revision: row.revision,
      doc: {
        elements: row.elements,
        lessons: row.lessons,
        view: row.view,
        images: Object.fromEntries(rows.map(({ id, mimeType, dataURL }) => [id, { mimeType, dataURL }])),
      },
    };
  };
  return {
    load: (book) => within("readonly", (boards, images) => read(boards, images, book)),
    revision: (book) => within("readonly", async (boards) => (await done(boards.get(book) as IDBRequest<BoardRow | undefined>))?.revision ?? 0),
    save: (book, doc, base) => within("readwrite", async (boards, images) => {
      const current = (await done(boards.get(book) as IDBRequest<BoardRow | undefined>))?.revision ?? 0;
      const theirs = current > base ? await read(boards, images, book) : null;
      const next = theirs ? mergeBoards(doc, theirs.doc) : doc;
      const revision = current + 1;
      const row: BoardRow = { book, revision, savedAt: Date.now(), elements: next.elements, lessons: next.lessons, view: next.view };
      boards.put(row);
      // 截图单独存：存过的不再写一遍，板上没了的删掉。
      const kept = new Set((await done(images.index("book").getAllKeys(book)) as Array<[string, string]>).map(([, id]) => id));
      for (const [id, image] of Object.entries(next.images)) if (!kept.delete(id)) images.put({ book, id, ...image } satisfies ImageRow);
      for (const id of kept) images.delete([book, id]);
      return { revision, merged: theirs ? next : null };
    }),
  };
}

// 白板存哪儿：一个端口，现在是本机 IndexedDB，以后要换成后端就另写一份 BoardStore。
import { mergeBoards } from "./board-doc.js";
const DB_NAME = "retainpdf-board";
const BOARDS = "boards";
const IMAGES = "images";
function done(request) {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}
/** 给用户看的原因。 */
export function storageProblem(error) {
    const name = error?.name;
    if (name === "QuotaExceededError")
        return "这台机器给网页存东西的地方满了";
    const message = error instanceof Error ? error.message : `${error ?? ""}`;
    return message.trim() || "浏览器没说原因";
}
export function createIndexedDbBoardStore(factory = globalThis.indexedDB) {
    let opening = null;
    const open = () => {
        opening ??= new Promise((resolve, reject) => {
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
    const within = async (mode, work) => {
        const db = await open();
        const tx = db.transaction([BOARDS, IMAGES], mode);
        const committed = new Promise((resolve, reject) => {
            tx.oncomplete = () => resolve();
            tx.onabort = () => reject(tx.error ?? new Error("没写进去"));
        });
        committed.catch(() => { });
        let result;
        try {
            result = await work(tx.objectStore(BOARDS), tx.objectStore(IMAGES));
        }
        catch (error) {
            try {
                tx.abort();
            }
            catch { /* 已经断了 */ }
            throw error;
        }
        await committed;
        return result;
    };
    const read = async (boards, images, book) => {
        const [row, rows] = await Promise.all([
            done(boards.get(book)),
            done(images.index("book").getAll(book)),
        ]);
        if (!row)
            return null;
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
        revision: (book) => within("readonly", async (boards) => (await done(boards.get(book)))?.revision ?? 0),
        save: (book, doc, base) => within("readwrite", async (boards, images) => {
            const current = (await done(boards.get(book)))?.revision ?? 0;
            const theirs = current > base ? await read(boards, images, book) : null;
            const next = theirs ? mergeBoards(doc, theirs.doc) : doc;
            const revision = current + 1;
            const row = { book, revision, savedAt: Date.now(), elements: next.elements, lessons: next.lessons, view: next.view };
            boards.put(row);
            // 截图单独存：存过的不再写一遍，板上没了的删掉。
            const kept = new Set((await done(images.index("book").getAllKeys(book))).map(([, id]) => id));
            for (const [id, image] of Object.entries(next.images))
                if (!kept.delete(id))
                    images.put({ book, id, ...image });
            for (const id of kept)
                images.delete([book, id]);
            return { revision, merged: theirs ? next : null };
        }),
    };
}

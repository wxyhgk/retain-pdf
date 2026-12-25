import { storageProblem } from "./board-store.js";
const DELAY_MS = 500;
/** 每本书还没写完的那一次：关了面板马上又开，要等它写完再读。 */
const writing = new Map();
/** 关面板时没存上的：留在内存里，再打开时接着用、接着存。 */
const unsaved = new Map();
export async function openBoard(store, book) {
    await writing.get(book);
    const left = unsaved.get(book);
    if (left)
        return { doc: left.doc, revision: left.base, dirty: true };
    const saved = await store.load(book);
    return { revision: saved?.revision ?? 0, doc: saved?.doc ?? { elements: [], images: {}, lessons: [], view: null }, dirty: false };
}
export function createBoardSaver({ store, book, base, read, onProblem, onMerged, delayMs = DELAY_MS }) {
    let revision = base;
    let dirty = false;
    let timer;
    let running = null;
    const run = async () => {
        while (dirty) {
            dirty = false;
            const doc = read();
            try {
                const saved = await store.save(book, doc, revision);
                revision = saved.revision;
                unsaved.delete(book);
                onProblem("");
                if (saved.merged)
                    onMerged(saved.merged);
            }
            catch (error) {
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
            if (!dirty)
                return Promise.resolve();
            const current = run().finally(() => {
                running = null;
                if (writing.get(book) === current)
                    writing.delete(book);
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

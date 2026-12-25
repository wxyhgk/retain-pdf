import type { BoardDoc } from "./board-doc.js";
import { type BoardStore, type SavedBoard } from "./board-store.js";
export declare function openBoard(store: BoardStore, book: string): Promise<SavedBoard & {
    dirty: boolean;
}>;
export type BoardSaver = {
    changed(): void;
    /** 马上存（没改过什么都不做）。 */
    flush(): Promise<void>;
    readonly dirty: boolean;
    readonly revision: number;
};
export declare function createBoardSaver({ store, book, base, read, onProblem, onMerged, delayMs }: {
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
}): BoardSaver;

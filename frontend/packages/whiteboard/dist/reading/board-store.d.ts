import { type BoardDoc } from "./board-doc.js";
export type SavedBoard = {
    revision: number;
    doc: BoardDoc;
};
export interface BoardStore {
    /** 没存过是 null。 */
    load(book: string): Promise<SavedBoard | null>;
    /** base：这边是从第几版改起的。库里已经是更新的一版（另一个窗口存过）就合起来存，merged 是合好的那份。 */
    save(book: string, doc: BoardDoc, base: number): Promise<{
        revision: number;
        merged: BoardDoc | null;
    }>;
    /** 库里现在第几版（切回这个窗口时看要不要重读）；没存过是 0。 */
    revision(book: string): Promise<number>;
}
/** 给用户看的原因。 */
export declare function storageProblem(error: unknown): string;
export declare function createIndexedDbBoardStore(factory?: IDBFactory | undefined): BoardStore;

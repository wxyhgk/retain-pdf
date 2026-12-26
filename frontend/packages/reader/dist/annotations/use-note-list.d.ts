import type { ReaderMarginEntry } from "../extensions/types.js";
import { type RulerEntry } from "../shared/content/reader-ruler.js";
export type NoteList = {
    entries: readonly RulerEntry[];
    /** 页边的那几条（问过的、做过的题展开以后的样子在这里）。 */
    margin: ReadonlyMap<string, ReaderMarginEntry>;
    /** 每条在页边是几号；只涂了黄的没有。 */
    numbers: ReadonlyMap<string, number>;
};
export declare function useNoteList(): NoteList;
/** 点了单子里、尺子上的一条：翻到那一处，那一条打开着。 */
export declare function useOpenNote(): (entry: RulerEntry) => void;
//# sourceMappingURL=use-note-list.d.ts.map
import type { BoardLesson, SourceRef } from "@retainpdf/whiteboard/reading";
export type { SourceRef } from "@retainpdf/whiteboard/reading";
export type BoardDrop = {
    kind: "quote";
    text: string;
    source: SourceRef;
}
/** picture：公式排不出来时退回截图。 */
 | {
    kind: "formula";
    tex: string;
    source: SourceRef;
    picture: () => Promise<Blob>;
} | {
    kind: "picture";
    source: SourceRef;
    picture: () => Promise<Blob>;
} | {
    kind: "teach";
    text: string;
    source: SourceRef;
} | {
    kind: "lesson";
    lesson: BoardLesson;
};
export type BoardInbox = {
    put(drop: BoardDrop): void;
    /** 白板好了：等着的先给它，之后来一样给一样；返回「不收了」。 */
    take(taker: (drop: BoardDrop) => void): () => void;
};
export declare function createBoardInbox(): BoardInbox;
//# sourceMappingURL=board-inbox.d.ts.map
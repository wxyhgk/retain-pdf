// 要放上白板的东西先进这个筐：白板还没打开、还在加载时等着，好了按顺序拿走。一本书一个。
import type { BoardLesson, SourceRef } from "@retainpdf/whiteboard/reading";

export type { SourceRef } from "@retainpdf/whiteboard/reading";

export type BoardDrop =
  | { kind: "quote"; text: string; source: SourceRef }
  /** picture：公式排不出来时退回截图。 */
  | { kind: "formula"; tex: string; source: SourceRef; picture: () => Promise<Blob> }
  | { kind: "picture"; source: SourceRef; picture: () => Promise<Blob> }
  | { kind: "teach"; text: string; source: SourceRef }
  | { kind: "lesson"; lesson: BoardLesson };

export type BoardInbox = {
  put(drop: BoardDrop): void;
  /** 白板好了：等着的先给它，之后来一样给一样；返回「不收了」。 */
  take(taker: (drop: BoardDrop) => void): () => void;
};

export function createBoardInbox(): BoardInbox {
  let waiting: BoardDrop[] = [];
  let current: ((drop: BoardDrop) => void) | null = null;
  return {
    put(drop) {
      if (current) current(drop);
      else waiting.push(drop);
    },
    take(taker) {
      current = taker;
      const ready = waiting;
      waiting = [];
      ready.forEach(taker);
      return () => {
        if (current === taker) current = null;
      };
    },
  };
}

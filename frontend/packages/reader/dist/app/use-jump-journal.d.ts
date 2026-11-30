import type { ReaderPaneId } from "../pdf/reader-dom-contract.js";
import type { JumpPlace, JumpSource } from "../shared/types/reader-jump.js";
import type { PageScrollProgress } from "../shared/types/reader-scroll.js";
export type { JumpPlace, JumpSource };
/** 上一跳之后这么久之内又跳，算同一次出门（毫秒）。 */
export declare const JUMP_CHAIN_MS = 1500;
export type JumpHistory = {
    back: JumpPlace[];
    forward: JumpPlace[];
    visited: JumpPlace[];
};
export declare const EMPTY_JUMP_HISTORY: JumpHistory;
/** 「去过」：同一页只留最新的一条，新的在前。 */
export declare function addVisited(visited: readonly JumpPlace[], place: JumpPlace): JumpPlace[];
/** 跳之前：记下读到的地方（连跳时不记，回去回到出门前）。 */
export declare function recordDeparture(history: JumpHistory, here: JumpPlace, chained: boolean): JumpHistory;
/** 后退 / 前进一步：返回要去的地方和新的栈；那边是空的返回 null。 */
export declare function stepJumpHistory(history: JumpHistory, here: JumpPlace, direction: "back" | "forward"): {
    to: JumpPlace;
    history: JumpHistory;
} | null;
export declare function useJumpJournal({ shellEl, pane, resetKey }: {
    shellEl: HTMLElement | null;
    pane: ReaderPaneId;
    resetKey: string;
}): {
    history: JumpHistory;
    mark: (source: JumpSource) => void;
    wrap: <Args extends unknown[]>(source: JumpSource, jump: (...args: Args) => void) => (...args: Args) => void;
    step: (direction: "back" | "forward") => boolean;
    here: () => PageScrollProgress | null;
    restore: (place: PageScrollProgress) => boolean;
    pause: () => () => void;
};
export type JumpJournal = ReturnType<typeof useJumpJournal>;
//# sourceMappingURL=use-jump-journal.d.ts.map
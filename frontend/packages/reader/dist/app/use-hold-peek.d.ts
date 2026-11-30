import { type ReactElement } from "react";
import type { JumpJournal } from "./use-jump-journal.js";
/** 按下多久算按住（毫秒）。 */
export declare const HOLD_PEEK_MS = 250;
/** 能按住看一眼的东西：自己标了 data-reader-peek 的，加上书里的引用和提问窗里的页码、出处角标。 */
export declare const PEEK_SELECTOR = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
export declare function useHoldPeek(journal: Pick<JumpJournal, "here" | "restore" | "pause">): {
    peekingFrom: number | null;
};
/** 按住时书页上方的一行：松手回到第几页。 */
export declare function ReaderPeekHint({ page }: {
    page: number | null;
}): ReactElement | null;
//# sourceMappingURL=use-hold-peek.d.ts.map
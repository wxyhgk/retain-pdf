import type { AskContext, AskTurnRecord } from "@retainpdf/ask";
import type { AskMarginPlace, AskProgress } from "@retainpdf/ask/window";
import type { AskConversationMessageRecord } from "@retainpdf/api/ai";
import type { ReaderAskAnchor } from "../contracts/ask.js";
import type { PageRect } from "../pdf/selection-bands.js";
import { type MarginView } from "./margin-room.js";
import type { AskMark } from "./use-ask-marks.js";
export declare const LIVE_KEY = "ask:live";
export type LiveAsk = {
    serial: number;
    anchor: ReaderAskAnchor;
    /** 问的是这一页上的哪几行。 */
    rects: readonly PageRect[];
    /** 接着问：以前在这一处问过的，写在前面。 */
    before: readonly AskMark[];
    /** 已经存进库里的（同一处的旁注先不另画）。 */
    stored: readonly string[];
    /** 问出去了没有；问了、还没存好。 */
    asked: boolean;
    unsaved: boolean;
};
type Conversation = {
    visible: boolean;
    view: {
        conversation: {
            kind?: string;
        } | null;
    };
    openMain: () => Promise<void>;
    close: () => void;
    setPending: (anchor: ReaderAskAnchor | null) => void;
};
export declare function useAskPlace({ ask, view, open, setOpen, resetKey, activePanel }: {
    ask: Conversation;
    view: MarginView;
    /** 页边开着的是哪一条（annotations-state 的 margin）。 */
    open: string | null;
    setOpen: (key: string | null) => void;
    resetKey: string;
    activePanel: string | null;
}): {
    live: LiveAsk;
    mark: string;
    margin: AskMarginPlace;
    progress: AskProgress;
    setProgress: import("react").Dispatch<import("react").SetStateAction<AskProgress>>;
    setHost: import("react").Dispatch<import("react").SetStateAction<HTMLElement>>;
    docked: boolean;
    opened: boolean;
    start: (anchor: ReaderAskAnchor, rects: readonly PageRect[], before?: readonly AskMark[]) => ((next: ReaderAskAnchor) => void) | null;
    openDock: () => Promise<void>;
    expand: () => void;
    closeDock: () => void;
    collapse: () => void;
    onAsked: (context: AskContext) => void;
    onStored: (records: readonly AskConversationMessageRecord[], turn: Pick<AskTurnRecord, "context"> | undefined) => ReaderAskAnchor["point"];
};
export type AskPlace = ReturnType<typeof useAskPlace>;
export {};
//# sourceMappingURL=use-ask-place.d.ts.map
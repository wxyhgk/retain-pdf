import type { AskLiveSettled, AskMessage, AskTurnRecord } from "@retainpdf/ask";
import type { AskCompactionPointView, AskConversationMessageRecord, AskConversationRecord } from "@retainpdf/api/ai";
import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";
import { type AskBook } from "./conversation-messages.js";
/** 一问除了第一处，最多再带几处。 */
export declare const MAX_EXTRAS = 2;
export type AskConversationView = {
    conversation: AskConversationRecord | null;
    /** 主对话（副对话时是它的主对话，面包屑用）。 */
    main: AskConversationRecord | null;
    records: AskConversationMessageRecord[];
    compactions: Pick<AskCompactionPointView, "covers_to_seq">[];
    hasMore: boolean;
    /** 窗口重开的键（换对话、取了更早的）。 */
    key: string;
    initial: AskMessage[];
};
export declare function useAskConversation({ port, book, onAppended, onSuperseded }: {
    port: ReaderAskPort | null;
    book: AskBook;
    /** 一轮存好了（没答成的也算）。 */
    onAppended?: (records: AskConversationMessageRecord[], turn: Pick<AskTurnRecord, "context">) => void;
    /** 这几条作废了（改了一问、重新回答）。 */
    onSuperseded?: (messageIds: readonly string[]) => void;
}): {
    visible: boolean;
    view: AskConversationView;
    loading: boolean;
    error: string;
    pending: ReaderAskAnchor;
    compacted: number;
    setPending: (anchor: ReaderAskAnchor | null) => void;
    extras: readonly ReaderAskAnchor[];
    addExtra: (anchor: ReaderAskAnchor) => void;
    closingSide: "busy" | "failed" | "idle";
    notices: ReadonlyMap<string, readonly import("@retainpdf/ask").AskMemoryNotice[]>;
    persistent: boolean;
    openMain: () => Promise<void>;
    ask: (anchor: ReaderAskAnchor) => void;
    close: () => void;
    loadEarlier: () => Promise<void>;
    locate: (storedId: string) => Promise<string | null>;
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: (windowId: string | undefined) => string | null;
    onTurn: (turn: AskTurnRecord) => void;
    /** 后端托管的会话才有的三样（不用 onTurn）。 */
    live: {
        onSettled: (turn: AskLiveSettled) => Promise<void>;
        onStale: () => any;
        onCompactionDue: () => void;
    };
    rewrite: (windowId: string) => Promise<import("@retainpdf/contracts/ask-conversations").AskSelectionRecord>;
    fork: (message: {
        id?: string;
        text: string;
    }) => Promise<void>;
    openSide: (sideId: string) => Promise<void>;
    backToMain: () => Promise<void>;
    closeSide: () => Promise<void>;
    archiveMain: () => Promise<void>;
    listArchived: () => Promise<any[] | AskConversationRecord[]>;
    viewArchived: (record: AskConversationRecord) => Promise<void>;
    forgetMemory: (memoryId: string) => Promise<void>;
};
//# sourceMappingURL=use-ask-conversation.d.ts.map
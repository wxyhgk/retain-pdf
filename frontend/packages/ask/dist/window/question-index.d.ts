import { type ReactElement, type RefObject } from "react";
import type { AskMessageContext } from "../contract.js";
type ThreadMessage = {
    id: string;
    role: string;
    content: readonly {
        type: string;
        text?: string;
    }[];
    metadata?: {
        custom?: unknown;
    };
};
type ThreadLike = {
    getState: () => {
        messages: readonly ThreadMessage[];
    };
    subscribe: (listener: () => void) => () => void;
};
export type AskIndexEntry = {
    id: string;
    n: number;
    text: string;
    where: string;
};
/** 一问一行：问题的第一行（太长截断），在哪儿问的（出处标签的页码那段）。只有图没有字的写「（图）」。 */
export declare function questionIndex(messages: readonly ThreadMessage[], contexts?: ReadonlyMap<string, AskMessageContext | null>, limit?: number): AskIndexEntry[];
type IndexProps = {
    thread: ThreadLike;
    root: RefObject<HTMLElement | null>;
    contexts: ReadonlyMap<string, AskMessageContext | null>;
    earlier?: {
        loading: boolean;
        load: () => void;
    } | null;
};
export declare function AskQuestionIndex(props: IndexProps): ReactElement;
export {};

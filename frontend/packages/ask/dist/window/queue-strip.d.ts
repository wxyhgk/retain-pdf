import { type ReactElement } from "react";
import type { LiveQueueRow } from "../live/queue.js";
export type AskQueue = {
    rows: readonly LiveQueueRow[];
    /** 停住了：等用户说接着发。 */
    paused: boolean;
    /** 返回还没问出去的那句；刚好问出去了是 null。 */
    withdraw: (id: string) => Promise<string | null>;
    /** 没排上的那一问再发。 */
    retry: (row: LiveQueueRow) => void;
    resume: () => void;
};
export declare const AskQueueContext: import("react").Context<AskQueue>;
export declare function QueueStrip(): ReactElement | null;

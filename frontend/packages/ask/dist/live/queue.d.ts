import type { LiveEntry } from "./chat.js";
import type { LiveSnapshot } from "./types.js";
export type LiveQueueRow = {
    /** 幂等号：撤回、再发都认它。 */
    id: string;
    text: string;
    /** 没排上的写原因；排着的是空的。 */
    error: string;
    /** 后端收下了，能撤回。 */
    placed: boolean;
};
/** 还没轮到它：排着的、在去排队的路上的。 */
export declare const isQueued: (entry: LiveEntry) => boolean;
/** 列在输入框上面、不画进对话的。没排上的那条，等正在答的答完再画进对话（插在写着的回答后面会很乱）。 */
export declare function besideThread(entries: readonly LiveEntry[]): (entry: LiveEntry) => boolean;
/** 后端排着的（别的窗口问的也在）照它的先后，再是还没排进去的。 */
export declare function queueRows(entries: readonly LiveEntry[], snapshot: LiveSnapshot | null): LiveQueueRow[];
/** 后端的队列里有哪几条是这里发的：记下来排进去过。 */
export declare function markPlaced(entries: readonly LiveEntry[], queue: LiveSnapshot["queue"]): readonly LiveEntry[];

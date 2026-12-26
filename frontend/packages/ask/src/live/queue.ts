// 排着的几问（2026-12-26，不认识 React）：正在答时又问的，由后端排队，答完自动发下一问；停掉、没答成以后队列停住，等用户说接着发还是撤回。
// 排着的不画进对话里，列在输入框上面；轮到它了（turn_started）才成为对话里的一轮。纯函数。
import type { LiveEntry, LiveSent } from "./chat.js";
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

const answeringTurn = (entry: LiveEntry): boolean => entry.kind === "turn" && entry.turn.status === "streaming" && !entry.lost;

/** 还没轮到它：排着的、在去排队的路上的。 */
export const isQueued = (entry: LiveEntry): boolean => entry.kind === "sent" && (entry.state === "queued" || (entry.state === "sending" && entry.behind));

/** 列在输入框上面、不画进对话的。没排上的那条，等正在答的答完再画进对话（插在写着的回答后面会很乱）。 */
export function besideThread(entries: readonly LiveEntry[]): (entry: LiveEntry) => boolean {
  const answering = entries.some(answeringTurn);
  return (entry) => isQueued(entry) || (answering && entry.kind === "sent" && entry.state === "failed" && entry.behind);
}

/** 后端排着的（别的窗口问的也在）照它的先后，再是还没排进去的。 */
export function queueRows(entries: readonly LiveEntry[], snapshot: LiveSnapshot | null): LiveQueueRow[] {
  const queue = snapshot?.state === "closed" ? [] : snapshot?.queue ?? [];
  const known = new Set(queue.map(({ client_message_id: id }) => id));
  const beside = besideThread(entries);
  return [
    ...queue.map(({ client_message_id: id, text }) => ({ id, text, error: "", placed: true })),
    // 排进去过、现在队列里没有的：轮到它了，或者别的窗口撤回了，不再列。
    ...entries.flatMap((entry) => (entry.kind === "sent" && beside(entry) && !entry.placed && !known.has(entry.prompt.clientId)
      ? [{ id: entry.prompt.clientId, text: entry.prompt.text, error: entry.state === "failed" ? entry.error : "", placed: false }]
      : [])),
  ];
}

/** 后端的队列里有哪几条是这里发的：记下来排进去过。 */
export function markPlaced(entries: readonly LiveEntry[], queue: LiveSnapshot["queue"]): readonly LiveEntry[] {
  const ids = new Set(queue.map(({ client_message_id: id }) => id));
  const fresh = (entry: LiveEntry): entry is LiveSent => entry.kind === "sent" && !entry.placed && ids.has(entry.prompt.clientId);
  return entries.some(fresh) ? entries.map((entry) => (fresh(entry) ? { ...entry, placed: true, accepted: true, state: "queued" as const } : entry)) : entries;
}

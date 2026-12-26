const answeringTurn = (entry) => entry.kind === "turn" && entry.turn.status === "streaming" && !entry.lost;
/** 还没轮到它：排着的、在去排队的路上的。 */
export const isQueued = (entry) => entry.kind === "sent" && (entry.state === "queued" || (entry.state === "sending" && entry.behind));
/** 列在输入框上面、不画进对话的。没排上的那条，等正在答的答完再画进对话（插在写着的回答后面会很乱）。 */
export function besideThread(entries) {
    const answering = entries.some(answeringTurn);
    return (entry) => isQueued(entry) || (answering && entry.kind === "sent" && entry.state === "failed" && entry.behind);
}
/** 后端排着的（别的窗口问的也在）照它的先后，再是还没排进去的。 */
export function queueRows(entries, snapshot) {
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
export function markPlaced(entries, queue) {
    const ids = new Set(queue.map(({ client_message_id: id }) => id));
    const fresh = (entry) => entry.kind === "sent" && !entry.placed && ids.has(entry.prompt.clientId);
    return entries.some(fresh) ? entries.map((entry) => (fresh(entry) ? { ...entry, placed: true, accepted: true, state: "queued" } : entry)) : entries;
}

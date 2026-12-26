import { editsOf, emptyTurn, memoryFromMeta } from "../acp/parts.js";
export const millis = (at) => {
    const value = at ? Date.parse(at) : Number.NaN;
    return Number.isFinite(value) ? value : undefined;
};
function timing(startedAt, endedAt) {
    const from = millis(startedAt);
    const to = millis(endedAt);
    return from === undefined ? {} : { timing: { startedAt: from, ...(to === undefined ? {} : { completedAt: to }) } };
}
export function blockPart(block) {
    switch (block.type) {
        case "text": return { type: "text", text: block.text };
        case "thought": return { type: "reasoning", text: block.text, ...timing(block.started_at, block.ended_at) };
        case "tool_call": {
            const args = (block.input && typeof block.input === "object" ? block.input : {});
            const memory = memoryFromMeta({ retainpdf: { memory: block.memory } });
            const diffs = editsOf(block.content.flatMap((item) => (item.type === "diff" ? [{ type: "diff", path: item.path, oldText: item.old_text, newText: item.new_text }] : [])));
            return {
                type: "tool-call",
                ...timing(block.started_at, block.ended_at),
                toolCallId: block.tool_call_id,
                toolName: block.name || block.kind || "tool",
                args,
                argsText: JSON.stringify(args),
                result: block.output ?? undefined,
                isError: block.status === "failed",
                artifact: {
                    title: block.title || block.name || "工具",
                    kind: block.kind || "other",
                    status: block.status,
                    locations: block.locations.map(({ path, line }) => (line == null ? path : `${path}:${line}`)),
                    output: block.content.map((item) => (item.type === "text" ? item.text : `改了 ${item.path}`)).filter(Boolean).join("\n"),
                    ...(memory ? { memory } : {}),
                    ...(diffs.length ? { diffs } : {}),
                },
            };
        }
        case "plan": return { type: "data", name: "plan", data: { entries: block.entries } };
        case "subagent": return { type: "data", name: "subagent", data: { id: block.id, title: block.title || "子 agent", description: block.description, state: block.state } };
    }
}
/** 正在长的只有最后一两块：没变的块照用上一次的那份，画的那一层不用重画。 */
const cache = new WeakMap();
export function blockParts(blocks) {
    return blocks.flatMap((block) => {
        let part = cache.get(block);
        if (!part) {
            part = blockPart(block);
            // 以后加的块类型认不出来：跳过。
            if (!part)
                return [];
            cache.set(block, part);
        }
        return [part];
    });
}
export const emptyTally = (partial) => ({ firstAt: null, lastAt: null, chars: 0, chunks: 0, partial });
export function countText(tally, text, at) {
    const now = millis(at) ?? null;
    return text ? { ...tally, firstAt: tally.firstAt ?? now, lastAt: now, chars: tally.chars + text.length, chunks: tally.chunks + 1 } : tally;
}
/** 回答底下那一行用量要的。 */
export function liveTurnFooter(turn, parts, tally) {
    const usage = turn.usage;
    const startedAt = millis(turn.started_at) ?? 0;
    const endedAt = millis(turn.finished_at);
    return {
        turn: {
            ...emptyTurn(startedAt),
            parts,
            usage,
            firstTokenAt: usage.firstTokenMs === undefined ? tally.firstAt : startedAt + usage.firstTokenMs,
            lastTokenAt: tally.lastAt,
            chars: tally.chars,
            chunks: tally.partial ? 0 : tally.chunks,
        },
        ...(endedAt === undefined ? {} : { endedAt }),
    };
}
/** agent 自己报的错（常是英文）前面先说一句该怎么办；后端说的（起不来、退出了、不收图……）本来就是一句中文，照原样写。 */
const HINTS = {
    auth_required: "这个 agent 还没登录，登录以后再问一次",
    auth_expired: "这个 agent 的登录过期了，或者密钥失效了",
    billing: "余额不够，或者额度用完了",
    rate_limited: "模型那边太忙，等一会儿再问",
    context_overflow: "前文太长，超过了模型的上限",
    resume_failed: "接不上之前的会话",
};
/** 没答完的一句话；答完的、用户自己停的是空的。 */
export function failureText(status, error) {
    if (status !== "failed" && status !== "interrupted")
        return "";
    const message = error?.message.trim() || (status === "interrupted" ? "后端停了，没答完" : "没答成");
    const hint = HINTS[error?.reason ?? ""];
    return hint ? `${hint}（${message}）` : message;
}
/** 用户自己停掉的：半截话看着像答完了，说一声。 */
export function stoppedText(status, said) {
    return status === "cancelled" ? [said ? "停掉了，只答到这儿" : "停掉了，没有回答"] : [];
}
/** 状态 → assistant-ui 的消息状态。 */
export function answerStatus(status, stopReason, error) {
    switch (status) {
        case "streaming": return { type: "running" };
        case "cancelled": return { type: "incomplete", reason: "cancelled" };
        case "failed":
        case "interrupted": return { type: "incomplete", reason: "error", error: failureText(status, error) };
        case "complete": return stopReason === "max_tokens" ? { type: "incomplete", reason: "length" } : { type: "complete", reason: "stop" };
    }
}

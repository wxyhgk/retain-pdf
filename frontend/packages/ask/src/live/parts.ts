// 后端的内容块 → 提问窗画的各部分（和 ACP 那条路的 parts.ts 出来的一样，画的那一层不用分是哪来的）；没答成的写成一句话。纯函数。
import type { ToolCallContent } from "@agentclientprotocol/sdk";

import { editsOf, emptyTurn, memoryFromMeta, type AskPart, type AskTiming, type AskTurn, type AskUsage } from "../acp/parts.js";
import type { LiveBlock, LiveFailure, LiveStatus, LiveTurn } from "./types.js";

export const millis = (at: string | null | undefined): number | undefined => {
  const value = at ? Date.parse(at) : Number.NaN;
  return Number.isFinite(value) ? value : undefined;
};

function timing(startedAt: string, endedAt: string | null): { timing?: AskTiming } {
  const from = millis(startedAt);
  const to = millis(endedAt);
  return from === undefined ? {} : { timing: { startedAt: from, ...(to === undefined ? {} : { completedAt: to }) } };
}

export function blockPart(block: LiveBlock): AskPart {
  switch (block.type) {
    case "text": return { type: "text", text: block.text };
    case "thought": return { type: "reasoning", text: block.text, ...timing(block.started_at, block.ended_at) };
    case "tool_call": {
      const args = (block.input && typeof block.input === "object" ? block.input : {}) as Record<string, unknown>;
      const memory = memoryFromMeta({ retainpdf: { memory: block.memory } });
      const diffs = editsOf(block.content.flatMap((item) => (item.type === "diff" ? [{ type: "diff", path: item.path, oldText: item.old_text, newText: item.new_text } as ToolCallContent] : [])));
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
    case "plan": return { type: "data", name: "plan", data: { entries: block.entries as never } };
    case "subagent": return { type: "data", name: "subagent", data: { id: block.id, title: block.title || "子 agent", description: block.description, state: block.state } };
  }
}

/** 正在长的只有最后一两块：没变的块照用上一次的那份，画的那一层不用重画。 */
const cache = new WeakMap<LiveBlock, AskPart>();

export function blockParts(blocks: readonly LiveBlock[]): AskPart[] {
  return blocks.flatMap((block) => {
    let part = cache.get(block);
    if (!part) {
      part = blockPart(block);
      // 以后加的块类型认不出来：跳过。
      if (!part) return [];
      cache.set(block, part);
    }
    return [part];
  });
}

/** 这个窗口亲眼看着它写的字：算出字速度。半路接上的（partial）算不准，不写。 */
export type LiveTally = { firstAt: number | null; lastAt: number | null; chars: number; chunks: number; partial: boolean };

export const emptyTally = (partial: boolean): LiveTally => ({ firstAt: null, lastAt: null, chars: 0, chunks: 0, partial });

export function countText(tally: LiveTally, text: string, at: string): LiveTally {
  const now = millis(at) ?? null;
  return text ? { ...tally, firstAt: tally.firstAt ?? now, lastAt: now, chars: tally.chars + text.length, chunks: tally.chunks + 1 } : tally;
}

/** 回答底下那一行用量要的。 */
export function liveTurnFooter(turn: LiveTurn, parts: AskPart[], tally: LiveTally): { turn: AskTurn; endedAt?: number } {
  const usage = turn.usage as AskUsage & { firstTokenMs?: number };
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
const HINTS: Record<string, string> = {
  auth_required: "这个 agent 还没登录，登录以后再问一次",
  auth_expired: "这个 agent 的登录过期了，或者密钥失效了",
  billing: "余额不够，或者额度用完了",
  rate_limited: "模型那边太忙，等一会儿再问",
  context_overflow: "前文太长，超过了模型的上限",
  resume_failed: "接不上之前的会话",
};

/** 没答完的一句话；答完的、用户自己停的是空的。 */
export function failureText(status: LiveStatus, error: LiveFailure | null | undefined): string {
  if (status !== "failed" && status !== "interrupted") return "";
  const message = error?.message.trim() || (status === "interrupted" ? "后端停了，没答完" : "没答成");
  const hint = HINTS[error?.reason ?? ""];
  return hint ? `${hint}（${message}）` : message;
}

/** 用户自己停掉的：半截话看着像答完了，说一声。 */
export function stoppedText(status: LiveStatus, said: boolean): string {
  return status === "cancelled" ? (said ? "停掉了，只答到这儿" : "停掉了，没有回答") : "";
}

/** 状态 → assistant-ui 的消息状态。 */
export function answerStatus(status: LiveStatus, stopReason: string | null | undefined, error: LiveFailure | null | undefined) {
  switch (status) {
    case "streaming": return { type: "running" as const };
    case "cancelled": return { type: "incomplete" as const, reason: "cancelled" as const };
    case "failed":
    case "interrupted": return { type: "incomplete" as const, reason: "error" as const, error: failureText(status, error) };
    case "complete": return stopReason === "max_tokens" ? { type: "incomplete" as const, reason: "length" as const } : { type: "complete" as const, reason: "stop" as const };
  }
}

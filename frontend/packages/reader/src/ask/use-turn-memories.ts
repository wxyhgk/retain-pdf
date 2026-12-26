// 一轮答完记下了什么（2026-12-26 从 use-ask-conversation.ts 拆出来）：agent 在工具卡片里报了的由提问窗自己画；
// 没报的（RetainPDF + pi）按对话和这一轮开始的时间查新记的，画在那条回答下面。
import { useCallback, useRef, useState } from "react";
import type { AskMemoryNotice, AskTurnRecord } from "@retainpdf/ask";

import type { ReaderAskMemoriesPort } from "../contracts/ask.js";
import { laterMemories, memoriesSince } from "./conversation-messages.js";

export function useTurnMemories(memories: ReaderAskMemoriesPort | null) {
  /** 查到的「已记住」，按回答在窗口里的消息编号。 */
  const [notices, setNotices] = useState<ReadonlyMap<string, readonly AskMemoryNotice[]>>(() => new Map());
  const seen = useRef(new Set<string>());

  const turnMemories = useCallback(async (conversationId: string, { memoryIds, startedAt, answerId }: Pick<AskTurnRecord, "memoryIds" | "startedAt" | "answerId">): Promise<string[]> => {
    for (const id of memoryIds) seen.current.add(id);
    if (memoryIds.length || !memories || !startedAt) return memoryIds;
    const found = laterMemories(
      await memories.list({ source_conversation_id: conversationId, created_after: memoriesSince(startedAt) }).catch(() => []),
      seen.current,
    );
    for (const memory of found) seen.current.add(memory.id);
    if (found.length && answerId) setNotices((current) => new Map(current).set(answerId, found));
    return found.map((memory) => memory.id);
  }, [memories]);

  return { notices, turnMemories, clearNotices: useCallback(() => setNotices(new Map()), []) };
}

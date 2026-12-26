// 这本书上问过的地方，写在页边（AskMargin.tsx；2026-12-25 以前是左边白边的「?」）。
// - 主对话里属于这本书、有页码的问（GET /documents/{id}/ask-messages）。
// - 以前按书存的问答记录（2026-11-26 起只读）：照旧画，点了只读地看那一次。
// 位置：问的时候认出的那一块的上沿；认不出就画在页顶。

import { useCallback, useEffect, useRef, useState } from "react";
import type { AskConversationMessageRecord } from "@retainpdf/api/ai";

import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";
import { selectionAnchor } from "./conversation-messages.js";

/** 问过的一处：问的哪儿；以前按书存的有 threadId，主对话里的有 messageId 和它在库里的位置（取回答用）。 */
export type AskMark = { key: number; anchor: ReaderAskAnchor; threadId?: string; messageId?: string; title?: string; /** 什么时候问的（ISO）。 */ at?: string; stored?: { conversationId: string; seq: number } };

export type AskPointOf = (itemId: string | null, pane: "source" | "translated", page: number) => { x: number; y: number } | null;

/** 主对话里的一问 → 页边的一条；没有页码的不画。 */
export function recordMark(record: AskConversationMessageRecord, key: number, pointOf: AskPointOf): AskMark | null {
  const selection = record.selection;
  const page = record.page ?? selection?.page ?? 0;
  if (record.role !== "user" || !page) return null;
  const pane = (record.pane ?? selection?.pane) === "source" ? "source" : "translated";
  const itemId = selection?.item_ids?.[0] ?? null;
  const anchor: ReaderAskAnchor = selectionAnchor({ item_ids: [], ...selection, page, pane }, pointOf(itemId, pane, page));
  return { key, anchor, messageId: record.message_id, title: record.text, at: record.created_at, stored: { conversationId: record.conversation_id, seq: record.seq } };
}

export function useAskMarks({ port, documentId, resetKey, pointOf }: { port: ReaderAskPort | null; documentId: string; resetKey: string; pointOf: AskPointOf }) {
  const [marks, setMarks] = useState<AskMark[]>([]);
  const keyRef = useRef(0);
  const pointRef = useRef(pointOf);
  pointRef.current = pointOf;
  const nextKey = () => {
    keyRef.current += 1;
    return keyRef.current;
  };

  useEffect(() => {
    setMarks([]);
    if (!port || !documentId) return undefined;
    let cancelled = false;
    const add = (list: AskMark[]) => {
      if (!cancelled && list.length) setMarks((current) => [...current, ...list]);
    };
    // 读不到就不画，照样能问。
    port.threads?.list(documentId).then(
      (threads) => add(threads.map((thread) => ({ key: nextKey(), anchor: thread.anchor, threadId: thread.threadId, title: thread.title, at: thread.updatedAt }))),
      () => {},
    );
    port.conversations?.bookMessages(documentId).then(
      (records) => add(records.map((record) => recordMark(record, nextKey(), pointRef.current)).filter((mark): mark is AskMark => Boolean(mark))),
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [port, documentId, resetKey]);

  /** 刚追加的问：属于这本书、有页码的画上。point：问的时候写在哪一行，就留在哪一行（不给按那一块的上沿）。 */
  const addRecords = useCallback((records: readonly AskConversationMessageRecord[], point: ReaderAskAnchor["point"] = null) => {
    const fresh = records
      .filter((record) => !record.document_id || record.document_id === documentId)
      .map((record) => recordMark(record, nextKey(), pointRef.current))
      .filter((mark): mark is AskMark => Boolean(mark))
      .map((mark) => (point ? { ...mark, anchor: { ...mark.anchor, point } } : mark));
    if (fresh.length) setMarks((current) => [...current.filter((mark) => !fresh.some((next) => next.messageId === mark.messageId)), ...fresh]);
  }, [documentId]);

  const removeMark = useCallback((key: number) => setMarks((current) => current.filter((mark) => mark.key !== key)), []);

  /** 作废了的问（改了一问、重新回答）不再画。 */
  const removeMessages = useCallback((ids: readonly string[]) => setMarks((current) => (current.some(({ messageId }) => messageId && ids.includes(messageId)) ? current.filter(({ messageId }) => !messageId || !ids.includes(messageId)) : current)), []);

  return { marks, addRecords, removeMark, removeMessages };
}

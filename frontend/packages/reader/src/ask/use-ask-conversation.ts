// 阅读页的提问窗对着一个全局主对话（2026-11-26，docs/api/16-AI/02-主对话和记忆.md）：
// - 打开：取主对话、读最近一页消息；「看更早的」再往前取一页（窗口按新的 initialMessages 重开）。
// - 每答完一轮：问和答一起追加（带出处、幂等号、这一轮记下的记忆）；后端说该压了就让它压。
// - 下一问带的出处：右键「在这里提问 / 问这段」、书页上选字时更新，发出去以后清掉。
// - 宿主给了后端托管的会话（port.openLive，2026-12-26）：问和答由后端存，这里不追加，答完重读最近一页并进来，窗口不用重开。
// - 「深挖」开副对话（面包屑「主对话 › 标题」），「结束」让后端写结论卡片回到主对话；卡片上能「看副对话」。
// 宿主没给 conversations 端口（演示模式、局域网共享）：只记在这次打开里。

import { useCallback, useEffect, useRef, useState } from "react";
import type { AskLiveSettled, AskMessage, AskTurnRecord } from "@retainpdf/ask";
import type { AskCompactionPointView, AskConversationMessageRecord, AskConversationRecord } from "@retainpdf/api/ai";

import type { ReaderAskAnchor, ReaderAskPort } from "../contracts/ask.js";
import { findForkSource, forkTitle, mergeRecords, recordsToMessages, turnToAppend, type AskBook } from "./conversation-messages.js";
import { useTurnMemories } from "./use-turn-memories.js";

const PAGE = 50;
/** 一问除了第一处，最多再带几处。 */
export const MAX_EXTRAS = 2;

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

const EMPTY: AskConversationView = { conversation: null, main: null, records: [], compactions: [], hasMore: false, key: "local", initial: [] };

function newClientId(): string {
  const random = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `c-${random}`;
}

function errorReason(error: unknown): string {
  const value = error as { reason?: string; details?: { reason?: string }; payload?: { error?: { details?: { reason?: string } } } } | null;
  return `${value?.reason || value?.details?.reason || value?.payload?.error?.details?.reason || (error instanceof Error ? error.message : "")}`;
}

export function useAskConversation({ port, book, onAppended, onSuperseded }: {
  port: ReaderAskPort | null;
  book: AskBook;
  /** 一轮存好了（没答成的也算）。 */
  onAppended?: (records: AskConversationMessageRecord[], turn: Pick<AskTurnRecord, "context">) => void;
  /** 这几条作废了（改了一问、重新回答）。 */
  onSuperseded?: (messageIds: readonly string[]) => void;
}) {
  const conversations = port?.conversations ?? null;
  /** 问和答由后端存。 */
  const hosted = Boolean(conversations && port?.openLive);
  const [visible, setVisible] = useState(false);
  const [view, setView] = useState<AskConversationView>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [closingSide, setClosingSide] = useState<"idle" | "busy" | "failed">("idle");
  const [pending, setPendingState] = useState<ReaderAskAnchor | null>(null);
  // 这次打开以来主对话压缩了几次（提问窗据此换新会话）。
  const [compacted, setCompacted] = useState(0);
  // 同一问另外带的几处（「再加一段」，最多再加两处）；换了、清了下一问的出处就跟着清掉。
  const [extras, setExtras] = useState<readonly ReaderAskAnchor[]>([]);
  const setPending = useCallback((anchor: ReaderAskAnchor | null) => {
    setPendingState(anchor);
    setExtras([]);
  }, []);
  const addExtra = useCallback((anchor: ReaderAskAnchor) => setExtras((current) => [...current, anchor].slice(-MAX_EXTRAS)), []);
  const { notices, turnMemories, clearNotices } = useTurnMemories(port?.memories ?? null);
  // 窗口里的消息编号 → 库里的编号（刚追加的；读回来的两边一样），改一问时认得改的是哪条。
  const storedIds = useRef(new Map<string, string>());
  const resolveId = (windowId: string | undefined): string | null => {
    if (!windowId) return null;
    const mapped = storedIds.current.get(windowId);
    if (mapped) return mapped;
    // 后端托管的会话：后端收下以后窗口里用的就是库里的编号，不用等重读回来。
    if (hosted) return windowId.startsWith("msg-") ? windowId : null;
    return viewRef.current.records.some((record) => record.message_id === windowId) ? windowId : null;
  };
  const viewRef = useRef(view);
  viewRef.current = view;
  const bookRef = useRef(book);
  bookRef.current = book;
  const reloads = useRef(0);

  /** 读一个对话最近的一页，换成窗口的消息。 */
  const load = useCallback(async (conversation: AskConversationRecord, main: AskConversationRecord | null, beforeSeq?: number, older: AskConversationMessageRecord[] = []) => {
    if (!conversations) return;
    const page = await conversations.messages(conversation.conversation_id, { limit: PAGE, ...(beforeSeq ? { beforeSeq } : {}) });
    const records = beforeSeq && hosted ? mergeRecords(viewRef.current.records, page.messages) : [...page.messages, ...older];
    reloads.current += 1;
    const next: AskConversationView = {
      conversation,
      main: main ?? conversation,
      records,
      compactions: page.compactions || [],
      hasMore: page.has_more,
      key: hosted ? conversation.conversation_id : `${conversation.conversation_id}:${reloads.current}`,
      initial: recordsToMessages(records, page.compactions || [], bookRef.current.documentId),
    };
    // 马上记下（不等重画）：locate 接着往前读要看到这一页。
    viewRef.current = next;
    setView(next);
  }, [conversations, hosted]);

  /** 重读最近一页，并进来（后端托管的会话：答完了、别的窗口问了、刚回来）。 */
  const refresh = useCallback(async () => {
    const shown = viewRef.current.conversation;
    if (!conversations || !shown) return;
    const id = shown.conversation_id;
    const [page, conversation] = await Promise.all([
      conversations.messages(id, { limit: PAGE }),
      // 结束了的副对话接着问，后端已经再开了。
      shown.kind === "side" && shown.status !== "open" ? conversations.get(id) : shown,
    ]);
    const current = viewRef.current;
    if (current.conversation?.conversation_id !== id) return;
    const records = mergeRecords(current.records, page.messages);
    const compactions = page.compactions || [];
    const next: AskConversationView = {
      ...current,
      conversation,
      records,
      compactions,
      hasMore: records[0]?.seq === page.messages[0]?.seq ? page.has_more : current.hasMore,
      initial: recordsToMessages(records, compactions, bookRef.current.documentId),
    };
    viewRef.current = next;
    setView(next);
  }, [conversations]);
  const onStale = useCallback(() => void refresh().catch(() => {}), [refresh]);

  const openMain = useCallback(async () => {
    setVisible(true);
    const shown = viewRef.current.conversation;
    // 正看着一个归档了的（「以前的对话」）：回到这本书现在的主对话。
    if (!conversations || (shown?.kind === "main" && shown.status !== "archived")) {
      // 窗口关着的时候可能答完了。
      if (hosted) onStale();
      return;
    }
    setLoading(true);
    setError("");
    try {
      const main = await conversations.main(bookRef.current.documentId || undefined);
      await load(main, main);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
    } finally {
      setLoading(false);
    }
  }, [conversations, hosted, load, onStale]);

  /** 右键「在这里提问 / 问这段」：打开窗口，下一问带上这一处。 */
  const ask = useCallback((anchor: ReaderAskAnchor) => {
    setPending(anchor);
    void openMain();
  }, [openMain]);

  // 换了书（同一个阅读页里换任务）：主对话按书分（2026-11-27），窗口里上一本的对话、出处清掉；窗口开着就取这本的。
  const shownBook = useRef(book.documentId);
  useEffect(() => {
    if (shownBook.current === book.documentId) return;
    shownBook.current = book.documentId;
    viewRef.current = EMPTY;
    setView(EMPTY);
    setPending(null);
    clearNotices();
    storedIds.current.clear();
    if (visible) void openMain();
  }, [book.documentId, visible, openMain, clearNotices]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadEarlier = useCallback(async () => {
    const current = viewRef.current;
    const first = current.records[0];
    if (!current.conversation || !first || !current.hasMore) return;
    setLoading(true);
    try {
      await load(current.conversation, current.main, first.seq, current.records);
    } finally {
      setLoading(false);
    }
  }, [load]);

  /**
   * 书页上点「?」进来：在主对话里找那一问（库里的编号），还没读到那么早就往前读（最多 20 页）。
   * 返回它在窗口里的消息编号（这次刚问的两边编号不一样），找不到是 null。2026-11-29。
   */
  const locate = useCallback(async (storedId: string): Promise<string | null> => {
    const has = () => viewRef.current.records.some((record) => record.message_id === storedId);
    for (let round = 0; round < 20 && !has() && viewRef.current.hasMore; round += 1) await loadEarlier();
    for (const [windowId, stored] of storedIds.current) if (stored === storedId) return windowId;
    return has() ? storedId : null;
  }, [loadEarlier]);

  /** 后端托管的会话：一轮结束了，后端已经存好（没答成的也存）。 */
  const onSettled = useCallback(async (turn: AskLiveSettled) => {
    const conversation = viewRef.current.conversation;
    if (!conversation) return;
    void turnMemories(conversation.conversation_id, turn);
    await refresh().catch(() => {});
    const saved = viewRef.current.records.filter(({ message_id: id }) => id === turn.questionId || id === turn.answerId);
    if (saved.length) onAppended?.(saved, turn);
  }, [refresh, turnMemories, onAppended]);

  /** 后端托管的会话：前文太长了。只压主对话；没配模型的宿主那边不压。 */
  const onCompactionDue = useCallback(() => {
    const conversation = viewRef.current.conversation;
    if (conversations && conversation?.kind === "main") void conversations.compact(conversation.conversation_id).then(onStale, () => {});
  }, [conversations, onStale]);

  const appendTurn = useCallback(async (turn: AskTurnRecord) => {
    const current = viewRef.current;
    const conversation = current.conversation;
    if (!conversations || !conversation) return;
    const memoryIds = await turnMemories(conversation.conversation_id, turn);
    const input = turnToAppend({ ...turn, memoryIds }, bookRef.current.documentId, newClientId(), resolveId(turn.editedFrom));
    let result;
    try {
      result = await conversations.append(conversation.conversation_id, input);
    } catch (failure) {
      // 结束了的副对话接着问：先再开（幂等号保证重试不重复）。
      if (conversation.kind !== "side" || !/ask_conversation_not_open/.test(errorReason(failure))) throw failure;
      await conversations.reopen(conversation.conversation_id);
      result = await conversations.append(conversation.conversation_id, input);
    }
    const [question, answer] = result.messages;
    if (turn.questionId && question) storedIds.current.set(turn.questionId, question.message_id);
    if (turn.answerId && answer) storedIds.current.set(turn.answerId, answer.message_id);
    setView((state) => (state.conversation?.conversation_id === conversation.conversation_id
      ? { ...state, conversation: result.conversation, records: [...state.records, ...result.messages] }
      : state));
    onAppended?.(result.messages, turn);
    // 压完了：本机 agent 的会话里还攒着压缩前的整段来回，下一问换新会话、只带压缩后的前文（2026-12-02 长对话）。
    if (result.compaction_due && conversation.kind === "main") {
      void conversations.compact(conversation.conversation_id).then(() => setCompacted((count) => count + 1), () => {});
    }
  }, [conversations, turnMemories, onAppended]);

  /**
   * 窗口里改了一条已发出的问 / 重新回答：让后端把它和之后的作废（已经作废的不算错），返回那一问原来的出处。
   * 不在库里的（没存上的、出错的那一轮）不管。
   */
  const rewrite = useCallback(async (windowId: string) => {
    const conversation = viewRef.current.conversation;
    const messageId = resolveId(windowId);
    if (!conversations || !conversation || !messageId) return null;
    try {
      await conversations.supersede(conversation.conversation_id, messageId);
    } catch (failure) {
      if (!/ask_message_superseded/.test(errorReason(failure))) throw failure;
    }
    const state = viewRef.current;
    const at = state.records.findIndex((entry) => entry.message_id === messageId);
    const gone = at >= 0 ? state.records.slice(at) : [];
    const records = [...state.records.slice(0, state.records.length - gone.length), ...gone.map((entry) => (entry.superseded_at ? entry : { ...entry, superseded_at: "now" }))];
    const next = { ...state, records, ...(hosted ? { initial: recordsToMessages(records, state.compactions, bookRef.current.documentId) } : {}) };
    viewRef.current = next;
    setView(next);
    onSuperseded?.([messageId, ...gone.map(({ message_id: id }) => id)]);
    return gone[0]?.selection ?? null;
  }, [conversations, hosted, onSuperseded]); // eslint-disable-line react-hooks/exhaustive-deps

  const onTurn = useCallback((turn: AskTurnRecord) => {
    void appendTurn(turn).catch((failure) => setError(`这一轮没存上：${failure instanceof Error ? failure.message : String(failure)}`));
  }, [appendTurn]);

  const fork = useCallback(async (message: { id?: string; text: string }) => {
    const current = viewRef.current;
    const main = current.main;
    if (!conversations || !main || current.conversation?.kind !== "main") return;
    setError("");
    try {
      const source = resolveId(message.id) ?? findForkSource(current.records, message);
      const side = await conversations.fork({
        parent_id: main.conversation_id,
        ...(source ? { forked_from_message_id: source } : {}),
        title: forkTitle(message.text),
        ...(bookRef.current.documentId ? { document_id: bookRef.current.documentId } : {}),
      });
      await load(side, main);
    } catch (failure) {
      setError(`开不了副对话：${failure instanceof Error ? failure.message : String(failure)}`);
    }
  }, [conversations, load]); // eslint-disable-line react-hooks/exhaustive-deps

  const openSide = useCallback(async (sideId: string) => {
    const main = viewRef.current.main;
    if (!conversations) return;
    try {
      await load(await conversations.get(sideId), main);
    } catch (failure) {
      setError(`打不开副对话：${failure instanceof Error ? failure.message : String(failure)}`);
    }
  }, [conversations, load]);

  const backToMain = useCallback(async () => {
    const main = viewRef.current.main;
    if (main) await load(main, main).catch(() => {});
  }, [load]);

  /** 结束副对话：后端用设置里的模型写结论，回到主对话（最多等 180 秒）。 */
  const closeSide = useCallback(async () => {
    const side = viewRef.current.conversation;
    if (!conversations || side?.kind !== "side") return;
    setClosingSide("busy");
    try {
      await conversations.close(side.conversation_id);
      setClosingSide("idle");
      await backToMain();
    } catch {
      setClosingSide("failed");
    }
  }, [conversations, backToMain]);

  /** 「以前的对话」：这本书归档了的主对话。 */
  const listArchived = useCallback(async () => (conversations?.archived ? conversations.archived(bookRef.current.documentId) : []), [conversations]);
  /** 只读地看一个归档了的主对话；标题栏「主对话」回到现在这条。 */
  const viewArchived = useCallback(async (record: AskConversationRecord) => {
    setError("");
    setPending(null);
    try {
      await load(record, viewRef.current.main);
    } catch (failure) {
      setError(`打不开这个对话：${failure instanceof Error ? failure.message : String(failure)}`);
    }
  }, [load, setPending]);

  /** 归档主对话，开一个新的。 */
  const archiveMain = useCallback(async () => {
    const main = viewRef.current.main;
    if (!conversations || !main) return;
    await conversations.archive(main.conversation_id);
    const next = await conversations.main(bookRef.current.documentId || undefined);
    await load(next, next);
  }, [conversations, load]);

  return {
    visible,
    view,
    loading,
    error,
    pending,
    compacted,
    setPending,
    extras,
    addExtra,
    closingSide,
    notices,
    persistent: Boolean(conversations),
    openMain,
    ask,
    close: useCallback(() => setVisible(false), []),
    loadEarlier,
    locate,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: resolveId,
    onTurn,
    /** 后端托管的会话才有的三样（不用 onTurn）。 */
    live: hosted ? { onSettled, onStale, onCompactionDue } : null,
    rewrite,
    fork,
    openSide,
    backToMain,
    closeSide,
    archiveMain,
    listArchived,
    viewArchived,
    forgetMemory: conversations ? conversations.forgetMemory : undefined,
  };
}

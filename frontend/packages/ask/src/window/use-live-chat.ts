// 后端托管的会话接到 assistant-ui 上（2026-12-26）：对话由我们给（ExternalStoreRuntime），点了什么交给 live/chat.ts。
// 画的是「库里存好的」（宿主的 initialMessages，读了新的就换）+「这个窗口看着的几轮」，拼法见 live/messages.ts。
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useExternalStoreRuntime, type AppendMessage } from "@assistant-ui/react";

import type { AskMessage, AskMessageContext } from "../contract.js";
import { imageBlocks } from "../acp/adapter.js";
import { LiveChat, isAnswering } from "../live/chat.js";
import { createLiveMessages, type LiveMessage } from "../live/messages.js";
import { millis } from "../live/parts.js";
import type { AskLivePort, LiveImage, LiveNotice } from "../live/types.js";
import type { AskChat, AskChatAgent } from "./ask-chat.js";
import { AskImageAttachmentAdapter } from "./image-attachments.js";
import { loadDesiredConfig, saveDesiredConfig } from "./config-memory.js";
import type { AskPhaseStore } from "./waiting.js";
import type { AskWindowProps } from "./window-props.js";

const NO_MESSAGES: readonly AskMessage[] = [];
const NO_NOTICES: readonly LiveNotice[] = [];
/** 出处跟着消息走（metadata.custom.context），不用另外记。 */
const NO_CONTEXTS: ReadonlyMap<string, AskMessageContext> = new Map();
const same = (message: LiveMessage) => message as never;

/** 输入框交来的一问：字、图。只有图没有字的替它写一句。 */
function readQuestion(message: AppendMessage): { text: string; images: LiveImage[]; attachments: readonly unknown[] } {
  const text = message.content.map((part) => (part.type === "text" ? part.text : "")).join("\n").trim();
  const images = imageBlocks(message as never).flatMap((block) => (block.type === "image" ? [{ mime_type: block.mimeType, data: block.data }] : []));
  return { text: text || "（看图）", images, attachments: message.attachments ?? [] };
}

export function useLiveChat(props: AskWindowProps, live: AskLivePort, { agentId, setAgentId }: AskChatAgent): AskChat {
  const host = useRef(props);
  host.current = props;
  const follow = useRef(setAgentId);
  follow.current = setAgentId;
  const chat = useMemo(() => new LiveChat({
    port: live,
    getContext: () => host.current.context,
    onAsked: (context) => host.current.onContextUsed?.(context),
    onRewrite: async (questionId) => host.current.onRewrite?.(questionId),
    onSettled: (turn) => host.current.onSettled?.(turn),
    onStale: () => host.current.onStale?.(),
    onCompactionDue: () => host.current.onCompactionDue?.(),
    onAgent: (id) => follow.current(id),
    getDesired: loadDesiredConfig,
  }), [live]);
  useEffect(() => () => chat.dispose(), [chat]);
  useEffect(() => chat.setAgent(agentId), [chat, agentId]);

  const state = useSyncExternalStore(chat.subscribe, chat.get, chat.get);
  const records = props.initialMessages ?? NO_MESSAGES;
  const opened = Boolean(state.snapshot);
  const notices = state.snapshot?.notices ?? NO_NOTICES;
  const compose = useMemo(() => createLiveMessages(), [chat]); // eslint-disable-line react-hooks/exhaustive-deps
  const messages = useMemo(() => compose(records, { entries: state.entries, notices, opened }), [compose, records, state.entries, notices, opened]);
  const isRunning = state.entries.some(isAnswering) || (!opened && records[records.length - 1]?.status === "streaming");

  const attachments = useMemo(() => new AskImageAttachmentAdapter(), []);
  const adapters = useMemo(() => ({ attachments }), [attachments]);
  const now = useRef(messages);
  now.current = messages;
  const textOf = (id: string) => {
    const content = now.current.find((message) => message.id === id)?.content;
    return typeof content === "string" ? content : "";
  };
  const runtime = useExternalStoreRuntime<LiveMessage>({
    messages,
    isRunning,
    convertMessage: same,
    onNew: async (message) => chat.send(readQuestion(message)),
    onEdit: async (message) => {
      const { text, images, attachments: files } = readQuestion(message);
      // 改的时候图没动过：照用原来那几张。
      if (message.sourceId) await chat.askAgain(message.sourceId, images.length ? { text, images, attachments: files } : { text });
      else await chat.send({ text, images, attachments: files });
    },
    onReload: async (questionId) => { if (questionId) await chat.askAgain(questionId, { text: textOf(questionId) }); },
    onCancel: async () => chat.cancel(),
    adapters,
  });

  const phase = useMemo<AskPhaseStore>(() => ({
    get: () => {
      const { entries } = chat.get();
      const asking = entries.find(isAnswering);
      if (asking?.kind === "sent") return "connecting";
      return asking?.turn.phase === "starting" ? "connecting" : asking?.turn.phase ?? "asking";
    },
    subscribe: chat.subscribe,
    since: () => {
      const asking = chat.get().entries.find(isAnswering);
      return (asking?.kind === "turn" ? millis(asking.turn.started_at) : undefined) ?? null;
    },
  }), [chat]);
  const setConfig = useCallback((configId: string, value: string | boolean) => {
    saveDesiredConfig(agentId, configId, value);
    chat.setConfig(configId, value);
  }, [chat, agentId]);
  const [opening] = useState(() => ({ after: records[records.length - 1]?.id ?? null, count: records.length }));
  return {
    runtime,
    config: state.config,
    setConfig,
    requests: chat.requests,
    phase,
    asked: NO_CONTEXTS,
    opening,
    problem: state.offline ? "和后端断开了，正在接回来" : state.problem,
  };
}

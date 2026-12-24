// 问答窗（assistant-ui 的 LocalRuntime）和 ACP 会话之间的那一层：
// - 用户发一句 → session/prompt；这一问带了出处（AskContext）就在前面写那段字（agent 认结构化出处时不写）、_meta 放结构化出处；
//   新会话的第一句前面带上之前聊过什么（宿主给的 conversationPreamble，agent 自己取前文时不带）。
// - agent 的 session/update 一条条合进这一轮的回答（parts.ts），边收边交给界面。
// - agent 要许可 → 记在 permissions 里，窗口画「允许 / 拒绝」，用户点了才回给 agent。
// 会话在第一次发问时才开；换 agent、重新回答、改问题时关掉旧的重开。

import type { ContentBlock, SessionUpdate } from "@agentclientprotocol/sdk";

import type { AskConfigOption, AskContext, AskPort, AskSession } from "../contract.js";
import { normalizeConfigOptions, pendingConfig } from "./config.js";
import { ASK_CONNECTION_CLOSED } from "./errors.js";
import { applySessionUpdate, closeOpenReasoning, emptyTurn, turnMemoryIds, turnSpeed, usageFromMeta, type AskPart, type AskTurn } from "./parts.js";
import { historyText } from "./messages.js";
import type { PermissionStore } from "./permissions.js";

export { PermissionStore, type PendingPermission } from "./permissions.js";

/** 一轮回答 → assistant-ui 的 content parts。 */
export function toAssistantParts(parts: readonly AskPart[]) {
  return parts.map((part) => {
    if (part.type === "tool-call") return { ...part, args: part.args as never };
    return part;
  });
}

export type AcpChatOptions = {
  port: AskPort;
  getAgentId: () => string;
  /** 这一问问的是哪儿（发问那一刻读）；没有是 null。 */
  getContext: () => AskContext | null;
  permissions: PermissionStore;
  now?: () => number;
  /** agent 的设置项变了（开了新会话、agent 推来 config_option_update、用户改了）。 */
  onConfig?: (options: AskConfigOption[]) => void;
  /** 窗口打开时已经在对话里的消息编号（按顺序）：改了其中一条问、重新回答时，知道改的是哪条。 */
  initialIds?: readonly string[];
  /**
   * 改了一条已经发过的问（或重新回答）：先交给宿主（后端把那条和它之后的作废），再开新会话用改后的问去问。
   * 返回那一问原来的出处（这一问照用）；抛错就不问了，错误写在回答的位置。
   */
  onRewrite?: (questionId: string) => Promise<AskContext | null | void>;
  /** 发问那一刻：哪条问题带了哪个出处（窗口在问题上面画小标签）。 */
  onAsked?: (messageId: string, context: AskContext | null) => void;
  /** 用户选过的值（模型、思考强度……）：每开一个新会话再设一次。 */
  getDesiredConfig?: () => Readonly<Record<string, string | boolean>>;
};

type RunPart = { type: string; text?: string; image?: string };
type RunOptions = {
  messages: readonly { id?: string; role: string; content: readonly RunPart[]; attachments?: readonly { content?: readonly RunPart[] }[] }[];
  abortSignal: AbortSignal;
};

/** 用户贴的图（assistant-ui 的图片附件，data URL）→ ACP 的 image 内容块。不是 data URL 的不发。 */
export function imageBlocks(message: RunOptions["messages"][number] | undefined): ContentBlock[] {
  if (!message) return [];
  const parts = [...message.content, ...(message.attachments || []).flatMap((attachment) => attachment.content || [])];
  const blocks: ContentBlock[] = [];
  for (const part of parts) {
    if (part.type !== "image" || !part.image) continue;
    const match = /^data:([^;,]+);base64,(.+)$/.exec(part.image);
    if (match) blocks.push({ type: "image", mimeType: match[1], data: match[2] });
  }
  return blocks;
}

/** 这一问走到哪一步（等回答时的提示，2026-11-29）：connecting 在连 agent、开会话；asking 问出去了，还没回第一个字。 */
export type AskPhase = "connecting" | "asking";

/** 这项设置是不是开会话时定的（改了要重开会话）。 */
function needsReopen(session: AskSession, configId: string): boolean {
  const rule = session.reopenOnConfigChange;
  return typeof rule === "function" ? rule(configId) : Boolean(rule);
}

/** assistant-ui 的 ChatModelAdapter：run 是 async generator，边收边吐当前这一轮的样子。 */
export function createAcpChatAdapter(options: AcpChatOptions) {
  const now = options.now ?? (() => performance.now());
  let session: AskSession | null = null;
  let sessionAgent = "";
  let onUpdate: ((update: SessionUpdate) => void) | null = null;
  // 这个会话已经带过之前聊过什么（新会话的第一问带一次）。
  let sentHistory = false;
  // 主对话压缩了（renew）：下一问换新会话，只带压缩后的前文（摘要 + 最近几轮），不再让 agent 自己攒着整段来回。
  let renewing = false;
  // 最近答完的一轮：用了哪个出处、哪个会话、记下了哪些记忆（窗口交给宿主存）。
  let lastRun: { context: AskContext | null; sessionId?: string; memoryIds: string[]; startedAt?: number; questionId?: string; editedFrom?: string } = { context: null, memoryIds: [] };
  // 对话里现在这条路上的消息编号（问 + 答）：这一问落在已有的位置上，就是改了那条问。
  let path: string[] = [...(options.initialIds || [])];
  // 这个会话已经听过几条（问 + 答）。重新回答、改了问题、切到别的版本时，对话和会话里的对不上：开新会话，把到这里为止的带过去。
  let sessionSeen = 0;
  // 答最近一轮的那个会话的 sessionId（会话之后可能被关掉、重开，存问答记录时要的是答了这一轮的那个）。
  let answeredBy: string | undefined;

  // 每条问题带的出处（按 assistant-ui 的消息编号）。
  const asked = new Map<string, AskContext | null>();
  // 正在开的会话（提前开和发问撞在一起时只开一个）。
  let opening: Promise<AskSession> | null = null;
  let phase: AskPhase = "asking";
  const phaseListeners = new Set<() => void>();
  const setPhase = (next: AskPhase) => {
    if (phase === next) return;
    phase = next;
    for (const listener of phaseListeners) listener();
  };

  const open = async (agentId: string) => {
    const desired = options.getDesiredConfig?.() || {};
    const next = await options.port.openSession(
      { agentId, config: desired },
      {
        onUpdate: (update) => {
          // 设置项变了（agent 自己改了模型、模式）：交给窗口，不算回答的一部分。
          if (update.sessionUpdate === "config_option_update") {
            options.onConfig?.(normalizeConfigOptions((update as { configOptions?: unknown }).configOptions));
            return;
          }
          onUpdate?.(update);
        },
        onPermission: (request) => options.permissions.add(request),
        onElicitation: (request) => options.permissions.ask(request),
      },
    );
    // 用户选过的模型、思考强度：新会话再设一次（agent 不认的值跳过，设不上也不挡着发问）。
    let config = next.configOptions || [];
    // 开会话时就定了的（reopenOnConfigChange）不用再设，别的再设一次。
    if (next.setConfigOption) {
      for (const [id, value] of pendingConfig(config, desired)) {
        if (needsReopen(next, id)) continue;
        try {
          config = await next.setConfigOption(id, value);
        } catch {
          // 设不上就用 agent 现在的。
        }
      }
    }
    options.onConfig?.(config);
    return next;
  };

  const ensureSession = async () => {
    const agentId = options.getAgentId();
    if (session && sessionAgent === agentId) return session;
    if (opening && sessionAgent === agentId) return opening;
    session?.close();
    session = null;
    sessionAgent = agentId;
    opening = open(agentId);
    try {
      session = await opening;
    } finally {
      opening = null;
    }
    if (sessionAgent !== agentId) {
      // 开的时候用户换了 agent：这个不要了。
      session.close();
      session = null;
      return ensureSession();
    }
    // 新会话（换了 agent、重新回答、断线）不知道前面问过什么：第一问再带一次。
    sentHistory = false;
    sessionSeen = 0;
    return session;
  };

  const adapter = {
    async *run({ messages, abortSignal }: RunOptions) {
      const lastIndex = messages.map((message) => message.role).lastIndexOf("user");
      const last = lastIndex >= 0 ? messages[lastIndex] : undefined;
      // 新开的、还没发过问的会话（换了模型马上重开的）第一问自己带前文，不用再关掉重开。
      if (session && sentHistory && (lastIndex !== sessionSeen || renewing)) {
        session.close();
        session = null;
      }
      const question = (last?.content || []).map((part) => (part.type === "text" ? part.text || "" : "")).join("\n").trim();
      // 改了一条已经发过的问（或重新回答）：宿主先让后端作废它和之后的，再开新会话（前文里就没有作废的了）。
      const replaced = lastIndex >= 0 && lastIndex < path.length ? path[lastIndex] : undefined;
      if (replaced && options.onRewrite) {
        try {
          const original = await options.onRewrite(replaced);
          if (original && last?.id && !asked.has(last.id)) {
            asked.set(last.id, original);
            options.onAsked?.(last.id, original);
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          yield { content: [{ type: "text", text: `（改不了这一问：${message}）` }] as never, status: { type: "incomplete", reason: "error", error: message } };
          return;
        }
        session?.close();
        session = null;
      }
      let current: AskSession;
      setPhase(session && sessionAgent === options.getAgentId() ? "asking" : "connecting");
      try {
        current = await ensureSession();
        setPhase("asking");
      } catch (error) {
        // 连不上（agent 没开、没装、设置不对、握手被拒）：在回答的位置说清楚，不要一片空白。
        session = null;
        const message = error instanceof Error ? error.message : String(error);
        yield {
          content: [{ type: "text", text: `（连不上这个 agent：${message}）` }] as never,
          status: { type: "incomplete", reason: "error", error: message },
        };
        return;
      }
      // 这条问题第一次发时读宿主的出处，之后重新回答照用那一个（宿主发完就清掉了）。
      const known = last?.id ? asked.get(last.id) : undefined;
      const context = known !== undefined ? known : options.getContext();
      const startedAt = Date.now();
      if (last?.id && known === undefined) {
        asked.set(last.id, context);
        options.onAsked?.(last.id, context);
      }
      const blocks: ContentBlock[] = [];
      // 新会话（重新打开、换了 agent、断线重连）不知道之前聊过什么：agent 自己会取（capabilities.conversation）就不带；
      // 宿主给了拼好的前文（后端上下文接口）用它；不然拼窗口里看得到的前几轮。
      if (!sentHistory && !current.capabilities?.conversation) {
        const earlier = options.port.conversationPreamble
          ? await options.port.conversationPreamble().catch(() => "")
          : lastIndex > 0 ? historyText(messages.slice(0, lastIndex) as never) : "";
        if (earlier.trim()) blocks.push({ type: "text", text: earlier.trim() });
      }
      sentHistory = true;
      renewing = false;
      // 这一问的出处：agent 认结构化出处（_meta）就不写那段字。
      // 认结构化出处的 agent 从 _meta 读出处；只带页码的（没选字时的「第 N 页」，2026-11-29）没有 _meta，照写那段字。
      const preamble = context && !(current.capabilities?.selection && context.meta) ? `${context.preamble || ""}`.trim() : "";
      if (preamble) blocks.push({ type: "text", text: preamble });
      const extra = `${context?.extra || ""}`.trim();
      if (extra) blocks.push({ type: "text", text: extra });
      blocks.push({ type: "text", text: question || "（看图）" });
      blocks.push(...imageBlocks(last as never));

      let turn: AskTurn = emptyTurn(now());
      let wake: (() => void) | null = null;
      let changed = false;
      onUpdate = (update) => {
        turn = applySessionUpdate(turn, update, now());
        changed = true;
        wake?.();
      };
      const onAbort = () => {
        options.permissions.cancelAll();
        current.cancel();
      };
      abortSignal.addEventListener("abort", onAbort);
      let finished = false;
      let failure: unknown = null;
      let stopReason = "end_turn";
      answeredBy = current.sessionId;
      current.prompt(blocks, context?.meta).then(
        (result) => {
          stopReason = result.stopReason;
          // 结果里的用量（Claude Code 的 usage、自带 agent 的 _meta.retainpdf.usage）合进这一轮，底下那一行就有分项 token。
          const extra = { ...usageFromMeta(result.meta), ...usageFromMeta(result.usage ? { usage: result.usage } : null) };
          if (Object.keys(extra).length) {
            turn = { ...turn, usage: { ...turn.usage, ...extra } };
            changed = true;
          }
          finished = true;
          wake?.();
        },
        (error) => {
          failure = error;
          finished = true;
          wake?.();
        },
      );
      try {
        while (!finished || changed) {
          if (!changed) await new Promise<void>((resolve) => (wake = resolve));
          wake = null;
          if (changed) {
            changed = false;
            yield { content: toAssistantParts(turn.parts) as never, metadata: { custom: { turn } } };
          }
        }
      } finally {
        abortSignal.removeEventListener("abort", onAbort);
        onUpdate = null;
      }
      const endedAt = now();
      turn = { ...turn, parts: closeOpenReasoning(turn.parts, Date.now()) };
      if (!failure) sessionSeen = lastIndex + 2;
      lastRun = {
        context, sessionId: current.sessionId, memoryIds: turnMemoryIds(turn.parts), startedAt,
        ...(last?.id ? { questionId: last.id } : {}),
        ...(replaced ? { editedFrom: replaced } : {}),
      };
      path = [...messages.slice(0, lastIndex + 1).map((message) => message.id || ""), "(回答)"];
      const speed = turnSpeed(turn);
      const timing = {
        streamStartTime: turn.startedAt,
        firstTokenTime: turn.firstTokenAt ?? undefined,
        totalStreamTime: endedAt - turn.startedAt,
        tokenCount: turn.usage.outputTokens,
        tokensPerSecond: speed?.unit === "token/s" ? speed.value : undefined,
        totalChunks: 0,
        toolCallCount: turn.parts.filter((part) => part.type === "tool-call").length,
      };
      if (failure) {
        const message = failure instanceof Error ? failure.message : String(failure);
        // 连接断了（agent 退出、桥用 1011 关）：扔掉这个会话，下一问重开（出处会再带一次）。
        if ((failure as { name?: string } | null)?.name === ASK_CONNECTION_CLOSED || /close|closed|1011|disconnect|断/i.test(message)) {
          session?.close();
          session = null;
        }
        yield {
          content: toAssistantParts([...turn.parts, { type: "text", text: `\n\n（出错了：${message}）` }]) as never,
          status: { type: "incomplete", reason: "error", error: message },
          metadata: { custom: { turn, endedAt }, timing },
        };
        return;
      }
      yield {
        content: toAssistantParts(turn.parts) as never,
        status: stopReason === "cancelled"
          ? { type: "incomplete", reason: "cancelled" }
          : stopReason === "max_tokens"
            ? { type: "incomplete", reason: "length" }
            : { type: "complete", reason: "stop" },
        metadata: { custom: { turn, endedAt }, timing },
      };
    },
  };

  return {
    adapter,
    /** 这一问走到哪一步（Waiting 用 useSyncExternalStore 读）。 */
    phase: { get: () => phase, subscribe: (listener: () => void) => (phaseListeners.add(listener), () => void phaseListeners.delete(listener)) },
    /** 提前开会话（选了 agent 就开），好拿到模型、思考强度这些设置项。开不了不报错，发问时再说。 */
    async prepare() {
      try {
        await ensureSession();
      } catch {
        // 发问时会在回答的位置说清楚为什么连不上。
      }
    },
    /** 改一个设置项：会话开着就马上设；没开就等下次开会话（getDesiredConfig 里有）。 */
    async setConfig(configId: string, value: string | boolean) {
      if (!session?.setConfigOption) return false;
      const current = session;
      options.onConfig?.(await current.setConfigOption!(configId, value));
      if (needsReopen(current, configId) && session === current) {
        // 设置是开会话时定的：关掉，按新设置马上重开（之前几轮照样跟着下一问带过去）。马上开是为了拿到新模型的设置项：
        // 思考档位每个模型不一样（2026-11-29「谁来答」弹窗，换完模型滑到思考那页，不能还是上一个模型的档位）。
        current.close();
        session = null;
        void ensureSession().catch(() => {});
      }
      return true;
    },
    /** 前文压缩过了（2026-12-02 长对话）：这个会话问过了的话，下一问关掉它、开新会话带压缩后的前文；正在答的这一轮不打断。 */
    renew() {
      if (sentHistory) renewing = true;
    },
    /** 答最近一轮的会话的 sessionId（agent 没给就没有）。 */
    sessionId: () => answeredBy,
    /** 最近答完的一轮：用的出处、会话、这一轮记下的记忆编号。 */
    lastRun: () => lastRun,
    close() {
      options.permissions.cancelAll();
      session?.close();
      session = null;
    },
  };
}

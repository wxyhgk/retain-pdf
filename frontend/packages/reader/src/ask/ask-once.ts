// 不带对话地问 AI 一次，拿回整段文字（考考我出题、白板……用它，不开提问窗）。
// - 谁来答：用户在提问窗里选的那个 agent 和它的模型、思考强度。
// - 会话不带 conversationId，所以不会写进这本书的主对话；问完、取消、超时都关掉会话。
// - agent 要许可一律不给：这里没有地方让用户点。
// 出错抛 AskOnceError，message 就是给用户看的那句。测试在 frontend/web/tests/reader/reader-ask-once.test.mjs。
import { applyDesiredConfig, currentAnswerer } from "@retainpdf/ask";

import type { ReaderAskHandlers, ReaderAskPort, ReaderAskSession } from "../contracts/ask.js";

const DEFAULT_TIMEOUT_MS = 180_000;

export type AskOnceErrorKind = "cancelled" | "timeout" | "unavailable" | "failed";

export class AskOnceError extends Error {
  readonly kind: AskOnceErrorKind;
  constructor(kind: AskOnceErrorKind, message: string) {
    super(message);
    this.name = "AskOnceError";
    this.kind = kind;
  }
}

export type AskOnceResult = {
  text: string;
  agentId: string;
  /** 用的模型；agent 没报是空的。 */
  model: string;
};

type PermissionRequest = Parameters<ReaderAskHandlers["onPermission"]>[0];
type PermissionResponse = Awaited<ReturnType<ReaderAskHandlers["onPermission"]>>;

function refuse(request: PermissionRequest): PermissionResponse {
  const no = request.options.find((option) => option.kind === "reject_once") ?? request.options.find((option) => option.kind === "reject_always");
  return { outcome: no ? { outcome: "selected", optionId: no.optionId } : { outcome: "cancelled" } };
}

function reason(error: unknown): string {
  return (error instanceof Error ? error.message : `${error ?? ""}`).trim() || "没说原因";
}

function modelOf(options: ReaderAskSession["configOptions"]): string {
  const value = options?.find((option) => option.category === "model");
  const current = `${value?.currentValue ?? ""}`;
  return value?.options.find((choice) => choice.value === current)?.name || current;
}

export async function askOnce({ port, jobId, prompt, signal, timeoutMs = DEFAULT_TIMEOUT_MS }: {
  port: Pick<ReaderAskPort, "listAgents" | "openSession">;
  jobId: string;
  prompt: string;
  signal?: AbortSignal;
  /** 从头到尾（连 agent 加回答）最多等多久。 */
  timeoutMs?: number;
}): Promise<AskOnceResult> {
  let session: ReaderAskSession | null = null;
  let stopped: AskOnceError | null = null;
  let stop: (error: AskOnceError) => void = () => {};
  const interrupted = new Promise<never>((_resolve, reject) => {
    stop = (error) => {
      if (stopped) return;
      stopped = error;
      session?.cancel();
      reject(error);
    };
  });
  // 没人在等它的时候（已经答完了）不算没接住的错误。
  interrupted.catch(() => {});
  const onAbort = () => stop(new AskOnceError("cancelled", "已取消"));
  if (signal?.aborted) onAbort();
  else signal?.addEventListener("abort", onAbort, { once: true });
  const minutes = Math.max(1, Math.round(timeoutMs / 60_000));
  const timer = setTimeout(() => stop(new AskOnceError("timeout", `等了 ${minutes} 分钟还没答完，先停了；可以再试一次，或在提问窗里换个模型`)), timeoutMs);

  const run = async (): Promise<AskOnceResult> => {
    if (stopped) throw stopped;
    const agents = await port.listAgents().catch((error) => {
      throw new AskOnceError("unavailable", `连不上 AI：${reason(error)}`);
    });
    if (stopped) throw stopped;
    const answerer = currentAnswerer(agents);
    if (!answerer) {
      const why = agents.find((agent) => agent.reason)?.reason;
      throw new AskOnceError("unavailable", `还没有能用的 AI${why ? `（${why}）` : ""}，打开提问窗选一个`);
    }
    let text = "";
    let broken = false;
    const opened = await port.openSession({ agentId: answerer.agent.id, jobId, config: answerer.config }, {
      onUpdate: (update) => {
        if (update.sessionUpdate === "agent_message_chunk" && update.content.type === "text") {
          text += `${broken && text ? "\n\n" : ""}${update.content.text}`;
          broken = false;
        } else if (update.sessionUpdate === "tool_call") broken = true;
      },
      onPermission: async (request) => refuse(request),
    }).catch((error) => {
      throw new AskOnceError("unavailable", `连不上 ${answerer.agent.name}：${reason(error)}`);
    });
    // 开的时候已经取消或超时了：开出来的这个马上关掉，不能漏着。
    if (stopped) {
      opened.close();
      throw stopped;
    }
    session = opened;
    const config = await applyDesiredConfig(opened, answerer.config);
    if (stopped) throw stopped;
    const result = await opened.prompt([{ type: "text", text: prompt }]).catch((error) => {
      throw new AskOnceError("failed", `${answerer.agent.name} 出错了：${reason(error)}`);
    });
    if (result.stopReason === "cancelled") throw new AskOnceError("cancelled", "已取消");
    if (result.stopReason === "refusal") throw new AskOnceError("failed", `${answerer.agent.name} 不肯答这个`);
    if (result.stopReason !== "end_turn") throw new AskOnceError("failed", "没答完就断了（太长），换一小段再试");
    if (!text.trim()) throw new AskOnceError("failed", `${answerer.agent.name} 什么也没说，再试一次`);
    return { text: text.trim(), agentId: answerer.agent.id, model: modelOf(config) };
  };

  const running = run();
  running.catch(() => {});
  try {
    return await Promise.race([running, interrupted]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
    // 赋值在 run 里面，TypeScript 看不见。
    (session as ReaderAskSession | null)?.close();
  }
}

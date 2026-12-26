// 窗口背后的那段对话：窗口只认这几样，怎么连的有两种——后端托管的会话（use-live-chat.ts，2026-12-26）、窗口自己连 ACP（use-local-chat.ts）。
import type { AssistantRuntime } from "@assistant-ui/react";

import type { AskConfigOption, AskMessageContext } from "../contract.js";
import type { AskRequests } from "../acp/permissions.js";
import type { AskPhaseStore } from "./waiting.js";
import type { AskQueue } from "./queue-strip.js";
import type { AskMarginStart } from "./margin-thread.js";

export type AskChat = {
  runtime: AssistantRuntime;
  /** agent 的设置项（模型、思考强度……）；还不知道有哪些是空的。 */
  config: AskConfigOption[];
  setConfig: (configId: string, value: string | boolean) => void;
  /** 等用户答的：许可、agent 反问。 */
  requests: AskRequests;
  phase: AskPhaseStore;
  /** 正在答时又问的排着（后端托管的会话才有）；没有是 null。 */
  queue: AskQueue | null;
  /** 这次打开以来发出去的问题问的是哪儿（按消息编号）；存过的在消息自己身上。 */
  asked: ReadonlyMap<string, AskMessageContext>;
  /** 刚打开窗口时对话到哪儿了：写在页边时从这以后画。 */
  opening: AskMarginStart;
  /** 要说一声的（和后端断开了、改不了这一问）；没有是空的。 */
  problem: string;
};

/** 换 agent 时窗口给对话的。 */
export type AskChatAgent = { agentId: string; setAgentId: (id: string) => void };

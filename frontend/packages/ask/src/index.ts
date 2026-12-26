// @retainpdf/ask 的主出口：只有类型和不带 React 的小函数，宿主随便引不会拉进窗口那一大块。
// - 窗口：`@retainpdf/ask/window`（React，单独一块，宿主懒加载）。
// - ACP WebSocket 连接：`@retainpdf/ask/acp`（宿主拼好地址交给它）。
// 说明见 ../README.md。

export type {
  AskAgent,
  AskAnswerAction,
  AskAttachTool,
  AskAgentCapabilities,
  AskConfigChoice,
  AskConfigOption,
  AskContext,
  AskContextOffer,
  AskHandlers,
  AskHostStarter,
  AskMemoryNotice,
  AskMessage,
  AskMessageContext,
  AskPort,
  AskPromptResult,
  AskQuote,
  AskSession,
  AskTurnRecord,
} from "./contract.js";
// 后端托管的会话：宿主接后端的端口（AskPort.live）。
export type { AskLivePort, AskLiveSettled, LiveAnswer, LiveBlock, LiveConfigOption, LiveEvent, LivePrompt, LiveSnapshot, LiveStatus } from "./live/types.js";
/** 没答成的一句话：宿主在别处（阅读页的页边）写的和窗口里一样。 */
export { failureText, stoppedText } from "./live/parts.js";
// 回答里的出处 [[段号#句号]]（2026-11-30）：宿主给 AskWindow 的 citations 用这两个类型。
export type { AskCitation, AskCitations } from "./window/answer-citations.js";
// 用户在提问窗里选的「谁来答」：不开窗口、只问一次的地方（阅读页的 ask-once）用同一个 agent、同一份设置。
export { applyDesiredConfig } from "./acp/config.js";
export { currentAnswerer, type AskAnswerer } from "./window/answerer.js";

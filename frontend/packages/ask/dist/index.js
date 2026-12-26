// @retainpdf/ask 的主出口：只有类型和不带 React 的小函数，宿主随便引不会拉进窗口那一大块。
// - 窗口：`@retainpdf/ask/window`（React，单独一块，宿主懒加载）。
// - ACP WebSocket 连接：`@retainpdf/ask/acp`（宿主拼好地址交给它）。
// 说明见 ../README.md。
/** 没答成的一句话：宿主在别处（阅读页的页边）写的和窗口里一样。 */
export { failureText, stoppedText } from "./live/parts.js";
// 用户在提问窗里选的「谁来答」：不开窗口、只问一次的地方（阅读页的 ask-once）用同一个 agent、同一份设置。
export { applyDesiredConfig } from "./acp/config.js";
export { currentAnswerer } from "./window/answerer.js";

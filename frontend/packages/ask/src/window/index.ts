// `@retainpdf/ask/window`：提问窗（React）。宿主懒加载这一块：`lazy(() => import("@retainpdf/ask/window"))`。
export { default, default as AskWindow, type AskWindowProps } from "./AskWindow.js";
// 写在页边（margin）时宿主给的、收到的。
export type { AskMarginPlace } from "./margin-thread.js";
export type { AskProgress } from "./use-progress.js";
// 标题栏的下拉（阅读页的对话菜单用它，和「···」一个样子）。
export { AskHeadMenu, AskHeadMenuItem, type AskHeadMenuProps, type AskHeaderMenuItem } from "./head-menu.js";
// 转圈（宿主的按钮里用）。
export { AskSpinner } from "./spinner.js";

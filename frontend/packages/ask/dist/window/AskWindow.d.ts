/** 提问窗（@retainpdf/ask/window；宿主懒加载这一块）。
 *
 * - 两种摆法（2026-12-26 起没有浮窗）：宿主右边的一栏（左边框拖宽窄）、放大；双击标题栏放大 / 还原。
 * - 宿主给了 margin 就写在页边：同一个对话、同一个会话，只画眼前这几问（margin-thread.tsx）；展开到右边时正在写的回答不断。
 *   Esc / ✕ 关。标题栏见 AskHeader.tsx（对话、「···」、窗口摆法）；谁来答（agent、模型、思考）在输入框那颗按钮（AskModelPicker.tsx）。
 * - 一直延续的对话（2026-11-26 主对话）：输入框上面是下一问带的出处、问题上面是问的哪儿、「深挖」、「已记住（撤销）」，见 conversation.tsx；
 *   回答里选字，下一问引用那段（answer-quote.tsx）。
 * - 对话：整套照搬 assistant-ui 官方的 Thread（../ui/elements/thread.aui.tsx：复制、重新回答、改问题、版本切换、回到最下面、
 *   Markdown + KaTeX、思考、工具调用分组、许可），背后是后端托管的会话（use-live-chat.ts），宿主没给就是窗口自己连 ACP（use-local-chat.ts）。
 * - 我们往里塞的几块在 blocks.tsx：工具调用一行一个、工具分组的图标、计划 / 子 agent、「在想…」、用量（图标）、常问。
 * - 回答和工具调用里的页码能点（page-citations.ts、AskPageLink.tsx），点了交给宿主跳页。
 * 宿主给什么、能改什么：见包的 README.md。
 */
import { type ReactElement } from "react";
import type { AskWindowProps } from "./window-props.js";
export type { AskWindowProps } from "./window-props.js";
export { ASK_IMAGE_MAX_BYTES, ASK_IMAGE_TYPES, ASK_SLOW_HINT_MS } from "./blocks.js";
/** 宿主给了后端托管的会话就用它，不然窗口自己连（一个窗口从头到尾是一种：换对话时宿主换 key 重开）。 */
export default function AskWindow(props: AskWindowProps): ReactElement;

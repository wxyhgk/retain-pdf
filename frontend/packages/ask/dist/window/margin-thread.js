import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** 写在页边的提问（2026-12-26，「不弹窗，问的那句写在哪儿，回答就写在哪儿」）：阅读页把它画进书页外面的旁注那一列。
 * 和右边那一栏是同一个对话、同一个 runtime，这里只画眼前这几问（从 from 起）：问的那句加粗、回答是印书的宋体，
 * 底下一条线是输入框，接着问就写在那条线上。思考、用过的工具不画，要用户点头的、agent 反问的照旧画卡片。
 * 想看全的（思考、工具、用量、以前的对话）「展开到右边」。
 */
import { useContext, useEffect, useRef, useSyncExternalStore } from "react";
import { ActionBarPrimitive, ComposerPrimitive, MessagePrimitive, ThreadPrimitive, groupPartByType, useAuiState, } from "@assistant-ui/react";
import { ArrowUpIcon, ITEM_ICON, StopIcon } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";
import { ComposerAttachments, UserMessageAttachments } from "../ui/elements/attachment.aui.js";
import { MarkdownText } from "../ui/elements/markdown-text.js";
import { UserText } from "./answer-quote.js";
import { AskQuestions } from "./ask-question.js";
import { AskSendContext } from "./ask-send.js";
import { PermissionContext, ToolCard, Waiting, startersFor } from "./blocks.js";
import { AskConversationContext, MessageAfter } from "./conversation.js";
import { toolQuestions } from "./question-tool.js";
/** 这一处从第几条消息起；serial 是 null（不在页边）时照旧记着。initial：以前的对话有几条（刚开窗时 runtime 里还没有）。 */
export function useMarginStart(thread, serial, initial) {
    const start = useRef(null);
    if (serial !== null && start.current?.serial !== serial)
        start.current = { serial, from: thread.getState().messages.length || initial };
    return start.current?.from ?? 0;
}
const quietly = groupPartByType({ reasoning: ["group-quiet"], "tool-call": ["group-quiet"], "standalone-tool-call": [] });
/** 只画要用户管的：等许可、agent 反问。 */
function MarginTool(props) {
    const store = useContext(PermissionContext);
    useSyncExternalStore(store?.subscribe ?? (() => () => { }), store?.snapshot ?? (() => 0));
    const asks = Boolean(store?.get(props.toolCallId)) || Boolean(toolQuestions(props.args, props.argsText));
    return asks ? _jsx(ToolCard, { ...props }) : null;
}
/** 还没写出字来（在想、在翻书）：正用着工具就写它在做什么，不然是「在想」。 */
function MarginWaiting() {
    const waiting = useAuiState((state) => {
        if (state.message.status?.type !== "running")
            return false;
        const last = state.message.content[state.message.content.length - 1];
        return !(last?.type === "text" && last.text);
    });
    const doing = useAuiState((state) => {
        const last = state.message.content[state.message.content.length - 1];
        const tool = last?.type === "tool-call" ? last.artifact : undefined;
        return tool && tool.status !== "completed" && tool.status !== "failed" ? tool.title || "" : "";
    });
    if (!waiting)
        return null;
    return doing ? _jsx("p", { className: "ask-margin-quiet", role: "status", children: doing }) : _jsx(Waiting, {});
}
function MarginQuestion() {
    const text = useAuiState((state) => state.message.content.map((part) => (part.type === "text" ? part.text : "")).join(""));
    return (_jsxs(MessagePrimitive.Root, { className: "ask-margin-question", children: [_jsx(UserMessageAttachments, {}), _jsx(UserText, { text: text })] }));
}
function MarginAnswer() {
    const failed = useAuiState((state) => state.message.status?.type === "incomplete" && state.message.status.reason === "error");
    return (_jsxs(MessagePrimitive.Root, { className: "ask-margin-answer", "data-role": "assistant", children: [_jsx(MessagePrimitive.GroupedParts, { groupBy: quietly, children: ({ part, children }) => {
                    switch (part.type) {
                        case "group-quiet": return _jsx(_Fragment, { children: children });
                        case "text": return _jsx(MarkdownText, {});
                        case "tool-call": return _jsx(MarginTool, { ...part });
                        default: return null;
                    }
                } }), _jsx(MarginWaiting, {}), _jsx(MessageAfter, {}), failed ? _jsx(ActionBarPrimitive.Reload, { asChild: true, children: _jsx(Button, { className: "ask-margin-word", children: "\u518D\u95EE\u4E00\u6B21" }) }) : null] }));
}
function MarginMessage({ from }) {
    const index = useAuiState((state) => state.message.index);
    const role = useAuiState((state) => state.message.role);
    if (index < from)
        return null;
    return role === "user" ? _jsx(MarginQuestion, {}) : _jsx(MarginAnswer, {});
}
/** 还没问、也没写字时，线上面几个现成的问法；宿主给的（考考我）跟在后面。 */
function MarginStarters() {
    const { pending, starters } = useContext(AskConversationContext);
    const send = useContext(AskSendContext);
    const empty = useAuiState((state) => !state.composer.text.trim());
    const hasImage = useAuiState((state) => state.composer.attachments.some((attachment) => attachment.type === "image"));
    if (!empty || !send)
        return null;
    return (_jsxs("div", { className: "ask-margin-words", role: "group", "aria-label": "\u5E38\u95EE", children: [startersFor(pending, hasImage).slice(0, 2).map(({ text, prompt }) => _jsx(Button, { className: "ask-margin-word", title: prompt, onClick: () => send(prompt), children: text }, text)), starters?.map(({ key, label, title, run }) => _jsx(Button, { className: "ask-margin-word", title: title, onClick: run, children: label }, key))] }));
}
function MarginComposer({ asked, autoFocus }) {
    const running = useAuiState((state) => state.thread.isRunning);
    return (_jsxs(ComposerPrimitive.Root, { className: "ask-margin-composer", children: [_jsx(ComposerAttachments, {}), _jsxs("div", { className: "ask-margin-line", children: [_jsx(ComposerPrimitive.Input, { className: "ask-margin-input", rows: 1, autoFocus: autoFocus, enterKeyHint: "send", placeholder: asked ? "接着问" : "问点什么", "aria-label": "\u8F93\u5165\u95EE\u9898", title: "Enter \u53D1\u9001\uFF0CShift+Enter \u6362\u884C" }), running
                        ? _jsx(ComposerPrimitive.Cancel, { asChild: true, children: _jsx(Button, { className: "ask-margin-send", "aria-label": "\u505C\u4E0B", title: "\u505C\u4E0B", children: _jsx(StopIcon, { ...ITEM_ICON, "aria-hidden": true }) }) })
                        : _jsx(ComposerPrimitive.Send, { asChild: true, children: _jsx(Button, { className: "ask-margin-send", "aria-label": "\u53D1\u9001", title: "\u53D1\u9001", children: _jsx(ArrowUpIcon, { ...ITEM_ICON, "aria-hidden": true }) }) })] })] }));
}
export function MarginThread({ from, serial, focused, onExpand, children, ref }) {
    const count = useAuiState((state) => state.thread.messages.length);
    const running = useAuiState((state) => state.thread.isRunning);
    const asked = count > from;
    const autoFocus = focused.current !== serial;
    useEffect(() => { focused.current = serial; }, [focused, serial]);
    return (_jsx("div", { className: "ask-margin", ref: ref, onPointerDown: (event) => event.stopPropagation(), children: _jsxs(ThreadPrimitive.Root, { className: "ask-margin-thread", children: [_jsx(ThreadPrimitive.Messages, { children: () => _jsx(MarginMessage, { from: from }) }), children, asked ? null : running ? _jsx("p", { className: "ask-margin-quiet", children: "\u4E0A\u4E00\u95EE\u8FD8\u6CA1\u7B54\u5B8C\uFF0C\u7B54\u5B8C\u5C31\u80FD\u95EE\u8FD9\u4E00\u5904" }) : _jsx(MarginStarters, {}), _jsx(AskQuestions, {}), _jsx(MarginComposer, { asked: asked, autoFocus: autoFocus }), _jsx("div", { className: "ask-margin-words", children: _jsx(Button, { className: "ask-margin-word", title: "\u5728\u53F3\u8FB9\u90A3\u4E00\u680F\u63A5\u7740\u770B\uFF1A\u6574\u6BB5\u5BF9\u8BDD\u3001\u601D\u8003\u8FC7\u7A0B\u3001\u6362\u6A21\u578B", onClick: onExpand, children: "\u5C55\u5F00\u5230\u53F3\u8FB9" }) })] }) }));
}

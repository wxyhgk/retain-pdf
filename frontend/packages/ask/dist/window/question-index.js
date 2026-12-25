import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 问题目录（2026-12-02，用户：对话超级长怎么办）：标题栏一个按钮，列出这条对话里问过的每一问（第几问、问的什么、在哪一页问的），
// 点一问滚到那里、闪一下；还有更早的没读进来时，最上面一项「看更早的」。打开时才读一次窗口里的消息，平时不跟着重画。
import { useState } from "react";
import { ITEM_ICON, OutlineIcon, UpIcon } from "@retainpdf/icons";
import { AskHeadMenu, AskHeadMenuItem } from "./head-menu.js";
import { scrollToMessage } from "./focus-message.js";
/** 一问一行：问题的第一行（太长截断），在哪儿问的（出处标签的页码那段）。只有图没有字的写「（图）」。 */
export function questionIndex(messages, contexts = new Map(), limit = 60) {
    const out = [];
    for (const message of messages) {
        if (message.role !== "user")
            continue;
        const text = message.content.map((part) => (part.type === "text" ? part.text || "" : "")).join(" ").replace(/\s+/g, " ").trim();
        const short = [...text].length > limit ? `${[...text].slice(0, limit).join("")}…` : text;
        const context = message.metadata?.custom?.context || contexts.get(message.id) || null;
        out.push({ id: message.id, n: out.length + 1, text: short || "（图）", where: context?.page ? `第 ${context.page} 页` : "" });
    }
    return out;
}
export function AskQuestionIndex({ thread, root, contexts, earlier }) {
    const [entries, setEntries] = useState([]);
    return (_jsx(AskHeadMenu, { className: "ask-index", title: "\u95EE\u9898\u76EE\u5F55\uFF1A\u8FD9\u6761\u5BF9\u8BDD\u91CC\u95EE\u8FC7\u7684\u6BCF\u4E00\u95EE\uFF0C\u70B9\u4E86\u6EDA\u8FC7\u53BB", label: _jsx(OutlineIcon, { ...ITEM_ICON, "aria-hidden": true }), onOpenChange: (open) => { if (open)
            setEntries(questionIndex(thread.getState().messages, contexts)); }, children: (close) => (_jsxs(_Fragment, { children: [earlier ? (_jsx(AskHeadMenuItem, { icon: _jsx(UpIcon, { ...ITEM_ICON, "aria-hidden": true }), label: "\u770B\u66F4\u65E9\u7684", hint: "\u66F4\u65E9\u7684\u51E0\u95EE\u8FD8\u6CA1\u8BFB\u8FDB\u6765", disabled: earlier.loading, onClick: () => { close(); earlier.load(); } })) : null, entries.length ? entries.map((entry) => (_jsx(AskHeadMenuItem, { icon: _jsx("span", { className: "ask-index-n", children: entry.n }), label: entry.text, trailing: entry.where || undefined, onClick: () => { close(); scrollToMessage(root.current, entry.id); } }, entry.id))) : _jsx("p", { className: "ask-index-empty", children: "\u8FD8\u6CA1\u6709\u95EE\u8FC7\u3002" })] })) }));
}

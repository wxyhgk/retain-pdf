import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 问题目录（2026-12-02，用户：对话超级长怎么办）：标题栏一个按钮，列出这条对话里问过的每一问（第几问、问的什么、在哪一页问的），
// 点一问滚到那里、闪一下；还有更早的没读进来时，最上面一项「看更早的」。打开着才读窗口里的消息，平时不跟着重画。
// 最上面写几个字就是在这条对话里找（2026-12-26，find-text.ts）：问的、答的都找，点一条滚到那一段。
import { useEffect, useMemo, useRef, useState } from "react";
import { ITEM_ICON, OutlineIcon, UpIcon } from "@retainpdf/icons";
import { Input } from "@retainpdf/ui";
import { AskHeadMenu, AskHeadMenuItem } from "./head-menu.js";
import { findInMessages } from "./find-text.js";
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
function IndexBody({ thread, root, contexts, earlier, close }) {
    const [messages, setMessages] = useState(() => thread.getState().messages);
    useEffect(() => thread.subscribe(() => setMessages(thread.getState().messages)), [thread]);
    const [query, setQuery] = useState("");
    const finding = Boolean(query.trim());
    const entries = useMemo(() => (finding ? [] : questionIndex(messages, contexts)), [finding, messages, contexts]);
    const found = useMemo(() => (finding ? findInMessages(messages, query) : []), [finding, messages, query]);
    const input = useRef(null);
    // 手机上不抢光标：键盘一弹出来目录就看不见了。
    useEffect(() => { if (window.matchMedia?.("(pointer: fine)").matches)
        input.current?.focus(); }, []);
    const show = (id) => {
        close();
        scrollToMessage(root.current, id, query);
    };
    const onKeyDown = (event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing && found[0])
            show(found[0].id);
    };
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "ask-index-find", children: _jsx(Input, { ref: input, size: "sm", value: query, placeholder: "\u5728\u8FD9\u6761\u5BF9\u8BDD\u91CC\u627E", "aria-label": "\u5728\u8FD9\u6761\u5BF9\u8BDD\u91CC\u627E", autoComplete: "off", onChange: (event) => setQuery(event.target.value), onKeyDown: onKeyDown }) }), earlier ? (_jsx(AskHeadMenuItem, { icon: _jsx(UpIcon, { ...ITEM_ICON, "aria-hidden": true }), label: "\u770B\u66F4\u65E9\u7684", hint: finding ? "更早的还没读进来，读了接着找" : "更早的几问还没读进来", disabled: earlier.loading, onClick: () => { if (!finding)
                    close(); earlier.load(); } })) : null, finding ? found.map(({ id, n, role, before, hit, after, count }) => (_jsx(AskHeadMenuItem, { icon: _jsx("span", { className: "ask-index-n", children: n }), label: _jsxs(_Fragment, { children: [before, _jsx("mark", { className: "ask-index-hit", children: hit }), after] }), trailing: `${role === "user" ? "问" : "答"}${count > 1 ? ` · ${count} 处` : ""}`, onClick: () => show(id) }, id))) : entries.map((entry) => (_jsx(AskHeadMenuItem, { icon: _jsx("span", { className: "ask-index-n", children: entry.n }), label: entry.text, trailing: entry.where || undefined, onClick: () => show(entry.id) }, entry.id))), finding && !found.length ? _jsx("p", { className: "ask-index-empty", children: "\u6CA1\u6709\u627E\u5230\u3002" }) : null, !finding && !entries.length ? _jsx("p", { className: "ask-index-empty", children: "\u8FD8\u6CA1\u6709\u95EE\u8FC7\u3002" }) : null] }));
}
export function AskQuestionIndex(props) {
    const [open, setOpen] = useState(false);
    return (_jsx(AskHeadMenu, { className: "ask-index", title: "\u95EE\u9898\u76EE\u5F55\uFF1A\u8FD9\u6761\u5BF9\u8BDD\u91CC\u95EE\u8FC7\u7684\u6BCF\u4E00\u95EE\uFF0C\u70B9\u4E86\u6EDA\u8FC7\u53BB\uFF1B\u4E5F\u80FD\u5728\u5BF9\u8BDD\u91CC\u627E\u5B57", label: _jsx(OutlineIcon, { ...ITEM_ICON, "aria-hidden": true }), onOpenChange: setOpen, children: (close) => (open ? _jsx(IndexBody, { ...props, close: close }) : null) }));
}

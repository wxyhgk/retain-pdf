import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 输入框上面：排着的几问（2026-12-26）。正在答时也能接着问，答完自动发下一问；每一问能撤回（字放回输入框），
// 停掉、没答成以后队列停住，给「接着发」。停靠的窗口和写在页边的共用。
import { createContext, useContext } from "react";
import { useAui } from "@assistant-ui/react";
import { CloseIcon, SMALL_ICON } from "@retainpdf/icons";
import { Button } from "@retainpdf/ui";
export const AskQueueContext = createContext(null);
export function QueueStrip() {
    const queue = useContext(AskQueueContext);
    const aui = useAui();
    if (!queue?.rows.length)
        return null;
    const take = async (id) => {
        const text = await queue.withdraw(id);
        // 正在写别的就不去动它。
        if (text && !aui.composer.getState().text.trim())
            aui.composer.setText(text);
    };
    const waiting = queue.rows.filter(({ error }) => !error).length;
    return (_jsxs("div", { className: "ask-queue", role: "group", "aria-label": "\u6392\u7740\u7684\u95EE\u9898", children: [queue.paused && waiting ? (_jsxs("p", { className: "ask-queue-paused", children: ["\u505C\u4F4F\u4E86\uFF0C\u8FD8\u6709 ", waiting, " \u95EE\u6CA1\u53D1", _jsx(Button, { className: "ask-queue-word", onClick: queue.resume, children: "\u63A5\u7740\u53D1" })] })) : null, _jsx("ul", { className: "ask-queue-list", children: queue.rows.map((row) => (_jsxs("li", { className: "ask-queue-row", "data-failed": row.error ? "1" : undefined, children: [_jsx("span", { className: "ask-queue-state", children: row.error ? "没排上" : "排着" }), _jsx("span", { className: "ask-queue-text", title: row.error ? `${row.text}\n\n${row.error}` : row.text, children: row.text }), row.error ? _jsx(Button, { className: "ask-queue-word", title: row.error, onClick: () => queue.retry(row), children: "\u518D\u53D1" }) : null, row.placed || row.error ? (_jsx(Button, { className: "ask-icon ask-queue-drop", "aria-label": "\u64A4\u56DE\u8FD9\u4E00\u95EE", title: "\u64A4\u56DE\uFF0C\u653E\u56DE\u8F93\u5165\u6846", onClick: () => void take(row.id), children: _jsx(CloseIcon, { ...SMALL_ICON, "aria-hidden": true }) })) : null] }, row.id))) })] }));
}

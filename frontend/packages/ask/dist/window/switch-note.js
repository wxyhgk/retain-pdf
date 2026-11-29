import { jsxs as _jsxs } from "react/jsx-runtime";
// 换了 agent（会开新会话）浮在输入框上方的一句「换成 X，前面聊的会带过去」，2.6 秒后淡掉（2026-11-29：以前换完什么都不说，
// 用户怕前面聊的丢了）。样式在 styles/ask/composer.css 的 .ask-switch-note。
import { useCallback, useEffect, useState } from "react";
export function useSwitchNote() {
    const [note, setNote] = useState(null);
    useEffect(() => {
        if (!note)
            return;
        const timer = setTimeout(() => setNote(null), 2600);
        return () => clearTimeout(timer);
    }, [note]);
    const show = useCallback((name) => setNote((old) => ({ name, serial: (old?.serial || 0) + 1 })), []);
    return { note, show };
}
export function SwitchNote({ note, carried }) {
    if (!note)
        return null;
    return (_jsxs("p", { className: "ask-switch-note", role: "status", children: ["\u6362\u6210 ", note.name, carried ? "，前面聊的会带过去" : ""] }, note.serial));
}

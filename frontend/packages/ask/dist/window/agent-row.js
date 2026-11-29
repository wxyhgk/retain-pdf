import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 输入框那一行 ACP 按钮的弹窗（answerer-dialog.tsx 的 AgentDialog）里的 agent：能用的列在第一页（点了就换），没装的收进
// 「更多 agent」那一页（2026-11-29 用户：以前几十个「要先装」的胶囊全摊在下拉最上面，「非常乱」）。点没装的给安装命令。
import { createContext, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@retainpdf/ui";
import { useCopyToClipboard } from "../ui/hooks/use-copy-to-clipboard.js";
import { AgentIcon } from "./BrandIcon.js";
/** 下拉里写短一点：「RetainPDF 自带模型」→「自带模型」。 */
export function shortAgentName(name) {
    return name.replace(/^RetainPDF\s*/, "") || name;
}
export const AskAgentsContext = createContext(null);
/** 能用的、没装的分开（宿主给的顺序不变）。 */
export function splitAgents(agents) {
    return { ready: agents.filter((agent) => agent.available !== false), missing: agents.filter((agent) => agent.available === false) };
}
export function InstallHint({ agent }) {
    const { isCopied, copyToClipboard } = useCopyToClipboard();
    if (!agent.install)
        return _jsx("p", { className: "ask-answerer-install", children: agent.reason || "这台电脑上还用不了。" });
    return (_jsxs("p", { className: "ask-answerer-install", children: [_jsx("span", { children: "\u5728\u7EC8\u7AEF\u91CC\u8DD1\u4E00\u6B21\uFF0C\u88C5\u597D\u540E\u91CD\u5F00\u63D0\u95EE\u7A97\uFF1A" }), _jsx("code", { title: agent.install, children: agent.install }), _jsx(Button, { className: "ask-icon", "aria-label": `复制「${agent.name}」的安装命令`, title: isCopied ? "已复制" : "复制安装命令", onClick: () => copyToClipboard(agent.install || ""), children: _jsx(Copy, { size: 13, "aria-hidden": true }) })] }));
}
/** ACP 弹窗第一页：能用的 agent 一行一个，点了就换（换 agent 会开新会话，主对话照旧接着）。 */
export function AgentRow({ agents, agentId, onAgent }) {
    const { ready } = splitAgents(agents);
    if (!ready.length)
        return null;
    return (_jsx("div", { className: "ask-answerer-list", role: "radiogroup", "aria-label": "\u8C01\u6765\u7B54", children: ready.map((agent) => (_jsxs(Button, { role: "radio", "aria-checked": agent.id === agentId, className: "ask-answerer-item ask-answerer-agent", title: agent.description || agent.name, onClick: () => onAgent(agent.id), children: [_jsx(AgentIcon, { id: agent.id, name: agent.name, size: 16 }), _jsx("span", { className: "ask-answerer-item-name", children: shortAgentName(agent.name) }), agent.id === agentId ? _jsx(Check, { size: 14, className: "ask-answerer-check", "aria-hidden": true }) : null] }, agent.id))) }));
}
/** 「更多 agent」那一页：没装的一行一个，点开给安装命令（再点收起）。 */
export function MissingAgents({ agents }) {
    const [open, setOpen] = useState(null);
    return (_jsx("div", { className: "ask-answerer-list", children: agents.map((agent) => (_jsxs("div", { className: "ask-answerer-missing", children: [_jsxs(Button, { className: "ask-answerer-item ask-answerer-agent", "data-missing": "true", "aria-expanded": open === agent.id, title: `${agent.name}：${agent.reason || "要先装"}`, onClick: () => setOpen((current) => (current === agent.id ? null : agent.id)), children: [_jsx(AgentIcon, { id: agent.id, name: agent.name, size: 16 }), _jsx("span", { className: "ask-answerer-item-name", children: shortAgentName(agent.name) }), _jsx("small", { children: "\u8981\u5148\u88C5" })] }), open === agent.id ? _jsx(InstallHint, { agent: agent }) : null] }, agent.id))) }));
}

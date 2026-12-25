import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 输入框那一行 ACP 按钮的弹窗（answerer-dialog.tsx 的 AgentDialog）里的 agent：能用的列在第一页（点了就换），没装的收进
// 「更多 agent」那一页（2026-11-29 用户：以前几十个「要先装」的胶囊全摊在下拉最上面，「非常乱」）。点没装的给安装命令。
// 2026-12-02：宿主能代装的（后端装进自己的目录，不碰用户全局）多一个「装上」；推荐的（OpenCode，有免费模型）没装时第一页就给「装上」。
import { createContext, useState } from "react";
import { CopyIcon, DoneIcon, DownloadIcon, ITEM_ICON, LoadingIcon } from "@retainpdf/icons";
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
/** 「装上」按钮：宿主能代装、这个 agent 也能装时才画；正在装转圈、按不动。 */
export function InstallButton({ agent, install, installingId }) {
    if (!install || !agent.installable)
        return null;
    const busy = installingId === agent.id || Boolean(agent.installing);
    return (_jsxs(Button, { className: "ask-answerer-install-go", disabled: busy, title: `让 RetainPDF 把「${agent.name}」装进自己的目录（不动你电脑上别的东西）`, onClick: () => install(agent), children: [busy ? _jsx(LoadingIcon, { ...ITEM_ICON, className: "ask-spin", "aria-hidden": true }) : _jsx(DownloadIcon, { ...ITEM_ICON, "aria-hidden": true }), _jsx("span", { children: busy ? "正在装" : "装上" })] }));
}
export function InstallHint({ agent, install, installingId }) {
    const { isCopied, copyToClipboard } = useCopyToClipboard();
    const go = install && agent.installable ? _jsx(InstallButton, { agent: agent, install: install, installingId: installingId }) : null;
    if (!agent.install)
        return _jsx("p", { className: "ask-answerer-install", children: go || agent.reason || "这台电脑上还用不了。" });
    return (_jsxs("p", { className: "ask-answerer-install", children: [go, _jsx("span", { children: "\u5728\u7EC8\u7AEF\u91CC\u8DD1\u4E00\u6B21\uFF0C\u88C5\u597D\u540E\u91CD\u5F00\u63D0\u95EE\u7A97\uFF1A" }), _jsx("code", { title: agent.install, children: agent.install }), _jsx(Button, { className: "ask-icon", "aria-label": `复制「${agent.name}」的安装命令`, title: isCopied ? "已复制" : "复制安装命令", onClick: () => copyToClipboard(agent.install || ""), children: _jsx(CopyIcon, { ...ITEM_ICON, "aria-hidden": true }) })] }));
}
/** ACP 弹窗第一页：能用的 agent 一行一个，点了就换（换 agent 会开新会话，主对话照旧接着）。 */
export function AgentRow({ agents, agentId, onAgent }) {
    const { ready } = splitAgents(agents);
    if (!ready.length)
        return null;
    return (_jsx("div", { className: "ask-answerer-list", role: "radiogroup", "aria-label": "\u8C01\u6765\u7B54", children: ready.map((agent) => (_jsxs(Button, { role: "radio", "aria-checked": agent.id === agentId, className: "ask-answerer-item ask-answerer-agent", title: agent.description || agent.name, onClick: () => onAgent(agent.id), children: [_jsx(AgentIcon, { id: agent.id, name: agent.name, size: 16 }), _jsx("span", { className: "ask-answerer-item-name", children: shortAgentName(agent.name) }), agent.tag ? _jsx("small", { children: agent.tag }) : null, agent.id === agentId ? _jsx(DoneIcon, { ...ITEM_ICON, className: "ask-answerer-check", "aria-hidden": true }) : null] }, agent.id))) }));
}
/** 「更多 agent」那一页：没装的一行一个，点开给安装命令（再点收起）。 */
export function MissingAgents({ agents, install, installingId }) {
    const [open, setOpen] = useState(null);
    return (_jsx("div", { className: "ask-answerer-list", children: agents.map((agent) => (_jsxs("div", { className: "ask-answerer-missing", children: [_jsxs(Button, { className: "ask-answerer-item ask-answerer-agent", "data-missing": "true", "aria-expanded": open === agent.id, title: `${agent.name}：${agent.reason || "要先装"}`, onClick: () => setOpen((current) => (current === agent.id ? null : agent.id)), children: [_jsx(AgentIcon, { id: agent.id, name: agent.name, size: 16 }), _jsx("span", { className: "ask-answerer-item-name", children: shortAgentName(agent.name) }), _jsxs("small", { children: [agent.tag ? `${agent.tag} · ` : "", installingId === agent.id || agent.installing ? "正在装" : "要先装"] })] }), open === agent.id ? _jsx(InstallHint, { agent: agent, install: install, installingId: installingId }) : null] }, agent.id))) }));
}
/** ACP 弹窗第一页：推荐的 agent 没装、宿主能代装时，列在能用的下面，一点就装（装好换成它）。 */
export function RecommendedInstall({ agents, install, installingId }) {
    const agent = agents.find((entry) => entry.recommended && entry.available === false && entry.installable);
    if (!agent || !install)
        return null;
    return (_jsxs("div", { className: "ask-answerer-item ask-answerer-agent ask-answerer-recommend", title: agent.description || agent.name, children: [_jsx(AgentIcon, { id: agent.id, name: agent.name, size: 16 }), _jsx("span", { className: "ask-answerer-item-name", children: shortAgentName(agent.name) }), agent.tag ? _jsx("small", { children: agent.tag }) : null, _jsx(InstallButton, { agent: agent, install: install, installingId: installingId })] }));
}
/** 窗口顶上一行：正在装哪个（装好就能问），或者没装上的原因和「再试」。 */
export function InstallNote({ installing, onRetry }) {
    if (!installing.error) {
        return (_jsxs("p", { className: "ask-install-note", role: "status", children: [_jsx(LoadingIcon, { ...ITEM_ICON, className: "ask-spin", "aria-hidden": true }), "\u6B63\u5728\u88C5 ", installing.name, "\uFF0C\u88C5\u597D\u5C31\u80FD\u95EE\uFF08\u7B2C\u4E00\u6B21\u8981\u4E0B\u8F7D\uFF0C\u53EF\u80FD\u8981\u4E00\u4E24\u5206\u949F\uFF09\u3002"] }));
    }
    return (_jsxs("p", { className: "ask-install-note ask-error", role: "alert", children: [installing.name, " \u6CA1\u88C5\u4E0A\uFF1A", installing.error, _jsx(Button, { className: "ask-answerer-install-go", onClick: onRetry, children: "\u518D\u8BD5" })] }));
}

import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * 输入框那一行的两颗按钮各自的弹窗（2026-11-29 用户：下拉「非常乱，应该做成弹窗的形式，然后用滑动的窗口」；
 * 又说 agent 和模型「得分成两栏」、思考强度也单独一栏——输入框底下是「+、图片、ACP、模型、思考」）。
 *
 * 都是从按钮正上方长出来的弹窗（SlideDialog），能两页左右滑：左上角「返回」或 Esc 滑回第一页；第一页上 Esc 关弹窗。
 * - ACP 按钮（AgentDialog）：按钮只有图标；第一页能用的 agent（点了就换），「更多 agent」一行滑进去看没装的、点了给安装命令。
 * - 模型按钮（ModelDialog）：一页模型列表（多了有搜索），选了就关。
 * 思考强度又单独一颗按钮（thinking-dial.tsx，2026-11-29 用户：「思考强度也单独搞一栏」）。
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { BotIcon, CARET_ICON, CaretIcon, CloseIcon, DoneIcon, ITEM_ICON, NextIcon, PrevIcon } from "@retainpdf/icons";
import { Button, Input } from "@retainpdf/ui";
import { AgentIcon, BrandIcon, brandFor } from "./BrandIcon.js";
import { AgentRow, MissingAgents, RecommendedInstall, shortAgentName, splitAgents } from "./agent-row.js";
/** 两页左右滑的弹窗壳：第一页 main，第二页 sub（滑回第一页时第二页不清，免得滑的过程中先变空）。
 * 从按钮正上方长出来（Radix Popover，和思考按钮的竖滑块一样），不居中、不加遮罩：提问窗贴在右边时视线不用跳到屏幕中间，
 * 左边书页也不变暗（2026-11-29 改，以前是居中的 Dialog）。 */
function SlideDialog({ trigger, title, subTitle, main, footer, sub, startOnSub = false, onClosed }) {
    const [open, setOpen] = useState(false);
    // 没有第一页时一直在第二页（agent 给不给模型会变，不能只在开始时定）。
    const [wantSub, setOnSub] = useState(false);
    const onSub = startOnSub || wantSub;
    const titleId = useId();
    const mainRef = useRef(null);
    const subRef = useRef(null);
    const onOpenChange = (next) => {
        setOpen(next);
        if (!next) {
            setOnSub(false);
            onClosed?.();
        }
    };
    const pager = { go: (next) => setOnSub(next), close: () => onOpenChange(false) };
    // 弹窗高度跟着现在这一页（内容多高就多高，最高见 CSS 的 --ask-answerer-max），换页时高度带动画伸缩。
    const [height, setHeight] = useState(null);
    useLayoutEffect(() => {
        if (!open)
            return;
        const page = onSub ? subRef.current : mainRef.current;
        if (!page)
            return;
        setHeight(page.offsetHeight);
        if (typeof ResizeObserver === "undefined")
            return;
        const observer = new ResizeObserver(() => setHeight(page.offsetHeight));
        observer.observe(page);
        return () => observer.disconnect();
    }, [open, onSub]);
    // 滑过去以后把焦点放到那一页（返回按钮 / 选中的那一行），键盘用户不会停在看不见的那页上。
    useEffect(() => {
        if (!open)
            return;
        const target = onSub
            ? subRef.current?.querySelector(".ask-answerer-back, button")
            : mainRef.current?.querySelector("[aria-checked='true'], [aria-selected='true'], button");
        target?.focus({ preventScroll: true });
    }, [onSub, open]);
    const close = (_jsx(PopoverPrimitive.Close, { asChild: true, children: _jsx(Button, { className: "ask-icon ask-answerer-close", "aria-label": "\u5173\u6389", children: _jsx(CloseIcon, { ...ITEM_ICON, "aria-hidden": true }) }) }));
    return (_jsxs(PopoverPrimitive.Root, { open: open, onOpenChange: onOpenChange, children: [_jsx(PopoverPrimitive.Trigger, { asChild: true, children: _jsxs(Button, { className: "ask-config-trigger", "data-kind": trigger.kind, "aria-label": trigger.title, title: trigger.title, children: [trigger.icon ? _jsx("span", { className: "ask-config-icon", children: trigger.icon }) : null, trigger.label ? _jsx("span", { className: "ask-config-label", children: trigger.label }) : null, _jsx(CaretIcon, { ...CARET_ICON, className: "ask-config-chevron", "aria-hidden": true })] }) }), _jsx(PopoverPrimitive.Portal, { children: _jsx(PopoverPrimitive.Content, { className: "ask-answerer-dialog", style: height ? { "--ask-answerer-h": `${height}px` } : undefined, side: "top", align: "start", sideOffset: 8, collisionPadding: 8, "aria-labelledby": titleId, onOpenAutoFocus: (event) => event.preventDefault(), onEscapeKeyDown: (event) => {
                        if (!onSub || startOnSub)
                            return;
                        event.preventDefault();
                        setOnSub(false);
                    }, children: _jsxs("div", { className: "ask-answerer-track", "data-page": onSub ? "sub" : "main", children: [_jsxs("section", { ref: mainRef, className: "ask-answerer-page", "aria-hidden": onSub || undefined, inert: onSub || undefined, children: [_jsxs("header", { className: "ask-answerer-head", children: [_jsx("h2", { id: startOnSub ? undefined : titleId, className: "ask-answerer-heading", children: title }), close] }), _jsx("div", { className: "ask-answerer-scroll", children: startOnSub ? null : main(pager) }), startOnSub || !footer ? null : footer(pager)] }), _jsxs("section", { ref: subRef, className: "ask-answerer-page", "aria-hidden": !onSub || undefined, inert: !onSub || undefined, children: [_jsxs("header", { className: "ask-answerer-head", children: [startOnSub ? null : (_jsxs(Button, { className: "ask-answerer-back", onClick: () => setOnSub(false), children: [_jsx(PrevIcon, { ...ITEM_ICON, "aria-hidden": true }), _jsx("span", { children: "\u8FD4\u56DE" })] })), _jsx("span", { id: startOnSub ? titleId : undefined, className: "ask-answerer-heading ask-answerer-subheading", children: subTitle }), close] }), _jsx("div", { className: "ask-answerer-scroll", children: sub })] })] }) }) })] }));
}
/** ACP 按钮：现在是哪个 agent；点开换 agent、看没装的。能用的不止一个、或者有没装的才画。 */
export function AgentDialog({ who }) {
    const { ready, missing } = splitAgents(who.agents);
    const agent = who.agents.find((entry) => entry.id === who.agentId);
    if (who.agents.length < 2)
        return null;
    const name = agent ? shortAgentName(agent.name) : "选 agent";
    return (_jsx(SlideDialog
    // 只有图标，名字在悬停里（2026-11-29 用户：「减少文字」）。
    , { 
        // 只有图标，名字在悬停里（2026-11-29 用户：「减少文字」）。
        trigger: { kind: "agent", icon: agent ? _jsx(AgentIcon, { id: agent.id, name: agent.name, size: 15 }) : _jsx(BotIcon, { ...ITEM_ICON, "aria-hidden": true }), label: agent ? "" : name, title: `ACP agent：${agent?.name || "没选"}` }, title: "ACP agent", subTitle: "\u66F4\u591A agent", main: ({ go, close }) => (_jsxs(_Fragment, { children: [ready.length ? (_jsx(AgentRow, { agents: ready, agentId: who.agentId, onAgent: (id) => { who.onAgent(id); close(); } })) : null, _jsx(RecommendedInstall, { agents: missing, install: who.install, installingId: who.installingId }), missing.length ? (_jsxs(Button, { className: "ask-answerer-item ask-answerer-more", onClick: () => go(true), children: [_jsx("span", { className: "ask-answerer-item-name", children: "\u66F4\u591A agent" }), _jsxs("small", { children: [missing.length, " \u4E2A\u8981\u5148\u88C5"] }), _jsx(NextIcon, { ...ITEM_ICON, "aria-hidden": true })] })) : null] })), sub: _jsx(MissingAgents, { agents: missing, install: who.install, installingId: who.installingId }) }));
}
/** 模型多（8 个以上）时第一页有搜索框：名字、值、组名里有就留下。 */
export function filterModels(model, query) {
    const words = query.trim().toLowerCase();
    if (!words)
        return model.options;
    return model.options.filter((choice) => `${choice.name} ${choice.value} ${choice.group || ""}`.toLowerCase().includes(words));
}
/** 模型按钮：现在的模型；点开选模型，选了就关（思考强度是旁边单独的按钮，thinking-dial.tsx）。agent 不给模型时不画。 */
export function ModelDialog({ trigger, model, setModel }) {
    const [query, setQuery] = useState("");
    const models = useMemo(() => (model ? filterModels(model, query) : []), [model, query]);
    if (!model)
        return null;
    return (_jsx(SlideDialog, { trigger: { kind: "model", ...trigger }, title: "\u6A21\u578B", subTitle: "", onClosed: () => setQuery(""), main: ({ close }) => (_jsxs(_Fragment, { children: [model.options.length > 8 ? (_jsx(Input, { className: "ask-answerer-search", size: "sm", type: "search", placeholder: "\u627E\u6A21\u578B\u2026", "aria-label": "\u627E\u6A21\u578B", value: query, onChange: (event) => setQuery(event.target.value) })) : null, _jsxs("div", { className: "ask-answerer-list", role: "listbox", "aria-label": "\u6A21\u578B", children: [models.map((choice) => {
                            const selected = choice.value === `${model.currentValue}`;
                            return (_jsxs(Button, { role: "option", "aria-selected": selected, className: "ask-answerer-item ask-answerer-model", title: choice.description || choice.name, onClick: () => {
                                    if (!selected)
                                        setModel(choice.value);
                                    close();
                                }, children: [_jsx(BrandIcon, { brand: brandFor(choice.value, choice.name, choice.group), size: 16, title: choice.group || choice.name }), _jsxs("span", { className: "ask-answerer-item-text", children: [_jsx("span", { className: "ask-answerer-item-name", children: choice.name }), choice.group ? _jsx("small", { children: choice.group }) : null] }), selected ? _jsx(DoneIcon, { ...ITEM_ICON, className: "ask-answerer-check", "aria-hidden": true }) : null] }, choice.value));
                        }), !models.length ? _jsx("p", { className: "ask-answerer-empty", children: "\u6CA1\u6709\u53EB\u8FD9\u4E2A\u7684\u6A21\u578B" }) : null] })] })), sub: null }));
}

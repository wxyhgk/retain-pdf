import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Thread 的「正在回答」指示（2026-11-29 从 blocks.tsx 挪出来，那个文件要在 380 行以内）。
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { SMALL_ICON, ThinkIcon } from "@retainpdf/icons";
import { AskConfigContext, currentEffort, levelName, splitConfig } from "./AskModelPicker.js";
import { AskAgentsContext, shortAgentName } from "./agent-row.js";
/** 第一段到之前等多久就补一句「还在等」（本机 agent 起进程、模型排队都可能慢），不说的话像卡住了。 */
export const ASK_SLOW_HINT_MS = 10_000;
/** 没给就当已经问出去了。 */
export const AskPhaseContext = createContext({ get: () => "asking", subscribe: () => () => { } });
/**
 * Thread 的「正在回答」指示（还没有任何内容时它会画）。2026-11-29 起不只一句静态的「在想…」：
 * 分两步（连上 agent / 在想），开着深度思考时带一个按档位上色的小脑子和档位名，2 秒以后跳秒数；
 * 等满 ASK_SLOW_HINT_MS 补一句（开着深度思考说「想得深会慢一些」，不然说还在等回应）。秒数不念给读屏。
 */
export function Waiting() {
    const phaseStore = useContext(AskPhaseContext);
    const phase = useSyncExternalStore(phaseStore.subscribe, phaseStore.get, phaseStore.get);
    const config = useContext(AskConfigContext);
    const who = useContext(AskAgentsContext);
    const [seconds, setSeconds] = useState(0);
    useEffect(() => {
        const mounted = Date.now();
        const timer = window.setInterval(() => setSeconds(Math.max(0, Math.floor((Date.now() - (phaseStore.since?.() ?? mounted)) / 1000))), 1000);
        return () => window.clearInterval(timer);
    }, [phaseStore]);
    const effort = currentEffort(config?.options ?? []);
    const thought = splitConfig(config?.options ?? []).thought;
    const level = thought?.options.find((choice) => choice.value === `${thought.currentValue}`);
    const agent = who?.agents.find((entry) => entry.id === who.agentId);
    const slow = seconds * 1000 >= ASK_SLOW_HINT_MS;
    return (_jsxs("div", { className: "ask-waiting", role: "status", "data-phase": phase, children: [_jsx("span", { className: "ask-dot", "aria-hidden": true }), _jsx("span", { className: "ask-waiting-step", children: phase === "connecting" ? `连上 ${agent ? shortAgentName(agent.name) : "agent"}…` : phase === "cancelling" ? "正在停" : "在想" }, phase), effort?.on && level ? (_jsxs("span", { className: "ask-waiting-effort", style: { color: effort.color }, title: `思考强度：${levelName(level)}`, children: [_jsx(ThinkIcon, { ...SMALL_ICON, "aria-hidden": true }), levelName(level)] })) : null, seconds >= 2 ? _jsxs("span", { className: "ask-waiting-time", "aria-hidden": true, children: [seconds, "s"] }) : null, slow && phase !== "cancelling" ? _jsx("span", { className: "ask-waiting-hint", children: effort?.on ? "想得深会慢一些" : "还在等回应" }) : null] }));
}

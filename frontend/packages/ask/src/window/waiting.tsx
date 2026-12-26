// Thread 的「正在回答」指示（2026-11-29 从 blocks.tsx 挪出来，那个文件要在 380 行以内）。
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactElement } from "react";
import { SMALL_ICON, ThinkIcon } from "@retainpdf/icons";

import { AskConfigContext, currentEffort, levelName, splitConfig } from "./AskModelPicker.js";
import { AskAgentsContext, shortAgentName } from "./agent-row.js";

/** 第一段到之前等多久就补一句「还在等」（本机 agent 起进程、模型排队都可能慢），不说的话像卡住了。 */
export const ASK_SLOW_HINT_MS = 10_000;

/** 这一问走到哪一步：connecting 在连 agent；asking 问出去了，还没回第一个字；cancelling 按了停，还没停下来。 */
export type AskPhase = "connecting" | "asking" | "cancelling";
/** since：这一轮什么时候开始的（刷新以后接着看，秒数不从零数起）；不知道是 null。 */
export type AskPhaseStore = { get: () => AskPhase; subscribe: (listener: () => void) => () => void; since?: () => number | null };

/** 没给就当已经问出去了。 */
export const AskPhaseContext = createContext<AskPhaseStore>({ get: () => "asking", subscribe: () => () => {} });

/**
 * Thread 的「正在回答」指示（还没有任何内容时它会画）。2026-11-29 起不只一句静态的「在想…」：
 * 分两步（连上 agent / 在想），开着深度思考时带一个按档位上色的小脑子和档位名，2 秒以后跳秒数；
 * 等满 ASK_SLOW_HINT_MS 补一句（开着深度思考说「想得深会慢一些」，不然说还在等回应）。秒数不念给读屏。
 */
export function Waiting(): ReactElement {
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
  return (
    <div className="ask-waiting" role="status" data-phase={phase}>
      <span className="ask-dot" aria-hidden />
      <span key={phase} className="ask-waiting-step">{phase === "connecting" ? `连上 ${agent ? shortAgentName(agent.name) : "agent"}…` : phase === "cancelling" ? "正在停" : "在想"}</span>
      {effort?.on && level ? (
        <span className="ask-waiting-effort" style={{ color: effort.color }} title={`思考强度：${levelName(level)}`}>
          <ThinkIcon {...SMALL_ICON} aria-hidden />
          {levelName(level)}
        </span>
      ) : null}
      {seconds >= 2 ? <span className="ask-waiting-time" aria-hidden>{seconds}s</span> : null}
      {slow && phase !== "cancelling" ? <span className="ask-waiting-hint">{effort?.on ? "想得深会慢一些" : "还在等回应"}</span> : null}
    </div>
  );
}


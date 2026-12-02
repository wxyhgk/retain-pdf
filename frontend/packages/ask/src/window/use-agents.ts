// 提问窗的 agent 列表（2026-12-02 从 AskWindow 挪出来）：列出来、挑默认的（上次用的 → 推荐的 → 第一个能用的）、代装没装的。
// 2026-12-02 用户：「最好我们直接默认接入 opencode，因为这个有免费额度」——一个能用的都没有、推荐的能代装时，打开窗口就装上它。
import { useCallback, useEffect, useRef, useState } from "react";

import type { AskAgent, AskPort } from "../contract.js";
import { loadWindowMemory, pickAgent } from "./window-memory.js";

/** 正在装（或没装上）的那个：窗口顶上一行字说明。 */
export type AskAgentInstall = { id: string; name: string; error: string };

/** 一个能用的都没有时，自动装推荐的那个（宿主能代装、或者后端已经在装）。有能用的就不动，让用户自己点。 */
export function autoInstallTarget(agents: readonly AskAgent[]): AskAgent | null {
  if (agents.some((agent) => agent.available !== false)) return null;
  return agents.find((agent) => agent.recommended && (agent.installable || agent.installing)) || null;
}

/** 换了列表以后的 agent：原来选的还能用就不动，不然重新挑。 */
export function keepOrPick(list: readonly AskAgent[], current: string, remembered: string | undefined): string {
  return current && list.some((agent) => agent.id === current && agent.available !== false) ? current : pickAgent(list, remembered);
}

export function useAskAgents(port: AskPort) {
  const [agents, setAgents] = useState<AskAgent[] | null>(null);
  const [agentId, setAgentId] = useState("");
  const [loadError, setLoadError] = useState("");
  const [installing, setInstalling] = useState<AskAgentInstall | null>(null);
  const adopt = useCallback((list: AskAgent[]) => {
    setAgents(list);
    setAgentId((current) => keepOrPick(list, current, loadWindowMemory().agentId));
  }, []);

  useEffect(() => {
    let cancelled = false;
    port.listAgents().then(
      (list) => !cancelled && adopt(list),
      (error) => !cancelled && setLoadError(error instanceof Error ? error.message : String(error)),
    );
    return () => {
      cancelled = true;
    };
  }, [port, adopt]);

  /** 代装：装好了换上新列表，回 true；没装上留一行原因（能再点一次）。 */
  const install = useCallback(async (agent: AskAgent): Promise<boolean> => {
    if (!port.installAgent) return false;
    setInstalling({ id: agent.id, name: agent.name, error: "" });
    try {
      adopt(await port.installAgent(agent.id));
      setInstalling(null);
      return true;
    } catch (error) {
      setInstalling({ id: agent.id, name: agent.name, error: error instanceof Error ? error.message : String(error) });
      return false;
    }
  }, [port, adopt]);

  const autoTried = useRef(false);
  useEffect(() => {
    if (!agents || autoTried.current || !port.installAgent) return;
    const target = autoInstallTarget(agents);
    if (!target) return;
    autoTried.current = true;
    void install(target);
  }, [agents, port, install]);

  return { agents, agentId, setAgentId, loadError, installing, install };
}

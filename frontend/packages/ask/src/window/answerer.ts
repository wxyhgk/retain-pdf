// 用户现在选的「谁来答」：和提问窗挑 agent 的规矩一样（上次用的 → 推荐的 → 第一个能用的），带上给它选过的模型、思考强度。
import type { AskAgent } from "../contract.js";
import { loadDesiredConfig } from "./config-memory.js";
import { loadWindowMemory, pickAgent } from "./window-memory.js";

export type AskAnswerer = { agent: AskAgent; config: Readonly<Record<string, string | boolean>> };

/** 一个能用的都没有是 null。 */
export function currentAnswerer(agents: readonly AskAgent[]): AskAnswerer | null {
  const id = pickAgent(agents, loadWindowMemory().agentId);
  const agent = agents.find((entry) => entry.id === id);
  return agent ? { agent, config: loadDesiredConfig(id) } : null;
}

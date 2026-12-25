import { loadDesiredConfig } from "./config-memory.js";
import { loadWindowMemory, pickAgent } from "./window-memory.js";
/** 一个能用的都没有是 null。 */
export function currentAnswerer(agents) {
    const id = pickAgent(agents, loadWindowMemory().agentId);
    const agent = agents.find((entry) => entry.id === id);
    return agent ? { agent, config: loadDesiredConfig(id) } : null;
}

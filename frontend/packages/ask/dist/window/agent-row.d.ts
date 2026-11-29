import { type ReactElement } from "react";
import type { AskAgent } from "../contract.js";
/** 下拉里写短一点：「RetainPDF 自带模型」→「自带模型」。 */
export declare function shortAgentName(name: string): string;
export type AskAgentsState = {
    agents: readonly AskAgent[];
    agentId: string;
    onAgent: (id: string) => void;
};
export declare const AskAgentsContext: import("react").Context<AskAgentsState>;
/** 能用的、没装的分开（宿主给的顺序不变）。 */
export declare function splitAgents(agents: readonly AskAgent[]): {
    ready: AskAgent[];
    missing: AskAgent[];
};
export declare function InstallHint({ agent }: {
    agent: AskAgent;
}): ReactElement;
/** ACP 弹窗第一页：能用的 agent 一行一个，点了就换（换 agent 会开新会话，主对话照旧接着）。 */
export declare function AgentRow({ agents, agentId, onAgent }: AskAgentsState): ReactElement | null;
/** 「更多 agent」那一页：没装的一行一个，点开给安装命令（再点收起）。 */
export declare function MissingAgents({ agents }: {
    agents: readonly AskAgent[];
}): ReactElement;

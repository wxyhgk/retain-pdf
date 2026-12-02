import { type ReactElement } from "react";
import type { AskAgent } from "../contract.js";
import type { AskAgentInstall } from "./use-agents.js";
/** 下拉里写短一点：「RetainPDF 自带模型」→「自带模型」。 */
export declare function shortAgentName(name: string): string;
export type AskAgentsState = {
    agents: readonly AskAgent[];
    agentId: string;
    onAgent: (id: string) => void;
    /** 宿主能代装时给：点「装上」，装好就换成它。installingId 是正在装的那个。 */
    install?: (agent: AskAgent) => void;
    installingId?: string;
};
type InstallProps = Pick<AskAgentsState, "install" | "installingId">;
export declare const AskAgentsContext: import("react").Context<AskAgentsState>;
/** 能用的、没装的分开（宿主给的顺序不变）。 */
export declare function splitAgents(agents: readonly AskAgent[]): {
    ready: AskAgent[];
    missing: AskAgent[];
};
/** 「装上」按钮：宿主能代装、这个 agent 也能装时才画；正在装转圈、按不动。 */
export declare function InstallButton({ agent, install, installingId }: {
    agent: AskAgent;
} & InstallProps): ReactElement | null;
export declare function InstallHint({ agent, install, installingId }: {
    agent: AskAgent;
} & InstallProps): ReactElement;
/** ACP 弹窗第一页：能用的 agent 一行一个，点了就换（换 agent 会开新会话，主对话照旧接着）。 */
export declare function AgentRow({ agents, agentId, onAgent }: AskAgentsState): ReactElement | null;
/** 「更多 agent」那一页：没装的一行一个，点开给安装命令（再点收起）。 */
export declare function MissingAgents({ agents, install, installingId }: {
    agents: readonly AskAgent[];
} & InstallProps): ReactElement;
/** ACP 弹窗第一页：推荐的 agent 没装、宿主能代装时，列在能用的下面，一点就装（装好换成它）。 */
export declare function RecommendedInstall({ agents, install, installingId }: {
    agents: readonly AskAgent[];
} & InstallProps): ReactElement | null;
/** 窗口顶上一行：正在装哪个（装好就能问），或者没装上的原因和「再试」。 */
export declare function InstallNote({ installing, onRetry }: {
    installing: AskAgentInstall;
    onRetry: () => void;
}): ReactElement;
export {};

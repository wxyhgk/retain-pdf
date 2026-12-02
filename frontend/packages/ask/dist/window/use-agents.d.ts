import type { AskAgent, AskPort } from "../contract.js";
/** 正在装（或没装上）的那个：窗口顶上一行字说明。 */
export type AskAgentInstall = {
    id: string;
    name: string;
    error: string;
};
/** 一个能用的都没有时，自动装推荐的那个（宿主能代装、或者后端已经在装）。有能用的就不动，让用户自己点。 */
export declare function autoInstallTarget(agents: readonly AskAgent[]): AskAgent | null;
/** 换了列表以后的 agent：原来选的还能用就不动，不然重新挑。 */
export declare function keepOrPick(list: readonly AskAgent[], current: string, remembered: string | undefined): string;
export declare function useAskAgents(port: AskPort): {
    agents: AskAgent[];
    agentId: string;
    setAgentId: import("react").Dispatch<import("react").SetStateAction<string>>;
    loadError: string;
    installing: AskAgentInstall;
    install: (agent: AskAgent) => Promise<boolean>;
};

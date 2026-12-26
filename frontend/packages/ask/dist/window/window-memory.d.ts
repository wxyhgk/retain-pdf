export type AskWindowMemory = {
    dockWidth?: number;
    agentId?: string;
};
export declare function loadWindowMemory(): AskWindowMemory;
export declare function saveWindowMemory(patch: AskWindowMemory): void;
/** 列表里挑默认的 agent：上次用的（还能用的话），不然推荐的（2026-12-02 起是 OpenCode，有免费模型），再不然第一个能用的。 */
export declare function pickAgent(agents: readonly {
    id: string;
    available?: boolean;
    recommended?: boolean;
}[], remembered: string | undefined): string;

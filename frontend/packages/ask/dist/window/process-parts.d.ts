export type ProcessPart = {
    type: string;
    text?: string;
    toolName?: string;
    args?: unknown;
    argsText?: string;
    artifact?: unknown;
    timing?: {
        startedAt: number;
        completedAt?: number;
    };
};
/** 中途说的一句最多这么长。 */
export declare const ASIDE_LIMIT = 80;
export declare function isWork(part: ProcessPart): boolean;
/** 开始答了：写到第二段，或者写了一句多。早点收，别等人读起来了页面才跳；太早会把「我先翻一下」当成回答。 */
export declare function answerStarted(parts: readonly ProcessPart[]): boolean;
export declare function processParts(parts: readonly ProcessPart[], running: boolean): ReadonlySet<ProcessPart>;
/** 收起来的那一行：「想了 12 秒，翻书 5 次」。 */
export declare function processSummary(parts: readonly ProcessPart[]): string;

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
/** 中途说的一句最多这么长；正文写到比它长，就算开始答了。 */
export declare const ASIDE_LIMIT = 80;
export declare function isWork(part: ProcessPart): boolean;
/** 最后一次思考、用工具之后写了多少字。 */
export declare function answerLength(parts: readonly ProcessPart[]): number;
export declare function processParts(parts: readonly ProcessPart[], running: boolean): ReadonlySet<ProcessPart>;
/** 收起来的那一行：「想了 12 秒，翻书 5 次」。 */
export declare function processSummary(parts: readonly ProcessPart[]): string;

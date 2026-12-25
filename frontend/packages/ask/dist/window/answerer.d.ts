import type { AskAgent } from "../contract.js";
export type AskAnswerer = {
    agent: AskAgent;
    config: Readonly<Record<string, string | boolean>>;
};
/** 一个能用的都没有是 null。 */
export declare function currentAnswerer(agents: readonly AskAgent[]): AskAnswerer | null;

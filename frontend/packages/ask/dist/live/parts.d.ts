import { type AskPart, type AskTurn } from "../acp/parts.js";
import type { LiveBlock, LiveFailure, LiveStatus, LiveTurn } from "./types.js";
export declare const millis: (at: string | null | undefined) => number | undefined;
export declare function blockPart(block: LiveBlock): AskPart;
export declare function blockParts(blocks: readonly LiveBlock[]): AskPart[];
/** 这个窗口亲眼看着它写的字：算出字速度。半路接上的（partial）算不准，不写。 */
export type LiveTally = {
    firstAt: number | null;
    lastAt: number | null;
    chars: number;
    chunks: number;
    partial: boolean;
};
export declare const emptyTally: (partial: boolean) => LiveTally;
export declare function countText(tally: LiveTally, text: string, at: string): LiveTally;
/** 回答底下那一行用量要的。 */
export declare function liveTurnFooter(turn: LiveTurn, parts: AskPart[], tally: LiveTally): {
    turn: AskTurn;
    endedAt?: number;
};
/** 没答完的一句话；答完的、用户自己停的是空的。 */
export declare function failureText(status: LiveStatus, error: LiveFailure | null | undefined): string;
/** 用户自己停掉的：半截话看着像答完了，说一声。 */
export declare function stoppedText(status: LiveStatus, said: boolean): string[];
/** 状态 → assistant-ui 的消息状态。 */
export declare function answerStatus(status: LiveStatus, stopReason: string | null | undefined, error: LiveFailure | null | undefined): {
    type: "running";
    error?: undefined;
    reason?: undefined;
} | {
    type: "incomplete";
    reason: "cancelled";
    error?: undefined;
} | {
    type: "incomplete";
    reason: "error";
    error: string;
} | {
    error?: undefined;
    type: "incomplete";
    reason: "length";
} | {
    error?: undefined;
    type: "complete";
    reason: "stop";
};

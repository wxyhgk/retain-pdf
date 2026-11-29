import { type ReactElement } from "react";
import type { AskPhase } from "../acp/adapter.js";
/** 第一段到之前等多久就补一句「还在等」（本机 agent 起进程、模型排队都可能慢），不说的话像卡住了。 */
export declare const ASK_SLOW_HINT_MS = 10000;
/** 这一问走到哪一步（acp/adapter 的 phase）；没给就当已经问出去了。 */
export declare const AskPhaseContext: import("react").Context<{
    get: () => AskPhase;
    subscribe: (listener: () => void) => () => void;
}>;
/**
 * Thread 的「正在回答」指示（还没有任何内容时它会画）。2026-11-29 起不只一句静态的「在想…」：
 * 分两步（连上 agent / 在想），开着深度思考时带一个按档位上色的小脑子和档位名，2 秒以后跳秒数；
 * 等满 ASK_SLOW_HINT_MS 补一句（开着深度思考说「想得深会慢一些」，不然说还在等回应）。秒数不念给读屏。
 */
export declare function Waiting(): ReactElement;

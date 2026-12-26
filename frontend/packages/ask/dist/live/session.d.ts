import type { AskConfigOption } from "../contract.js";
import type { AskLivePort, LiveEvent, LiveSnapshot } from "./types.js";
type Values = Record<string, string | boolean>;
export type Failure = {
    status?: number;
    reason?: string;
};
export type LiveSessionOptions = {
    port: AskLivePort;
    /** 用户给这个 agent 选过的设置。 */
    getDesired: (agentId: string) => Values;
    /** 会话现在用的是别的 agent（别的窗口换的、正在答的那一问用的）：窗口跟着写。 */
    onAgent: (agentId: string) => void;
    /** 有没有在答的（在答时不换 agent）。 */
    busy: () => boolean;
    /** 整份换了快照（刚打开、重新接上）；接着来的事件；会话没了；设置、断没断开变了。 */
    adopted: (snapshot: LiveSnapshot) => void;
    received: (event: LiveEvent, snapshot: LiveSnapshot) => void;
    lost: (restarted: boolean) => void;
    changed: () => void;
    wait: (ms: number) => Promise<void>;
};
export declare class LiveSession {
    snapshot: LiveSnapshot | null;
    /** 断了一小会儿还没接回来。 */
    offline: boolean;
    agentId: string;
    /** 现在这个会话是照什么开的（agent + 宿主管的设置）；空的是下次发问前要再打开一次。 */
    private openedAs;
    private opening;
    private stream;
    private disposed;
    /** 点了设置、后端还没回：先照点的画。 */
    private picked;
    private readonly options;
    constructor(options: LiveSessionOptions);
    /** 开着的会话的编号；没开、没了是 null。 */
    get id(): string | null;
    /** 设置项：宿主管的（自带 agent 的模型）+ agent 报的。 */
    config(): AskConfigOption[];
    /** 用哪个 agent。正在答时先记着，答完再换。 */
    setAgent(agentId: string): void;
    setConfig(configId: string, value: string | boolean): void;
    /** 换了 agent、模型：没在答就马上换过去（好拿到它的设置项）；换不了的，发问时再说清楚。 */
    settle(): void;
    /** 别的窗口动过的不去抢；这里换了 agent、模型还没换成的，答完换过去。 */
    settleAfterTurn(): void;
    /** 会话开着、而且是照现在要的开的；返回编号。 */
    ensure(): Promise<string>;
    /** 下次发问前重新打开。 */
    forget(): void;
    dispose(): void;
    private desired;
    private hosted;
    private wanted;
    private open;
    private follow;
    private push;
    /** 用户在这个浏览器里选过的设置再设一次；设不上就用 agent 现在的。没起过的 agent 不知道有哪些设置，后端先记着。 */
    private restore;
    private adopt;
    private watch;
    private setOffline;
    private listen;
    /** 会话没了（空闲太久放掉、别的窗口关了、后端重启过）：下次发问重新打开；重启过的马上再开一个，好接着看。 */
    private gone;
    private receive;
}
export {};

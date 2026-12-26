import type { AskConfigOption, AskContext } from "../contract.js";
import { type LiveTally } from "./parts.js";
import { LiveRequests } from "./requests.js";
import type { AskLivePort, AskLiveSettled, LivePrompt, LiveSnapshot, LiveTurn } from "./types.js";
export type LiveSent = {
    kind: "sent";
    prompt: LivePrompt;
    /** 界面上画的附件（assistant-ui 的那份）；图不存库，刷新以后就没有了。 */
    attachments: readonly unknown[];
    /** sending 在路上；queued 前一问还没答完，排着；failed 没发成。 */
    state: "sending" | "queued" | "failed";
    error: string;
    /** 后端收下了。 */
    accepted: boolean;
    /** 问的时候前面还有没答完的：排到后面去。 */
    behind: boolean;
    /** 在后端的队列里见过它。 */
    placed: boolean;
};
export type LiveTold = {
    kind: "turn";
    turn: LiveTurn;
    sent: LiveSent | null;
    tally: LiveTally;
    /** 没看到它怎么结束的（断开时后端重启、落后太多）：以库里的为准。 */
    lost: boolean;
};
export type LiveEntry = LiveSent | LiveTold;
export type LiveChatState = {
    snapshot: LiveSnapshot | null;
    /** 这个窗口看着的几轮，按先后。 */
    entries: readonly LiveEntry[];
    /** 和后端断开了、正在接回来（断了一小会儿的不说）。 */
    offline: boolean;
    config: AskConfigOption[];
    /** 要跟用户说一声的（改不了这一问……）。 */
    problem: string;
};
export type LiveChatOptions = {
    port: AskLivePort;
    /** 发问那一刻的出处；发出去以后交 onAsked，宿主清掉。 */
    getContext: () => AskContext | null;
    onAsked: (context: AskContext) => void;
    /** 改了 / 重问这一问：宿主把它和之后的作废，返回原来的出处。 */
    onRewrite?: (questionId: string) => Promise<AskContext | null | void>;
    onSettled: (turn: AskLiveSettled) => void;
    /** 库里有这里没看到的（别的窗口问的、断开时答完的）：宿主重读一次。 */
    onStale: () => void;
    /** 前文太长，该压缩了。 */
    onCompactionDue?: () => void;
    onAgent: (agentId: string) => void;
    getDesired: (agentId: string) => Record<string, string | boolean>;
    wait?: (ms: number) => Promise<void>;
};
export declare const isAnswering: (entry: LiveEntry) => boolean;
/** 问的那条在窗口里的编号：后端收下以后是库里的编号。 */
export declare const questionIdOf: (entry: LiveEntry) => string;
export declare class LiveChat {
    private state;
    private shown;
    private listeners;
    private paint;
    private disposed;
    /** 还在路上就按了停的那一问：后端收下以后马上停。 */
    private stopping;
    private readonly options;
    private readonly session;
    private readonly wait;
    /** 一问一问地发：先问的先到后端，排队的先后才对。 */
    private line;
    readonly requests: LiveRequests;
    constructor(options: LiveChatOptions);
    get: () => LiveChatState;
    subscribe: (listener: () => void) => () => any;
    get answering(): boolean;
    setAgent(agentId: string): void;
    setConfig(configId: string, value: string | boolean): void;
    /** 发一问。context 不给就用现在的出处（发出去就交给宿主清掉）。 */
    send(input: {
        text: string;
        images: LivePrompt["images"];
        attachments?: readonly unknown[];
        context?: AskContext | null;
        editedFrom?: string;
    }): Promise<void>;
    /** 重新回答、改了再问。questionId 是问的那条在窗口里的编号；没给图就用原来那一问带的。 */
    askAgain(questionId: string, question: {
        text: string;
        images?: LivePrompt["images"];
        attachments?: readonly unknown[];
    }): Promise<void>;
    cancel(): void;
    /** 撤回排着的一问，返回还没问出去的那句（好放回输入框）；已经问出去了是 null。 */
    withdraw(clientId: string): Promise<string | null>;
    /** 停住的队列接着发。 */
    resumeQueue(): void;
    dispose(): void;
    private stopped;
    private find;
    private patch;
    private deliver;
    private post;
    /** 这几问在没看着的时候就答完了：去库里读。 */
    private missed;
    private adopted;
    private lost;
    private received;
    private settled;
    private change;
    private tell;
}

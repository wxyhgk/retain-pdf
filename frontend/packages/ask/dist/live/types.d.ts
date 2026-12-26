import type { AskConfigOption, AskContext } from "../contract.js";
export type LiveToolContent = {
    type: "text";
    text: string;
} | {
    type: "diff";
    path: string;
    old_text: string;
    new_text: string;
};
/** 回答的一块，按出现的顺序。 */
export type LiveBlock = {
    type: "text";
    text: string;
} | {
    type: "thought";
    text: string;
    started_at: string;
    ended_at: string | null;
} | {
    type: "tool_call";
    tool_call_id: string;
    name: string;
    title: string;
    kind: string;
    status: "pending" | "in_progress" | "completed" | "failed";
    locations: {
        path: string;
        line?: number;
    }[];
    input: unknown;
    output: unknown;
    content: LiveToolContent[];
    memory?: unknown;
    started_at: string;
    ended_at: string | null;
} | {
    type: "plan";
    entries: {
        content: string;
        priority: string;
        status: string;
    }[];
} | {
    type: "subagent";
    id: string;
    title: string;
    description: string;
    state: string;
};
export type LiveStatus = "streaming" | "complete" | "cancelled" | "failed" | "interrupted";
export type LivePhase = "starting" | "asking" | "cancelling";
export type LiveFailure = {
    reason: string;
    message: string;
};
/** 一轮：正在答的，或最近答完的。 */
export type LiveTurn = {
    prompt_id: string;
    client_message_id: string;
    user_message_id: string;
    answer_message_id: string;
    text: string;
    phase: LivePhase | null;
    status: LiveStatus;
    stop_reason: string | null;
    error: LiveFailure | null;
    blocks: LiveBlock[];
    usage: object;
    started_at: string;
    finished_at: string | null;
    last_activity_at: string;
};
export type LiveRequest = {
    request_id: string;
    kind: "permission" | "question";
    tool_call_id: string | null;
    message: string;
    options: {
        option_id: string;
        name: string;
        kind: string;
    }[];
    schema: object | null;
};
export type LiveConfigOption = {
    id: string;
    name: string;
    description?: string;
    category?: string;
    type: "select" | "boolean";
    current_value: string | boolean;
    options: {
        value: string;
        name: string;
        description?: string;
        group?: string;
    }[];
};
export type LiveQueued = {
    prompt_id: string;
    client_message_id: string;
    text: string;
};
export type LiveNotice = {
    code: string;
    message: string;
};
export type LiveContextUsage = {
    used: number | null;
    size: number | null;
    cost: object | null;
};
export type LiveSnapshot = {
    session_id: string;
    agent_id: string;
    job_id: string | null;
    seq: number;
    state: "idle" | "starting" | "ready" | "running" | "closed";
    turn: LiveTurn | null;
    requests: LiveRequest[];
    queue: LiveQueued[];
    queue_paused: boolean;
    agent_blocked: boolean;
    config_options: LiveConfigOption[];
    context: LiveContextUsage;
    notices: LiveNotice[];
};
type Stamp = {
    seq: number;
    at: string;
};
export type LiveEvent = Stamp & ({
    type: "state_changed";
    state: LiveSnapshot["state"];
} | {
    type: "agent_changed";
    agent_id: string;
    job_id: string | null;
} | {
    type: "turn_started";
    turn: LiveTurn;
} | {
    type: "turn_phase";
    phase: LivePhase;
} | {
    type: "block_added";
    index: number;
    block: LiveBlock;
} | {
    type: "block_delta";
    index: number;
    text: string;
} | {
    type: "block_updated";
    index: number;
    block: LiveBlock;
} | {
    type: "usage_updated";
    usage: object;
} | {
    type: "context_updated";
    context: LiveContextUsage;
} | {
    type: "request_opened";
    request: LiveRequest;
} | {
    type: "request_resolved";
    resolution: {
        request_id: string;
    };
} | {
    type: "queue_changed";
    queue: LiveQueued[];
    paused: boolean;
} | {
    type: "config_changed";
    config_options: LiveConfigOption[];
} | {
    type: "turn_finished";
    status: LiveStatus;
    stop_reason: string | null;
    error: LiveFailure | null;
} | {
    type: "agent_blocked";
    blocked: boolean;
} | {
    type: "notice";
    notice: LiveNotice;
} | {
    type: "closed";
    reason: string;
});
export type LiveImage = {
    mime_type: string;
    data: string;
};
/** 发出去的一问。clientId 是幂等号：没发成再发用同一个，不会问两遍。 */
export type LivePrompt = {
    clientId: string;
    text: string;
    images: readonly LiveImage[];
    /** 问的是哪儿；preamble、meta、extra 由宿主照接口的字段放好。 */
    context: AskContext | null;
    /** 改自哪一问（宿主已经把那一问作废了）。 */
    editedFrom?: string;
};
export type LiveAnswer = {
    option_id: string;
} | {
    action: "accept" | "decline" | "cancel";
    content?: object;
};
/**
 * 宿主给的：一个对话的后端会话。绑好了对话和书；出错抛 Error，带得上就带 status（HTTP 状态码）和 reason（后端的错误码）——
 * 会话没了（404）、正在答不能换 agent（ask_session_busy）、副对话结束了（ask_conversation_not_open）窗口自己会处理。
 */
export type AskLivePort = {
    /** 打开（已经有活的就是它）。switch：换成这个 agent、这份设置；一样的不动。 */
    open: (options: {
        agentId: string;
        config: Readonly<Record<string, string | boolean>>;
        switch: boolean;
    }) => Promise<LiveSnapshot>;
    snapshot: (sessionId: string) => Promise<LiveSnapshot>;
    /** 从 after 往后的事件；流结束才返回。onOpen：连上了。reset：补不全，要重取快照。 */
    subscribe: (sessionId: string, options: {
        after: number;
        signal: AbortSignal;
        onOpen: () => void;
        onEvent: (event: LiveEvent | {
            type: "reset";
        }) => void;
    }) => Promise<void>;
    prompt: (sessionId: string, prompt: LivePrompt) => Promise<{
        state: "running" | "queued" | "finished";
    }>;
    cancel: (sessionId: string) => Promise<unknown>;
    /** 撤回还排着的一问；已经问出去了抛错（ask_prompt_already_sent）。 */
    withdraw: (sessionId: string, promptId: string) => Promise<unknown>;
    /** 停住的队列接着发；agent 连着退出以后再试。 */
    resume: (sessionId: string) => Promise<unknown>;
    answer: (sessionId: string, requestId: string, answer: LiveAnswer) => Promise<unknown>;
    setConfig: (sessionId: string, configId: string, value: string | boolean) => Promise<LiveConfigOption[]>;
    /** 副对话结束了又接着问：先再开。 */
    reopenConversation?: () => Promise<unknown>;
    /** 宿主自己管的设置（自带 agent 的「模型」：换它要换密钥和地址）：改了走 open 的 switch，不走 setConfig。 */
    hostConfig?: (agentId: string, config: Readonly<Record<string, string | boolean>>) => AskConfigOption[];
};
/** 一轮结束了（答完、停掉、出错都算），后端已经存好：宿主去读新的消息。 */
export type AskLiveSettled = {
    questionId: string;
    answerId: string;
    status: LiveStatus;
    /** 问的时候带的出处（别的窗口问的是 null）。 */
    context: AskContext | null;
    /** 这一轮「已记住」的记忆编号（agent 自己报的）。 */
    memoryIds: string[];
    startedAt: number;
};
export {};

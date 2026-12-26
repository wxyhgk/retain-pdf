import type { AskMessage } from "../contract.js";
import { type AskPart, type AskTurn } from "./parts.js";
type PartLike = {
    type: string;
    text?: string;
    timing?: {
        startedAt?: number;
        completedAt?: number;
    };
};
type MessageLike = {
    role: string;
    content: readonly PartLike[];
    metadata?: {
        custom?: Record<string, unknown>;
    };
};
export declare function toStoredMessages(messages: readonly MessageLike[]): AskMessage[];
/**
 * 重新打开：交给 assistant-ui（ThreadMessageLike）。用量放回 metadata，回答底下那一行照样画（没有速度、首字照存的写）。
 * 宿主的编号当消息编号；问题的出处、回答的标记（结论卡片、压缩点）放 metadata.custom，插槽从那里读。
 */
export declare function toInitialMessages(messages: readonly AskMessage[]): ({
    id: string;
    role: "user";
    content: string;
    metadata?: {
        custom: {
            context?: import("../contract.js").AskMessageContext;
            rewrote?: {
                question: string;
                answer?: string;
            };
        };
    };
} | {
    id?: undefined;
    role: "user";
    content: string;
    metadata?: {
        custom: {
            context?: import("../contract.js").AskMessageContext;
            rewrote?: {
                question: string;
                answer?: string;
            };
        };
    };
} | {
    id: string;
    role: "assistant";
    content: ({
        type: "text";
        text: string;
    } | {
        type: "reasoning";
        text: string;
        timing?: import("./parts.js").AskTiming;
    } | {
        type: "data";
        name: "plan";
        data: {
            entries: import("@agentclientprotocol/sdk").PlanEntry[];
        };
    } | {
        type: "data";
        name: "subagent";
        data: import("./parts.js").AskSubagent;
    } | {
        type: "tool-call";
        timing?: import("./parts.js").AskTiming;
        toolCallId: string;
        toolName: string;
        argsText: string;
        result?: unknown;
        isError?: boolean;
        artifact: {
            title: string;
            kind: string;
            status: "pending" | "in_progress" | "completed" | "failed";
            locations: string[];
            output: string;
            memory?: import("../contract.js").AskMemoryNotice;
            diffs?: import("./parts.js").AskEdit[];
        };
        args: never;
    })[];
    status: {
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
    metadata: {
        custom: {
            turn: AskTurn;
            endedAt: number;
            stored: {
                id: string;
                marks: {
                    sideSummary?: {
                        sideId: string | null;
                        title?: string;
                    };
                    compactedBefore?: boolean;
                    rewrote?: {
                        question: string;
                        answer?: string;
                    };
                };
            };
            failure?: string;
            notices?: string[];
        };
    };
} | {
    id?: undefined;
    role: "assistant";
    content: ({
        type: "text";
        text: string;
    } | {
        type: "reasoning";
        text: string;
        timing?: import("./parts.js").AskTiming;
    } | {
        type: "data";
        name: "plan";
        data: {
            entries: import("@agentclientprotocol/sdk").PlanEntry[];
        };
    } | {
        type: "data";
        name: "subagent";
        data: import("./parts.js").AskSubagent;
    } | {
        type: "tool-call";
        timing?: import("./parts.js").AskTiming;
        toolCallId: string;
        toolName: string;
        argsText: string;
        result?: unknown;
        isError?: boolean;
        artifact: {
            title: string;
            kind: string;
            status: "pending" | "in_progress" | "completed" | "failed";
            locations: string[];
            output: string;
            memory?: import("../contract.js").AskMemoryNotice;
            diffs?: import("./parts.js").AskEdit[];
        };
        args: never;
    })[];
    status: {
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
    metadata: {
        custom: {
            turn: AskTurn;
            endedAt: number;
            stored: {
                id: string;
                marks: {
                    sideSummary?: {
                        sideId: string | null;
                        title?: string;
                    };
                    compactedBefore?: boolean;
                    rewrote?: {
                        question: string;
                        answer?: string;
                    };
                };
            };
            failure?: string;
            notices?: string[];
        };
    };
})[];
/** 一轮回答 → assistant-ui 的 content parts。 */
export declare function toAssistantParts(parts: readonly AskPart[]): ({
    type: "text";
    text: string;
} | {
    type: "reasoning";
    text: string;
    timing?: import("./parts.js").AskTiming;
} | {
    type: "data";
    name: "plan";
    data: {
        entries: import("@agentclientprotocol/sdk").PlanEntry[];
    };
} | {
    type: "data";
    name: "subagent";
    data: import("./parts.js").AskSubagent;
} | {
    type: "tool-call";
    timing?: import("./parts.js").AskTiming;
    toolCallId: string;
    toolName: string;
    argsText: string;
    result?: unknown;
    isError?: boolean;
    artifact: {
        title: string;
        kind: string;
        status: "pending" | "in_progress" | "completed" | "failed";
        locations: string[];
        output: string;
        memory?: import("../contract.js").AskMemoryNotice;
        diffs?: import("./parts.js").AskEdit[];
    };
    args: never;
})[];
/** 新会话的第一问前面带的「之前的对话」：最近几条，太长从前面截。没有就是空串。 */
export declare function historyText(messages: readonly MessageLike[]): string;
export {};

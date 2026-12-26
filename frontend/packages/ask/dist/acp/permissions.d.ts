import type { CreateElicitationRequest, CreateElicitationResponse, RequestPermissionRequest, RequestPermissionResponse } from "@agentclientprotocol/sdk";
/** 等用户答的问题。 */
export type PendingQuestion = {
    id: string;
    request: CreateElicitationRequest;
    resolve: (response: CreateElicitationResponse) => void;
};
/** 等用户点的许可请求（按 toolCallId 认；窗口在那张工具卡片上画按钮）。 */
export type PendingPermission = {
    request: RequestPermissionRequest;
    resolve: (response: RequestPermissionResponse) => void;
};
/** 画卡片的那几处只用这几样：哪张工具卡片等许可、哪几个问题等回答。后端托管的会话另有一份（../live/requests.ts）。 */
export type AskRequests = {
    get: (toolCallId: string) => PendingPermission | undefined;
    pendingQuestions: () => PendingQuestion[];
    subscribe: (listener: () => void) => () => void;
    snapshot: () => number;
};
export declare class PermissionStore implements AskRequests {
    private pending;
    private questions;
    private questionSeq;
    private listeners;
    private version;
    add(request: RequestPermissionRequest): Promise<RequestPermissionResponse>;
    /** agent 问用户（表单）：等用户答。不是表单的（打开网址那种）直接回「不答」。 */
    ask(request: CreateElicitationRequest): Promise<CreateElicitationResponse>;
    /** 等着答的问题（先问的在前）。 */
    pendingQuestions(): PendingQuestion[];
    get(toolCallId: string): PendingPermission | undefined;
    all(): PendingPermission[];
    /** 关窗 / 停下时，没回的都按取消回掉，agent 不会一直等。 */
    cancelAll(): void;
    subscribe: (listener: () => void) => () => boolean;
    snapshot: () => number;
    private bump;
}

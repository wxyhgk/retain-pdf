/** 连接断了的错误的 name：适配层看到它就扔掉这个会话，下一问重开。 */
export declare const ASK_CONNECTION_CLOSED = "AskConnectionClosed";
export type SocketClosed = {
    code: number;
    reason: string;
};
/** 请求失败 → 给用户看的错误。agent 自己报的带上细节；连接断了的写桥给的原因（ACP 的库收到关闭时把原因丢了，只剩 "ACP connection closed"）。 */
export declare function describeAcpError(error: unknown, closed: SocketClosed | null): Error;

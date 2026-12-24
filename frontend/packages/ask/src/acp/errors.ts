// ACP 请求失败时给用户看什么（2026-12-24）：agent 退出的真实原因、agent 报错里的细节，不只写库里那句英文。

/** 连接断了的错误的 name：适配层看到它就扔掉这个会话，下一问重开。 */
export const ASK_CONNECTION_CLOSED = "AskConnectionClosed";

/** agent 报错里的细节：很多 agent 的 message 只写 "Internal error"，真正的原因在 error.data 里（字符串，或 details / message / error 字段）。 */
function errorDetail(data: unknown): string {
  if (typeof data === "string") return data.trim();
  if (!data || typeof data !== "object") return "";
  const record = data as Record<string, unknown>;
  for (const key of ["details", "detail", "message", "error"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (value && typeof value === "object") {
      const inner = errorDetail(value);
      if (inner) return inner;
    }
  }
  return "";
}

/** 密钥样子的字遮掉：原因里可能带着 agent 的报错原文。 */
function maskSecrets(text: string): string {
  return text
    .replace(/\bBearer\s+\S+/gi, "Bearer ***")
    .replace(/\b(sk|pk|rk|ghp|gho|xai|gsk)[-_][\w-]{8,}/gi, "$1-***");
}

export type SocketClosed = { code: number; reason: string };

/** 请求失败 → 给用户看的错误。agent 自己报的带上细节；连接断了的写桥给的原因（ACP 的库收到关闭时把原因丢了，只剩 "ACP connection closed"）。 */
export function describeAcpError(error: unknown, closed: SocketClosed | null): Error {
  const message = error instanceof Error ? error.message : String(error);
  const { code, data } = (error && typeof error === "object" ? error : {}) as { code?: unknown; data?: unknown };
  if (typeof code === "number") {
    const detail = errorDetail(data);
    if (!detail || message.includes(detail)) return error as Error;
    return Object.assign(new Error(maskSecrets(`${message}：${detail}`)), { code, data });
  }
  if (!closed && error instanceof Error) return error;
  // 不是 Error 的是浏览器 WebSocket 的 error 事件：里面什么都没写。
  const described = new Error(maskSecrets(closed?.reason.trim() ?? "") || `和 agent 的连接断了${closed ? `（${closed.code}）` : ""}`);
  described.name = ASK_CONNECTION_CLOSED;
  return described;
}

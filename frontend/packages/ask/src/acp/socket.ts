// 连一个 ACP agent：WebSocket 上每条文字消息是一条 ACP JSON-RPC（RetainPDF 后端的桥 /api/v1/ai/agents/{id}/acp 就是这样）。
// 宿主拼好地址（认证、模型配置都在查询串里，浏览器的 WebSocket 带不了请求头），这里握手、开会话，返回 AskSession。

import { client, PROTOCOL_VERSION } from "@agentclientprotocol/sdk";
import { createWebSocketStream } from "@agentclientprotocol/sdk/experimental/ws-client";

import type { AskAgentCapabilities, AskHandlers, AskSession } from "../contract.js";
import { normalizeConfigOptions } from "./config.js";
import { describeAcpError, type SocketClosed } from "./errors.js";

export type AcpSocketOptions = {
  /** session/new 的 cwd 和 mcpServers。RetainPDF 的桥空着就会自己填书文件夹、补上 retainpdf mcp。 */
  cwd?: string;
};

/** initialize 结果里的 agentCapabilities._meta.retainpdf（自带 agent 报，见 docs/api/16-AI/02-主对话和记忆.md）；只认布尔值。 */
export function retainpdfCapabilities(initialized: unknown): AskAgentCapabilities {
  const raw = (initialized as { agentCapabilities?: { _meta?: { retainpdf?: Record<string, unknown> } } } | null)?.agentCapabilities?._meta?.retainpdf;
  if (!raw || typeof raw !== "object") return {};
  const out: AskAgentCapabilities = {};
  for (const key of ["selection", "conversation", "memory"] as const) if (raw[key] === true) out[key] = true;
  return out;
}

export async function openAcpWebSocketSession(url: string, handlers: AskHandlers, options: AcpSocketOptions = {}): Promise<AskSession> {
  const app = client()
    .onNotification("session/update", ({ params }) => handlers.onUpdate(params.update))
    .onRequest("session/request_permission", ({ params }) => handlers.onPermission(params))
    // agent 问用户（表单，2026-11-30）：宿主没接就回「取消」。
    .onRequest("elicitation/create", ({ params }) => (handlers.onElicitation ? handlers.onElicitation(params) : Promise.resolve({ action: "cancel" as const })));
  // protocols 要明确给空数组：SDK 不给时传 undefined，Chrome 会把它当成子协议 "undefined" 发出去，桥不回这个头，握手就断（2026-11-25 真机联调踩到）。
  // cookies 不用：认证走查询串。
  // 连接断了（RetainPDF 的桥在 agent 退出时用 1011 关，原因里有退出码和 stderr 最后一行）：没答完的请求会被拒。
  // 库不把关闭原因带出来（2026-12-24），所以自己建 WebSocket，抢在库前面记下来，见 describeAcpError。
  let closed: SocketClosed | null = null;
  const RecordingWebSocket = function (address: string, protocols?: string | string[]) {
    const socket = new WebSocket(address, protocols);
    socket.addEventListener("close", (event) => { closed = { code: event.code, reason: event.reason || "" }; });
    return socket;
  } as unknown as typeof WebSocket;
  const connection = app.connect(createWebSocketStream(url, { protocols: [], cookies: "omit", WebSocket: RecordingWebSocket }));
  const agent = connection.agent;
  const explain = (error: unknown): never => { throw describeAcpError(error, closed); };
  let capabilities: AskAgentCapabilities = {};
  try {
    const initialized = await agent.request("initialize", {
      protocolVersion: PROTOCOL_VERSION,
      // 能答 agent 的表单问题才报 elicitation.form（OpenCode 的 question 工具看这个，不报就当用户关掉了）。
      clientCapabilities: { fs: { readTextFile: false, writeTextFile: false }, terminal: false, ...(handlers.onElicitation ? { elicitation: { form: {} } } : {}) },
    });
    capabilities = retainpdfCapabilities(initialized);
  } catch (error) {
    connection.close();
    const described = describeAcpError(error, closed);
    // 桥说了原因（起不来、退出码、最后一行报错）就写原因；没说才列几种可能。
    if ((closed as SocketClosed | null)?.reason) throw described;
    throw new Error(`没开、没装，或者设置不对（${described.message}）`);
  }
  const created = await agent.request("session/new", { cwd: options.cwd ?? "", mcpServers: [] }).catch((error: unknown) => {
    // 会话没开成：连接也关掉，不留一个没人用的 agent 进程。
    connection.close();
    return explain(error);
  });
  const { sessionId } = created;
  return {
    sessionId,
    capabilities,
    // 模型、思考强度、模式……（ACP 的 configOptions；agent 不给就是空的，窗口不画选择器）。
    configOptions: normalizeConfigOptions((created as { configOptions?: unknown }).configOptions),
    setConfigOption: async (configId, value) => {
      const params = typeof value === "boolean" ? { sessionId, configId, type: "boolean" as const, value } : { sessionId, configId, value };
      const result = await agent.request("session/set_config_option", params as never).catch(explain);
      return normalizeConfigOptions((result as { configOptions?: unknown })?.configOptions);
    },
    prompt: async (blocks, meta) => {
      const params = meta && Object.keys(meta).length ? { sessionId, prompt: blocks, _meta: meta } : { sessionId, prompt: blocks };
      const result = await agent.request("session/prompt", params).catch(explain);
      const extra = result as { usage?: Record<string, unknown> | null; _meta?: Record<string, unknown> | null };
      return { stopReason: result.stopReason, usage: extra.usage ?? null, meta: extra._meta ?? null };
    },
    cancel: () => {
      void agent.notify("session/cancel", { sessionId }).catch(() => {});
    },
    close: () => connection.close(),
  };
}

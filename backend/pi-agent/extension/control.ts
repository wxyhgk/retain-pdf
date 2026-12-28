/**
 * AI 控制树（2026-11-29 第二期，只用 Node 自带的东西）：桥给了控制会话令牌（`RETAINPDF_CONTROL_SESSION`），读书、记忆的工具都转给后端
 * `/ai/control/*`（书由桥定），和自带 agent `backend/packages/retainpdf-ask-agent/src/control.rs` 一样。
 *
 * pi 在加载扩展时就要注册工具、那时取不了后端，所以四个控制工具的定义写在这里（`CONTROL_TOOL_SPECS`），读书、记忆的快捷方式照旧是
 * `book.ts`、`memory.ts` 里的那几条；`tests/control.test.ts` 拿后端生成的快照
 * `backend/packages/retainpdf-library/tests/fixtures/ai_control/control_tools.json` 比对，后端改了定义这里红。
 * 「材料先给」（目录、每问之前取的上下文）照旧是 `BookTools` 做。
 */
import type { ImagePart, ToolResult } from "./book.ts";

export const CONTROL_SESSION_HEADER = "X-RetainPDF-Control-Session";
export const CONTROL_TOOLS = ["control_list", "control_read", "control_invoke", "control_write"];
/** 快捷方式 → 控制树的操作 ID。 */
export const SHORTCUTS: Record<string, string> = {
  read_pages: "book.read_pages",
  search_book: "book.search",
  view_page: "book.page_image",
  remember: "memories.remember",
  search_memories: "memories.search",
};
const TIMEOUT_MS = 60_000;
// 改译文要等用户点（后端最多等 10 分钟）
const INVOKE_TIMEOUT_MS = 11 * 60_000;
const IMAGE_TIMEOUT_MS = 90_000;
const MAX_IMAGE_BYTES = 3_500_000;

const PATH = { type: "string", description: "控制树里的绝对路径，从 / 开始（例如 /book、/book/overview）" };

export const CONTROL_TOOL_SPECS = [
  {
    name: "control_list",
    label: "看能做什么",
    description: "看 RetainPDF 能做什么：列控制树里一个目录下的节点（不给 path 就是根 /）。每个节点写着是状态（用 control_read 读）"
      + "还是动作（用 control_invoke 按操作 ID 调，带参数说明）。读书不用先列：读页用 read_pages、搜书用 search_book、看页图用 view_page，"
      + "整本书的问题（评价、总结、讲讲这篇）先 control_read /book/overview 看页数和目录；记忆用 remember、search_memories。"
      + "书的内容不在本机文件里，不要去翻文件和目录。",
    parameters: { type: "object", properties: { path: PATH }, additionalProperties: false },
  },
  {
    name: "control_read",
    label: "读状态",
    description: "读控制树里一个状态节点的当前值（路径从 control_list 来，例如 /book/overview）。",
    parameters: { type: "object", properties: { path: PATH }, required: ["path"], additionalProperties: false },
  },
  {
    name: "control_invoke",
    label: "调动作",
    description: "调控制树里的一个动作：id 是 control_list 给的操作 ID（例如 book.revise_translation），args 照它的参数说明给。"
      + "改译文默认先问用户，用户同意了才做。"
      + '用户要你动手翻译（翻这页、翻第几页、翻这一章、换个语气重翻）时，译文要写进书里，不要自己在回答里翻一大段：几页、一章用 id=jobs.translate，args={"pages": "12-15", "instructions": "用户对译文的要求，没有就不给"}，用户说精翻再加 "engine": "agent"，不用先读页；用户指定某个词怎么译、哪些词保留英文，加 glossary（source 原文、target 译法，保留英文就照抄 source），不写进 instructions；只改一两段用 book.revise_translation。刚才失败的要接着跑：jobs.list 找到它，用 jobs.resume，不要重新交。',
    parameters: {
      type: "object",
      properties: { id: { type: "string", description: "操作 ID" }, args: { type: "object", description: "参数" } },
      required: ["id"],
      additionalProperties: false,
    },
  },
  {
    name: "control_write",
    label: "改状态",
    description: "改控制树里一个状态节点的值。现在没有 AI 能改的状态节点（设置由用户在 RetainPDF 里改），会回 not_writable。",
    parameters: { type: "object", properties: { path: PATH, value: {} }, required: ["path", "value"], additionalProperties: false },
  },
];

/** (方法, 路径, 请求体或 null, 超时) → 状态码、Content-Type、内容；连不上抛错。 */
export type ControlHttp = (method: string, path: string, body: unknown, timeoutMs: number) => Promise<{ status: number; contentType: string; body: Buffer }>;

export function defaultControlHttp(baseUrl: string, apiKey: string, token: string): ControlHttp {
  return async (method, path, body, timeoutMs) => {
    const headers: Record<string, string> = { "X-API-Key": apiKey, [CONTROL_SESSION_HEADER]: token, Accept: "*/*" };
    if (body !== null && body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetch(baseUrl.replace(/\/+$/, "") + path, {
      method,
      headers,
      body: body === null || body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    return { status: response.status, contentType: response.headers.get("content-type") || "", body: Buffer.from(await response.arrayBuffer()) };
  };
}

function error(text: string): ToolResult {
  return { text, images: [], isError: true, summary: text.slice(0, 200) };
}

export class ControlClient {
  http: ControlHttp;

  constructor(http: ControlHttp) {
    this.http = http;
  }

  /** 一个工具（控制工具或快捷方式）转给控制树。`page` 是这一问的出处页（`remember` 记它）。 */
  async call(name: string, args: Record<string, any>, page: number | null = null): Promise<ToolResult> {
    let path: string;
    let body: Record<string, any>;
    if (SHORTCUTS[name]) {
      path = "/api/v1/ai/control/invoke";
      body = { id: SHORTCUTS[name], args };
    } else if (name === "control_invoke") {
      path = "/api/v1/ai/control/invoke";
      body = { id: args.id, args: args.args ?? {} };
    } else if (name === "control_write") {
      path = "/api/v1/ai/control/write";
      body = { path: args.path, value: args.value ?? null };
    } else if (name === "control_list" || name === "control_read") {
      path = `/api/v1/ai/control/${name.slice("control_".length)}`;
      body = { path: args.path };
    } else {
      return error(`没有工具 ${name}`);
    }
    const invoke = path.endsWith("/invoke");
    if (invoke && page) body.turn = { page };
    let reply;
    try {
      reply = await this.http("POST", path, body, invoke ? INVOKE_TIMEOUT_MS : TIMEOUT_MS);
    } catch (problem) {
      return error(`连不上 RetainPDF 后端：${(problem as Error).message}`);
    }
    let payload: any = null;
    try {
      payload = JSON.parse(reply.body.toString("utf8"));
    } catch {
      return error(`控制树没有回结果：HTTP ${reply.status}`);
    }
    if (reply.status !== 200 || !payload?.data) {
      const hint = reply.status === 401 ? "（这次会话的令牌作废了：连接断过，重开提问窗）" : "";
      return error(`控制树没有回结果：HTTP ${reply.status}：${payload?.message ?? ""}${hint}`);
    }
    const data = payload.data;
    const result: ToolResult = { text: String(data.text ?? ""), images: [], isError: Boolean(data.is_error), summary: String(data.summary ?? "") };
    if (data.image?.path) return this.withImage(result, String(data.image.path), String(data.image.mime || "image/jpeg"));
    return result;
  }

  async withImage(result: ToolResult, path: string, mime: string): Promise<ToolResult> {
    let reply;
    try {
      reply = await this.http("GET", path, null, IMAGE_TIMEOUT_MS);
    } catch (problem) {
      return error(`取不到这一页的图：${(problem as Error).message}`);
    }
    if (reply.status !== 200) {
      const hint = reply.body.includes("not_ready") ? "（这一页还没排好，或这个任务没有译文 PDF）" : "";
      return error(`取不到这一页的图（HTTP ${reply.status}）${hint}`);
    }
    const type = reply.contentType.split(";")[0].trim().toLowerCase() || mime;
    if (!type.startsWith("image/")) return error(`取不到这一页的图：后端回的不是图片（${type}）`);
    if (reply.body.length > MAX_IMAGE_BYTES) return error(`这一页的图太大（${Math.floor(reply.body.length / 1024)} KB），没有给你看；用 read_pages 读文字。`);
    const image: ImagePart = { data: reply.body.toString("base64"), mimeType: type };
    return { ...result, images: [image] };
  }
}

/** 桥给了令牌和后端地址就建；没给是 null（照旧用 book.ts、memory.ts 自己的）。 */
export function makeControlClient(env: NodeJS.ProcessEnv = process.env, http?: ControlHttp): ControlClient | null {
  const token = (env.RETAINPDF_CONTROL_SESSION || "").trim();
  const baseUrl = (env.RETAIN_ASK_BACKEND_URL || "").trim();
  if (!token || (!baseUrl && !http)) return null;
  return new ControlClient(http ?? defaultControlHttp(baseUrl, (env.RETAIN_ASK_BACKEND_KEY || "").trim(), token));
}

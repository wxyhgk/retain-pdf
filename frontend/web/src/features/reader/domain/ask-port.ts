// 阅读页提问（ACP）的宿主端口。见 docs/core/frontend/reader-ask.md、docs/api/16-AI/01-阅读页提问.md。
//
// - 列 agent：GET /api/v1/ai/agents。没装的能让后端代装：POST /api/v1/ai/agents/{id}/install，再轮询列表（2026-12-02）。
//   默认推荐 OpenCode（2026-12-02 用户：它有免费额度；不登录也有几个免费模型）。
// - 连一个 agent：WebSocket /api/v1/ai/agents/{id}/acp?api_key=…（浏览器的 WebSocket 带不了请求头），每条文字消息是一条 ACP JSON-RPC。
//   自带 agent（retainpdf）再带模型配置：设置里默认的翻译模型（地址、模型、协议、思考）和凭据库里翻译密钥的引用（不传明文 key）。
// - 演示模式给假 agent；局域网共享打开的页面不给（桌面网关拦了 /api/v1/ai）。

import { openAcpWebSocketSession } from "@retainpdf/ask/acp";
import type { AskConfigOption } from "@retainpdf/ask";
import type {
  ReaderAskAgent,
  ReaderAskAnchor,
  ReaderAskConversationsPort,
  ReaderAskHandlers,
  ReaderAskMessage,
  ReaderAskPort,
  ReaderAskSession,
  ReaderAskThread,
  ReaderAskThreadsPort,
} from "@retainpdf/reader/contracts";

import { API_PREFIX } from "@/platform/config/api-constants.js";
import { createAskThread, deleteAskThread, getAskThread, installAiAgent, listAiAgents, listAskThreads, updateAskThread, type AskModelConnectionInput } from "@retainpdf/api/ai";
import { apiBase, frontendApiKey, isLanSharedPage, isMockMode } from "@/platform/config/runtime.js";
import { connectionValue, savedDefaultTranslationModel, savedTranslationConnections, type TranslationConnection } from "@/platform/config/translation-connections.js";
import { loadBrowserStoredConfig, savePersistedBrowserStoredConfig } from "@/platform/config/persisted-config.js";
import { createCredential, updateCredential } from "@/platform/api/domains/credentials.js";
import { mockAskPort } from "@/platform/mock/ask-agent.js";
import { askMemoriesPort, createAskConversationsPort } from "./ask-conversations-port.js";
import { createAskLivePort, type AskLiveDeps } from "./ask-live-port.js";
import { askGlossaryPort } from "./ask-glossary-port.js";
import { readerNotesPort } from "./reader-notes-port.js";
import { readerCitations } from "./reader-citations-port.js";

export const BUILTIN_AGENT_ID = "retainpdf";
export const PI_AGENT_ID = "retainpdf-pi";
/** 推荐的默认 agent（2026-12-02 用户：「最好我们直接默认接入 opencode，因为这个有免费额度」）。 */
export const RECOMMENDED_AGENT_ID = "opencode";

/**
 * RetainPDF + pi（后端 #231）：握手带了对话编号就自己取前文（摘要 + 最近几轮 + 记忆），但 pi-acp 的 initialize 不报 _meta.retainpdf，
 * 按编号认：标上 conversation，窗口就不再把前几轮拼过去。出处那段字照写（它收不到 _meta）；「已记住」由阅读器一轮答完后查。
 */
export function withPiConversation<T extends { capabilities?: Record<string, boolean | undefined> }>(session: T, agentId: string, conversationId?: string): T {
  if (agentId !== PI_AGENT_ID || !conversationId) return session;
  return { ...session, capabilities: { ...session.capabilities, conversation: true } };
}

type AgentInstallStatus = { state?: string; installable?: boolean; error?: string };
type AgentRow = { id?: string; name?: string; kind?: string; available?: boolean; reason?: string; launch?: string; install?: string; install_status?: AgentInstallStatus };

/** 推荐、能代装、正在装、上次没装上（后端 install_status）。值都是 true 或有字才写，免得每项多一堆 undefined。 */
export function agentExtras(row: AgentRow): Partial<ReaderAskAgent> {
  const status = row.install_status;
  return {
    ...(row.id === RECOMMENDED_AGENT_ID ? { recommended: true, tag: "免费模型" } : {}),
    ...(row.available === false && status?.installable ? { installable: true } : {}),
    ...(status?.state === "installing" ? { installing: true } : {}),
    ...(status?.state === "failed" && status.error ? { installError: `${status.error}` } : {}),
  };
}

function defaultConnection(): TranslationConnection | null {
  const connections = savedTranslationConnections();
  const preferred = savedDefaultTranslationModel();
  return connections.find((item) => item.model === preferred) || connections[0] || null;
}

/** 自带 agent 的模型配置：设置里默认的翻译模型（密钥另外换成凭据库引用，见 ensureAskCredential）；没配模型时说清楚。 */
export function builtinModelQuery(connection: TranslationConnection | null = defaultConnection()): { query: Record<string, string>; missing: string } {
  if (!connection) return { query: {}, missing: "设置里还没有配翻译模型" };
  const query: Record<string, string> = {
    model: connection.model,
    base_url: connection.baseUrl,
    api_protocol: connection.apiProtocol || "openai",
  };
  if (connection.thinking && connection.thinking !== "off") query.thinking = connection.thinking;
  return { query, missing: "" };
}

/**
 * 后端的 ACP 桥不收明文 key，只收凭据库引用。翻译任务一直是带明文 key 提交的，所以多数人浏览器里没有引用（11-26 用户：「前端还是没接入我们的 agent」）。
 * 连自带 agent 前：浏览器设置里有翻译密钥的引用就把它更新成当前这把，没有（或引用失效）就存一把新的、把引用记回浏览器设置。
 */
async function ensureAskCredential(connection: TranslationConnection): Promise<string> {
  const current = loadBrowserStoredConfig() as Record<string, unknown>;
  const existing = `${current.translationCredentialRef || ""}`.trim();
  const payload = { kind: "translation_api_key", provider: connection.provider, label: "翻译 API", secret: connection.apiKey };
  if (existing) {
    try {
      await updateCredential(API_PREFIX, existing, payload as never);
      return existing;
    } catch {
      // 引用失效（凭据库换了、被删了）：下面新存一把。
    }
  }
  const created = await createCredential(API_PREFIX, payload as never);
  const ref = `${(created as { credential?: { credential_ref?: string } })?.credential?.credential_ref || ""}`.trim();
  if (!ref) throw new Error("翻译模型的密钥存不进凭据库");
  await savePersistedBrowserStoredConfig({ ...current, translationCredentialRef: ref });
  return ref;
}

/** 自带类 agent（kind 是 builtin：retainpdf、11-26 起还有 retainpdf-pi）：握手要带模型配置、凭据引用、job_id。 */
export function isBuiltinAgentRow(row: AgentRow): boolean {
  return row.kind === "builtin" || row.id === BUILTIN_AGENT_ID;
}

/** 后端的 agent 列表 → 阅读器的；自带的缺配置时标成用不了。 */
export function toReaderAgents(rows: readonly AgentRow[], builtinMissing: string): ReaderAskAgent[] {
  return rows
    .filter((row) => row && row.id)
    .map((row) => {
      const id = `${row.id}`;
      const builtin = isBuiltinAgentRow(row);
      const available = row.available !== false && !(builtin && builtinMissing);
      return {
        id,
        name: `${row.name || id}`,
        description: builtin ? "用设置里的翻译模型" : row.launch ? `本机：${row.launch}` : "",
        available,
        reason: builtin && builtinMissing ? builtinMissing : `${row.reason || ""}`,
        install: `${row.install || ""}` || undefined,
        acceptsImages: builtin,
        ...agentExtras(row),
      };
    });
}

/** WebSocket 地址：接口地址换成 ws(s)，查询串带 api_key 和（自带 agent 的）模型配置。 */
export function acpSocketUrl(base: string, agentId: string, apiKey: string, extra: Record<string, string> = {}): string {
  const url = new URL(`${API_PREFIX}/ai/agents/${encodeURIComponent(agentId)}/acp`, base || globalThis.location?.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  if (apiKey) url.searchParams.set("api_key", apiKey);
  for (const [key, value] of Object.entries(extra)) if (value) url.searchParams.set(key, value);
  return url.toString();
}

async function listAgents(builtinAgentIds: Set<string>): Promise<ReaderAskAgent[]> {
  const view = await listAiAgents(API_PREFIX);
  const rows = Array.isArray(view?.agents) ? (view.agents as AgentRow[]) : [];
  for (const row of rows) if (row?.id && isBuiltinAgentRow(row)) builtinAgentIds.add(`${row.id}`);
  return toReaderAgents(rows, builtinModelQuery().missing);
}

/** 代装：叫后端开始装，然后每 1.5 秒看一次列表，装好回新列表；没装上（failed、或者不在装了）就报原因。最多等 10 分钟。 */
type InstallDeps = { start: (agentId: string) => Promise<unknown>; list: () => Promise<ReaderAskAgent[]>; wait?: (ms: number) => Promise<unknown>; limitMs?: number };

export async function installAgent(agentId: string, { start, list, wait = (ms) => new Promise((done) => setTimeout(done, ms)), limitMs = 600_000 }: InstallDeps): Promise<ReaderAskAgent[]> {
  await start(agentId);
  for (const started = Date.now(); Date.now() - started < limitMs;) {
    await wait(1500);
    const agents = await list();
    const agent = agents.find((entry) => entry.id === agentId);
    if (!agent || agent.available !== false) return agents;
    if (!agent.installing) throw new Error(agent.installError || agent.reason || "没装上");
  }
  throw new Error("装了 10 分钟还没装好，稍后再开提问窗看看");
}

/**
 * 自带类 agent 的「模型」设置（照 ACP 的 configOptions 写，提问窗画成选模型）：就是设置里存的那几条连接——用户自己的数据。
 * 思考强度不在这里编：每个模型支持的档位不一样，由 agent 按当前模型自己报（ACP 的 thought_level），报了才显示。
 */
export const BUILTIN_MODEL_CONFIG = "model";

export function builtinModelOption(connections: readonly TranslationConnection[], chosen: TranslationConnection): AskConfigOption {
  return {
    id: BUILTIN_MODEL_CONFIG,
    name: "模型",
    category: "model",
    type: "select",
    currentValue: connectionValue(chosen),
    options: connections.map((connection) => ({ value: connectionValue(connection), name: connection.model, description: connection.label, group: connection.label })),
  };
}

/** 自带类 agent 用哪条连接：用户在提问窗选过的优先，没选过（或那条删了）用设置里默认的。 */
export function builtinConnection(connections: readonly TranslationConnection[], config: Readonly<Record<string, string | boolean>> | undefined, fallback: TranslationConnection | null): TranslationConnection | null {
  const wanted = `${config?.[BUILTIN_MODEL_CONFIG] ?? ""}`;
  return connections.find((item) => connectionValue(item) === wanted) || fallback;
}

/**
 * 设置里那条模型连接（握手、压缩、副对话结论同一套字段，密钥只给凭据库编号）；没配模型是 null。
 * 后端用它压缩主对话、写副对话结论（docs/api/16-AI/02-主对话和记忆.md）。
 */
export async function askModelConnection(connection: TranslationConnection | null = defaultConnection()): Promise<AskModelConnectionInput | null> {
  const { query, missing } = builtinModelQuery(connection);
  if (missing || !connection) return null;
  return {
    model: query.model!,
    base_url: query.base_url || "",
    api_protocol: (query.api_protocol || "openai") as AskModelConnectionInput["api_protocol"],
    thinking: query.thinking || "",
    credential_ref: await ensureAskCredential(connection),
  };
}

/** 后端托管的会话要宿主给的：自带类 agent 用哪条模型（用户在提问窗选过的优先），本机 agent 自己管。 */
function liveDeps(builtinAgentIds: ReadonlySet<string>, conversations: ReaderAskConversationsPort): AskLiveDeps {
  const chosen = (config: Parameters<typeof builtinConnection>[1]) => builtinConnection(savedTranslationConnections(), config, defaultConnection());
  return {
    connection: async (agentId, config) => {
      if (!builtinAgentIds.has(agentId)) return null;
      const connection = await askModelConnection(chosen(config));
      if (!connection) throw new Error("设置里还没有配翻译模型");
      return connection;
    },
    modelOptions: (agentId, config) => {
      const connection = builtinAgentIds.has(agentId) ? chosen(config) : null;
      return connection ? [builtinModelOption(savedTranslationConnections(), connection)] : [];
    },
    reopenConversation: (conversationId) => conversations.reopen(conversationId),
  };
}

async function openSession(
  { agentId, jobId, conversationId, config }: { agentId: string; jobId: string; conversationId?: string; config?: Readonly<Record<string, string | boolean>> },
  handlers: ReaderAskHandlers,
  builtinAgentIds: ReadonlySet<string>,
): Promise<ReaderAskSession> {
  const builtin = builtinAgentIds.has(agentId);
  if (!builtin) {
    // 本机 agent：认证走 api_key，模型、思考强度由它自己的 configOptions 管（窗口开了会话再设）。
    // 也带阅读页的任务编号（merged-… 照传）和对话编号（2026-11-29 后端 AI 控制树）：桥给这条连接的控制会话绑书，
    // 本机 agent 才读得到正在读的这本（以前只能自己翻 data/jobs）；任务不存在桥回 404，和自带 agent 一样。
    const bound: Record<string, string> = {};
    if (jobId) bound.job_id = jobId;
    if (conversationId) bound.conversation_id = conversationId;
    return openAcpWebSocketSession(acpSocketUrl(apiBase(), agentId, frontendApiKey(), bound), handlers);
  }
  const connections = savedTranslationConnections();
  const connection = builtinConnection(connections, config, defaultConnection());
  // 思考强度先照设置里这条连接的（握手参数 thinking）；agent 报了 thought_level 以后，提问窗改它走 session/set_config_option。
  const extra = builtinModelQuery(connection);
  if (extra.missing || !connection) throw new Error(extra.missing || "设置里还没有配翻译模型");
  extra.query = { ...extra.query, credential_ref: await ensureAskCredential(connection) };
  // 自带 agent 自己读书（read_pages / search_book / view_page）：带上阅读页的任务编号（merged-… 也照传）。
  if (jobId) extra.query = { ...extra.query, job_id: jobId };
  // 主对话 / 副对话的编号：自带 agent 开会话时自己取前文（记忆 + 摘要 + 最近几轮），记忆的出处也记它。
  if (conversationId) extra.query = { ...extra.query, conversation_id: conversationId };
  // 握手、开会话、发问都在提问窗的包里（@retainpdf/ask/acp）；这里只拼地址：api_key、模型配置和凭据引用、job_id。
  const session = withPiConversation(await openAcpWebSocketSession(acpSocketUrl(apiBase(), agentId, frontendApiKey(), extra.query), handlers), agentId, conversationId);
  // 模型这一项是我们加的（agent 自己报了就用它的）；换模型要换密钥和地址，只能重开会话。别的设置（思考强度……）照 agent 报的、交给 agent 改。
  const own = session.configOptions || [];
  if (own.some((option) => option.category === "model")) return session;
  let model = builtinModelOption(connections, connection);
  return {
    ...session,
    configOptions: [model, ...own],
    reopenOnConfigChange: (configId) => configId === BUILTIN_MODEL_CONFIG,
    setConfigOption: async (configId, value) => {
      if (configId === BUILTIN_MODEL_CONFIG) {
        model = { ...model, currentValue: value };
        return [model, ...own];
      }
      const next = session.setConfigOption ? await session.setConfigOption(configId, value) : own;
      return [model, ...next.filter((option) => option.category !== "model")];
    },
  };
}

// —— 问答记录（契约 ask-threads.v1）：阅读器用驼峰，接口用下划线 ——

type AnchorRecord = Partial<{
  pane: string; page: number; item_id: string | null; selection: string | null; source_text: string | null;
  translated_text: string | null; section: string | null; point: { x: number; y: number } | null;
}>;

export function toAnchorRecord(anchor: ReaderAskAnchor) {
  return {
    pane: anchor.pane,
    page: anchor.page,
    item_id: anchor.itemId,
    selection: anchor.selection || null,
    source_text: anchor.sourceText || null,
    translated_text: anchor.translatedText || null,
    section: anchor.section || null,
    point: anchor.point,
  };
}

export function fromAnchorRecord(record: AnchorRecord | null | undefined): ReaderAskAnchor {
  const value = record || {};
  return {
    pane: value.pane === "source" ? "source" : "translated",
    page: Number(value.page) || 1,
    itemId: value.item_id || null,
    selection: value.selection || "",
    sourceText: value.source_text || "",
    translatedText: value.translated_text || "",
    section: value.section || "",
    point: value.point && Number.isFinite(value.point.x) && Number.isFinite(value.point.y) ? { x: value.point.x, y: value.point.y } : null,
  };
}

type ThreadRow = {
  thread_id: string; agent_id: string; title: string; anchor: AnchorRecord; message_count: number; updated_at: string;
  messages?: { role: string; text: string; thought?: string | null; usage?: Record<string, unknown> | null }[];
};

export function fromThreadRecord(row: ThreadRow): ReaderAskThread {
  return {
    threadId: row.thread_id,
    agentId: row.agent_id,
    title: row.title || "",
    anchor: fromAnchorRecord(row.anchor),
    messageCount: Number(row.message_count) || 0,
    updatedAt: row.updated_at || "",
    ...(Array.isArray(row.messages)
      ? { messages: row.messages.map((message) => ({ role: message.role === "user" ? "user" : "assistant", text: message.text || "", thought: message.thought ?? null, usage: message.usage ?? null }) as ReaderAskMessage) }
      : {}),
  };
}

function toMessageInputs(messages: readonly ReaderAskMessage[]) {
  return messages.map((message) => ({ role: message.role, text: message.text, thought: message.thought ?? null, usage: message.usage ?? null }));
}

/** 建问答记录的请求体。session_id 是 ACP 的 sessionId：后端删问答、删书时按它清 retainpdf-pi 的会话文件（别的 agent 带上也不碍事）。 */
export function toCreateThreadBody(input: Parameters<ReaderAskThreadsPort["create"]>[1]) {
  return {
    agent_id: input.agentId,
    ...(input.sessionId ? { session_id: input.sessionId } : {}),
    anchor: toAnchorRecord(input.anchor),
    messages: toMessageInputs(input.messages),
  };
}

/** 改问答记录的请求体：给了的才改（agent 换了、会话重开了带新的）。 */
export function toPatchThreadBody(input: Parameters<ReaderAskThreadsPort["update"]>[2]) {
  return {
    ...(input.agentId ? { agent_id: input.agentId } : {}),
    ...(input.sessionId ? { session_id: input.sessionId } : {}),
    messages: toMessageInputs(input.messages),
  };
}

const askThreadsPort: ReaderAskThreadsPort = {
  list: async (documentId) => ((await listAskThreads(API_PREFIX, documentId)).threads || []).map((row) => fromThreadRecord(row as ThreadRow)),
  get: async (documentId, threadId) => fromThreadRecord((await getAskThread(API_PREFIX, documentId, threadId)) as ThreadRow),
  create: async (documentId, input) => fromThreadRecord((await createAskThread(API_PREFIX, documentId, toCreateThreadBody(input) as never)) as ThreadRow),
  update: async (documentId, threadId, input) => fromThreadRecord((await updateAskThread(API_PREFIX, documentId, threadId, toPatchThreadBody(input) as never)) as ThreadRow),
  remove: async (documentId, threadId) => {
    await deleteAskThread(API_PREFIX, documentId, threadId);
  },
};

function createRealAskPort(): ReaderAskPort {
  // 列表里见过的自带类 agent（openSession 只拿到 id）。没列过也认自带的两个。
  const builtinAgentIds = new Set<string>([BUILTIN_AGENT_ID, PI_AGENT_ID]);
  const conversations = createAskConversationsPort(() => askModelConnection());
  const live = liveDeps(builtinAgentIds, conversations);
  return {
    listAgents: () => listAgents(builtinAgentIds),
    installAgent: (agentId) => installAgent(agentId, { start: (id) => installAiAgent(API_PREFIX, id), list: () => listAgents(builtinAgentIds) }),
    openSession: (options, handlers) => openSession(options, handlers, builtinAgentIds),
    openLive: (bound) => createAskLivePort(bound, live),
    threads: askThreadsPort,
    conversations,
    memories: askMemoriesPort,
    glossaries: askGlossaryPort,
    notes: readerNotesPort,
    citations: readerCitations,
  };
}

const realAskPort: ReaderAskPort = createRealAskPort();

function pickAskPort(): ReaderAskPort | null {
  if (isMockMode()) return mockAskPort;
  if (isLanSharedPage()) return null;
  return realAskPort;
}

export const readerAskPort = pickAskPort();

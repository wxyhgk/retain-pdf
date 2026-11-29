/** 阅读页提问的宿主端口（features/reader/domain/ask-port.ts）：agent 列表、WebSocket 地址。 */
import test from "node:test";
import assert from "node:assert/strict";

import { readFileSync } from "node:fs";
import { BUILTIN_AGENT_ID, PI_AGENT_ID, acpSocketUrl, withPiConversation, fromAnchorRecord, fromThreadRecord, toAnchorRecord, toReaderAgents } from "../../src/features/reader/domain/ask-port.ts";

test("agent 列表：自带的缺模型配置或密钥引用时标成用不了、写明缺什么；本机 agent 照后端的 available / reason", () => {
  const rows = [
    { id: "retainpdf", name: "RetainPDF 自带模型", kind: "builtin", available: true, reason: "" },
    { id: "claude-code", name: "Claude Code", kind: "local", available: true, reason: "", launch: "claude-agent-acp" },
    { id: "codex", name: "Codex", kind: "local", available: false, reason: "没装 codex-acp", install: "npm install -g @agentclientprotocol/codex-acp" },
    { name: "没有编号的不要" },
  ];
  const ok = toReaderAgents(rows, "");
  assert.deepEqual(ok.map((agent) => [agent.id, agent.available, agent.reason]), [
    ["retainpdf", true, ""],
    ["claude-code", true, ""],
    ["codex", false, "没装 codex-acp"],
  ]);
  assert.equal(ok[0].acceptsImages, true);
  assert.equal(ok[1].description, "本机：claude-agent-acp");
  assert.equal(ok[2].install, "npm install -g @agentclientprotocol/codex-acp", "没装的带安装命令");
  assert.equal(ok[1].install, undefined);
  const missing = toReaderAgents(rows, "设置里还没有配翻译模型");
  assert.deepEqual([missing[0].available, missing[0].reason], [false, "设置里还没有配翻译模型"]);
  assert.equal(missing[1].available, true, "本机 agent 不受影响");
  assert.equal(BUILTIN_AGENT_ID, "retainpdf");
});

test("WebSocket 地址：http → ws、https → wss；api_key 和模型配置进查询串，空的不带", () => {
  assert.equal(
    acpSocketUrl("http://127.0.0.1:41000", "retainpdf", "k1", { model: "claude-haiku-5-5", base_url: "https://api.anthropic.com", thinking: "" }),
    "ws://127.0.0.1:41000/api/v1/ai/agents/retainpdf/acp?api_key=k1&model=claude-haiku-5-5&base_url=https%3A%2F%2Fapi.anthropic.com",
  );
  assert.equal(acpSocketUrl("https://reader.example", "claude-code", ""), "wss://reader.example/api/v1/ai/agents/claude-code/acp");
});

test("问答记录：出处驼峰 ↔ 下划线来回不丢；空的写成 null；读回来缺的补默认", () => {
  const anchor = { pane: "source", page: 56, itemId: "p056-b0003", selection: "", sourceText: "原文", translatedText: "", section: "2.1", point: { x: 0.2, y: 0.4 } };
  const record = toAnchorRecord(anchor);
  assert.deepEqual(record, { pane: "source", page: 56, item_id: "p056-b0003", selection: null, source_text: "原文", translated_text: null, section: "2.1", point: { x: 0.2, y: 0.4 } });
  assert.deepEqual(fromAnchorRecord(record), anchor);
  assert.deepEqual(fromAnchorRecord({ pane: "translated", page: 3 }), { pane: "translated", page: 3, itemId: null, selection: "", sourceText: "", translatedText: "", section: "", point: null });
  const thread = fromThreadRecord({ thread_id: "t1", agent_id: "retainpdf", title: "这是什么", anchor: record, message_count: 2, updated_at: "2026-11-25T00:00:00Z", messages: [{ role: "user", text: "Q" }, { role: "assistant", text: "A", thought: "想", usage: { outputTokens: 3 } }] });
  assert.equal(thread.threadId, "t1");
  assert.deepEqual(thread.messages, [{ role: "user", text: "Q", thought: null, usage: null }, { role: "assistant", text: "A", thought: "想", usage: { outputTokens: 3 } }]);
  assert.equal("messages" in fromThreadRecord({ thread_id: "t2", agent_id: "a", title: "", anchor: record, message_count: 0, updated_at: "" }), false, "列表里的不带问答");
});

test("自带类 agent 按 kind 认（11-26 后端加了 retainpdf-pi）：缺配置照样标用不了；握手带模型配置也按 kind，不只认 retainpdf", async () => {
  const { isBuiltinAgentRow } = await import("../../src/features/reader/domain/ask-port.ts");
  const rows = [{ id: "retainpdf-pi", name: "RetainPDF · pi", kind: "builtin", available: true }];
  assert.equal(isBuiltinAgentRow(rows[0]), true);
  assert.equal(isBuiltinAgentRow({ id: "retainpdf" }), true, "没给 kind 的旧后端照旧认");
  assert.equal(isBuiltinAgentRow({ id: "claude-code", kind: "local" }), false);
  const [pi] = toReaderAgents(rows, "设置里还没有配翻译模型");
  assert.deepEqual([pi.available, pi.reason, pi.acceptsImages], [false, "设置里还没有配翻译模型", true]);
  const source = (await import("node:fs")).readFileSync(new URL("../../src/features/reader/domain/ask-port.ts", import.meta.url), "utf8");
  assert.match(source, /const builtin = builtinAgentIds\.has\(agentId\);/);
});

test("自带类 agent 的模型：就是设置里存的连接，提问窗选过的优先；思考强度不由前端编（由 agent 按模型报）", async () => {
  const { builtinConnection, builtinModelOption } = await import("../../src/features/reader/domain/ask-port.ts");
  const qwen = { provider: "qwen", label: "通义千问", baseUrl: "https://q", model: "qwen3.8-flash", apiKey: "k1", apiProtocol: "openai", thinking: "off" };
  const claude = { provider: "anthropic", label: "Anthropic", baseUrl: "https://a", model: "claude-haiku-5-5", apiKey: "k2", apiProtocol: "anthropic", thinking: "low" };
  assert.equal(builtinConnection([qwen, claude], {}, qwen), qwen);
  assert.equal(builtinConnection([qwen, claude], { model: "anthropic::claude-haiku-5-5" }, qwen), claude);
  assert.equal(builtinConnection([qwen, claude], { model: "gone::x" }, claude), claude, "选过的连接删了：用默认的");
  const model = builtinModelOption([qwen, claude], claude);
  assert.equal(model.category, "model");
  assert.equal(model.currentValue, "anthropic::claude-haiku-5-5");
  assert.deepEqual(model.options[0], { value: "qwen::qwen3.8-flash", name: "qwen3.8-flash", description: "通义千问", group: "通义千问" });
  const source = (await import("node:fs")).readFileSync(new URL("../../src/features/reader/domain/ask-port.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /TRANSLATION_THINKING_OPTIONS/, "思考档位不写死在前端");
});

test("问答记录的请求体带 ACP 的 sessionId（后端删问答、删书时按它清 pi 的会话文件）；没有就不带，改的时候给了才改", async () => {
  const { toCreateThreadBody, toPatchThreadBody } = await import("../../src/features/reader/domain/ask-port.ts");
  const anchor = fromAnchorRecord({ pane: "source", page: 3 });
  const messages = [{ role: "user", text: "Q" }];
  assert.equal(toCreateThreadBody({ agentId: "retainpdf-pi", sessionId: "s-1", anchor, messages }).session_id, "s-1");
  assert.equal("session_id" in toCreateThreadBody({ agentId: "retainpdf", anchor, messages }), false);
  assert.deepEqual(toPatchThreadBody({ agentId: "retainpdf-pi", sessionId: "s-2", messages }), { agent_id: "retainpdf-pi", session_id: "s-2", messages: [{ role: "user", text: "Q", thought: null, usage: null }] });
  assert.deepEqual(Object.keys(toPatchThreadBody({ messages })), ["messages"]);
});

test("RetainPDF + pi：握手带了对话编号就自己取前文（initialize 不报能力，按编号认）；别的 agent、没带对话的不动", () => {
  const session = { sessionId: "s", capabilities: { memory: true } };
  assert.deepEqual(withPiConversation(session, PI_AGENT_ID, "conv-1").capabilities, { memory: true, conversation: true });
  assert.equal(withPiConversation(session, PI_AGENT_ID, ""), session);
  assert.equal(withPiConversation(session, BUILTIN_AGENT_ID, "conv-1"), session, "自带 agent 自己报能力");
  assert.equal(withPiConversation(session, "claude-code", "conv-1"), session);
});

test("没选字时下一问带「第 N 页」（2026-11-29）：标签写页码，段字说停在哪页、哪栏和任务号；不放 _meta（书页上不画「?」）", async () => {
  const { pageContext } = await import("../../../packages/reader/src/ask/ask-context.ts");
  const context = pageContext(42, "translated", "job-1", "示例书");
  assert.equal(context.label, "第 42 页");
  assert.equal(context.page, 42);
  assert.equal(context.meta, undefined);
  assert.equal(context.quote, undefined, "没有引用：输入框上面只是一个页码标签，常问那一排不出");
  assert.match(context.preamble, /《示例书》，现在停在第 42 页（译文栏）/);
  assert.match(context.preamble, /RetainPDF 任务 job-1，第 42 页/);
});

test("又点了一处「提问」（2026-11-29 接回「换成这段 / 再加一段」）：同一处不问；那一行写第几页、选了几个字（没选字写这一块）", async () => {
  const { sameSpot, offerLabel } = await import("../../../packages/reader/src/ask/use-reader-ask.tsx");
  const anchor = { pane: "source", page: 5, itemId: "p5-b2", selection: "Ionic conductivity", sourceText: "", translatedText: "", section: "", point: null };
  assert.equal(sameSpot(anchor, { ...anchor, point: { x: 0.1, y: 0.2 } }), true, "同一段再点：不问");
  assert.equal(sameSpot(anchor, { ...anchor, page: 18 }), false);
  assert.equal(sameSpot(anchor, { ...anchor, selection: "voltage fade" }), false);
  assert.equal(offerLabel(anchor), "第 5 页 · 18 字");
  assert.equal(offerLabel({ ...anchor, selection: "" }), "第 5 页 · 这一块");
});

test("本机 agent 连桥也带任务编号和对话编号（2026-11-29 后端 AI 控制树：桥给控制会话绑书）", () => {
  const source = readFileSync(new URL("../../src/features/reader/domain/ask-port.ts", import.meta.url), "utf8");
  const start = source.indexOf("if (!builtin) {");
  const local = source.slice(start, source.indexOf("const connections = savedTranslationConnections();", start));
  assert.match(local, /if \(jobId\) bound\.job_id = jobId;/);
  assert.match(local, /if \(conversationId\) bound\.conversation_id = conversationId;/);
  assert.match(local, /acpSocketUrl\(apiBase\(\), agentId, frontendApiKey\(\), bound\)/);
  assert.equal(
    acpSocketUrl("http://127.0.0.1:41000", "claude-code", "k", { job_id: "merged-a-b", conversation_id: "c1" }),
    "ws://127.0.0.1:41000/api/v1/ai/agents/claude-code/acp?api_key=k&job_id=merged-a-b&conversation_id=c1",
  );
});

test("「改译文前问我」开关（2026-11-29）：端口 PATCH confirm_agent_edits；面板只在后端回了这个键时画，点了存后端、失败退回", () => {
  const port = readFileSync(new URL("../../src/features/reader/domain/ask-conversations-port.ts", import.meta.url), "utf8");
  assert.match(port, /setConfirmEdits: \(on\) => updateAskSettings\(API_PREFIX, \{ confirm_agent_edits: on \}\)/);
  const panel = readFileSync(new URL("../../../packages/reader/src/ask/ReaderMemoryPanel.tsx", import.meta.url), "utf8");
  assert.match(panel, /typeof settings\.confirm_agent_edits === "boolean" \? settings\.confirm_agent_edits : null/);
  assert.match(panel, /label="改译文前问我"/);
  assert.match(panel, /port\.setConfirmEdits\?\.\(next\)\.then\(\(settings\) => setConfirmEdits\(settings\.confirm_agent_edits \?\? next\), \(\) => setConfirmEdits\(!next\)\)/);
});

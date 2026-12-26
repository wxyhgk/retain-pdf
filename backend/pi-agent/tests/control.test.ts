// AI 控制树（2026-11-29 第二期，extension/control.ts）：有控制会话时读书、记忆的工具转给后端 /ai/control/*；
// 工具定义和后端生成的快照（retainpdf-library 的 tests/fixtures/ai_control/control_tools.json）一字一样。
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { CONTROL_TOOL_SPECS, CONTROL_TOOLS, ControlClient, makeControlClient, SHORTCUTS } from "../extension/control.ts";
import type { ControlHttp } from "../extension/control.ts";
import retainpdfBook, { TOOL_SPECS } from "../extension/index.ts";
import { OPENUI_TOOL_SPECS } from "../extension/openui.ts";
import { MEMORY_TOOL_SPECS } from "../extension/memory.ts";

const SNAPSHOT = new URL("../../packages/retainpdf-library/tests/fixtures/ai_control/control_tools.json", import.meta.url);

test("the tool definitions are the backend's", () => {
  const backend = JSON.parse(readFileSync(SNAPSHOT, "utf8")).tools;
  const ours = [...CONTROL_TOOL_SPECS, ...TOOL_SPECS, ...MEMORY_TOOL_SPECS];
  assert.deepEqual(
    ours.map((spec) => ({ name: spec.name, description: spec.description, input_schema: spec.parameters })),
    backend.map((tool: any) => ({ name: tool.name, description: tool.description, input_schema: tool.input_schema })),
  );
  for (const tool of backend) {
    if (tool.invokes) assert.equal(SHORTCUTS[tool.name], tool.invokes, tool.name);
  }
});

// pi 有三道关：包装脚本的 --tools、桥写的 defaultTools（acp/pi.rs 的 PI_TOOLS）、扩展的拦截。漏一道工具就用不了，
// 模型看不到也不报错（控制树的四个漏过，2026-12-26 补上）
test("every registered tool is let through by the wrapper and the bridge", () => {
  const names = [...TOOL_SPECS, ...OPENUI_TOOL_SPECS, ...MEMORY_TOOL_SPECS, ...CONTROL_TOOL_SPECS].map((spec) => spec.name).sort();
  const wrapper = readFileSync(new URL("../bin/retainpdf-pi", import.meta.url), "utf8");
  assert.deepEqual(/^\s*--tools ([a-z_,]+)/m.exec(wrapper)![1].split(",").sort(), names);
  const bridge = readFileSync(new URL("../../packages/retainpdf-providers/src/acp/pi.rs", import.meta.url), "utf8");
  const allowed = /const PI_TOOLS: \[&str; \d+\] = \[([^\]]*)\]/.exec(bridge)![1];
  assert.deepEqual([...allowed.matchAll(/"([a-z_]+)"/g)].map((match) => match[1]).sort(), names);
});

function fakeBackend(replies: Record<string, any> = {}) {
  const calls: Array<{ method: string; path: string; body: any; timeoutMs: number }> = [];
  const http: ControlHttp = async (method, path, body, timeoutMs) => {
    calls.push({ method, path, body, timeoutMs });
    if (path.endsWith(".jpg?width=1000")) return { status: 200, contentType: "image/jpeg", body: Buffer.from("jpeg") };
    const reply = replies[`${path} ${body?.id ?? ""}`] ?? { status: 200, data: { text: "好", is_error: false, summary: "s" } };
    return { status: reply.status, contentType: "application/json", body: Buffer.from(JSON.stringify(reply.data ? { data: reply.data } : reply.payload)) };
  };
  return { calls, http };
}

test("calls go to the control tree with the shortcut's operation and the turn's page", async () => {
  const { calls, http } = fakeBackend({
    "/api/v1/ai/control/invoke book.page_image": { status: 200, data: {
      text: "第 2 页原文的图（宽 1000 像素）。", is_error: false, summary: "图",
      image: { path: "/api/v1/documents/doc-1/files/pages/2.jpg?width=1000", mime: "image/jpeg" } } },
    "/api/v1/ai/control/list ": { status: 401, payload: { message: "control session required" } },
  });
  const control = new ControlClient(http);
  const page = await control.call("read_pages", { pages: [2] });
  assert.equal(page.text, "好");
  assert.deepEqual(calls.at(-1)!.body, { id: "book.read_pages", args: { pages: [2] } });
  await control.call("remember", { text: "用户喜欢短回答", scope: "user" }, 7);
  assert.deepEqual(calls.at(-1)!.body, { id: "memories.remember", args: { text: "用户喜欢短回答", scope: "user" }, turn: { page: 7 } });
  await control.call("control_invoke", { id: "book.revise_translation", args: { item_id: "p001-b0001" } });
  assert.deepEqual(calls.at(-1)!.body, { id: "book.revise_translation", args: { item_id: "p001-b0001" } });
  assert.ok(calls.at(-1)!.timeoutMs > 600_000, "revising waits for the user");
  const image = await control.call("view_page", { page: 2 });
  assert.deepEqual(image.images, [{ data: Buffer.from("jpeg").toString("base64"), mimeType: "image/jpeg" }]);
  const gone = await control.call("control_list", {});
  assert.ok(gone.isError && gone.text.includes("HTTP 401") && gone.text.includes("令牌作废"), gone.text);
  assert.ok((await control.call("rm_rf", {})).isError);
});

test("with a control session the system prompt's book section comes from /book/overview", async () => {
  const { calls, http } = fakeBackend({ "/api/v1/ai/control/read ": { status: 200, data: { text: "用户正在读的书共 10 页，识别出文字、能读的是第 1–2 页", is_error: false, summary: "10 页" } } });
  const handlers: Record<string, (event: any) => Promise<unknown>> = {};
  const pi = { on(name: string, handler: any) { handlers[name] = handler; return () => {}; }, registerTool() {} };
  const book: any = { useSentences() {}, warm() {}, async overview() { return "本地拼的目录"; } };
  retainpdfBook(pi, book, null, null, new ControlClient(http));
  const event = { systemPromptOptions: { sections: {} as Record<string, string> } };
  await handlers.before_agent_start(event);
  await handlers.before_agent_start(event);
  assert.equal(event.systemPromptOptions.sections.book, "用户正在读的书共 10 页，识别出文字、能读的是第 1–2 页");
  assert.equal(calls.filter((call) => call.path === "/api/v1/ai/control/read").length, 1, "取一次留着");

  // 控制树读不到：用本地拼的
  const broken = fakeBackend({ "/api/v1/ai/control/read ": { status: 500, payload: {} } });
  const brokenHandlers: Record<string, (event: any) => Promise<unknown>> = {};
  retainpdfBook({ on(name: string, handler: any) { brokenHandlers[name] = handler; return () => {}; }, registerTool() {} }, book, null, null, new ControlClient(broken.http));
  const fallback = { systemPromptOptions: { sections: {} as Record<string, string> } };
  await brokenHandlers.before_agent_start(fallback);
  assert.equal(fallback.systemPromptOptions.sections.book, "本地拼的目录");
});

test("the extension registers the control tools and forwards book tools when the bridge gave a token", async () => {
  const { calls, http } = fakeBackend();
  const tools: any[] = [];
  const pi = { on() { return () => {}; }, registerTool(tool: any) { tools.push(tool); } };
  const book: any = { sentences: false, useSentences() { this.sentences = true; }, warm() {}, async run() { throw new Error("should go to the control tree"); } };
  retainpdfBook(pi, book, null, null, new ControlClient(http));
  assert.ok(book.sentences, "控制模式下附带的上下文也按句标号");
  assert.deepEqual(tools.map((tool) => tool.name), ["read_pages", "search_book", "view_page", ...CONTROL_TOOLS]);
  await tools[0].execute("call-1", { pages: [1] });
  assert.equal(calls.at(-1)!.path, "/api/v1/ai/control/invoke");

  assert.equal(makeControlClient({}), null);
  assert.equal(makeControlClient({ RETAIN_ASK_BACKEND_URL: "http://127.0.0.1:1" }), null);
  assert.ok(makeControlClient({ RETAINPDF_CONTROL_SESSION: "ctl-1", RETAIN_ASK_BACKEND_URL: "http://127.0.0.1:1" }));
});

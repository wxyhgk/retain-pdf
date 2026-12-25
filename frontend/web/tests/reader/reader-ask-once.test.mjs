/** 不带对话地问 AI 一次（packages/reader/src/ask/ask-once.ts）：整段文字、谁来答、取消、超时、关会话、错误说人话。 */
import test from "node:test";
import assert from "node:assert/strict";

import { AskOnceError, askOnce } from "../../../packages/reader/src/ask/ask-once.ts";

const say = (text) => ({ sessionUpdate: "agent_message_chunk", content: { type: "text", text } });

/** 假的端口：answer 收到 handlers，回 stopReason（或抛错、一直不回）。 */
function fakePort({ agents = [{ id: "a", name: "甲" }], answer = async (h) => { h.onUpdate(say("好")); return "end_turn"; }, open, session = {} } = {}) {
  const log = { opened: [], prompts: [], cancelled: 0, closed: 0 };
  return {
    log,
    listAgents: async () => agents,
    openSession: async (options, handlers) => {
      log.opened.push(options);
      if (open) await open();
      return {
        ...session,
        prompt: async (blocks) => { log.prompts.push(blocks); return { stopReason: await answer(handlers) }; },
        cancel: () => { log.cancelled += 1; },
        close: () => { log.closed += 1; },
      };
    },
  };
}

const fails = (kind, message) => (error) => error instanceof AskOnceError && error.kind === kind && message.test(error.message);

test("把一段段回答拼成整段；不带对话编号；问完关会话", async () => {
  const port = fakePort({ answer: async (h) => {
    h.onUpdate({ sessionUpdate: "agent_thought_chunk", content: { type: "text", text: "想一想" } });
    h.onUpdate(say("我看看"));
    h.onUpdate({ sessionUpdate: "tool_call", toolCallId: "t", title: "读书" });
    h.onUpdate(say("答"));
    h.onUpdate(say("案"));
    return "end_turn";
  } });
  const result = await askOnce({ port, jobId: "job-1", prompt: "问题" });
  assert.deepEqual(result, { text: "我看看\n\n答案", agentId: "a", model: "" });
  assert.deepEqual(port.log.prompts, [[{ type: "text", text: "问题" }]]);
  assert.equal(port.log.opened[0].jobId, "job-1");
  assert.equal("conversationId" in port.log.opened[0], false, "不写进主对话");
  assert.equal(port.log.closed, 1);
});

test("用提问窗里选的那个 agent 和它的设置", async () => {
  const store = new Map([
    ["retainpdf.ask.window.v1", JSON.stringify({ agentId: "b" })],
    ["retainpdf.ask.config.v1", JSON.stringify({ b: { model: "big", mode: "gone" } })],
  ]);
  const before = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key) => store.get(key) ?? null, setItem: () => {} } });
  try {
    const set = [];
    const model = (value) => [{ id: "model", name: "模型", category: "model", type: "select", currentValue: value, options: [{ value: "small", name: "小" }, { value: "big", name: "大" }] }];
    const port = fakePort({
      agents: [{ id: "a", name: "甲", recommended: true }, { id: "b", name: "乙" }],
      session: { configOptions: model("small"), setConfigOption: async (id, value) => { set.push([id, value]); return model(value); } },
    });
    const result = await askOnce({ port, jobId: "j", prompt: "x" });
    assert.equal(result.agentId, "b");
    assert.equal(result.model, "大");
    assert.deepEqual(set, [["model", "big"]], "agent 不认的设置不设");
    assert.deepEqual(port.log.opened[0].config, { model: "big", mode: "gone" });
  } finally {
    if (before) Object.defineProperty(globalThis, "localStorage", before);
    else delete globalThis.localStorage;
  }
});

test("取消：马上停下、关会话；还没开好的会话开出来也关掉", async () => {
  const stop = new AbortController();
  const port = fakePort({ answer: () => { queueMicrotask(() => stop.abort()); return new Promise(() => {}); } });
  await assert.rejects(askOnce({ port, jobId: "j", prompt: "x", signal: stop.signal }), fails("cancelled", /已取消/));
  assert.deepEqual([port.log.cancelled, port.log.closed], [1, 1]);

  const early = new AbortController();
  let ready;
  const slow = fakePort({ open: () => new Promise((resolve) => { ready = resolve; early.abort(); }) });
  await assert.rejects(askOnce({ port: slow, jobId: "j", prompt: "x", signal: early.signal }), fails("cancelled", /已取消/));
  assert.equal(slow.log.closed, 0);
  ready();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(slow.log.closed, 1);
  assert.equal(slow.log.prompts.length, 0, "不再发问");

  const gone = new AbortController();
  gone.abort();
  const untouched = fakePort();
  await assert.rejects(askOnce({ port: untouched, jobId: "j", prompt: "x", signal: gone.signal }), fails("cancelled", /已取消/));
  assert.equal(untouched.log.opened.length, 0);
});

test("超时：停下、关会话，说清楚", async () => {
  const port = fakePort({ answer: () => new Promise(() => {}) });
  await assert.rejects(askOnce({ port, jobId: "j", prompt: "x", timeoutMs: 20 }), fails("timeout", /还没答完/));
  assert.deepEqual([port.log.cancelled, port.log.closed], [1, 1]);
});

test("错误说人话：没有能用的 AI、连不上、答到一半出错、太长、空回答", async () => {
  const ask = (options) => askOnce({ port: fakePort(options), jobId: "j", prompt: "x" });
  await assert.rejects(ask({ agents: [{ id: "a", name: "甲", available: false, reason: "设置里还没有配翻译模型" }] }), fails("unavailable", /还没有能用的 AI（设置里还没有配翻译模型）/));
  await assert.rejects(ask({ open: async () => { throw new Error("没装"); } }), fails("unavailable", /连不上 甲：没装/));
  await assert.rejects(ask({ answer: async () => { throw new Error("额度用完了"); } }), fails("failed", /甲 出错了：额度用完了/));
  await assert.rejects(ask({ answer: async (h) => { h.onUpdate(say("半截")); return "max_tokens"; } }), fails("failed", /没答完/));
  await assert.rejects(ask({ answer: async () => "end_turn" }), fails("failed", /什么也没说/));
});

test("agent 要许可一律拒绝（没有地方让用户点）", async () => {
  const outcomes = [];
  const port = fakePort({ answer: async (h) => {
    outcomes.push(await h.onPermission({ options: [{ optionId: "y", kind: "allow_once" }, { optionId: "n", kind: "reject_once" }] }));
    outcomes.push(await h.onPermission({ options: [] }));
    h.onUpdate(say("好"));
    return "end_turn";
  } });
  await askOnce({ port, jobId: "j", prompt: "x" });
  assert.deepEqual(outcomes, [{ outcome: { outcome: "selected", optionId: "n" } }, { outcome: { outcome: "cancelled" } }]);
});

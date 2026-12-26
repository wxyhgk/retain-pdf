/** 提问窗接后端托管的会话（packages/ask/src/live/）：事件怎么合、发问、断了接回来、停、重试、改一问、别的窗口问的；和库里的消息怎么拼。 */
import test from "node:test";
import assert from "node:assert/strict";

import { LiveChat, isAnswering, questionIdOf } from "../../../packages/ask/src/live/chat.ts";
import { createLiveMessages } from "../../../packages/ask/src/live/messages.ts";
import { applyLiveEvent } from "../../../packages/ask/src/live/reduce.ts";
import { createAskBackend } from "./helpers/ask-backend.mjs";

const settle = (ms = 5) => new Promise((done) => setTimeout(done, ms));
const until = async (check, what) => {
  for (let tries = 0; tries < 400; tries += 1) {
    if (check()) return;
    await settle(5);
  }
  assert.fail(`等不到：${what}`);
};

function open(backend, extra = {}) {
  const heard = { settled: [], stale: 0, asked: [], agents: [], compaction: 0, rewrote: [] };
  const chat = new LiveChat({
    port: { ...backend.port, ...extra.port },
    getContext: () => extra.context ?? null,
    onAsked: (context) => heard.asked.push(context),
    onRewrite: async (id) => { heard.rewrote.push(id); return extra.rewrite ?? null; },
    onSettled: (turn) => heard.settled.push(turn),
    onStale: () => { heard.stale += 1; },
    onCompactionDue: () => { heard.compaction += 1; },
    onAgent: (id) => heard.agents.push(id),
    getDesired: () => extra.desired ?? {},
    wait: (ms) => settle(Math.min(ms, 5)),
  });
  chat.setAgent(extra.agent ?? "codex");
  return { chat, heard };
}
/** 画出来的样子：一条一行。 */
const drawn = (chat, records = [], compose = createLiveMessages()) => {
  const { entries, snapshot } = chat.get();
  return compose(records, { entries, notices: snapshot?.notices ?? [], opened: Boolean(snapshot) }).map(({ id, role, content, status }) => [id, role, typeof content === "string" ? content : content.map(({ text = "", type }) => (type === "text" ? text : type)).join("|"), status?.type]);
};
const toMessages = (records) => records.map(({ message_id: id, role, text, status, blocks, error }) => ({ id, role, text, ...(status ? { status, blocks, error } : {}) }));

test("按事件拼出来的和重取的快照一样（每一种事件都过一遍）", async () => {
  const backend = createAskBackend({ config: [{ id: "effort", name: "思考", type: "select", current_value: "low", options: [] }] });
  let state = await backend.port.open({ agentId: "codex", config: {}, switch: true });
  const id = state.session_id;
  const stop = new AbortController();
  void backend.port.subscribe(id, { after: 0, signal: stop.signal, onOpen: () => {}, onEvent: (event) => { state = applyLiveEvent(state, event); } });
  await settle();
  await backend.port.prompt(id, { clientId: "c1", text: "问" });
  backend.say("想", "thought");
  backend.say("答");
  backend.say("了");
  backend.tool({ tool_call_id: "t1", title: "读第 3 页" });
  backend.tool({ tool_call_id: "t1", status: "completed" });
  backend.request({ request_id: "r1", kind: "permission", tool_call_id: "t1", message: "", options: [], schema: null });
  await backend.port.answer(id, "r1", { option_id: "yes" });
  await backend.port.prompt(id, { clientId: "c2", text: "再问" });
  backend.notice("session_recreated");
  await backend.port.setConfig(id, "effort", "high");
  backend.block();
  await backend.port.resume(id);
  backend.finish();
  backend.finish("failed", { reason: "billing", message: "余额不足" });
  const quiet = ({ turn, ...rest }) => ({ ...rest, turn: { ...turn, finished_at: null, last_activity_at: null } });
  assert.deepEqual(quiet(state), quiet(backend.session));
  assert.deepEqual(applyLiveEvent(state, { seq: state.seq + 1, at: "", type: "以后加的" }), { ...state, seq: state.seq + 1 }, "不认识的跳过，seq 照记");
  stop.abort();
});

test("发一问：马上画出来；后端收下后换成库里的编号；出处交回宿主清掉；答完告诉宿主去读", async () => {
  const backend = createAskBackend();
  const context = { page: 3, label: "第 3 页", key: "margin:1", meta: {} };
  const { chat, heard } = open(backend, { context });
  const sending = chat.send({ text: "什么意思？", images: [] });
  assert.deepEqual(drawn(chat).map(([, ...rest]) => rest), [["user", "什么意思？", undefined], ["assistant", "", "running"]], "还没连上就看得到");
  assert.deepEqual(heard.asked, [context]);
  await sending;
  await until(() => chat.get().entries[0]?.kind === "turn", "这一轮开始");
  backend.say("是这");
  backend.say("个意思");
  await until(() => drawn(chat)[1][2] === "是这个意思", "字到了");
  assert.deepEqual(drawn(chat).map(([id]) => id), ["msg-q1", "msg-a1"]);
  assert.equal(chat.answering, true);
  backend.finish();
  await until(() => heard.settled.length === 1, "答完");
  assert.deepEqual([heard.settled[0].questionId, heard.settled[0].answerId, heard.settled[0].status, heard.settled[0].context], ["msg-q1", "msg-a1", "complete", context]);
  assert.equal(chat.answering, false);
  assert.deepEqual(backend.names().filter((name) => name === "open"), ["open"], "没多开会话");
  chat.dispose();
});

test("断了自己接回来：从停的地方接着看，不重画；落后太多重取快照；断久了才说一声", async () => {
  const backend = createAskBackend();
  const { chat, heard } = open(backend);
  await chat.send({ text: "问", images: [] });
  backend.say("一");
  backend.drop();
  backend.say("二");
  await until(() => drawn(chat)[1]?.[2] === "一二", "接回来补上断开时的字");
  assert.equal(chat.get().offline, false);
  backend.drop();
  backend.say("三");
  backend.forgetEvents();
  await until(() => drawn(chat)[1]?.[2] === "一二三", "补不全就重取快照");
  assert.ok(backend.names().includes("snapshot"));
  backend.faults.subscribe.push(new TypeError("x"), new TypeError("x"), new TypeError("x"), new TypeError("x"));
  backend.drop();
  await until(() => chat.get().offline, "断久了说一声");
  await until(() => !chat.get().offline, "接回来");
  backend.finish();
  await until(() => heard.settled.length === 1, "答完只算一次");
  chat.dispose();
});

test("后端重启：会话没了自动再开一个；没答完的那一轮以库里的为准", async () => {
  const backend = createAskBackend();
  const { chat, heard } = open(backend);
  await chat.send({ text: "问", images: [] });
  await until(() => chat.get().entries[0]?.kind === "turn", "开始");
  backend.say("写到一半");
  backend.restart();
  await until(() => heard.stale > 0 && !chat.answering, "知道断了");
  const shown = drawn(chat, toMessages(backend.records));
  assert.deepEqual(shown.map(([, role, text, status]) => [role, text, status]), [["user", "问", undefined], ["assistant", "写到一半", "incomplete"]]);
  await chat.send({ text: "接着问", images: [] });
  await until(() => chat.answering, "照样能问");
  chat.dispose();
});

test("没发成：留着、写原因；再问用同一个幂等号，后端其实收到过也不会问两遍", async () => {
  const backend = createAskBackend();
  backend.faults.prompt.push(new Error("连不上后端"));
  const { chat, heard } = open(backend);
  await chat.send({ text: "问", images: [] });
  const [entry] = chat.get().entries;
  assert.deepEqual([entry.state, entry.error], ["failed", "连不上后端"]);
  assert.deepEqual(drawn(chat).at(-1).slice(1), ["assistant", "", "incomplete"]);
  await chat.askAgain(questionIdOf(entry), { text: "问" });
  await until(() => chat.get().entries[0]?.kind === "turn", "问出去了");
  const ids = backend.calls.filter(([name]) => name === "prompt").map(([, id]) => id);
  assert.equal(ids[0], ids[1]);
  assert.deepEqual(heard.rewrote, [], "后端没有那一问，不用作废");
  assert.equal(backend.records.length, 2);
  chat.dispose();
});

test("会话早放掉了（404）再发问：重新打开再发，用户看不出来；agent 连着退出过的先解开", async () => {
  const backend = createAskBackend();
  const { chat } = open(backend);
  await until(() => chat.get().snapshot, "打开");
  backend.faults.prompt.push(backend.failure(404, ""));
  await chat.send({ text: "问", images: [] });
  await until(() => chat.answering && chat.get().entries[0]?.kind === "turn", "问出去了");
  backend.finish();
  backend.block();
  await until(() => chat.get().snapshot.agent_blocked, "起不来了");
  await chat.send({ text: "再问", images: [] });
  assert.ok(backend.names().includes("resume"));
  chat.dispose();
});

test("副对话结束了又接着问：先再开，再发", async () => {
  const backend = createAskBackend();
  const reopened = [];
  const { chat } = open(backend, { port: { reopenConversation: async () => reopened.push(1) } });
  backend.faults.prompt.push(backend.failure(409, "ask_conversation_not_open"));
  await chat.send({ text: "问", images: [] });
  assert.deepEqual(reopened, [1]);
  assert.equal(backend.records.length, 2);
  chat.dispose();
});

test("停：在答的停掉；还在路上就按停的，后端收下以后马上停", async () => {
  const backend = createAskBackend();
  const { chat, heard } = open(backend);
  await chat.send({ text: "问", images: [] });
  await until(() => chat.get().entries[0]?.kind === "turn", "开始");
  chat.cancel();
  await until(() => heard.settled.length === 1, "停了");
  assert.equal(heard.settled[0].status, "cancelled");
  void chat.send({ text: "再问", images: [] });
  chat.cancel();
  await until(() => heard.settled.length === 2, "也停了");
  assert.equal(chat.answering, false);
  chat.dispose();
});

test("改一问：正在答先停，宿主作废，带上改自哪一问；后面的不画了；出处照旧", async () => {
  const backend = createAskBackend();
  const context = { page: 3, label: "第 3 页", key: "margin:1" };
  const { chat, heard } = open(backend, { context });
  await chat.send({ text: "第一问", images: [] });
  await until(() => chat.answering, "开始");
  backend.finish();
  await chat.send({ text: "第二问", images: [] });
  await until(() => chat.get().entries[1]?.kind === "turn", "第二问");
  await chat.askAgain("msg-q1", { text: "改了的" });
  await until(() => chat.get().entries[0]?.kind === "turn" && chat.get().entries.length === 1, "改后的开始了");
  assert.deepEqual(heard.rewrote, ["msg-q1"]);
  assert.equal(heard.settled[1].status, "cancelled");
  assert.equal(backend.records.at(-2).edited_from, "msg-q1");
  assert.equal(chat.get().entries[0].sent.prompt.context, context);
  chat.dispose();
});

test("打开时正在答（刷新、别的窗口问的）：接着看它写；答完后跟着用自己选的 agent", async () => {
  const backend = createAskBackend();
  await backend.port.open({ agentId: "claude-code", config: {}, switch: true });
  await backend.askElsewhere("别处问的");
  backend.say("写到这");
  const { chat, heard } = open(backend);
  await until(() => chat.answering, "接上了");
  assert.deepEqual(heard.agents, ["claude-code"], "写着在答的是谁");
  assert.equal(heard.stale, 1, "那一问不是这里问的：让宿主读一次");
  assert.deepEqual(drawn(chat).map(([, , text]) => text), ["别处问的", "写到这"]);
  assert.deepEqual(drawn(chat, toMessages(backend.records)).map(([id]) => id), ["msg-q1", "msg-a1"], "库里也有的不画两遍");
  backend.finish();
  await until(() => heard.settled.length === 1, "答完");
  await backend.askElsewhere("又在别处问");
  await until(() => chat.get().entries.length === 2, "别的窗口问的也会来");
  chat.dispose();
});

test("换 agent：没在答马上换；在答先记着，答完再换", async () => {
  const backend = createAskBackend();
  const { chat } = open(backend);
  await chat.send({ text: "问", images: [] });
  await until(() => chat.answering, "开始");
  chat.setAgent("claude-code");
  await settle(20);
  assert.equal(backend.session.agent_id, "codex");
  backend.finish();
  await until(() => backend.session.agent_id === "claude-code", "答完换过去");
  chat.dispose();
});

test("要用户点头的、压缩：请求摆出来、答完就没；前文太长交给宿主压，不当提示画", async () => {
  const backend = createAskBackend();
  const { chat, heard } = open(backend);
  await chat.send({ text: "问", images: [] });
  await until(() => chat.answering, "开始");
  backend.tool({ tool_call_id: "t1", title: "删掉文件" });
  backend.request({ request_id: "r1", kind: "permission", tool_call_id: "t1", message: "", options: [{ option_id: "yes", name: "允许", kind: "allow_once" }], schema: null });
  await until(() => chat.requests.get("t1"), "请求到了");
  const pending = chat.requests.get("t1");
  assert.equal(pending.request.options[0].optionId, "yes");
  pending.resolve({ outcome: { outcome: "selected", optionId: "yes" } });
  assert.equal(chat.requests.get("t1"), undefined, "点了就不再画");
  assert.deepEqual(backend.calls.at(-1), ["answer", "r1", { option_id: "yes" }]);
  backend.notice("compaction_due", "太长了");
  backend.notice("config_not_restored", "没有这一档了");
  await until(() => heard.compaction === 1, "去压缩");
  const { entries, snapshot } = chat.get();
  assert.deepEqual(createLiveMessages()([], { entries, notices: snapshot.notices, opened: true })[1].metadata.custom.notices, ["没有这一档了"]);
  chat.dispose();
});

test("自带 agent 换模型：重新打开（switch），不走改设置；agent 自己的设置走改设置", async () => {
  const backend = createAskBackend({ config: [{ id: "effort", name: "思考", category: "thought_level", type: "select", current_value: "low", options: [{ value: "low", name: "低" }, { value: "high", name: "高" }] }] });
  const hostConfig = (_agent, config) => [{ id: "model", name: "模型", category: "model", type: "select", currentValue: config.model ?? "a", options: [{ value: "a", name: "A" }, { value: "b", name: "B" }] }];
  const { chat } = open(backend, { port: { hostConfig } });
  await until(() => chat.get().config.length === 2, "两项设置");
  chat.setConfig("model", "b");
  await until(() => backend.names().filter((name) => name === "open").length === 2, "重新打开");
  assert.deepEqual(backend.calls.filter(([name]) => name === "open").at(-1), ["open", "codex", true, { model: "b" }]);
  chat.setConfig("effort", "high");
  assert.equal(chat.get().config.find(({ id }) => id === "effort").currentValue, "high", "先照点的画");
  await until(() => backend.calls.some(([name, id]) => name === "config" && id === "effort"), "告诉后端");
  assert.ok(!backend.calls.some(([name, id]) => name === "config" && id === "model"));
  chat.dispose();
});

test("和库里的拼：没变的消息给同一个对象；作废了的不画；刷新后还没连上时照正在答画", async () => {
  const backend = createAskBackend();
  const { chat } = open(backend);
  await chat.send({ text: "问", images: [] });
  await until(() => chat.answering, "开始");
  backend.say("答");
  backend.finish();
  await until(() => !chat.answering, "答完");
  const compose = createLiveMessages();
  const state = () => ({ entries: chat.get().entries, notices: [], opened: true });
  const old = { id: "msg-old", role: "user", text: "以前的" };
  const [before] = compose([old], state());
  const again = compose([{ ...old }, ...toMessages(backend.records)], state());
  assert.equal(again[0], before, "重读一遍，前面的不重画");
  assert.equal(again.length, 3);
  assert.deepEqual(compose([old], state()).map(({ id }) => id), ["msg-old"], "在库里出现过、后来没有了的：作废了");
  const streaming = [{ id: "msg-9", role: "assistant", text: "写到", status: "streaming" }];
  assert.equal(createLiveMessages()(streaming, { entries: [], notices: [], opened: false })[0].status.type, "running");
  assert.equal(createLiveMessages()(streaming, { entries: [], notices: [], opened: true })[0].status.type, "incomplete", "连上了没有它：断了");
  assert.equal(chat.get().entries.some(isAnswering), false);
  chat.dispose();
});

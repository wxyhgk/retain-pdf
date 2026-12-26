/** 阅读页提问用后端托管的会话（2026-12-26）：读对话这一段（use-ask-conversation）和提问窗真接在一起，对着假后端走一遍；请求体、事件流的读法。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { readSse } from "../../../packages/api/src/internal/sse.ts";
import { bindAskPort } from "../../../packages/reader/src/ask/ask-context.ts";
import { mergeRecords, recordsToMessages } from "../../../packages/reader/src/ask/conversation-messages.ts";
import { toPromptInput } from "../../src/features/reader/domain/ask-live-port.ts";
import { createAskBackend } from "../ask/helpers/ask-backend.mjs";

const record = (seq, extra = {}) => ({ message_id: `msg-${seq}`, conversation_id: "c", seq, role: seq % 2 ? "user" : "assistant", text: `${seq}`, selection: null, ...extra });
const seqs = (records) => records.map(({ seq }) => seq);

test("又读回来一页并进来：新的换旧的、更早的留着、范围里没了的去掉；接不上就只留新读的", () => {
  const current = [1, 2, 3, 4, 5].map((seq) => record(seq));
  const merged = mergeRecords(current, [record(4, { text: "写完了" }), record(6)]);
  assert.deepEqual(seqs(merged), [1, 2, 3, 4, 6]);
  assert.equal(merged[3].text, "写完了");
  assert.equal(merged[0], current[0]);
  assert.deepEqual(seqs(mergeRecords([record(4), record(5)], [record(1), record(2), record(3)])), [1, 2, 3, 4, 5], "更早的一页");
  assert.deepEqual(seqs(mergeRecords(current, [record(9), record(10)])), [9, 10]);
  assert.deepEqual(seqs(mergeRecords(current, [])), [1, 2, 3, 4, 5]);
});

test("没答成、原样再问的不写「改过」；改了字的、答完了又重新回答的照写；没答完的带着原因和内容块", () => {
  const failed = { status: "failed", error: { reason: "billing", message: "余额不足" }, blocks: [{ type: "text", text: "一半" }] };
  const asked = (text, answer) => recordsToMessages([record(1, { text: "问", superseded_at: "x" }), record(2, { ...answer, superseded_at: "x" }), record(3, { text, edited_from: "msg-1" })])[0].marks;
  assert.equal(asked("问", failed), undefined);
  assert.equal(asked("换个问法", failed).rewrote.question, "问");
  assert.equal(asked("问", { status: "complete" }).rewrote.answer, "2");
  const [message] = recordsToMessages([record(2, failed)]);
  assert.deepEqual([message.status, message.error.message, message.blocks.length], ["failed", "余额不足", 1]);
});

test("一问的请求体：出处那段字和结构化的都带；图、另外几处放进 blocks；书以出处为准", () => {
  const selection = { page: 3, document_id: "doc-a", item_ids: ["p003-b0001"] };
  const context = { page: 3, label: "", preamble: "我在读", meta: { retainpdf: { selection } } };
  assert.deepEqual(toPromptInput({ clientId: "c1", text: "问", images: [], context }, "doc-b"), {
    client_message_id: "c1", text: "问", preamble: "我在读", meta: context.meta, document_id: "doc-a", selection,
  });
  const full = toPromptInput({ clientId: "c2", text: "问", images: [{ mime_type: "image/png", data: "AA" }], context: { page: 1, label: "", extra: "另外一处" }, editedFrom: "msg-1" }, "doc-b");
  assert.deepEqual(full.blocks, [{ type: "text", text: "另外一处" }, { type: "text", text: "问" }, { type: "image", mime_type: "image/png", data: "AA" }]);
  assert.deepEqual([full.document_id, full.edited_from, "selection" in full], ["doc-b", "msg-1", false]);
});

test("有对话可存、宿主也给了，才用后端托管的会话", () => {
  const live = {};
  const port = { listAgents: async () => [], openSession: async () => ({}), conversations: { contextText: async () => "" }, openLive: (bound) => Object.assign(live, bound) };
  assert.equal(bindAskPort(port, "job", { id: "c", documentId: "d" }).live, live);
  assert.deepEqual(live, { conversationId: "c", documentId: "d", jobId: "job" });
  assert.equal(bindAskPort(port, "job", null).live, undefined);
  assert.equal(bindAskPort({ ...port, openLive: undefined }, "job", { id: "c", documentId: "d" }).live, undefined);
});

test("事件流：一条拆在几段里也读得对，保活的不算；太久没动静就断开重连", async () => {
  const encode = (text) => new TextEncoder().encode(text);
  const stream = (chunks, hang = false) => new ReadableStream({ start(to) { for (const chunk of chunks) to.enqueue(encode(chunk)); if (!hang) to.close(); } });
  const got = [];
  await readSse(stream(["event: turn_", "phase\nid: 3\ndata: {\"seq\"", ":3}\n\n: keep\n\nevent: reset\ndata: {}\n\n"]), ({ event, data }) => got.push([event, data]));
  assert.deepEqual(got, [["turn_phase", '{"seq":3}'], ["reset", "{}"]]);
  await assert.rejects(readSse(stream(["event: a\ndata: 1\n\n"], true), () => {}, { silentMs: 30 }));
});

test("真接在一起：问了就画、答完不重开窗口；没答成的就地再问一次；关了窗口照样答完，回来看得到", async () => {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
  const keys = ["window", "document", "navigator", "HTMLElement", "HTMLButtonElement", "HTMLTextAreaElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent", "MutationObserver", "NodeFilter", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "addEventListener", "removeEventListener", "dispatchEvent", "innerWidth", "innerHeight", "localStorage"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) {
    const value = typeof dom.window[key] === "function" && /^[a-z]/.test(key) ? dom.window[key].bind(dom.window) : dom.window[key];
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  }
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
  dom.window.ResizeObserver ??= globalThis.ResizeObserver;
  dom.window.HTMLElement.prototype.scrollTo ??= function scrollTo() {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  const settle = (ms = 20) => new Promise((done) => setTimeout(done, ms));
  const until = async (check, what) => {
    for (let tries = 0; tries < 150; tries += 1) {
      if (check()) return;
      await settle();
    }
    assert.fail(`等不到：${what}\n${document.body.textContent}`);
  };
  let root;
  try {
    const React = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { default: AskWindow } = await import("../../../packages/ask/src/window/AskWindow.tsx");
    const { useAskConversation } = await import("../../../packages/reader/src/ask/use-ask-conversation.ts");
    const backend = createAskBackend();
    const conversation = { conversation_id: "c", kind: "main", status: "open" };
    const appended = [];
    const superseded = [];
    const port = {
      listAgents: async () => [{ id: "codex", name: "Codex", available: true }],
      openSession: async () => assert.fail("不该再自己连"),
      openLive: () => backend.port,
      conversations: {
        main: async () => conversation,
        messages: async () => ({ messages: structuredClone(backend.records).map((entry) => ({ conversation_id: "c", document_id: "d", ...entry })), compactions: [], has_more: false }),
        append: async () => assert.fail("后端已经存了，不该再追加"),
        supersede: async (_id, messageId) => {
          const at = backend.records.findIndex(({ message_id: id }) => id === messageId);
          for (const entry of backend.records.slice(at)) entry.superseded_at = "now";
        },
      },
    };
    const book = { documentId: "d", jobId: "job", versionId: null };
    let ask;
    let mounted = 0;
    const Counted = (props) => {
      React.useEffect(() => { mounted += 1; }, []);
      return React.createElement(AskWindow, props);
    };
    function Host() {
      ask = useAskConversation({ port, book, onAppended: (records, { context }) => appended.push([records.map(({ role, text }) => [role, text]), context]), onSuperseded: (ids) => superseded.push(...ids) });
      const askPort = React.useMemo(() => bindAskPort(port, "job", ask.view.conversation && { id: "c", documentId: "d" }), [ask.view.conversation?.conversation_id]);
      if (!ask.visible || !ask.view.conversation) return null;
      return React.createElement(Counted, { key: ask.view.key, port: askPort, context: null, onClose: ask.close, initialMessages: ask.view.initial, onRewrite: ask.rewrite, ...ask.live });
    }
    const host = document.body.appendChild(document.createElement("div"));
    root = createRoot(host);
    root.render(React.createElement(Host));
    await until(() => ask, "画出来");
    await ask.openMain();
    await until(() => host.querySelector("textarea"), "窗口开了");
    const say = async (text) => {
      const input = host.querySelector("textarea");
      Object.getOwnPropertyDescriptor(dom.window.HTMLTextAreaElement.prototype, "value").set.call(input, text);
      input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
      await settle();
      input.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    };
    const text = () => host.textContent;
    await say("第一问");
    await until(() => backend.session?.turn, "问到了");
    assert.match(text(), /第一问/);
    backend.say("第一答");
    await until(() => /第一答/.test(text()), "看得到字");
    backend.finish();
    await until(() => appended.length === 1, "存好了");
    assert.deepEqual(appended[0][0], [["user", "第一问"], ["assistant", "第一答"]]);
    assert.equal(mounted, 1, "窗口没重开");
    assert.equal(text().split("第一答").length, 2, "不画两遍");

    await say("第二问");
    await until(() => backend.session.turn.text === "第二问", "第二问");
    backend.finish("failed", { reason: "billing", message: "余额不足" });
    await until(() => /余额不足/.test(text()), "写着原因");
    const again = [...host.querySelectorAll("button")].find((button) => button.textContent.trim() === "再问一次");
    assert.ok(again, "就地再问");
    again.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    await until(() => backend.records.length === 6, "又问了一次");
    assert.equal(backend.records[4].edited_from, "msg-q2");
    assert.ok(superseded.includes("msg-q2"));
    await until(() => !/余额不足/.test(text()), "没答成的那条不在了");
    assert.equal(text().split("第二问").length, 2);
    assert.equal([...host.querySelectorAll("*")].filter((node) => /^\d+ \/ \d+$/.test(node.textContent.trim())).length, 0, "编号换了、重问了，都不冒出版本切换");
    backend.say("写到一半");
    await until(() => /写到一半/.test(text()), "在答");

    // 正在答时接着问：列在输入框上面，不插进对话；撤回放回输入框；再发，答完自动答它。
    const listed = () => [...host.querySelectorAll(".ask-queue-text")].map((node) => node.textContent);
    const thread = () => [...host.querySelectorAll('[data-role="user"]')].map((node) => node.textContent);
    await say("排在后面的");
    await until(() => backend.session.queue.length === 1 && host.querySelector(".ask-queue-drop"), "排上了");
    assert.deepEqual([listed(), thread().filter((said) => said.includes("排在后面的"))], [["排在后面的"], []]);
    host.querySelector(".ask-queue-drop").dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
    await until(() => !listed().length, "撤回了");
    assert.equal(host.querySelector("textarea").value, "排在后面的");
    await say("");
    await say("排在后面的");
    await until(() => listed().length === 1, "又排上");

    ask.close();
    await until(() => !host.querySelector("textarea"), "关了");
    backend.say("，写完了");
    backend.finish();
    await ask.openMain();
    await until(() => /写到一半，写完了/.test(text()), "回来看得到");
    await until(() => backend.session.turn.text === "排在后面的" && host.querySelectorAll('[data-role="user"]').length === 3, "轮到排着的那一问");
    assert.deepEqual(listed(), []);
    backend.say("想", "thought");
    backend.tool({ tool_call_id: "t1", title: "读第 3 页", status: "completed" });
    await until(() => host.querySelector(".ask-process"), "过程画出来");
    assert.equal(host.querySelector(".ask-process-line"), null, "还没写正文，摊开着");
    backend.say("排着的也答了。");
    backend.finish();
    await until(() => host.querySelector(".ask-process-line"), "收成一行");
    assert.match(host.querySelector(".ask-process-line").textContent, /^想了一下，翻书 1 次$/);
    assert.equal(host.querySelector(".ask-process-body").dataset.open, "0");
    assert.doesNotMatch(text(), /改过/);
    assert.equal(mounted, 2);
    assert.equal(backend.names().filter((name) => name === "cancel").length, 0, "关窗口不停它");
  } finally {
    root?.unmount();
    await settle(30);
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});

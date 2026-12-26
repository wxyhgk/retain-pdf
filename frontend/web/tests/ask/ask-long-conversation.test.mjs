/** 长对话（2026-12-02，用户：对话超级长怎么办）：标题栏的问题目录；主对话压缩以后本机 agent 换新会话、只带压缩后的前文。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { PermissionStore, createAcpChatAdapter } from "../../../packages/ask/src/acp/adapter.ts";
import { questionIndex } from "../../../packages/ask/src/window/question-index.tsx";

const user = (id, text, custom) => ({ id, role: "user", content: [{ type: "text", text }], ...(custom ? { metadata: { custom } } : {}) });
const answer = (id) => ({ id, role: "assistant", content: [{ type: "text", text: "答" }] });

test("问题目录：只列问题，按顺序编号；问题压成一行、太长截断；在哪页问的（读回来的看消息上的出处，刚问的看窗口记下的）；只有图写「（图）」", () => {
  const long = "这一段".repeat(30);
  const messages = [
    user("q1", "第一问\n  换行了", { context: { page: 12, label: "第 12 页 · 2.1" } }),
    answer("a1"),
    user("q2", long),
    answer("a2"),
    { id: "q3", role: "user", content: [{ type: "image", image: "data:image/png;base64,AA" }] },
  ];
  const entries = questionIndex(messages, new Map([["q2", { page: 30, label: "第 30 页" }]]));
  assert.deepEqual(entries.map((entry) => [entry.id, entry.n, entry.where]), [["q1", 1, "第 12 页"], ["q2", 2, "第 30 页"], ["q3", 3, ""]]);
  assert.equal(entries[0].text, "第一问 换行了");
  assert.equal([...entries[1].text].length, 61, "60 个字加省略号");
  assert.ok(entries[1].text.endsWith("…"));
  assert.equal(entries[2].text, "（图）");
});

test("压缩以后换新会话：问过的会话下一问关掉重开，第一问带宿主给的压缩后前文；没问过的会话、正在答的这一轮不受影响", async () => {
  const opened = [];
  const closed = [];
  const prompts = [];
  const port = {
    listAgents: async () => [],
    conversationPreamble: async () => "【摘要 + 最近几轮】",
    openSession: async () => {
      const id = `s${opened.length + 1}`;
      opened.push(id);
      return { sessionId: id, prompt: async (blocks) => { prompts.push(blocks.map((block) => block.text)); return { stopReason: "end_turn" }; }, cancel() {}, close() { closed.push(id); } };
    },
  };
  const chat = createAcpChatAdapter({ port, permissions: new PermissionStore(), getAgentId: () => "codex", getContext: () => null });
  const run = async (messages) => { for await (const _ of chat.adapter.run({ messages, abortSignal: new AbortController().signal })) { /* 收完 */ } };
  chat.renew();
  const q1 = user("q1", "第一问");
  await run([q1]);
  assert.deepEqual(opened, ["s1"], "还没问过：renew 不用重开");
  assert.deepEqual(prompts[0], ["【摘要 + 最近几轮】", "第一问"]);
  const q2 = user("q2", "第二问");
  await run([q1, answer("a1"), q2]);
  assert.deepEqual(prompts[1], ["第二问"], "同一个会话接着问，不再带前文");
  chat.renew();
  const q3 = user("q3", "第三问");
  await run([q1, answer("a1"), q2, answer("a2"), q3]);
  assert.deepEqual(opened, ["s1", "s2"], "压缩以后换了新会话");
  assert.deepEqual(closed, ["s1"]);
  assert.deepEqual(prompts[2], ["【摘要 + 最近几轮】", "第三问"], "新会话只带压缩后的前文");
  await run([q1, answer("a1"), q2, answer("a2"), q3, answer("a3"), user("q4", "第四问")]);
  assert.deepEqual(opened, ["s1", "s2"], "换过一次就照常接着问");
});

test("接线：标题栏放问题目录；阅读页主对话压完记一次，提问窗收到就 renew", () => {
  const window = readFileSync(new URL("../../../packages/ask/src/window/AskWindow.tsx", import.meta.url), "utf8");
  assert.match(window, /actions=\{<><AskQuestionIndex thread=\{runtime\.thread\} root=\{threadRoot\} contexts=\{asked\} earlier=\{earlier\} \/>\{headerActions\}<\/>\}/);
  const local = readFileSync(new URL("../../../packages/ask/src/window/use-local-chat.ts", import.meta.url), "utf8");
  assert.match(local, /useEffect\(\(\) => \{ if \(renewSession\) chat\.renew\(\); \}, \[chat, renewSession\]\);/);
  const panel = readFileSync(new URL("../../../packages/reader/src/ask/ReaderAskPanel.tsx", import.meta.url), "utf8");
  assert.match(panel, /renewSession=\{ask\.compacted\}/);
});

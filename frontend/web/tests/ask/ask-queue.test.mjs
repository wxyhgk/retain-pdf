/** 正在答时接着问（packages/ask/src/live/queue.ts、chat.ts）：排在后面、先后、撤回、停住、接着发、后端断过；
 * 过程收成一行（process-parts.ts）；公式写到一半不露「$」（open-math.ts）。 */
import test from "node:test";
import assert from "node:assert/strict";

import { LiveChat } from "../../../packages/ask/src/live/chat.ts";
import { createLiveMessages } from "../../../packages/ask/src/live/messages.ts";
import { queueRows } from "../../../packages/ask/src/live/queue.ts";
import { holdOpenMath } from "../../../packages/ask/src/window/open-math.ts";
import { answerStarted, processParts, processSummary } from "../../../packages/ask/src/window/process-parts.ts";
import { toInitialMessages } from "../../../packages/ask/src/acp/messages.ts";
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
  const heard = { settled: [], stale: 0, asked: [] };
  const chat = new LiveChat({
    port: { ...backend.port, ...extra.port },
    getContext: () => extra.context?.() ?? null,
    onAsked: (context) => heard.asked.push(context),
    onRewrite: async () => null,
    onSettled: (turn) => heard.settled.push(turn),
    onStale: () => { heard.stale += 1; },
    onAgent: () => {},
    getDesired: () => ({}),
    wait: (ms) => settle(Math.min(ms, 5)),
  });
  chat.setAgent("codex");
  return { chat, heard };
}
const rows = (chat) => queueRows(chat.get().entries, chat.get().snapshot).map(({ text, error }) => (error ? `${text}（${error}）` : text));
const questions = (chat, compose = createLiveMessages()) => {
  const { entries, snapshot } = chat.get();
  return compose([], { entries, notices: [], opened: Boolean(snapshot) }).filter(({ role }) => role === "user").map(({ content }) => content);
};
const ask = (chat, text) => chat.send({ text, images: [] });
const running = (backend, text) => until(() => backend.session?.turn?.text === text && backend.session.turn.status === "streaming", `在答「${text}」`);

test("正在答时又问两问：列在外面、不插进对话；答完按先后自动答，各带各的出处", async () => {
  const backend = createAskBackend();
  let page = 1;
  const { chat, heard } = open(backend, { context: () => ({ label: `第 ${page} 页`, page }) });
  await ask(chat, "一");
  await running(backend, "一");
  page = 2;
  const both = [ask(chat, "二")];
  page = 3;
  both.push(ask(chat, "三"));
  assert.deepEqual(rows(chat), ["二", "三"], "还在路上就列出来");
  assert.deepEqual(questions(chat), ["一"]);
  await Promise.all(both);
  assert.deepEqual(backend.session.queue.map(({ text }) => text), ["二", "三"]);
  assert.deepEqual(rows(chat), ["二", "三"], "收下以后不重复列");
  backend.finish();
  await running(backend, "二");
  await until(() => questions(chat).length === 2, "第二问进了对话");
  assert.deepEqual([questions(chat), rows(chat)], [["一", "二"], ["三"]]);
  backend.finish();
  backend.finish();
  await until(() => heard.settled.length === 3, "三问都答完");
  assert.deepEqual(heard.settled.map(({ context }) => context.page), [1, 2, 3]);
  assert.deepEqual([questions(chat), rows(chat), heard.stale], [["一", "二", "三"], [], 0]);
  chat.dispose();
});

test("撤回：返回那句话、后面的照排；刚好轮到它的撤不回，不报错", async () => {
  const backend = createAskBackend();
  const { chat } = open(backend);
  await ask(chat, "一");
  await running(backend, "一");
  await ask(chat, "二");
  await ask(chat, "三");
  const [second, third] = queueRows(chat.get().entries, chat.get().snapshot);
  assert.equal(await chat.withdraw(second.id), "二");
  assert.deepEqual(rows(chat), ["三"]);
  backend.finish();
  assert.equal(await chat.withdraw(third.id), null);
  await until(() => questions(chat).length === 2, "三进了对话");
  assert.equal(chat.get().problem, "");
  chat.dispose();
});

test("停掉以后队列停住：新问的马上答、排在对话最后；说接着发才发排着的", async () => {
  const backend = createAskBackend();
  const { chat } = open(backend);
  await ask(chat, "一");
  await running(backend, "一");
  await ask(chat, "二");
  chat.cancel();
  await until(() => chat.get().snapshot.queue_paused, "停住");
  assert.deepEqual([rows(chat), chat.answering], [["二"], false]);
  await ask(chat, "插进来的");
  await running(backend, "插进来的");
  await until(() => questions(chat).length === 2, "插进来的画出来");
  assert.deepEqual([questions(chat), rows(chat)], [["一", "插进来的"], ["二"]]);
  backend.finish("cancelled");
  chat.resumeQueue();
  await running(backend, "二");
  await until(() => questions(chat).length === 3, "二也画出来");
  assert.deepEqual(questions(chat), ["一", "插进来的", "二"], "照答的先后，和库里一样");
  chat.dispose();
});

test("没排上（队列满了）：列着写原因，能再发、能拿掉；答完了就画进对话", async () => {
  const backend = createAskBackend();
  const { chat } = open(backend);
  await ask(chat, "一");
  await running(backend, "一");
  backend.faults.prompt.push(backend.failure(409, "ask_queue_full", "排着的太多了"));
  await ask(chat, "二");
  assert.deepEqual([rows(chat), questions(chat)], [["二（排着的太多了）"], ["一"]]);
  const [{ id }] = queueRows(chat.get().entries, chat.get().snapshot);
  await chat.askAgain(id, { text: "二" });
  assert.deepEqual(rows(chat), ["二"]);
  backend.faults.prompt.push(backend.failure(409, "ask_queue_full", "排着的太多了"));
  await ask(chat, "三");
  const failed = queueRows(chat.get().entries, chat.get().snapshot).find(({ error }) => error);
  assert.equal(await chat.withdraw(failed.id), "三");
  assert.deepEqual(rows(chat), ["二"]);
  chat.dispose();
});

test("刷新后、别的窗口问的也列得出；后端重启过，这里排着的留下来，能再发", async () => {
  const backend = createAskBackend();
  const { chat } = open(backend);
  await ask(chat, "一");
  await running(backend, "一");
  await ask(chat, "二");
  const other = open(backend).chat;
  await until(() => other.get().snapshot, "另一个窗口接上");
  assert.deepEqual([rows(other), questions(other)], [["二"], ["一"]]);
  backend.restart();
  await until(() => rows(chat).length === 0 && questions(chat).includes("二"), "二留在对话里");
  const lost = chat.get().entries.find((entry) => entry.kind === "sent");
  assert.deepEqual([lost.state, lost.error], ["failed", "后端断过，排着的这一问没问出去"]);
  await chat.askAgain(lost.prompt.clientId, { text: "二" });
  assert.ok(backend.calls.filter(([name, id]) => name === "prompt" && id === lost.prompt.clientId).length === 2, "再发是同一个幂等号");
  chat.dispose();
  other.dispose();
});

const thought = (ms) => ({ type: "reasoning", text: "想", timing: { startedAt: 0, completedAt: ms } });
const tool = (title, extra = {}) => ({ type: "tool-call", toolName: "t", args: {}, argsText: "{}", artifact: { title, status: "completed", ...extra } });
const say = (text) => ({ type: "text", text });
const kept = (parts, running = false) => { const inside = processParts(parts, running); return parts.filter((part) => !inside.has(part)).map(({ type, text }) => text ?? type); };

test("过程：思考、工具、中途那一句收进去；写了一大段的、改译文的、反问用户的留在外面", () => {
  const answer = "不是一回事，前者是走不到，后者是走到了装不下。";
  assert.deepEqual(kept([thought(900), say("我先翻一下第 3 页"), tool("读第 3 页"), say(answer)]), [answer]);
  const long = "这是".repeat(60);
  assert.deepEqual(kept([say(long), tool("记住一条"), say("记下了。")]), [long, "记下了。"], "答在前面的不能藏");
  assert.deepEqual(kept([say("在第 12 页。"), tool("记住一条"), say("记下了")]), ["在第 12 页。", "记下了"], "最后一句比它短，它才是回答");
  assert.deepEqual(kept([tool("改这一段", { diffs: [{}] }), say("改好了，看看顺不顺。")]), ["tool-call", "改好了，看看顺不顺。"]);
  assert.deepEqual(kept([thought(900), say("我先翻一下"), tool("读第 3 页")], true), [], "正在做的时候不跳进跳出");
  assert.deepEqual([[thought(1), say("我先翻一下")], [thought(1), say("不是。\n\n欠")], [thought(1), say("一".repeat(41))], [thought(1), say("一".repeat(41)), tool("读第 3 页")]].map(answerStarted), [false, true, true, false]);
});

test("过程那一行怎么写", () => {
  assert.equal(processSummary([thought(8000), tool("读第 3 页"), tool("在书里找「熵」"), thought(4400)]), "想了 12 秒，翻书 2 次");
  assert.equal(processSummary([thought(33), tool("Bash", { status: "failed" })]), "想了一下，用工具 1 次，1 次没成");
  assert.equal(processSummary([thought(75_000)]), "想了 1 分 15 秒");
});

test("停掉的半截回答：重新打开也说停在这儿", () => {
  const noticesOf = (text) => toInitialMessages([{ id: "a", role: "assistant", text, status: "cancelled" }])[0].metadata.custom.stopped;
  assert.deepEqual([noticesOf("写到一半"), noticesOf("")], ["停掉了，只答到这儿", "停掉了，没有回答"]);
});

test("公式写到一半先不画，写完整的、价钱、代码里的不动", () => {
  assert.equal(holdOpenMath("是 $v$ 在第 $"), "是 $v$ 在第 ");
  assert.equal(holdOpenMath("所以 $\\frac{a"), "所以 ");
  assert.equal(holdOpenMath("于是\n\n$$\n\\sum_i x"), "于是");
  for (const whole of ["是 $v$ 层", "$$\nx\n$$\n\n写完", "一份 $5 起", "前面 $ 后面是汉字", "`$PATH` 里", "```sh\necho $A", "一段 $x\n\n下一段"]) assert.equal(holdOpenMath(whole), whole, whole);
});

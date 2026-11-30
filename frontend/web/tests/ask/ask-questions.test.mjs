/** agent 问用户（2026-11-30，用户贴来 OpenCode 反问被「用户关掉」、回答停在半截）：
 * ACP elicitation/create 表单（报能力、等用户答、关窗停下回 cancel、字段换值），
 * 以及 agent 自己的 question / AskUserQuestion 工具画成「AI 想问你」（认入参、点选项发的那句、组里有问题就展开）。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { PermissionStore } from "../../../packages/ask/src/acp/permissions.ts";
import { answerValue, fieldChoices } from "../../../packages/ask/src/window/ask-question.tsx";
import { questionReply, toolQuestions } from "../../../packages/ask/src/window/question-tool.tsx";

const form = (properties, required = []) => ({ sessionId: "s", mode: "form", message: "问一下", requestedSchema: { type: "object", properties, required } });

test("表单问题：等用户答；答了、不答各回各的；关窗 / 停下没答的都回 cancel；不是表单的（打开网址）直接回 decline", async () => {
  const store = new PermissionStore();
  let bumps = 0;
  store.subscribe(() => { bumps += 1; });
  const first = store.ask(form({ q0: { type: "string" } }));
  const second = store.ask(form({ q1: { type: "boolean" } }));
  assert.equal(store.pendingQuestions().length, 2);
  assert.ok(bumps >= 2, "来了问题要通知窗口重画");
  store.pendingQuestions()[0].resolve({ action: "accept", content: { q0: "总结要点" } });
  assert.deepEqual(await first, { action: "accept", content: { q0: "总结要点" } });
  assert.equal(store.pendingQuestions().length, 1);
  store.cancelAll();
  assert.deepEqual(await second, { action: "cancel" });
  assert.equal(store.pendingQuestions().length, 0);
  assert.deepEqual(await store.ask({ sessionId: "s", mode: "url", message: "去登录", elicitationId: "e", url: "https://x" }), { action: "decline" });
});

test("表单字段：单选（enum / oneOf）、多选（items.enum / anyOf）、布尔是 / 否；交回的值按类型换，「其他」写了就用写的", () => {
  const single = { type: "string", oneOf: [{ const: "a", title: "讲懂", description: "细讲" }, { const: "b", title: "总结" }] };
  assert.deepEqual(fieldChoices(single), { multiple: false, choices: [{ value: "a", label: "讲懂", description: "细讲" }, { value: "b", label: "总结" }] });
  assert.deepEqual(fieldChoices({ type: "string", enum: ["x", "y"] }).choices.map((choice) => choice.value), ["x", "y"]);
  const multi = { type: "array", items: { type: "string", anyOf: [{ const: "p", title: "页" }], enum: ["q"] } };
  assert.deepEqual(fieldChoices(multi), { multiple: true, choices: [{ value: "p", label: "页" }, { value: "q", label: "q" }] });
  assert.deepEqual(fieldChoices({ type: "boolean" }).choices.map((choice) => choice.label), ["是", "否"]);

  assert.equal(answerValue(single, ["a"], ""), "a");
  assert.equal(answerValue(single, ["a"], "  我自己写 "), "我自己写", "其他写了字就用写的");
  assert.equal(answerValue(single, [], ""), undefined, "什么都没选");
  assert.deepEqual(answerValue(multi, ["p"], "补一个"), ["p", "补一个"]);
  assert.equal(answerValue({ type: "boolean" }, ["false"], ""), false);
  assert.equal(answerValue({ type: "integer" }, [], "3.6"), 4);
  assert.equal(answerValue({ type: "number" }, [], "abc"), undefined);
});

test("连 agent 时报 elicitation.form（宿主接了才报），elicitation/create 交给宿主，没接回 cancel", () => {
  const socket = readFileSync(new URL("../../../packages/ask/src/acp/socket.ts", import.meta.url), "utf8");
  assert.match(socket, /\.\.\.\(handlers\.onElicitation \? \{ elicitation: \{ form: \{\} \} \} : \{\}\)/);
  assert.match(socket, /\.onRequest\("elicitation\/create", \(\{ params \}\) => \(handlers\.onElicitation \? handlers\.onElicitation\(params\) : Promise\.resolve\(\{ action: "cancel" as const \}\)\)\)/);
  const adapter = readFileSync(new URL("../../../packages/ask/src/acp/adapter.ts", import.meta.url), "utf8");
  assert.match(adapter, /onElicitation: \(request\) => options\.permissions\.ask\(request\)/);
});

test("agent 自己的问题工具：认 {questions: [{header, question, options}]}（入参或 argsText 都行），别的工具不认；点选项发的那句", () => {
  const args = { questions: [{ header: "想怎么解决", question: "你说的解决指什么？", options: [{ label: "讲懂这篇文章", description: "讲清概念" }, { label: "总结要点" }] }] };
  const questions = toolQuestions(args);
  assert.deepEqual(questions, [{ header: "想怎么解决", question: "你说的解决指什么？", options: [{ label: "讲懂这篇文章", description: "讲清概念" }, { label: "总结要点" }] }]);
  assert.deepEqual(toolQuestions({}, JSON.stringify(args)), questions, "入参只有 argsText 也认");
  assert.equal(toolQuestions({ code: "return 1" }, '{"code":"return 1"}'), null, "execute 这类不认");
  assert.equal(toolQuestions({ questions: [{ header: "缺问题" }] }), null);
  assert.equal(questionReply(questions, 0, "总结要点"), "总结要点", "一个问题就发选项本身");
  const two = [...questions, { question: "写多长？", options: [{ label: "短" }] }];
  assert.equal(questionReply(two, 1, "短"), "「写多长？」：短", "几个问题写明答的哪一个");
});

test("接线：工具卡片认出问题就画「AI 想问你」；工具组里有问题就一直展开；问题卡片在输入框上面；工具摘要跳过只有括号的行", () => {
  const blocks = readFileSync(new URL("../../../packages/ask/src/window/blocks.tsx", import.meta.url), "utf8");
  assert.match(blocks, /if \(questions\) return <QuestionToolCard questions=\{questions\} output=\{output\} \/>;/);
  assert.match(blocks, /open=\{open \|\| group\.counts\.requiresAction > 0 \|\| tools\.some\(\(part\) => toolQuestions\(part\.args, part\.argsText\)\)\}/);
  assert.match(blocks, /find\(\(line\) => \/\[\\p\{L\}\\p\{N\}\]\/u\.test\(line\)\)/);
  const bars = readFileSync(new URL("../../../packages/ask/src/window/answer-quote.tsx", import.meta.url), "utf8");
  assert.match(bars, /<div className="ask-composer-bars">\n\s*<AskQuestions \/>/);
});

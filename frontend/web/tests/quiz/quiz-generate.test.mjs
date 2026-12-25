/** 出题：材料由代码切；模型出的题要过检查，没过的连原因退回重出，最多 3 轮。模型是假的，书也是编的。 */
import test from "node:test";
import assert from "node:assert/strict";

import { buildMaterial } from "../../../packages/quiz/src/material.ts";
import { PROMPT_VERSION, quizPrompt } from "../../../packages/quiz/src/prompt.ts";
import { checkQuestion, readQuestions } from "../../../packages/quiz/src/validate.ts";
import { contentHash, generateQuestions } from "../../../packages/quiz/src/generate.ts";

const BOOK = [
  { ref: "b1", page: 1, text: "茶壶的故事", heading: true },
  { ref: "b2", page: 1, text: "水烧开以后，壶盖会被蒸汽顶起来。" },
  { ref: "b3", page: 1, text: "壶嘴比壶身窄得多，流量一样时水流得更快，速度是 $v = Q/A$。" },
  { ref: "b4", page: 2, text: "壶把做成空心的，是为了少传热，不烫手。" },
  { ref: "b5", page: 2, text: "收拾茶具" , heading: true },
];
const material = buildMaterial(BOOK, ["b3"], { pane: "source" });
const choice = (patch = {}) => ({
  kind: "choice",
  stem: "同一把壶倒水，出口那里的水为什么更急？",
  options: [
    { text: "截面变小了", correct: true },
    { text: "温度变高了", correct: false, why: "温度没有参与这一句的道理，看流量和面积。" },
    { text: "壶盖更重了", correct: false, why: "盖子的重量管不到出口。" },
  ],
  hints: ["想想流量不变时，什么在变。"],
  explain: "流量一样，面积小的地方速度就大。",
  sources: [{ ref: "b3", quote: "流量一样时水流得更快" }],
  ...patch,
});
const mathError = async (tex) => (tex.includes("\\nope") ? "没有这个命令" : "");
const problemsOf = async (raw) => (await checkQuestion(raw, material, mathError)).problems.join("；");
const answer = (...questions) => `好的。\n\`\`\`json\n${JSON.stringify({ questions })}\n\`\`\``;

test("材料：选中的块加前后各一块；点在标题上考它底下的两块；对不上是 null", () => {
  assert.deepEqual(material.blocks.map((block) => block.ref), ["b2", "b3", "b4"]);
  assert.deepEqual(material.focus, ["b3"]);
  const heading = buildMaterial(BOOK, ["b1"], { pane: "source" });
  assert.deepEqual(heading.focus, ["b1", "b2", "b3"]);
  assert.equal(buildMaterial(BOOK, ["b9"], { pane: "source" }), null);
  assert.match(quizPrompt(buildMaterial(BOOK, ["b3"], { pane: "source", selection: "壶嘴" })), /\[b3\]（考这里）\n壶嘴[\s\S]*<选中>\n壶嘴\n<\/选中>/);
});

test("过了的整理好：页码从材料里来，多余的字段不留", async () => {
  const { question, problems } = await checkQuestion(choice({ junk: 1 }), material, mathError);
  assert.deepEqual(problems, []);
  assert.deepEqual(question.sources, [{ ref: "b3", page: 1, quote: "流量一样时水流得更快", pane: "source" }]);
  assert.equal(question.answer, null);
  assert.ok(!("junk" in question));
});

test("没过的说得出原因", async () => {
  const [right, ...wrong] = choice().options;
  assert.match(await problemsOf(choice({ options: [right, { ...right }, wrong[0]] })), /恰好一个正确选项，现在 2 个；有重复的选项/);
  assert.match(await problemsOf(choice({ options: [right, wrong[0], { ...wrong[1], text: "以上都对" }] })), /以上都对/);
  assert.match(await problemsOf(choice({ stem: "截面变小了会怎样？" })), /题干里漏了/);
  assert.match(await problemsOf(choice({ hints: ["因为截面变小了"] })), /说出了正确答案/);
  assert.match(await problemsOf(choice({ stem: "如图，水为什么急？" })), /看不见材料/);
  assert.match(await problemsOf(choice({ sources: [{ ref: "b5", quote: "收拾茶具收拾茶具" }] })), /b5 不在材料里/);
  assert.match(await problemsOf(choice({ sources: [{ ref: "b3", quote: "流量一样时水流得慢一些" }] })), /不是 b3 里的原话/);
  assert.match(await problemsOf(choice({ explain: "因为 $\\nope$" })), /排不出来：没有这个命令/);
  assert.match(await problemsOf(choice({ explain: "因为 $v 变大" })), /没有成对/);
  assert.match(await problemsOf(choice({ kind: "essay" })), /kind 只能是/);
});

test("填空：空数对得上，空不写在公式里，题干不漏答案；判断、简答、推导各要各的", async () => {
  const fill = (patch) => ({ ...choice(), kind: "fill", options: undefined, stem: "流量除以____就是速度。", blanks: [{ accept: ["面积", "$A$"] }], ...patch });
  assert.equal(await problemsOf(fill()), "");
  assert.match(await problemsOf(fill({ stem: "流量除以____等于____。" })), /有 2 个空，blanks 里有 1 个/);
  assert.match(await problemsOf(fill({ stem: "速度 $v = Q/____$。" })), /公式外面/);
  assert.match(await problemsOf(fill({ stem: "流量除以面积，就是除以____。" })), /漏了空的答案/);
  assert.match(await problemsOf({ ...choice(), kind: "judge", answer: "对" }), /true 或 false/);
  assert.equal(await problemsOf({ ...choice(), kind: "judge", answer: false, hints: [] }), "");
  assert.match(await problemsOf({ ...choice(), kind: "short", answer: "面积小" }), /rubric/);
  assert.match(await problemsOf({ ...choice(), kind: "derive", answer: "$v=Q/A$" }), /steps/);
});

test("公式里少写一个反斜杠也读得出来，\\f、\\t 不会变成控制字符", () => {
  const [question] = readQuestions('```json\n{"questions":[{"stem":"$\\frac{1}{2}\\times \\\\nu$ 和\\n换行"}]}\n```');
  assert.equal(question.stem, "$\\frac{1}{2}\\times \\nu$ 和\n换行");
  assert.throws(() => readQuestions("我不会"), /没有按格式回答/);
  assert.throws(() => readQuestions('{"questions":[]}'), /一道题都没有/);
});

test("没过的带着原因重出，过了的先交出去；一样的不收；对的那项不总在第一个", async () => {
  const prompts = [];
  const answers = [
    answer(choice(), choice({ stem: "壶把为什么空心？", sources: [] })),
    answer({ kind: "judge", stem: "空心的壶把更烫手。", answer: false, explain: "空心少传热。", sources: [{ ref: "b4", quote: "是为了少传热，不烫手" }] }, choice()),
  ];
  const rounds = [];
  const accepted = [];
  const { questions, problems } = await generateQuestions({
    material, documentId: "doc", mathError,
    ask: async (prompt) => { prompts.push(prompt); return { text: answers.shift(), model: "假模型" }; },
    onRound: (round) => rounds.push(round),
    onAccepted: (list) => accepted.push(list.length),
  });
  assert.deepEqual(problems, []);
  assert.deepEqual([rounds, accepted], [[1, 2], [1, 1]]);
  assert.deepEqual(questions.map((question) => question.kind), ["choice", "judge"]);
  assert.match(prompts[1], /没有出处（sources）/);
  assert.match(prompts[1], /只重出这 1 道/);
  assert.match(prompts[1], /不要再出一样的[\s\S]*出口那里的水为什么更急/);
  const [first] = questions;
  assert.deepEqual([first.documentId, first.origin, first.focus, first.generator], ["doc", "ai", ["b3"], { model: "假模型", promptVersion: PROMPT_VERSION }]);
  assert.equal(first.options.length, 3);
  assert.equal(first.contentHash, contentHash({ ...choice(), blanks: [], answer: null }), "选项换了位置指纹不变");
  const places = new Set();
  for (let i = 0; i < 12; i += 1) {
    const made = await generateQuestions({ material, documentId: "doc", mathError, ask: async () => ({ text: answer(choice({ stem: `第 ${i} 把壶的水为什么急？` })), model: "" }) });
    places.add(made.questions[0].options.findIndex((option) => option.correct));
  }
  assert.ok(places.size > 1);
});

test("三轮都不行就如实说没有；第一次就问不成照抛；后面问不成，有几道算几道", async () => {
  let asked = 0;
  const none = await generateQuestions({ material, documentId: "doc", mathError, ask: async () => { asked += 1; return { text: "这段没什么好考的", model: "" }; } });
  assert.deepEqual([asked, none.questions.length], [3, 0]);
  assert.match(none.problems[0], /没有按格式回答/);
  await assert.rejects(generateQuestions({ material, documentId: "doc", mathError, ask: async () => { throw new Error("断网了"); } }), /断网了/);
  let round = 0;
  const some = await generateQuestions({ material, documentId: "doc", mathError, ask: async () => {
    round += 1;
    if (round > 1) throw new Error("断网了");
    return { text: answer(choice(), choice({ stem: "坏的", sources: [] })), model: "" };
  } });
  assert.equal(some.questions.length, 1);
  const known = await generateQuestions({ material, documentId: "doc", mathError, known: some.questions, ask: async () => ({ text: answer(choice()), model: "" }) });
  assert.deepEqual([known.questions.length, known.problems], [0, ["和已经出过的题一样"]]);
});

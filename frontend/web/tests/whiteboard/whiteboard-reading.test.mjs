/** 阅读页白板（@retainpdf/whiteboard/reading）里不用画布就能测的：公式框、按键归谁、存盘、让 AI 写的讲解。
 * 画布本身（Excalidraw）要真浏览器，这里不测。 */
import test from "node:test";
import assert from "node:assert/strict";

import { applyTextEdit, bareTex, planTab } from "../../../packages/whiteboard/src/formula/formula-typing.ts";
import { previewOf } from "../../../packages/whiteboard/src/formula/FormulaEditor.tsx";
import { applyCompletion, completeLatex, completionQuery, latexCommands } from "../../../packages/whiteboard/src/math/latex-assist.ts";
import { mergeBoards } from "../../../packages/whiteboard/src/reading/board-doc.ts";
import { boardKey } from "../../../packages/whiteboard/src/reading/board-keys.ts";
import { createBoardSaver, openBoard } from "../../../packages/whiteboard/src/reading/board-saver.ts";
import { createIndexedDbBoardStore, storageProblem } from "../../../packages/whiteboard/src/reading/board-store.ts";
import { lessonPrompt, parseLesson } from "../../../packages/whiteboard/src/script/lesson.ts";
import { SCRIPT_LIMITS } from "../../../packages/whiteboard/src/script/validate.ts";

// ------------------------------------------------- 公式框

/** 把 `|` 当光标。 */
const tab = (marked) => {
  const caret = marked.indexOf("|");
  const text = marked.replace("|", "");
  const edit = planTab(text, caret);
  if (!edit) return null;
  const next = applyTextEdit(text, edit);
  return `${next.slice(0, edit.caret)}|${next.slice(edit.caret)}`;
};

test("Tab：进下一个空 → 跳出这一层 → 都没有就照常离开输入框", () => {
  assert.equal(tab("\\frac{1|}{}"), "\\frac{1}{|}");
  assert.equal(tab("\\sum_{b|} x"), "\\sum_{b}| x");
  assert.equal(tab("\\frac{1}{2}|"), null);
});

test("贴进来带着 $$、\\[ \\] 的去掉外面那层；打到一半没配对的不动", () => {
  assert.equal(bareTex(" $$E = mc^2$$ "), "E = mc^2");
  assert.equal(bareTex("\\[a+b\\]"), "a+b");
  assert.equal(bareTex("$x$"), "x");
  assert.equal(bareTex("$$x"), "$$x");
  assert.equal(bareTex("\\frac{a}{b}"), "\\frac{a}{b}");
});

test("命令补全：\\fr → \\frac{|}{}，打全了不再提示", () => {
  const commands = latexCommands();
  const query = completionQuery("\\fr", 3);
  const [first] = completeLatex(query.prefix, commands);
  assert.equal(first.name, "\\frac");
  const edit = applyCompletion("\\fr", query, first);
  assert.deepEqual([edit.insert, edit.caret], ["\\frac{}{}", 6]);
  assert.deepEqual(completeLatex("alpha", commands), []);
});

test("打到 \\fra 时预览留着上一次画对的，不画半截命令，也不会冒出 $$", () => {
  const good = "<svg>E</svg>";
  assert.equal(previewOf({ html: "<svg>\\fra</svg>" }, true, good), good, "正在打命令");
  assert.equal(previewOf({ error: "未知命令" }, false, good), good, "写错了");
  assert.equal(previewOf({ html: "<svg>E+1</svg>" }, false, good), "<svg>E+1</svg>");
  assert.equal(previewOf(null, false, ""), "");
});

// ------------------------------------------------- 按键

test("焦点在白板上时哪些键归它：工具条上有的归它，⌘F 归书内搜索，Excalidraw 多出来的快捷键谁都不给", () => {
  const key = (name, more = {}) => boardKey({ key: name, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...more });
  for (const name of ["v", "P", "e", "Delete", "Escape", " "]) assert.equal(key(name), "board", name);
  for (const name of ["z", "c", "0"]) assert.equal(key(name, { metaKey: true }), "board", `⌘${name}`);
  assert.equal(key("Z", { ctrlKey: true, shiftKey: true }), "board", "重做");
  assert.equal(key("f", { metaKey: true }), "find");
  for (const name of ["?", "k", "f", "9", "i"]) assert.equal(key(name), "none", name);
  for (const name of ["s", "o", "k", "/"]) assert.equal(key(name, { metaKey: true }), "none", `⌘${name}`);
});

// ------------------------------------------------- 存盘

const board = (...ids) => ({ elements: ids.map((id) => (typeof id === "string" ? { id, type: "text", version: 1 } : id)), images: {}, lessons: [], view: null });
const ids = (doc) => doc.elements.map((element) => element.id);

/** 和 IndexedDB 那份同一个约定的内存版。 */
function memoryStore() {
  const rows = new Map();
  const store = {
    broken: null,
    saves: 0,
    async load(book) { return rows.get(book) ?? null; },
    async revision(book) { return rows.get(book)?.revision ?? 0; },
    async save(book, doc, base) {
      store.saves += 1;
      await new Promise((resolve) => setTimeout(resolve, 5));
      if (store.broken) throw store.broken;
      const current = rows.get(book);
      const merged = current && current.revision > base ? mergeBoards(doc, current.doc) : null;
      const revision = (current?.revision ?? 0) + 1;
      rows.set(book, { revision, doc: merged ?? doc });
      return { revision, merged };
    },
  };
  return store;
}
const saverOf = (store, book, state, base = 0) => createBoardSaver({
  store, book, base, delayMs: 1, read: () => state.doc, onProblem: (problem) => { state.problem = problem; }, onMerged: (doc) => { state.doc = doc; },
});

test("两边都改过：同一样东西留新的，只有一边有的都留下，看到哪儿听自己的", () => {
  const mine = { ...board("a", { id: "b", type: "text", version: 5 }), images: { x: 1 }, view: { scrollX: 1, scrollY: 2, zoom: 1 } };
  const theirs = { ...board({ id: "a", type: "text", version: 3 }, { id: "b", type: "text", version: 2 }, "c"), images: { y: 2 }, view: null };
  const merged = mergeBoards(mine, theirs);
  assert.deepEqual(merged.elements.map(({ id, version }) => [id, version]), [["a", 3], ["b", 5], ["c", 1]]);
  assert.deepEqual(Object.keys(merged.images).sort(), ["x", "y"]);
  assert.equal(merged.view.scrollX, 1);
});

test("没改过不写；连着改一次只存一个，存的时候又改了接着再存一次", async () => {
  const store = memoryStore();
  const state = { doc: board("a") };
  const saver = saverOf(store, "queue", state);
  await saver.flush();
  assert.equal(store.saves, 0);
  saver.changed();
  const first = saver.flush();
  state.doc = board("a", "b");
  saver.changed();
  await Promise.all([first, saver.flush()]);
  assert.equal(store.saves, 2);
  assert.equal(saver.dirty, false);
  assert.deepEqual(ids((await store.load("queue")).doc), ["a", "b"]);
});

test("没存上：说原因、东西留着，关了再开还在，恢复后接着存上", async () => {
  const store = memoryStore();
  const state = { doc: board("a") };
  const saver = saverOf(store, "full", state);
  store.broken = Object.assign(new Error("full"), { name: "QuotaExceededError" });
  saver.changed();
  await saver.flush();
  assert.equal(state.problem, "这台机器给网页存东西的地方满了");
  assert.equal(saver.dirty, true);
  const again = await openBoard(store, "full");
  assert.deepEqual([ids(again.doc), again.dirty], [["a"], true]);
  store.broken = null;
  await saver.flush();
  assert.equal(state.problem, "");
  const saved = await openBoard(store, "full");
  assert.deepEqual([ids(saved.doc), saved.dirty, saved.revision], [["a"], false, 1]);
});

test("关了马上又开：等上一次写完再读", async () => {
  const store = memoryStore();
  const saver = saverOf(store, "reopen", { doc: board("a", "b") });
  saver.changed();
  void saver.flush();
  assert.deepEqual(ids((await openBoard(store, "reopen")).doc), ["a", "b"]);
});

test("另一个窗口先存过：合起来存，合好的放回板上", async () => {
  const store = memoryStore();
  const one = { doc: board("a") };
  const two = { doc: board("b") };
  const first = saverOf(store, "windows", one);
  const second = saverOf(store, "windows", two);
  first.changed();
  await first.flush();
  second.changed();
  await second.flush();
  assert.deepEqual(ids(two.doc), ["b", "a"]);
  assert.equal(second.revision, 2);
});

test("浏览器不让存（没有 IndexedDB）：读的时候就报出来，说得出原因", async () => {
  await assert.rejects(createIndexedDbBoardStore(undefined).load("x"), /不让网页在本机存东西/);
  assert.equal(storageProblem(new Error("")), "浏览器没说原因");
});

// ------------------------------------------------- 让 AI 写的讲解

const SCRIPT = {
  version: 1,
  title: "影响",
  steps: [
    { id: "s1", say: "先看定义。", ops: [{ op: "write", id: "inf", math: "I = \\left|\\frac{\\partial F}{\\partial x}\\right|" }] },
    { id: "s2", say: "再看它。", ops: [{ op: "mark", target: "inf", style: "underline" }] },
  ],
};

test("取讲解：包在 ```json 里、前后有话都行", () => {
  const script = parseLesson(`好的：\n\`\`\`json\n${JSON.stringify(SCRIPT, null, 1)}\n\`\`\`\n希望有用`);
  assert.equal(script.title, "影响");
  assert.equal(script.steps.length, 2);
  assert.equal(script.steps[0].ops[0].math, SCRIPT.steps[0].ops[0].math);
});

test("取讲解：LaTeX 少写一道反斜杠（不合 JSON，或者 \\frac 悄悄变成换页符）也读得对", () => {
  const illegal = JSON.stringify(SCRIPT).replaceAll("\\\\", "\\");
  assert.throws(() => JSON.parse(illegal));
  assert.equal(parseLesson(illegal).steps[0].ops[0].math, SCRIPT.steps[0].ops[0].math);
  const quiet = '{"version":1,"title":"t","steps":[{"id":"a","ops":[{"op":"write","id":"x","math":"\\frac{a}{b}"}]}]}';
  assert.doesNotThrow(() => JSON.parse(quiet));
  assert.equal(parseLesson(quiet).steps[0].ops[0].math, "\\frac{a}{b}");
});

test("取讲解：不是脚本、没有能画的，说人话；认不出的指令去掉", () => {
  assert.throws(() => parseLesson("这段没什么可讲的"), /没按讲解的格式写/);
  assert.throws(() => parseLesson('{"version":1,"title":"t","steps":[{"id":"a","say":"只说话","ops":[]}]}'), /没有能画的东西/);
  const odd = { ...SCRIPT, steps: [{ ...SCRIPT.steps[0], ops: [...SCRIPT.steps[0].ops, { op: "explode" }] }] };
  assert.deepEqual(parseLesson(JSON.stringify(odd)).steps[0].ops.map((op) => op.op), ["write"]);
});

test("提示词：带着那段字、页码和书名；里面的例子自己就读得出来、不超校验的上限", () => {
  const prompt = lessonPrompt({ text: " 长程是指… ", page: 10, title: "六个问题" });
  assert.match(prompt, /书名：六个问题。选中的是第 10 页/);
  assert.match(prompt, /<<<\n长程是指…\n>>>/);
  const example = parseLesson(prompt.slice(prompt.lastIndexOf("例子：")));
  assert.equal(example.steps.length, 3);
  assert.ok(example.steps.length <= SCRIPT_LIMITS.steps);
});

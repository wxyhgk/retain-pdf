/** 提问窗第三批（2026-12-26）：没发出去的字刷新后还在；复制带公式的回答不乱；在对话里找字。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

import { keepDraft, loadDraft, saveDraft } from "../../../packages/ask/src/window/drafts.ts";
import { CITE, answerMarkdown } from "../../../packages/ask/src/window/copy-answer.ts";
import { copyOf } from "../../../packages/ui/src/lib/clean-copy.ts";
import { rangeText } from "../../../packages/ask/src/window/answer-quote.tsx";
import { blockWith, findInMessages } from "../../../packages/ask/src/window/find-text.ts";

function withStorage(run) {
  const before = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const map = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) } });
  try {
    return run(map);
  } finally {
    if (before) Object.defineProperty(globalThis, "localStorage", before);
    else delete globalThis.localStorage;
  }
}

function fakeComposer(text = "") {
  const listeners = new Set();
  const composer = {
    getState: () => ({ text }),
    setText: (next) => { text = next; listeners.forEach((listener) => listener()); },
    subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
  };
  return composer;
}

test("草稿：关页时写着的字记下来，再打开放回输入框；发出去（清空）马上不记；各个对话各记各的", () => withStorage(() => {
  const page = new EventTarget();
  const first = fakeComposer();
  const stop = keepDraft(first, "c1", page);
  first.setText("写到一半");
  assert.equal(loadDraft("c1"), "", "打字时攒一会儿再记");
  page.dispatchEvent(new Event("pagehide"));
  assert.equal(loadDraft("c1"), "写到一半", "关页那一下补记");
  stop();

  const other = fakeComposer();
  keepDraft(other, "c2", page)();
  assert.equal(other.getState().text, "", "别的对话的不串过来");

  const again = fakeComposer();
  const stopAgain = keepDraft(again, "c1", page);
  assert.equal(again.getState().text, "写到一半");
  again.setText("");
  assert.equal(loadDraft("c1"), "", "发出去了马上不记");
  stopAgain();

  saveDraft("c1", "旧的");
  const typing = fakeComposer("已经写着字");
  keepDraft(typing, "c1", page)();
  assert.equal(typing.getState().text, "已经写着字", "输入框里有字就不盖掉");
}));

test("草稿：最多记 20 个对话，旧的先丢；存的东西坏了、存不进都不报错", () => {
  withStorage((map) => {
    for (let index = 0; index < 22; index += 1) saveDraft(`c${index}`, `第 ${index}`, index);
    assert.equal(loadDraft("c1"), "");
    assert.equal(loadDraft("c2"), "第 2");
    for (const key of map.keys()) map.set(key, "[坏的");
    assert.equal(loadDraft("c2"), "");
    for (const key of map.keys()) map.set(key, JSON.stringify({ c2: null, c3: { text: 1 } }));
    assert.equal(loadDraft("c2"), "");
  });
  assert.doesNotThrow(() => saveDraft("c1", "没有存储"));
});

const katex = (tex, shown) => `<span class="katex"><span class="katex-mathml"><math><semantics><mrow>${shown}</mrow><annotation encoding="application/x-tex">${tex}</annotation></semantics></math></span><span class="katex-html" aria-hidden="true"><i>${shown}</i></span></span>`;

test("选一段复制：公式还原成 TeX、单独一行的写成 $$、角标不带、代码的缩进和表格的格子留着；切到一半的公式算整个", () => {
  const dom = new JSDOM(`<div id="a"><p>质能 ${katex("E=mc^2", "E=mc2")} 对的 <button class="ask-cite">1</button>。</p><span class="katex-display">${katex("a+b", "a+b")}</span><ul><li>一</li><li><b>二</b></li></ul><pre>if x:\n    y</pre><table><tr><td>甲</td><td>乙</td></tr></table></div><p id="plain">没有公式</p>`);
  const doc = dom.window.document;
  const all = doc.createRange();
  all.selectNodeContents(doc.querySelector("#a"));
  const copied = copyOf(all, CITE);
  assert.equal(copied.text, "质能 $E=mc^2$ 对的。\n$$\na+b\n$$\n一\n二\nif x:\n    y\n甲\t乙");
  assert.match(copied.html, /<b>二<\/b>/, "带格式的那份也有");
  assert.doesNotMatch(copied.html, /katex|ask-cite|class=/);

  const plain = doc.createRange();
  plain.selectNodeContents(doc.querySelector("#plain"));
  assert.equal(copyOf(plain, CITE), null, "没有公式和角标的照浏览器的");

  const half = doc.createRange();
  half.setStart(doc.querySelector("#a p").firstChild, 0);
  half.setEnd(doc.querySelector("#a .katex-html i").firstChild, 2);
  assert.equal(copyOf(half, CITE).text, "质能 $E=mc^2$");
  assert.equal(rangeText(half, doc), "质能 $E=mc^2$", "引用回答也一样");
});

test("「复制」按钮：只要回答，中途那句不要；公式统一成 $；出处记号不带", () => {
  const parts = [
    { type: "reasoning", text: "想" },
    { type: "text", text: "我先翻一下这一页。" },
    { type: "tool-call", toolName: "read", args: {}, argsText: "{}", artifact: { title: "读第 3 页", status: "completed" } },
    { type: "text", text: "质能方程是 \\(E=mc^2\\) [[p012-b0003#2]]，见 [[p012-b0004]]。这一段比中途那句长。" },
  ];
  assert.equal(answerMarkdown(parts), "质能方程是 $E=mc^2$，见。这一段比中途那句长。");
});

const user = (id, text) => ({ id, role: "user", content: [{ type: "text", text }] });
const answer = (id, ...content) => ({ id, role: "assistant", content });

test("在对话里找字：问的、答的都找，思考和工具不找；不分大小写，记号、空格不碍事；一条一行、几处、第几问", () => {
  const messages = [
    user("q1", "什么是 Reachability？"),
    answer("a1", { type: "reasoning", text: "reachability 是……" }, { type: "text", text: `${"前面的字".repeat(6)}**reach**ability 就是能不能到，reachability [[p1-b1#2]]越大越好，$K$ 跳` }),
    user("q2", "a.b 呢"),
    answer("a2", { type: "text", text: "没提" }),
  ];
  const found = findInMessages(messages, " reachability ");
  assert.deepEqual(found.map(({ id, n, role, hit, count }) => [id, n, role, hit, count]), [["q1", 1, "user", "Reachability", 1], ["a1", 1, "assistant", "reachability", 2]]);
  assert.equal([...found[1].before].length, 15, "前面留 14 个字加省略号");
  assert.equal(found[1].after, " 就是能不能到，reachability越大越好，K 跳");
  assert.deepEqual(findInMessages(messages, "a.b").map(({ id }) => id), ["q2"], "点就是点，不当通配");
  assert.deepEqual(findInMessages(messages, "  "), []);
});

test("找到以后滚到回答里写着它的那一小段；画出来的字对不上就滚到整条", () => {
  const doc = new JSDOM("<div id=m><p>前面一段</p><ul><li>外面<ul><li>里面有 质能  方程</li></ul></li></ul></div>").window.document;
  const message = doc.querySelector("#m");
  assert.equal(blockWith(message, "质能 方程").textContent, "里面有 质能  方程");
  assert.equal(blockWith(message, "没有的"), null);
  assert.equal(blockWith(message, ""), null);
});

test("接线：窗口按宿主给的编号记草稿，阅读页给对话编号；复制走自己的；找字并在问题目录里，标题栏不多按钮", () => {
  const read = (path) => readFileSync(new URL(`../../../packages/${path}`, import.meta.url), "utf8");
  const window = read("ask/src/window/AskWindow.tsx");
  assert.match(window, /useDraft\(runtime\.thread\.composer, readOnly \? undefined : props\.draftKey\);/);
  assert.match(window, /useCleanCopy\(threadRoot\);/);
  assert.match(read("reader/src/ask/ReaderAskPanel.tsx"), /draftKey=\{conversation\?\.conversation_id\}/);
  assert.match(read("ask/src/ui/elements/thread.aui.tsx"), /useCopyAnswer\(\)/);
  assert.match(read("ask/src/window/question-index.tsx"), /placeholder="在这条对话里找"/);
});

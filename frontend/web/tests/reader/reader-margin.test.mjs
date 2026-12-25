// 页边的旁注（packages/reader/src/margin/）：错开、量空白、按页合在一起编号；问过的取回答；选字菜单认栏。
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

import { askMargin, askTitle, loadAnswer } from "../../../packages/reader/src/ask/AskMargin.tsx";
import { MarginNotes, marginOnPage } from "../../../packages/reader/src/margin/MarginNotes.tsx";
import { marginSpace, placeMargin } from "../../../packages/reader/src/margin/margin-place.ts";
import { textColumn } from "../../../packages/reader/src/margin/text-column.ts";
import { quizMargin } from "../../../packages/reader/src/quiz/QuizMargin.tsx";

const box = (key, at, height = 22) => ({ key, at, height });

test("挤在一起的往下错开，离得远的留在原处", () => {
  assert.deepEqual([...placeMargin([box("a", 10), box("b", 12), box("c", 300)])], [["a", 10], ["b", 32], ["c", 300]]);
});

test("开着的那条不动：上面的往上让、下面的往下让", () => {
  const tops = placeMargin([box("a", 95), box("b", 98), box("open", 100, 200), box("d", 110)], "open");
  assert.equal(tops.get("open"), 100);
  assert.deepEqual([tops.get("a"), tops.get("b"), tops.get("d")], [56, 78, 300]);
});

test("页头放不下那么多：从页头往下排，不排到上一页去", () => {
  const tops = placeMargin([box("a", 0), box("b", 0), box("open", 5, 100), box("d", 6)], "open");
  assert.deepEqual(["a", "b", "open", "d"].map((key) => tops.get(key)), [0, 22, 44, 144]);
});

test("空得多就展开着写，空得少只放号码，再少号码退回书页里", () => {
  assert.deepEqual([marginSpace(372).room, marginSpace(60).room, marginSpace(8).room, marginSpace(-300).room], ["wide", "slim", "none", "none"]);
  assert.ok(marginSpace(2000).width <= 372, "屏幕再宽也不把一行拉到读不动");
  assert.equal(marginSpace(400, "left").side, "left");
  assert.equal(marginSpace(4, "left").side, "right", "退回书页里的号码都靠右边，不然画到书页外面去");
});

const entry = (key, extra = {}) => ({ key, kind: "note", page: 1, pane: "translated", y: 0.5, title: key, label: key, open: false, toggle: () => {}, body: () => null, ...extra });

test("一页的旁注按高低排；对照时只写在自己那一栏，只看一栏时两栏的都写", () => {
  const all = [entry("low", { y: 0.9 }), entry("source", { pane: "source", y: 0.2 }), entry("top", { y: 0.1 }), entry("other", { page: 2 })];
  const keys = (pane, single) => marginOnPage(all, 1, pane, single).map(({ key }) => key);
  assert.deepEqual(keys("translated", false), ["top", "low"]);
  assert.deepEqual(keys("source", false), ["source"]);
  assert.deepEqual(keys("translated", true), ["top", "source", "low"]);
});

const anchor = { pane: "translated", page: 3, itemId: "p003-b0001", selection: "", sourceText: "", translatedText: "", section: "", point: null };

test("回答只取紧跟着这一问的那条；下一条又是问（没答完就停了）算没有", async () => {
  const asked = [];
  const messages = [{ seq: 4, role: "assistant", text: "上一问的" }, { seq: 5, role: "user", text: "问" }, { seq: 6, role: "assistant", text: "答" }, { seq: 7, role: "user", text: "再问" }];
  const port = { conversations: { messages: async (id, page) => { asked.push([id, page]); return { messages: messages.filter(({ seq }) => seq < page.beforeSeq).slice(-page.limit) }; } } };
  const mark = (seq) => ({ key: 1, anchor, messageId: `m${seq}`, stored: { conversationId: "c", seq } });
  assert.equal(await loadAnswer(port, "doc", mark(5)), "答");
  assert.equal(asked[0][0], "c");
  assert.equal(await loadAnswer(port, "doc", mark(7)), "");
  const threads = { get: async () => ({ messages: [{ role: "user", text: "旧问" }, { role: "assistant", text: "旧答" }] }) };
  assert.equal(await loadAnswer({ threads }, "doc", { key: 2, anchor, threadId: "t" }), "旧答");
});

test("问过的写在问的那一块旁边：块后来才读出来也对得上；没留下问的字写选中的那段", () => {
  const marks = [{ key: 1, anchor, messageId: "m1", title: "为什么？" }];
  const args = { marks, port: {}, documentId: "doc", open: null, setOpen: () => {}, onMark: () => {}, onCite: null };
  assert.equal(askMargin({ ...args, pointOf: () => null })[0].y, 0);
  assert.equal(askMargin({ ...args, pointOf: (id) => (id === "p003-b0001" ? { x: 0, y: 0.4 } : null) })[0].y, 0.4);
  assert.equal(askTitle({ key: 1, anchor: { ...anchor, selection: "选的\n一段" } }), "选的 一段");
});

test("一段的几道题是一条，收着是第一道的题干，说清几道还不会", () => {
  const dot = { key: "translated:b1", page: 2, pane: "translated", box: { x: 0, y: 0.3, w: 1, h: 0.1 }, ids: ["q2", "q1"], left: 1 };
  const questions = [{ id: "q1", stem: "会了的" }, { id: "q2", stem: "**$K$** 层够不够？" }];
  const opened = [];
  const [one] = quizMargin({ dots: [dot], questions, open: "quiz:translated:b1", setOpen: (key) => opened.push(key), onOpen: () => opened.push("card") });
  assert.deepEqual([one.title, one.label, one.open, one.y], ["K 层够不够？", "做过 2 题，1 题还不会", true, 0.3]);
  one.away();
  assert.deepEqual(opened, [null, "card"], "再做一遍：页边收起，打开题卡");
});

test("选字菜单认栏：左边那栏写在白边里，右边那栏不隔着一栏写；公式凑不成一栏", () => {
  const left = Array(20).fill(90), right = Array(18).fill(360);
  assert.deepEqual(textColumn([...left, ...right, 20, 200, 210], 150, 600), { left: 90, first: true });
  assert.deepEqual(textColumn([...left, ...right], 361, 600), { left: 360, first: false });
  assert.deepEqual(textColumn([...left, ...Array(9).fill(112)], 113, 600), { left: 90, first: true }, "段首空两格、列表缩进的行多了，也还是这一栏");
  assert.equal(textColumn([10, 90, 200], 150, 600), null, "看不出从哪儿开始就照旧浮在上面");
});

test("号码按高低编；写不下时点号码交给 away，没有 away 的弹开；Esc 收起", async () => {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "navigator", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const root = createRoot(document.getElementById("root"));
    const calls = [];
    const draw = (open) => act(async () => root.render(React.createElement(MarginNotes, {
      width: 700, height: 1000,
      entries: [
        entry("ask", { kind: "ask", y: 0.1, away: () => calls.push("away"), toggle: (next) => calls.push(["ask", next]) }),
        entry("note", { y: 0.5, open, toggle: (next) => calls.push(["note", next]), body: (room) => React.createElement("p", { tabIndex: 0 }, room) }),
      ],
    })));
    await draw(false);
    const heads = [...document.querySelectorAll(".reader-margin-head")];
    assert.deepEqual(heads.map((head) => head.textContent), ["1", "2"], "写不下时只有号码");
    assert.equal(heads[1].closest(".reader-margin-item").style.top, "497px");
    for (const head of heads) await act(async () => head.click());
    assert.deepEqual(calls, ["away", ["note", true]]);
    await draw(true);
    const body = document.querySelector(".reader-margin-body p");
    assert.equal(body.textContent, "none");
    await act(async () => body.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    assert.deepEqual(calls.at(-1), ["note", false]);
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});

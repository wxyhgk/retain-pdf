// 回答写在页边（2026-12-26，packages/reader/src/ask/）：写不写得下、正在问的那一处怎么开怎么收、同一处接着问的并成一条、浮条点完高亮接着出「重点」。
import assert from "node:assert/strict";
import test from "node:test";

import { installReaderDom } from "../helpers/dom.mjs";
import { askGroups, askMargin, liveMargin } from "../../../packages/reader/src/ask/AskMargin.tsx";
import { AskSpot } from "../../../packages/reader/src/ask/AskSpot.tsx";
import { roomInMargin } from "../../../packages/reader/src/ask/margin-room.ts";
import { LIVE_KEY, useAskPlace } from "../../../packages/reader/src/ask/use-ask-place.ts";

const anchor = (extra = {}) => ({ pane: "translated", page: 3, itemId: "p003-b0001", selection: "", sourceText: "", translatedText: "", section: "", point: { x: 0.1, y: 0.4 }, ...extra });
const mark = (seq, extra = {}, conversationId = "c") => ({ key: seq, anchor: anchor(extra), messageId: `m${seq}`, title: `问${seq}`, stored: { conversationId, seq } });

/** 一页书：书页区多宽、书页多宽、靠左多少。 */
function page(document, { stage, pane = stage, left, width, spread = false, book = false }) {
  document.getElementById("root").innerHTML = `<div class="reader-stage">${book ? '<div class="reader-book"></div>' : ""}<div class="shell"><div class="reader-react-pdf-pane"><div ${spread ? "data-reader-spread" : ""}><div class="slot" data-reader-page="3" data-reader-pane="translated"></div></div></div></div></div>`;
  const size = (selector, value) => Object.defineProperty(document.querySelector(selector), "clientWidth", { value, configurable: true });
  const box = (selector, from, wide) => { document.querySelector(selector).getBoundingClientRect = () => ({ left: from, right: from + wide, width: wide, top: 0, bottom: 1000, height: 1000 }); };
  size(".reader-stage", stage);
  size(".reader-react-pdf-pane", pane);
  box(".reader-react-pdf-pane", 0, pane);
  box(".slot", left, width);
  return document.querySelector(".shell");
}

test("写不写得进页边：外面够宽就写；居中时不够、挪过去够也写；对照、窄窗口、「书本」、双页中缝不写；手机写在缝里", () => {
  const env = installReaderDom();
  try {
    const view = (at, extra = {}) => ({ shellEl: page(document, at), comparing: false, pinned: false, fits: true, ...extra });
    const spot = { page: 3, pane: "translated" };
    assert.equal(roomInMargin(view({ stage: 1440, left: 370, width: 700 }), spot), true, "右边空 370");
    assert.equal(roomInMargin(view({ stage: 1100, left: 200, width: 700 }), spot), true, "居中时右边只空 200，往左挪就够");
    assert.equal(roomInMargin(view({ stage: 1100, left: 200, width: 700 }, { fits: false }), spot), false, "窗口窄，不挪");
    assert.equal(roomInMargin(view({ stage: 900, left: 100, width: 700 }), spot), false, "挪到头也不够");
    assert.equal(roomInMargin(view({ stage: 1100, left: 200, width: 700 }, { comparing: true }), spot), false, "对照时不挪");
    assert.equal(roomInMargin(view({ stage: 1440, left: 370, width: 700, book: true }), spot), false, "「书本」盖着");
    assert.equal(roomInMargin(view({ stage: 390, left: 0, width: 390 }), spot), true, "手机：书页裂开");
    assert.equal(roomInMargin(view({ stage: 1440, left: 370, width: 700 }), { page: 9, pane: "translated" }), false, "那一页没画出来");
    assert.equal(roomInMargin(view({ stage: 1440, left: 370, width: 700 }), { page: 3, pane: "source" }), true, "只看一栏时两栏的都写");
    assert.equal(roomInMargin({ ...view({ stage: 1440, left: 370, width: 700 }), shellEl: null }, spot), false);
  } finally {
    env.restore();
  }
});

test("同一处接连问的并成一条；换了地方、换了对话、认不出是哪儿的各是各的", () => {
  const groups = askGroups([mark(5), mark(1), mark(3), mark(7, { itemId: "p003-b0009" }), mark(9), mark(2, {}, "d"), mark(11, { itemId: null }), mark(13, { itemId: null })]);
  assert.deepEqual(groups.map((group) => group.map(({ key }) => key)), [[1, 3, 5], [2], [7], [9], [11], [13]]);
});

test("并成一条的：写上问了几句；「接着问」交回这几句，「展开到右边」去最后一句；以前按书存的没有「接着问」", async () => {
  const env = installReaderDom();
  try {
    const React = await import("react");
    const { createRoot } = await import("react-dom/client");
    const calls = [];
    const port = { conversations: { messages: async () => ({ messages: [] }) }, threads: { get: async () => ({ messages: [{ role: "assistant", text: "答" }] }) } };
    const args = { pointOf: () => null, port, documentId: "doc-margin-ask", open: null, setOpen: (key) => calls.push(["open", key]), onMark: ({ key }) => calls.push(["mark", key]), onFollow: (marks) => calls.push(["follow", marks.map(({ key }) => key)]), onCite: null };
    const [one] = askMargin({ ...args, marks: [mark(1), mark(3)] });
    assert.deepEqual([one.title, one.meta, one.y], ["问1", "问了 2 句", 0.4]);
    const root = createRoot(document.getElementById("root"));
    const words = async (entry) => {
      await React.act(async () => root.render(React.createElement("div", { key: entry.key }, entry.body(false))));
      return [...document.querySelectorAll(".reader-margin-word")];
    };
    const [follow, expand] = await words(one);
    assert.deepEqual([...document.querySelectorAll(".reader-margin-question")].map((node) => node.textContent), ["问1", "问3"]);
    await React.act(async () => { follow.click(); expand.click(); });
    assert.deepEqual(calls, [["follow", [1, 3]], ["open", null], ["mark", 3]]);
    const [old] = askMargin({ ...args, marks: [{ key: 9, anchor: anchor(), threadId: "t", title: "旧的" }] });
    assert.deepEqual((await words(old)).map((node) => node.textContent), ["展开到右边"]);
    await React.act(async () => root.unmount());
  } finally {
    env.restore();
  }
});

/** 把 useAskPlace 单独跑起来；页边开着哪一条由这里存着。 */
async function drive() {
  const env = installReaderDom();
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const shellEl = page(document, { stage: 1440, left: 370, width: 700 });
  const calls = [];
  const state = { kind: "main", activePanel: null, resetKey: "book", comparing: false };
  let place;
  let open;
  let redraw;
  function Probe() {
    const [key, setKey] = React.useState(null);
    const [visible, setVisible] = React.useState(false);
    redraw = React.useReducer((count) => count + 1, 0)[1];
    open = key;
    const ask = {
      visible,
      view: { conversation: { kind: state.kind } },
      openMain: async () => { calls.push("openMain"); setVisible(true); },
      close: () => { calls.push("close"); setVisible(false); },
      setPending: (next) => calls.push(["pending", next?.page ?? null]),
    };
    place = useAskPlace({ ask, view: { shellEl, comparing: state.comparing, pinned: false, fits: true }, open: key, setOpen: setKey, resetKey: state.resetKey, activePanel: state.activePanel });
    return null;
  }
  const box = document.createElement("div");
  document.body.appendChild(box);
  const root = createRoot(box);
  await React.act(async () => root.render(React.createElement(Probe)));
  return {
    calls, state,
    get place() { return place; },
    get open() { return open; },
    act: (run) => React.act(async () => { await run?.(); }),
    set: (next) => React.act(async () => { Object.assign(state, next); redraw(); }),
    async end() { await React.act(async () => root.unmount()); env.restore(); },
  };
}

const idle = { running: false, failed: false, question: "", draft: "" };
const rects = [{ x: 0.2, y: 0.3, w: 0.5, h: 0.02 }, { x: 0.1, y: 0.33, w: 0.2, h: 0.02 }];
const context = (at) => ({ page: 3, label: "", preamble: "", key: at.place.mark });

test("在页边问：写在选的第一行旁边，答完存好、收起来就交给「问过的」；没存上的留着；没问的收起来就没了", async () => {
  const at = await drive();
  try {
    await at.act(() => { assert.equal(typeof at.place.start(anchor(), rects), "function"); });
    assert.equal(at.open, LIVE_KEY);
    assert.deepEqual(at.place.live.anchor.point, { x: 0.2, y: 0.3 }, "对着选的第一行");
    assert.deepEqual(at.calls, [["pending", null], "openMain"], "会话马上开始连，不等打完字");
    const entry = () => liveMargin({ place: at.place, setOpen: () => {}, port: {}, documentId: "d", onCite: null })[0];
    assert.deepEqual([entry().fresh, entry().meta, entry().open], [true, "没发", true], "没问出去的不算一条笔记");
    assert.ok(Math.abs(entry().foot.y - 0.35) < 1e-9, "手机上从选的最后一行底下裂开");

    await at.act(() => at.place.onAsked(context(at)));
    await at.act(() => at.place.setProgress({ ...idle, running: true, question: "为什么？" }));
    assert.deepEqual([entry().title, entry().meta, entry().fresh], ["为什么？", "在答", false]);
    await at.act(() => at.place.collapse());
    assert.ok(at.place.live, "正在答的收起来还在写");
    await at.act(() => at.place.setProgress({ ...idle, question: "为什么？" }));
    assert.ok(at.place.live, "答完了还没存上：留着");
    let point;
    await at.act(() => { point = at.place.onStored([{ role: "user", message_id: "m1" }, { role: "assistant", message_id: "m2" }], { context: context(at) }); });
    assert.deepEqual(point, { x: 0.2, y: 0.3 }, "存好的那条留在问的那一行");
    assert.equal(at.place.live, null, "存好又收着：交给「问过的」");

    await at.act(() => { at.place.start(anchor(), rects); });
    await at.act(() => at.place.setProgress(idle));
    await at.act(() => at.place.collapse());
    assert.equal(at.place.live, null, "没问就收起来：不留");
    await at.act(() => { at.place.start(anchor(), rects); });
    await at.act(() => at.place.setProgress({ ...idle, draft: "写了一半" }));
    await at.act(() => at.place.collapse());
    assert.ok(at.place.live, "写了一半没发的留着");
  } finally {
    await at.end();
  }
});

test("答得慢、已经在别处另问了：存好时照旧认得是哪一行", async () => {
  const at = await drive();
  try {
    await at.act(() => { at.place.start(anchor(), rects); });
    const first = context(at);
    await at.act(() => at.place.onAsked(first));
    await at.act(() => { at.place.start(anchor({ itemId: "p003-b0009" }), [{ x: 0.1, y: 0.8, w: 0.3, h: 0.02 }]); });
    let point;
    await at.act(() => { point = at.place.onStored([{ role: "user", message_id: "m1" }], { context: first }); });
    assert.deepEqual(point, { x: 0.2, y: 0.3 });
    assert.deepEqual(at.place.live.stored, [], "不算到现在这一处头上");
  } finally {
    await at.end();
  }
});

test("放右边：写不下、副对话里、右边已经开着时 start 不接；「展开到右边」带着这一处；别的面板打开就让给它", async () => {
  const at = await drive();
  try {
    await at.set({ kind: "side" });
    await at.act(() => assert.equal(at.place.start(anchor(), rects), null, "副对话只在右边"));
    await at.set({ kind: "main" });
    await at.act(() => { at.place.start(anchor(), rects); });
    assert.ok(at.place.margin, "画在页边");
    await at.act(() => at.place.expand());
    assert.deepEqual([at.place.margin, at.place.docked, at.place.live, at.open], [null, true, null, null]);
    assert.deepEqual(at.calls.at(-1), ["pending", 3], "下一问照旧带着这一处");
    await at.act(() => assert.equal(at.place.start(anchor(), rects), null, "右边开着就在那里问"));
    await at.set({ activePanel: "markdown" });
    assert.equal(at.place.docked, false, "右边只停一个");
    assert.ok(at.calls.includes("close"));
  } finally {
    await at.end();
  }
});

test("书页上标出问的是哪儿：选的字垫灰；整段只在左边立一条线；截的那一块垫灰；别的页不画", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { createElement } = await import("react");
  const draw = (extra, at = {}) => renderToStaticMarkup(createElement(AskSpot, { live: { anchor: anchor(extra), rects: [rects[0]] }, page: 3, pane: "translated", width: 1000, height: 1000, ...at }));
  assert.match(draw({ selection: "几个字" }), /<span style="left:200px;top:300px;width:500px;height:20px">/);
  assert.match(draw({}), /<span data-block="" /);
  assert.doesNotMatch(draw({ itemId: null }), /data-block/);
  assert.equal(draw({}, { page: 4 }), "");
});

test("高亮以后原地接着出「重点」，点了标的是刚划的那条；过几秒自己没", async () => {
  const env = installReaderDom();
  try {
    const React = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { SelectionNextBar } = await import("../../../packages/reader/src/components/react-pdf/ReaderSelectionBar.tsx");
    const { ImportantIcon } = await import("@retainpdf/icons");
    const calls = [];
    const root = createRoot(document.getElementById("root"));
    const next = { aside: false, left: 10, top: 20, action: { label: "重点", icon: ImportantIcon, onSelect: () => calls.push("重点") } };
    await React.act(async () => root.render(React.createElement(SelectionNextBar, { next, onDone: () => calls.push("done") })));
    const button = document.querySelector(".reader-selection-bar button");
    assert.equal(button.textContent, "重点");
    await React.act(async () => button.click());
    assert.deepEqual(calls, ["done", "重点"]);
    await React.act(async () => document.body.dispatchEvent(new env.dom.window.Event("pointerdown", { bubbles: true })));
    assert.deepEqual(calls, ["done", "重点", "done"], "点别处就收");
    await React.act(async () => root.unmount());
  } finally {
    env.restore();
  }
});

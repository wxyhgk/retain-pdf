/** 「书本」上的便签（2026-12-25 用户：「我们书本身就可以当做笔记本」「先做便签」）：折行、摆在哪、点中哪张、手势、挪了没存成放回去、写的字不丢。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { NOTE, isRich, isSheet, noteAt, onCorner, noteText, placeNotes, sheetAnchor, sheetBox, tabBox, wrapNote } from "../../../packages/reader/src/book/book-notes.ts";
import { BookHand } from "../../../packages/reader/src/book/book-hand.ts";

/** 中文一个字号宽，西文半个。 */
const measure = (text) => [...text].reduce((wide, char) => wide + (/[\x00-\x7f]/.test(char) ? 0.5 : 1), 0);
const note = (id, extra = {}) => ({ id, documentId: "d", anchor: { page: 3, pane: "source", itemId: null, point: { x: 0.5, y: 0.3 }, selectedText: "", ...extra.anchor }, body: extra.body ?? id, source: extra.source, createdAt: "", updatedAt: "" });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≈ ${b}`);

test("自己写的是整张便签；从回答存的、写在一段字上的只露个头；有公式、表格、出处的点开先看排好的", () => {
  assert.equal(isSheet(note("a")), true);
  assert.equal(isSheet(note("a", { source: { conversationId: "c", messageId: "m" } })), false);
  assert.equal(isSheet(note("a", { anchor: { selectedText: "离子" } })), false);
  assert.deepEqual(["$E$", "```x", "| a | b |", "见 [[p3]]"].map(isRich), [true, true, true, true]);
  assert.equal(isRich("- 一条\n- 两条"), false);
  assert.equal(noteText("## 标题\n- **一**条\n> 引用 [[p3]]"), "标题\n· 一条\n引用");
});

test("折行和输入框里一样：句读不落在行首、开括号不落在行尾，西文按词，长词拆开，太长的截住", () => {
  assert.deepEqual(wrapNote("一二三四五：六", measure, 5), ["一二三四", "五：六"]);
  assert.deepEqual(wrapNote("一二三四（五六）", measure, 5), ["一二三四", "（五六）"]);
  assert.deepEqual(wrapNote("long range word", measure, 5), ["long range", "word"]);
  assert.deepEqual(wrapNote("abcdefghijklmn", measure, 5), ["abcdefghij", "klmn"]);
  assert.deepEqual(wrapNote("一\n\n二", measure, 5), ["一", "", "二"]);
  const long = wrapNote("字".repeat(100), measure, 5);
  assert.equal(long.length, NOTE.maxLines);
  assert.ok(long.at(-1).endsWith("…") && measure(long.at(-1)) <= 5);
});

test("便签钉的那一点是上边正中；出了页边推回来；小头在书外那一侧", () => {
  const box = sheetBox({ x: 0.5, y: 0.3 }, 1, 1.4);
  near(box.x + box.w / 2, 0.5);
  near(box.y, 0.3);
  near(sheetBox({ x: 0.5, y: 0.3 }, 3, 1.4).h, box.h);
  const corner = sheetBox({ x: 0.99, y: 0.99 }, 5, 1.4);
  near(corner.x + corner.w, 1);
  near(corner.y + corner.h, 1);
  near(tabBox({ y: 0.5 }, 1.4, false).x, 0);
  const right = tabBox({ y: 0.5 }, 1.4, true);
  near(right.x + right.w, 1);
  assert.deepEqual(sheetAnchor({ page: 3, x: 1.2, y: 0.4 }, "translated", "v2"), { page: 3, pane: "translated", translationVersion: "v2", itemId: null, point: { x: 1, y: 0.4 }, selectedText: "" });
  assert.equal("translationVersion" in sheetAnchor({ page: 3, x: 0, y: 0 }, "source", "v2"), false, "原文栏不带版本");
});

test("叠着的点到上面那张；正写着的不画；拖着的跟着手换页、在最上面", () => {
  const notes = [note("a"), note("b", { anchor: { point: { x: 0.55, y: 0.32 } } }), note("c", { anchor: { page: 4 } })];
  const place = (extra) => placeNotes({ notes, page: 3, aspect: 1.4, right: true, measure, ...extra });
  assert.equal(noteAt(place(), 0.52, 0.34).id, "b");
  assert.equal(noteAt(place(), 0.4, 0.31).id, "a");
  assert.equal(noteAt(place(), 0.1, 0.9), null);
  assert.deepEqual(place({ hidden: "b" }).map(({ id }) => id), ["a"]);
  const moved = { id: "a", page: 3, x: 0.55, y: 0.32 };
  assert.deepEqual(place({ moved }).map(({ id }) => id), ["b", "a"]);
  assert.deepEqual(place({ moved: { ...moved, page: 4 } }).map(({ id }) => id), ["b"]);
});

function handWith(over = {}, air = {}, words = null) {
  const did = [];
  const placed = { id: "a", kind: "sheet", lines: [], box: { x: 0.4, y: 0.3, w: 0.2, h: 0.1 } };
  const notes = {
    sheet: false, leave: () => false,
    at: ({ x, y }) => (x >= 0.4 && x <= 0.6 && y >= 0.3 && y <= 0.4 ? placed : null),
    open: (id) => did.push(["open", id]), flip: (id) => did.push(["flip", id]), stick: (spot) => did.push(["stick", spot]),
    drag: (to) => did.push(["drag", to]), drop: () => did.push(["drop"]), ...over,
  };
  const stage = {
    phase: "reading", pointEdge: () => false, inTheAir: false, flying: false, hover: { target: 1 }, app: { canvas: { style: {} } }, desk: { follows: false }, pointers: { size: 0 }, ...air, spotAt: (x, y) => ({ page: 3, x: x / 100, y: y / 100 }),
    pointerDown: () => did.push(["turn"]), pointerMove() {}, pointerUp() {},
  };
  const text = words ? { onText: () => true, caretAt: () => ({}), onWord: (page, x, _y, pattern) => Boolean(pattern) && x < 0.3 } : { onText: () => false };
  const hand = new BookHand(stage, text, () => ({ notes, ink: null, marker: null, words, history: { push() {} }, pane: "source" }), () => {});
  const at = (type, x, y, pointerType = "mouse") => ({ pointerId: 1, pointerType, buttons: 1, width: 1, height: 1, timeStamp: 0, type, clientX: x, clientY: y });
  return { hand, did, at, stage };
}

test("手势：点在学习版的英文词上不翻页（点击照常传出去，那里写意思）；点别的字照旧翻页", () => {
  const { hand, did, at } = handWith({ at: () => null }, {}, () => /x/g);
  hand.down(at("pointerdown", 20, 20));
  hand.up(at("pointerup", 20, 20));
  assert.deepEqual([did, hand.dragged], [[], false]);
  hand.down(at("pointerdown", 50, 20));
  hand.up(at("pointerup", 50, 20));
  assert.deepEqual(did, [["turn"]]);
});

test("手势：拿着一张新的点哪贴哪；点便签是打开，拖是挪、不跳；开着的点别处只是收起来，不翻页", () => {
  const stick = handWith({ sheet: true });
  stick.hand.down(stick.at("pointerdown", 20, 70));
  stick.hand.up(stick.at("pointerup", 20, 70));
  assert.deepEqual(stick.did, [["stick", { page: 3, x: 0.2, y: 0.7 }]]);
  assert.equal(stick.hand.dragged, true, "跟着来的 click 不算点在书页上");

  const open = handWith();
  open.hand.down(open.at("pointerdown", 45, 35, "touch"));
  open.hand.move(open.at("pointermove", 47, 36, "touch"));
  open.hand.up(open.at("pointerup", 47, 36, "touch"));
  assert.deepEqual(open.did, [["open", "a"]], "手指抖一下还算点");

  const drag = handWith();
  drag.hand.down(drag.at("pointerdown", 45, 35));
  drag.hand.move(drag.at("pointermove", 65, 55));
  drag.hand.up(drag.at("pointerup", 65, 55));
  assert.deepEqual(drag.did.map(([what]) => what), ["drag", "drop"]);
  near(drag.did[0][1].x, 0.7);
  near(drag.did[0][1].y, 0.5);

  const cancelled = handWith();
  cancelled.hand.down(cancelled.at("pointerdown", 45, 35));
  cancelled.hand.move(cancelled.at("pointermove", 65, 55));
  cancelled.hand.up(cancelled.at("pointercancel", 65, 55));
  assert.deepEqual(cancelled.did.at(-1), ["drag", null], "被打断的放回原处");

  const away = handWith({ leave: () => true });
  away.hand.down(away.at("pointerdown", 90, 90));
  away.hand.up(away.at("pointerup", 90, 90));
  assert.deepEqual(away.did, []);
});

test("掀开：点翘着的角掀起来，只剩一条细边、不挡字；点细边放下，点别处还是打开", () => {
  const place = (up) => placeNotes({ notes: [note("a")], page: 3, aspect: 1.4, right: true, measure, up: () => up })[0];
  const flat = place(0);
  assert.equal(onCorner(flat, flat.box.x + flat.box.w - 0.005, flat.box.y + flat.box.h - 0.005), true);
  assert.equal(onCorner(flat, flat.box.x + flat.box.w / 2, flat.box.y + flat.box.h / 2), false);
  const open = place(1);
  assert.ok(open.box.h * 1.4 < 0.01 && open.box.y === flat.box.y && !open.corner);
  assert.equal(noteAt([open], 0.5, flat.box.y + flat.box.h / 2), null, "底下的字能选");
  assert.equal(noteAt([open], 0.5, open.box.y + 0.01).id, "a", "细边四周也算");
  for (const [placed, x, y, did] of [[flat, flat.corner.x + 0.01, flat.corner.y + 0.01, "flip"], [flat, 0.45, 0.32, "open"], [open, 0.5, open.box.y, "flip"]]) {
    const press = handWith({ at: () => placed });
    press.hand.down(press.at("pointerdown", x * 100, y * 100));
    press.hand.up(press.at("pointerup", x * 100, y * 100));
    assert.deepEqual(press.did, [[did, "a"]]);
  }
});

test("手里拿着便签：页角不翘；翘着也照样贴；有一页正翻着时点了不再翻一页", () => {
  const lifted = handWith({ sheet: true }, { inTheAir: true });
  lifted.hand.move({ ...lifted.at("pointermove", 98, 50), buttons: 0 });
  assert.equal(lifted.stage.hover.target, 0);
  lifted.hand.down(lifted.at("pointerdown", 20, 70));
  lifted.hand.up(lifted.at("pointerup", 20, 70));
  assert.deepEqual(lifted.did.map(([what]) => what), ["stick"]);
  const turning = handWith({ sheet: true }, { inTheAir: true, flying: true });
  turning.hand.down(turning.at("pointerdown", 20, 70));
  turning.hand.up(turning.at("pointerup", 20, 70));
  assert.deepEqual(turning.did, []);
});

async function inPage(run) {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
  const keys = ["window", "document", "navigator", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent", "ResizeObserver"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { useReaderNotes } = await import("../../../packages/reader/src/ask/notes/use-reader-notes.ts");
    const { BookNotes } = await import("../../../packages/reader/src/book/BookNotes.tsx");
    const root = createRoot(document.getElementById("root"));
    const live = { state: null, pushed: [] };
    const stage = { current: { aspectOf: () => 1.4, onRightHand: () => true, pointOf: (_page, x, y) => [x * 600, y * 840] } };
    const onFrame = () => () => {};
    const mount = async (port, pages = [3, 3]) => {
      function Probe({ pages }) {
        live.state = useReaderNotes({ port, documentId: "d", resetKey: "r" });
        return React.createElement(BookNotes, { stage, notes: { state: live.state, versionId: null, pointed: null }, history: { push: (step) => live.pushed.push(step) }, pages, onFrame });
      }
      live.show = (pages) => React.act(async () => root.render(React.createElement(Probe, { pages })));
      await live.show(pages);
    };
    await run({ dom, live, mount, act: React.act, field: () => document.querySelector(".reader-book-sticky textarea") });
    await React.act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
}

/** 一份在内存里的笔记；broken 为真时存什么都失败。 */
function memory(list = []) {
  const port = {
    broken: false, sent: [],
    list: async () => list,
    create: async ({ anchor, body }) => { port.sent.push(["create", body]); if (port.broken) throw new Error("断网了"); return { ...note(`n${port.sent.length}`), anchor, body }; },
    update: async (_d, id, change) => { port.sent.push(["update", id, change]); if (port.broken) throw new Error("断网了"); return { ...note(id), ...change }; },
    remove: async (_d, id) => { port.sent.push(["remove", id]); },
  };
  return port;
}

const type = (dom, element, text) => {
  Object.getOwnPropertyDescriptor(dom.window.HTMLTextAreaElement.prototype, "value").set.call(element, text);
  element.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
};

test("挪便签先挪再存；没存成放回原处，说一句", () => inPage(async ({ live, mount, act }) => {
  const port = memory([note("a")]);
  await mount(port);
  const to = { ...live.state.notes[0].anchor, page: 4, point: { x: 0.2, y: 0.2 } };
  await act(async () => live.state.move("a", to));
  assert.equal(live.state.notes[0].anchor.page, 4);
  port.broken = true;
  await act(async () => live.state.move("a", { ...to, page: 9 }));
  assert.equal(live.state.notes[0].anchor.page, 4);
  assert.match(document.querySelector("[role='status']").textContent, /便签没挪成：断网了/);
}));

test("写便签：失焦就存；没存成便签留着、字不丢；翻走也存；空的不存；清空了是删掉", () => inPage(async ({ dom, live, mount, act, field }) => {
  const port = memory([note("a", { body: "旧的" })]);
  port.broken = true;
  await mount(port);
  const anchor = sheetAnchor({ page: 3, x: 0.5, y: 0.5 }, "source", null);
  await act(async () => live.state.startDraft(anchor));
  assert.equal(document.activeElement, field());
  // 触屏上补的 mousedown 落在便签的留白上：不能失焦。
  const press = new dom.window.MouseEvent("mousedown", { bubbles: true, cancelable: true });
  field().parentElement.dispatchEvent(press);
  assert.equal(press.defaultPrevented, true);
  await act(async () => type(dom, field(), "记一句"));
  await act(async () => field().blur());
  assert.equal(field().value, "记一句");
  assert.match(document.querySelector("[role='alert']").textContent, /断网了/);
  port.broken = false;
  await live.show([5, 5]);
  assert.deepEqual(port.sent.map(([what]) => what), ["create", "create"]);
  assert.equal(field(), null);
  assert.equal(live.state.notes.length, 2);
  assert.equal(live.pushed.length, 1, "能撤销");

  await live.show([3, 3]);
  await act(async () => live.state.startDraft(anchor));
  await act(async () => field().blur());
  assert.equal(field(), null);
  assert.equal(port.sent.length, 2, "没写字的不存");

  await act(async () => live.state.setOpen({ id: "a", editing: true }));
  assert.equal(field().value, "旧的");
  await act(async () => type(dom, field(), " "));
  await act(async () => field().dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
  assert.deepEqual(port.sent.at(-1), ["remove", "a"]);
}));

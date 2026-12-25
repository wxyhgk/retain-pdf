/** 「书本」旁边的书桌（2026-12-25 用户：「然后工具放到书桌上，和平时看书一样」「还能自己改变位置」「还有开灯，关灯的按钮」）：
 *  手里拿的是桌上哪一样、词从哪断、屏幕上的点怎么换到平铺的书页上；笔只摆一处；模型只在打开书本时下载。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

import { INK_TOOLS, heldOf, pickTool } from "../../../packages/reader/src/components/react-pdf/InkTools.tsx";
import { isOver, watchBarGround } from "../../../packages/reader/src/book/bar-ground.ts";
import { before, wordRange } from "../../../packages/reader/src/book/book-text.ts";
import { middleDrag } from "../../../packages/reader/src/pdf/middle-drag.ts";
import { pagePointOf, pageSurfaceOf, registerPageSurface } from "../../../packages/reader/src/pdf/page-surface.ts";
import { inkCss } from "../../../packages/reader/src/hooks/use-reader-ink.ts";

const read = (path) => readFileSync(new URL(`../../../packages/reader/${path}`, import.meta.url), "utf8");

test("手里是桌上的哪一样：每种颜色的钢笔各是一支，桌上没有的黄钢笔按红的算", () => {
  assert.equal(heldOf(null), null);
  assert.equal(heldOf({ tool: null, color: "danger" }), null);
  for (const color of ["danger", "accent", "ok"]) assert.equal(heldOf({ tool: "pen", color }), color);
  assert.equal(heldOf({ tool: "pen", color: "gold" }), "danger");
  for (const tool of ["pencil", "highlighter", "eraser"]) assert.equal(heldOf({ tool, color: "ok" }), tool);
});

test("铅笔只有石墨灰，别的笔跟皮肤的颜色", () => {
  assert.equal(inkCss({ tool: "pen", color: "ok" }), "var(--ok)");
  assert.doesNotMatch(inkCss({ tool: "pencil", color: "ok" }), /var/);
});

test("按住一个词选上它：英文整个词，中文按词断，空白处不选东西", () => {
  assert.deepEqual(wordRange("graph neural network", 8), [6, 12]);
  const [from, to] = wordRange("消息传递神经网络", 0);
  assert.ok(from === 0 && to >= 1 && to < 8);
  const [a, b] = wordRange("a b", 1);
  assert.equal(a, b);
});

test("两个字缝谁在前：同一段比位置，不同段比先后", () => {
  const dom = new JSDOM("<p id=a>甲乙</p><p id=b>丙丁</p>");
  globalThis.Node = dom.window.Node;
  try {
    const [a, b] = ["a", "b"].map((id) => dom.window.document.getElementById(id).firstChild);
    assert.equal(before({ node: a, offset: 1 }, { node: a, offset: 2 }), true);
    assert.equal(before({ node: a, offset: 2 }, { node: a, offset: 1 }), false);
    assert.equal(before({ node: a, offset: 2 }, { node: b, offset: 0 }), true);
    assert.equal(before({ node: b, offset: 0 }, { node: a, offset: 2 }), false);
  } finally {
    delete globalThis.Node;
  }
});

test("点在书本画布上的换成平铺的书页上的同一处；没登记的地方、取消登记以后照原样", () => {
  const dom = new JSDOM('<div id="book"><canvas id="canvas"></canvas><i id="slot"></i></div><p id="else"></p>');
  const $ = (id) => dom.window.document.getElementById(id);
  globalThis.Element = dom.window.Element;
  try {
    const drop = registerPageSurface($("book"), {
      flatten: (x, y) => (x < 100 ? { target: $("slot"), clientX: x - 20000, clientY: y } : null),
      project: (rect) => rect,
    });
    assert.deepEqual(pagePointOf({ target: $("canvas"), clientX: 50, clientY: 6 }), { target: $("slot"), clientX: -19950, clientY: 6 });
    assert.deepEqual(pagePointOf({ target: $("canvas"), clientX: 500, clientY: 6 }), { target: $("canvas"), clientX: 500, clientY: 6 });
    assert.deepEqual(pagePointOf({ target: $("else"), clientX: 50, clientY: 6 }), { target: $("else"), clientX: 50, clientY: 6 });
    drop();
    assert.equal(pageSurfaceOf($("canvas")), null);
  } finally {
    delete globalThis.Element;
  }
});

test("笔只摆一处：书桌上有就不在底栏再摆一排，底栏的台灯按钮也只在没有书桌时出", () => {
  const tray = read("src/book/BookTray.tsx");
  assert.match(tray, /\{desk \? null : <InkToolRow /);
  assert.match(tray, /\{desk \? null : \([\s\S]*?aria-label="台灯"/);
});

test("上下滚动页面的画笔菜单和书桌是同一套笔：每种颜色一支，点手里那支是放回去，不另外选颜色", () => {
  assert.deepEqual(INK_TOOLS.map(({ key }) => key), ["danger", "accent", "ok", "pencil", "highlighter", "eraser"]);
  const did = [];
  const ink = (tool, color) => ({ tool, color, setTool: (next) => did.push(["tool", next]), setColor: (next) => did.push(["color", next]) });
  pickTool(ink(null, "danger"), "ok");
  pickTool(ink("pen", "ok"), "ok");
  pickTool(ink("pen", "ok"), "eraser");
  pickTool(ink("eraser", "ok"), null);
  assert.deepEqual(did, [["color", "ok"], ["tool", "pen"], ["tool", null], ["tool", "eraser"], ["tool", null]]);
  const palette = read("src/components/react-pdf/ReaderInkPalette.tsx");
  assert.match(palette, /<InkToolRow ink=\{ink\}/);
  assert.doesNotMatch(palette, /INK_COLORS/);
});

test("放大、移动的是书，书桌用自己那台不动的相机画在上面一层", () => {
  const desk = read("src/book/desk.ts");
  assert.match(desk, /renderer\.render\(this\.scene, this\.camera\);/);
  assert.match(desk, /camera\.position\.copy\(app\.cameraBase\);/);
  assert.match(read("src/book/book-stage.ts"), /renderer\.render\(scene, camera\);\s*this\.desk\.draw\(\);/);
});

test("书桌的模型只在打开书本时下载", () => {
  for (const file of ["src/book/BookDesk.tsx", "src/book/BookTray.tsx", "src/components/react-pdf/InkTools.tsx"]) {
    assert.doesNotMatch(read(file), /^import (?!type\b)[^;]*from "(three|[^"]*\/desk\.js|[^"]*desk-things[^"]*|[^"]*tool-pictures[^"]*|[^"]*folio\/[^"]*)"/m, file);
  }
});

test("浮着的栏压着书页或桌上的东西才垫底，挨着不算（用户：「很多按钮还是我们自己的白色的」）", () => {
  const book = [[200, 100], [800, 100], [850, 600], [150, 600]];
  const bar = (left, top, right, bottom) => ({ left, top, right, bottom });
  assert.equal(isOver(bar(300, 620, 500, 660), book, []), false);
  assert.equal(isOver(bar(300, 580, 500, 620), book, []), true);
  assert.equal(isOver(bar(160, 110, 190, 140), book, []), false, "书的上边窄，斜边外面是桌面");
  assert.equal(isOver(bar(0, 0, 1000, 700), book, []), true, "书整个在里面");
  const cup = bar(900, 100, 980, 300);
  assert.equal(isOver(bar(940, 295, 975, 480), book, [cup]), false);
  assert.equal(isOver(bar(940, 250, 975, 480), book, [cup]), true);
});

test("合上书，栏上的标记都拿掉", async () => {
  const dom = new JSDOM('<div id="stage"><div class="reader-corner-menu"></div><canvas></canvas></div>');
  const stage = dom.window.document.getElementById("stage");
  const rail = stage.firstElementChild;
  rail.getBoundingClientRect = () => ({ left: 10, top: 10, right: 40, bottom: 100 });
  const bars = watchBarGround(stage, stage.querySelector("canvas"), () => ({ book: [[0, 0], [500, 0], [500, 500], [0, 500]], things: [] }));
  bars.check();
  await new Promise((done) => setTimeout(done, 200));
  assert.equal(rail.hasAttribute("data-over"), true);
  bars.stop();
  assert.equal(rail.hasAttribute("data-over"), false);
});

test("按住中键拖着页面走：不落到笔上，左键照旧，只按一下不算（用户：「使用鼠标中键可以移动书籍」）", () => {
  const dom = new JSDOM('<div id="book"><canvas></canvas></div>');
  const host = dom.window.document.getElementById("book");
  const canvas = host.firstElementChild;
  let captured = 0;
  host.setPointerCapture = () => { captured += 1; };
  const moves = [];
  const seen = [];
  let able = true;
  for (const type of ["pointerdown", "pointermove", "pointerup"]) canvas.addEventListener(type, () => seen.push(type));
  const fire = (type, button, x, y, buttons = 4) => {
    const event = new dom.window.MouseEvent(type, { bubbles: true, cancelable: true, button, buttons, clientX: x, clientY: y });
    event.pointerId = 1;
    canvas.dispatchEvent(event);
    return event;
  };
  const stop = middleDrag(host, () => (able ? { move: (dx, dy) => moves.push([dx, dy]), cursor: "grabbing" } : null));

  fire("pointerdown", 0, 10, 10, 1); fire("pointermove", -1, 20, 20, 1); fire("pointerup", 0, 20, 20, 0);
  assert.deepEqual([moves, seen], [[], ["pointerdown", "pointermove", "pointerup"]]);

  seen.length = 0;
  fire("pointerdown", 1, 10, 10); fire("pointermove", -1, 11, 10); fire("pointerup", 1, 11, 10, 0);
  assert.deepEqual([moves, captured], [[], 0], "没拖：链接照旧能用中键开新标签");

  fire("pointerdown", 1, 10, 10); fire("pointermove", -1, 40, 5);
  assert.equal(host.style.cursor, "grabbing");
  fire("pointerup", 1, 40, 5, 0); fire("pointermove", -1, 90, 90, 0);
  assert.deepEqual([moves, host.style.cursor], [[[30, -5]], ""]);
  assert.deepEqual(seen, ["pointermove"], "松开以后鼠标又归笔");

  fire("pointerdown", 1, 10, 10); fire("pointermove", -1, 60, 60, 0); fire("pointermove", -1, 80, 80);
  assert.equal(moves.length, 1, "在窗口外松的手，回来不再跟着走");

  assert.equal(fire("mousedown", 1, 0, 0).defaultPrevented, true);
  assert.equal(fire("mousedown", 0, 0, 0).defaultPrevented, false);
  able = false;
  fire("pointerdown", 1, 10, 10); fire("pointermove", -1, 40, 5);
  assert.equal(moves.length, 1);
  stop();
});

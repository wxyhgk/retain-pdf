/** 「书本」一次看一页（2026-12-26 用户：「真书部分，最好能搞成单页的……交互逻辑也得改一下」）：翻过去的淡掉、放大先滚后翻、键、记住放多大、摊开两页照旧。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";

import { bookKey } from "../../../packages/reader/src/book/book-keys.ts";
import { fadeAt, installOnePage, WheelPast } from "../../../packages/reader/src/book/one-page.ts";
import { loadReaderViewState, saveReaderViewState } from "../../../packages/reader/src/shared/state/reader-view-state.ts";

const read = (path) => readFileSync(new URL(`../../../packages/reader/${path}`, import.meta.url), "utf8");

/** 只装单页那几条的假书：原来的方法都记一笔「原来的」。 */
function fakeBook(single, over = {}) {
  const names = ["spreadPages", "spreadWith", "sideWith", "leafWith", "sidesOf", "pageHere", "bookLocalBox", "measureView", "pageAt", "layStacks", "clampPan", "arrive", "toggleZoomAt", "besideText", "turnAt", "inMargin", "tap", "hitEdge", "startDrag", "mouseHover", "wheel"];
  class Book {}
  for (const name of names) Book.prototype[name] = () => "原来的";
  installOnePage(Book.prototype);
  const turned = [];
  return Object.assign(new Book(), { single, s: 9, d: { pages: 34, leaves: single ? 34 : 18, from: 1, Wp: 16 }, halfWidth: 16.4, phase: "reading", zoomed: false, turned, turn: (dir) => turned.push(dir), ...over });
}

test("一页一张、都在右手边；摊开两页时照走 Folio 原来的", () => {
  const one = fakeBook(true);
  assert.deepEqual(one.spreadPages(), { left: null, right: 10 });
  assert.deepEqual(one.spreadPages(34), { left: null, right: null });
  for (const page of [1, 10, 34]) {
    assert.equal(one.spreadPages(one.spreadWith(page)).right, page);
    assert.equal(one.sideWith(page), 1);
    assert.deepEqual(one.sidesOf(one.leafWith(page)), [page, null]);
  }
  assert.equal(one.turns, 33, "最后一页留在眼前");
  assert.ok(one.mid > 7 && one.mid < 9, "桌上的东西绕着眼前这一页摆");
  const two = fakeBook(false);
  assert.equal(two.spreadPages(), "原来的");
  assert.equal(two.wheel({}), "原来的");
  assert.deepEqual([two.turns, two.mid, two.span], [18, 0, 16.4]);
});

test("翻过书脊才淡，落到左边之前就看不见了", () => {
  assert.equal(fadeAt(0), 1);
  assert.equal(fadeAt(0.5), 1);
  assert.ok(fadeAt(0.7) < 1 && fadeAt(0.7) > 0);
  assert.equal(fadeAt(0.95), 0);
});

test("点正文不翻，点页边、书外面才翻；手指的页边宽一些", () => {
  const at = (x, touching = false) => fakeBook(true, {
    touching,
    app: { width: 1440 },
    zoomTarget: 1,
    pageAt: () => ({ w: 600 }),
    bookPoint: () => (x === null ? null : { x: x * 16 }),
  }).turnAt(0, 0);
  assert.equal(at(0.5), 0);
  assert.equal(at(0.8), 0);
  assert.equal(at(0.95), 1);
  assert.equal(at(0.05), -1);
  assert.equal(at(1.6), 1, "书右边的桌面");
  assert.equal(at(-0.6), -1, "书左边的桌面");
  assert.equal(at(0.82, true), 1);
});

test("放大着滚轮先滚到页底；同一下的惯性不翻页，停一停再滚才翻，翻完剩下的惯性也不算", () => {
  const past = new WheelPast();
  let now = 0;
  const flick = (count, delta, moves) => {
    const out = [];
    now += 400;
    for (let i = 0; i < count; i += 1) {
      now += 16;
      if (past.ignore(now)) out.push("不理");
      else if (i < moves) past.moved();
      else out.push(past.push(delta));
    }
    return out;
  };
  assert.deepEqual(flick(20, 20, 10), Array(10).fill(0), "滚到底以后的惯性不翻");
  const again = flick(12, 20, 0);
  assert.equal(again.filter((v) => v === 1).length, 1, "再来一下就翻，只翻一页");
  assert.equal(again.at(-1), "不理");
  assert.equal(flick(6, -20, 0).filter((v) => v === -1).length, 1, "往回一样");
});

test("← → 一定翻页；↓ ↑、PgDn PgUp、空格放大着先往下看，到头了才翻", () => {
  const press = (key, more = {}) => bookKey({ key, shiftKey: false, metaKey: false, ctrlKey: false, altKey: false, ...more });
  assert.deepEqual(press("ArrowRight"), { dir: 1, turn: true, far: false });
  assert.deepEqual(press("ArrowUp"), { dir: -1, turn: false, far: false });
  assert.deepEqual(press(" "), { dir: 1, turn: false, far: true });
  assert.equal(press(" ", { shiftKey: true }).dir, -1);
  assert.equal(press("ArrowRight", { altKey: true }), null, "Alt+← → 是回到跳之前");
  assert.equal(press("End"), null);

  const whole = fakeBook(true);
  whole.readOn(1, true);
  assert.deepEqual(whole.turned, [1], "整页都看得见：直接翻");
  const book = fakeBook(true, { zoomed: true, zoomTarget: 1.6, panTarget: { y: 0 }, worldPerPx: () => 0.01, app: { height: 900, room: { top: 50, bottom: 50 }, invalidate() {} } });
  book.clampPan = () => { book.panTarget.y = Math.max(-10, book.panTarget.y); };
  book.readOn(1, true);
  book.readOn(1, true);
  assert.deepEqual([book.panTarget.y, book.turned], [-10, []]);
  book.readOn(1, true);
  assert.deepEqual(book.turned, [1]);
});

test("书侧面那一叠：左边什么也没有；指着最后一张不算能翻过去的", async () => {
  const { pageEdgeAt } = await import("../../../packages/reader/src/book/page-edge.ts");
  const THREE = await import("../../../../node_modules/three/build/three.module.js");
  const { BlockShape } = await import("../../../packages/reader/src/book/folio/block.js");
  const d = { Wp: 16, Hp: 22, tp: 4, rd: 0.3, leaves: 300, pages: 300, from: 1 };
  const shape = new BlockShape(d);
  shape.solve(0, d.tp / 2, 1);
  const camera = new THREE.PerspectiveCamera(18, 1440 / 900, 1, 1200);
  camera.position.z = 90;
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const stage = { single: true, phase: "reading", flying: false, s: 150, d, app: { camera, width: 1440, height: 900 }, model: { shape, group: { matrixWorld: new THREE.Matrix4() } }, spreadPages: (n) => ({ left: null, right: n + 1 }) };
  const pages = [...Array(1440).keys()].map((x) => [x, pageEdgeAt(stage, x, 450, 5)?.page]).filter(([, page]) => page);
  assert.ok(pages.length > 5 && pages.every(([x, page]) => x > 720 && page > 151 && page <= 300), JSON.stringify(pages));
});

test("放多大按书记住：整页（1）不存，乱写的值丢掉", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const kept = (bookZoom) => {
    saveReaderViewState("书", { bookZoom }, storage);
    return loadReaderViewState("书", storage).bookZoom;
  };
  assert.deepEqual([1.65, 1, 9, "大"].map(kept), [1.65, undefined, 4, undefined]);
});

test("单页翻一页就叫底下跟一页（摊开两页时 2–3 是一行，不用跟）；合着时报的大小不记", async () => {
  const dom = new JSDOM("<!doctype html><div id='root'></div>", { url: "http://localhost/" });
  const keys = ["window", "document", "localStorage", "HTMLElement", "Element", "Node", "Event"];
  const previous = Object.fromEntries(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const { createElement, act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { useReaderBook } = await import("../../../packages/reader/src/book/use-reader-book.ts");
    const below = [];
    const goToPage = (page) => below.push(page);
    const documents = { source: {}, translated: null };
    const handle = { current: null };
    const loadTranslatedPdf = async () => null;
    let book;
    function Probe({ single }) {
      book = useReaderBook({ documentId: "", jobTitle: "", persistenceKey: "one", available: true, single, pane: "source", documents, loadTranslatedPdf, currentPage: 2, goToPage, handle });
      return null;
    }
    const root = createRoot(document.getElementById("root"));
    const render = (single) => act(async () => root.render(createElement(Probe, { single })));
    const wait = (ms) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
    await render(false);
    await act(async () => book.setOn(true));
    await act(async () => book.onPage(3, 3));
    await wait(400);
    assert.deepEqual(below, []);
    await act(async () => book.onPage(2, 3));
    await render(true);
    await act(async () => book.onPage(3, 3));
    await wait(400);
    assert.deepEqual(below, [3]);
    await act(async () => book.onZoom(1.65));
    await act(async () => book.onShut(true));
    await act(async () => book.onZoom(1));
    assert.equal(book.keptZoom.current, 1.65);
    await wait(450);
    assert.equal(loadReaderViewState("one").bookZoom, 1.65);
    await act(async () => root.unmount());
  } finally {
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    for (const [key, value] of Object.entries(previous)) value ? Object.defineProperty(globalThis, key, value) : delete globalThis[key];
    dom.window.close();
  }
});

test("不多一个开关：底栏「双页」管书是摊开两页还是只看一页，换的时候书不重开", () => {
  assert.match(read("src/ReaderAppReactPdf.tsx"), /single: c\.spread === "off",/);
  assert.match(read("src/components/react-pdf/ReaderDisplayTools.tsx"), /if \(book\) return spread\.on \? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）";/);
  assert.match(read("src/book/ReaderBookView.tsx"), /\.setSingle\(/);
  assert.match(read("src/book/book-stage.ts"), /installOnePage\(BookStage\.prototype\);\s*$/);
});

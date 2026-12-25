/** 「书本」（2026-12-25 用户：「同意，先做「书本」和翻页的原型」）：按书记住、按需下载、开关和缩放键接到书上。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { existsSync, readFileSync } from "node:fs";

import { loadReaderViewState, saveReaderViewState } from "../../../packages/reader/src/shared/state/reader-view-state.ts";

const read = (path) => readFileSync(new URL(`../../../packages/reader/${path}`, import.meta.url), "utf8");

test("按书记住开没开；关了、旧存档、乱写的值都当关，不冲掉别的", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  saveReaderViewState("doc:book", { spread: "cover" }, storage);
  assert.equal(loadReaderViewState("doc:book", storage).book, undefined);
  saveReaderViewState("doc:book", { book: true }, storage);
  assert.equal(loadReaderViewState("doc:book", storage).book, true);
  assert.equal(loadReaderViewState("doc:book", storage).spread, "cover");
  assert.equal(loadReaderViewState("doc:other", storage), null);
  saveReaderViewState("doc:book", { book: false }, storage);
  assert.equal(loadReaderViewState("doc:book", storage).book, undefined);
  saveReaderViewState("doc:book", { book: "yes" }, storage);
  assert.equal(loadReaderViewState("doc:book", storage).book, undefined);
});

test("三维那部分只在打开书本时下载：页面里没有一处直接 import three 或 book-stage", () => {
  assert.match(read("src/book/ReaderBookView.tsx"), /import\("\.\/book-stage\.js"\)/);
  for (const file of ["src/book/ReaderBookView.tsx", "src/book/use-reader-book.ts", "src/ReaderAppReactPdf.tsx"]) {
    assert.doesNotMatch(read(file), /^import (?!type\b)[^;]*from "(three|[^"]*book-stage[^"]*|[^"]*folio\/[^"]*)"/m, file);
  }
});

test("开关在底栏、对照时变灰；开着时缩放键和翻页键动的是书", () => {
  const display = read("src/components/react-pdf/ReaderDisplayTools.tsx");
  assert.match(display, /reader-react-hud-book"[\s\S]*?disabled=\{!props\.book\.available\}/);
  const app = read("src/ReaderAppReactPdf.tsx");
  assert.match(app, /zoomBook: book\.on \? bookHandle : undefined,/);
  assert.match(app, /bookHandle\.current\?\.goToPage\(page\);/);
  assert.match(read("src/hooks/use-reader-keyboard.ts"), /if \(zoomBook && binding\.action\.startsWith\("zoom-"\)\)/);
});

test("从 Folio 搬来的目录写明来源提交和改动", () => {
  const readme = read("src/book/folio/README.md");
  assert.match(readme, /a158af032972846b8e803809348fd7e8ce88d636/);
  // 标着「没搬」的是上游的文件名，本来就不在这儿。
  for (const [, name] of readme.matchAll(/`([a-z0-9-]+\.js)`(?!（没搬）)/g)) {
    assert.ok(existsSync(new URL(`../../../packages/reader/src/book/folio/${name}`, import.meta.url)), name);
  }
});

test("书比「回到上次读到的地方」先画好：刚摊开报的第 1 页不把底下拽回去，书跟着翻过去；真翻了底下才跟", async () => {
  const dom = new JSDOM("<!doctype html><div id='root'></div>", { url: "http://localhost/" });
  const keys = ["window", "document", "localStorage", "HTMLElement", "Element", "Node", "Event", "KeyboardEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const { createElement, act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { useReaderBook } = await import("../../../packages/reader/src/book/use-reader-book.ts");
    const below = [];
    const above = [];
    const handle = { current: null };
    const goToPage = (page) => below.push(page);
    const documents = { source: {}, translated: null };
    const loadTranslatedPdf = async () => null;
    let book;
    function Probe({ currentPage }) {
      book = useReaderBook({ persistenceKey: "race", available: true, pane: "source", documents, loadTranslatedPdf, currentPage, goToPage, handle });
      return null;
    }
    const root = createRoot(document.getElementById("root"));
    const at = (currentPage) => act(async () => root.render(createElement(Probe, { currentPage })));
    const wait = (ms) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));
    await at(1);
    await act(async () => book.setOn(true));
    handle.current = { goToPage: (page) => above.push(page) };
    await act(async () => book.onPage(1, 1));
    await at(10);
    await wait(450);
    assert.deepEqual([below, above], [[], [10]]);
    await act(async () => book.onPage(10, 11));
    await act(async () => book.onPage(12, 13));
    await wait(450);
    assert.deepEqual(below, [12]);
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) value ? Object.defineProperty(globalThis, key, value) : delete globalThis[key];
    dom.window.close();
  }
});

test("纸按书记住；没见过的名字当没选过；和书开没开互不相干", async () => {
  const { DEFAULT_BOOK_PAPER, READER_BOOK_PAPERS } = await import("../../../packages/reader/src/shared/state/reader-book-paper.ts");
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  assert.deepEqual(READER_BOOK_PAPERS.map(({ label }) => label), ["米白", "亮白", "仿古", "铜版"]);
  assert.equal(DEFAULT_BOOK_PAPER, "wove");
  saveReaderViewState("doc:paper", { book: true, bookPaper: "antique" }, storage);
  assert.equal(loadReaderViewState("doc:paper", storage).bookPaper, "antique");
  saveReaderViewState("doc:paper", { book: false }, storage);
  assert.equal(loadReaderViewState("doc:paper", storage).bookPaper, "antique");
  saveReaderViewState("doc:paper", { bookPaper: "papyrus" }, storage);
  assert.equal(loadReaderViewState("doc:paper", storage).bookPaper, undefined);
});

test("米白之外的纸选了才下载；四种纸 Folio 那边都有", async () => {
  const { READER_BOOK_PAPERS } = await import("../../../packages/reader/src/shared/state/reader-book-paper.ts");
  const assets = read("src/book/folio/assets.js");
  const papers = read("src/book/folio/paper.js");
  for (const { key } of READER_BOOK_PAPERS) {
    assert.match(papers, new RegExp(`^\\s*${key}: `, "m"), key);
    assert.ok(existsSync(new URL(`../../../packages/reader/src/book/folio/assets/${key}.webp`, import.meta.url)), key);
    if (key === "wove") continue;
    assert.doesNotMatch(assets, new RegExp(`^import .*${key}\\.webp`, "m"), key);
    assert.ok(assets.includes(`() => import('./assets/${key}.webp')`), key);
  }
});

test("选纸和光的小面板：点了马上换、面板还开着；Esc 只收面板，点别处也收", async () => {
  const dom = new JSDOM("<!doctype html><div id='root'></div><p id='else'></p>", { url: "http://localhost/" });
  const keys = ["window", "document", "HTMLElement", "Element", "Node", "Event", "KeyboardEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const { createElement, act, useState } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { BookPaper } = await import("../../../packages/reader/src/book/BookPaper.tsx");
    const picked = [];
    function Probe() {
      const [paper, setPaper] = useState("wove");
      const [light, setLight] = useState({ lamp: "desk", window: "rain", lit: false });
      return createElement(BookPaper, {
        paper, onPaper: (next) => { picked.push(next); setPaper(next); },
        light, lit: light.lit, onLight: (next) => { picked.push(next); setLight({ ...light, ...next, lit: Boolean(next.lamp) || light.lit }); },
      });
    }
    const root = createRoot(document.getElementById("root"));
    await act(async () => root.render(createElement(Probe)));
    const button = document.querySelector('[aria-label="纸"]');
    const panel = () => document.querySelector(".reader-book-paper-panel");
    const click = (node) => act(async () => node.click());
    assert.equal(panel(), null);
    await click(button);
    await click(document.querySelector('[data-segment-value="coated"]'));
    assert.deepEqual(picked, ["coated"]);
    assert.equal(document.querySelector('[data-segment-value="coated"]').getAttribute("aria-checked"), "true");
    // 灯灭着：三样都没选中，按 Tab 照样进得来；点哪样就点着哪样。台灯亮着是夜里，窗外算「平常」。
    const chosen = (group) => document.querySelector(`[aria-label="${group}"] [aria-checked="true"]`)?.textContent ?? null;
    assert.deepEqual([chosen("窗外"), chosen("灯")], ["雨窗", null]);
    assert.equal(document.querySelectorAll('[aria-label="灯"] [tabindex="0"]').length, 1);
    await click(document.querySelector('[data-segment-value="desk"]'));
    assert.deepEqual([chosen("窗外"), chosen("灯")], ["平常", "台灯"]);
    await click(document.querySelector('[data-segment-value="candle"]'));
    assert.deepEqual([chosen("窗外"), chosen("灯")], ["雨窗", "蜡烛"]);
    await click(document.querySelector('[data-segment-value="sun"]'));
    assert.deepEqual(picked.slice(1), [{ lamp: "desk" }, { lamp: "candle" }, { window: "sun" }]);
    let leaked = 0;
    dom.window.addEventListener("keydown", () => { leaked += 1; });
    await act(async () => document.body.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));
    assert.deepEqual([panel(), leaked], [null, 0]);
    await click(button);
    assert.ok(panel());
    await act(async () => document.getElementById("else").dispatchEvent(new dom.window.Event("pointerdown", { bubbles: true })));
    assert.equal(panel(), null);
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) value ? Object.defineProperty(globalThis, key, value) : delete globalThis[key];
    dom.window.close();
  }
});

test("铜版纸的反光：只有铜版开，底色认得出发黄的扫描件，满版照片、深色封面不当成纸", async () => {
  const papers = read("src/book/folio/paper.js");
  assert.deepEqual([...papers.matchAll(/^\s*(\w+): \{ label: .*\bshine: 1\b/gm)].map(([, name]) => name), ["coated"]);
  assert.match(read("src/book/folio/bookmats.js"), /if \(shineK > 0\.0\) \{/);
  const { groundFrom, WHITE } = await import("../../../packages/reader/src/book/page-ground.ts");
  const W = 48;
  const H = 64;
  const page = (at) => Array.from({ length: W * H }, (_, i) => [...at(i % W, Math.floor(i / W)), 255]).flat();
  const near = (got, want) => got.forEach((v, i) => assert.ok(Math.abs(v - want[i]) < 0.02, `${got} ≠ ${want}`));
  near(groundFrom(page(() => [255, 255, 255]), W, H), WHITE);
  // 黄底、中间是字和图、最外面一格是扫描的黑边。
  const scan = page((x, y) => (x === 0 ? [20, 20, 20] : x > 8 && x < 40 && y > 8 && y < 56 ? [60, 70, 60] : [214, 192, 146]));
  near(groundFrom(scan, W, H), [0.672, 0.527, 0.287]);
  // 上面天、下面山的满版照片：页边什么颜色都有。
  assert.deepEqual(groundFrom(page((x, y) => (y < 26 ? [90, 130 + y, 210] : [40, 80, 30 + (x % 9)])), W, H), WHITE);
  assert.deepEqual(groundFrom(page(() => [24, 26, 40]), W, H), WHITE);
  assert.deepEqual(groundFrom([], 0, 0), WHITE);
});

test("书侧面那一叠书页：从上到下页码一路往后（左边往前），指在书页上、书正翻着、书太薄都不算", async () => {
  const THREE = await import("../../../../node_modules/three/build/three.module.js");
  const { BlockShape } = await import("../../../packages/reader/src/book/folio/block.js");
  const { pagesAt } = await import("../../../packages/reader/src/book/folio/leaves.js");
  const { pageEdgeAt } = await import("../../../packages/reader/src/book/page-edge.ts");
  const d = { Wp: 16, Hp: 22, tp: 4, rd: 0.3, leaves: 300, pages: 600, from: 1 };
  const at = (s) => {
    const shape = new BlockShape(d);
    shape.solve((d.tp * s) / d.leaves, d.tp * (1 - s / d.leaves), 1);
    const camera = new THREE.PerspectiveCamera(18, 1440 / 900, 1, 1200);
    camera.position.z = 90;
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    return { phase: "reading", flying: false, s, d, app: { camera, width: 1440, height: 900 }, model: { shape, group: { matrixWorld: new THREE.Matrix4() } }, spreadPages: (n) => pagesAt(1, d.pages, n) };
  };
  const stage = at(150);
  const seen = [];
  for (let x = 0; x < 1440; x += 1) {
    const edge = pageEdgeAt(stage, x, 450, 5);
    if (edge) seen.push([x, edge.page, edge.to]);
  }
  const left = seen.filter(([x]) => x < 720);
  const right = seen.filter(([x]) => x > 720);
  assert.ok(left.length > 5 && right.length > 5);
  const pages = (list) => list.map(([, page]) => page);
  // 眼前是 300–301：右边往外越来越往后，左边往外越来越往前，两头够得着最后和最前。
  assert.deepEqual(pages(right), [...pages(right)].sort((a, b) => a - b));
  assert.deepEqual(pages(left), [...pages(left)].sort((a, b) => a - b));
  assert.ok(right[0][1] > 301 && right.at(-1)[1] > 560, `${right}`);
  assert.ok(left.at(-1)[1] < 300 && left[0][1] < 40, `${left}`);
  assert.equal(pageEdgeAt(stage, 1000, 450, 5), null);
  assert.equal(pageEdgeAt({ ...stage, flying: true }, right[2][0], 450, 5), null);
  assert.equal(pageEdgeAt({ ...stage, phase: "shut" }, right[2][0], 450, 5), null);
  // 只剩一两张：露出来的太窄，鼠标按不准。
  assert.equal([...Array(1440).keys()].some((x) => x > 720 && pageEdgeAt(at(299), x, 450, 5)), false);
});

test("书签：挨着的两页错开放，不会叠在一起；第几页夹在哪一张的哪一面", async () => {
  const { flagOf } = await import("../../../packages/reader/src/book/book-flag.ts");
  const wide = Number(/FLAG = \{ W: ([\d.]+)/.exec(readFileSync(new URL("../../../packages/reader/src/book/folio/markers.js", import.meta.url), "utf8"))[1]);
  for (let page = 1; page < 300; page += 1) {
    const [a, b] = [flagOf(page, 0, true), flagOf(page + 1, 0, false)];
    assert.ok(a.u >= 0.3 && a.u <= 0.88);
    assert.ok(Math.abs(a.u - b.u) * 16 > wide, `第 ${page}、${page + 1} 页的书签叠着`);
  }
});

test("书本摊开两页时，底栏的书签管眼前两页：右边那页夹着也算，再点去掉的是它", async () => {
  const dom = new JSDOM("<!doctype html><div id='root'></div>", { url: "http://127.0.0.1/" });
  const saved = {};
  for (const name of ["window", "document", "localStorage", "HTMLElement"]) {
    saved[name] = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: name === "window" ? dom.window : dom.window[name] });
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const { createElement, act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { ReaderBookmarkControl } = await import("../../../packages/reader/src/components/react-pdf/ReaderBookmarkControl.tsx");
    const { readReaderBookmarks, toggleReaderBookmark } = await import("../../../packages/reader/src/shared/state/reader-bookmarks.ts");
    toggleReaderBookmark("书", 11);
    const root = createRoot(dom.window.document.getElementById("root"));
    await act(async () => root.render(createElement(ReaderBookmarkControl, { scope: "书", currentPage: 10, pageTo: 11, numPages: 34 })));
    const button = dom.window.document.querySelector("button");
    assert.equal(button.getAttribute("aria-pressed"), "true");
    await act(async () => button.click());
    assert.deepEqual(readReaderBookmarks("书"), []);
    await act(async () => button.click());
    assert.deepEqual(readReaderBookmarks("书").map(({ page }) => page), [10]);
    await act(async () => root.unmount());
  } finally {
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    for (const [name, value] of Object.entries(saved)) value ? Object.defineProperty(globalThis, name, value) : delete globalThis[name];
  }
});

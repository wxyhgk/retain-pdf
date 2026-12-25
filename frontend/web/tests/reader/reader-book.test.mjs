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
  const hud = read("src/components/react-pdf/ReaderZoomHud.tsx");
  assert.match(hud, /reader-react-hud-book"[\s\S]*?disabled=\{!props\.book\.available\}/);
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

test("选纸的小面板：点了马上换、面板还开着；Esc 只收面板，点别处也收", async () => {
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
      return createElement(BookPaper, { paper, onPaper: (next) => { picked.push(next); setPaper(next); } });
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

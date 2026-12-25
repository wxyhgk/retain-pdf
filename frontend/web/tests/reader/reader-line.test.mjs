/** 书页区的工具怎么摆（2026-12-25「学者版」）：上下滚的书页在四个角上（ReaderCorners），左边空白里写目录（ReaderContents）；
 * 手机是底下一条线（ReaderLine）；「书本」照旧是几颗胶囊。
 * 守四样：什么时候用哪一种；书页占满时底下什么时候露着；按住页码拖出来的尺子取哪一页；哪一种都不丢功能、也不摆两份。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { act, createElement } from "react";

import { splitSection } from "../../../packages/reader/src/components/react-pdf/ReaderContents.tsx";
import { ReaderCorners } from "../../../packages/reader/src/components/react-pdf/ReaderCorners.tsx";
import { isInLineZone, LINE_AT_START, LINE_FLASH_MS, LINE_HIDE_DELAY_MS, nextLine } from "../../../packages/reader/src/components/react-pdf/use-line-reveal.ts";
import { rulerLabels, rulerPage, rulerStep, rulerX } from "../../../packages/reader/src/components/react-pdf/ruler-scale.ts";
import { nextView, ReaderLine } from "../../../packages/reader/src/components/react-pdf/ReaderLine.tsx";
import { stageForm } from "../../../packages/reader/src/components/react-pdf/use-stage-room.ts";
import { ReaderPendingEditsPill } from "../../../packages/reader/src/components/react-pdf/ReaderPendingEditsPill.tsx";
import { ReaderProvider } from "../../../packages/reader/src/components/react-pdf/reader-context.tsx";
import { createContributionStore, ReaderExtensionsProvider } from "../../../packages/reader/src/extensions/registry.tsx";
import { installReaderDom } from "../helpers/dom.mjs";

const read = (path) => readFileSync(new URL(`../../../packages/reader/${path}`, import.meta.url), "utf8");
const sheet = (name) => read(`styles/${name}`).replace(/\/\*[\s\S]*?\*\//g, "");
const css = sheet("line.css");
const corners = sheet("corners.css");

/** 从刚打开起，一件一件事发生，最后展没展开、还要等多久。 */
function after(...events) {
  let state = LINE_AT_START;
  let wait = null;
  for (const event of events) {
    const next = nextLine(state, event);
    state = next.state;
    if (next.wait !== undefined) wait = next.wait;
  }
  return { open: state.open, wait };
}

test("刚打开展开着，往下读就收；鼠标到底下、键盘进来就展开，离开一会儿收", () => {
  assert.deepEqual(after(), { open: true, wait: null });
  assert.equal(after("read").open, false);
  assert.deepEqual(after("read", "near"), { open: true, wait: null });
  assert.equal(after("read", "near", "read").open, true, "鼠标停在底下时滚书页不收");
  assert.deepEqual(after("read", "near", "away"), { open: true, wait: LINE_HIDE_DELAY_MS });
  assert.equal(after("read", "near", "away", "timeout").open, false);
  assert.equal(after("read", "focus", "read", "timeout").open, true, "键盘焦点在上面时不收");
  assert.deepEqual(after("read", "focus", "blur"), { open: true, wait: LINE_HIDE_DELAY_MS });
  assert.equal(isInLineZone(860, 900), true);
  assert.equal(isInLineZone(700, 900), false, "书页中间动鼠标不展开");
});

test("换模式闪一下；闪的时候书页自己滚回原处不算往下读；本来展开着的闪完照旧", () => {
  assert.deepEqual(after("read", "mode"), { open: true, wait: LINE_FLASH_MS });
  assert.equal(after("read", "mode", "read").open, true);
  assert.equal(after("read", "mode", "timeout").open, false);
  assert.equal(after("read", "mode", "mode", "timeout").open, false, "连着换两次，闪完还是收");
  assert.equal(after("mode", "timeout").open, true, "刚打开时恢复上次的模式，不该把线收起来");
});

test("触屏：点页码展开，点书页、滚动收", () => {
  assert.equal(after("read", "tap").open, true);
  assert.equal(after("read", "tap", "outside").open, false);
  assert.equal(after("read", "tap", "read").open, false);
});

test("尺子：从按下的地方起，往左到头是第 1 页、往右到头是最后一页；一拖不跳", () => {
  const at = (x, start = 10) => rulerPage({ start, from: 600, x, left: 200, right: 1200, pages: 34 });
  assert.equal(at(600), 10);
  assert.equal(at(604), 10, "手抖一下还在原来那页");
  assert.equal(at(200), 1);
  assert.equal(at(-50), 1);
  assert.equal(at(1200), 34);
  assert.equal(at(5000), 34);
  assert.equal(at(900), 22);
  assert.equal(at(400), 6);
  assert.equal(at(200, 34), 1, "从最后一页也拖得回第 1 页");
  assert.equal(rulerPage({ start: 1, from: 600, x: 700, left: 200, right: 1200, pages: 1 }), 1);
});

test("刻度：头尾对齐，太密就隔几页画一道；章名放得下才写，手指所在的那一章一定写", () => {
  assert.equal(rulerX(1, 34, 990), 0);
  assert.equal(rulerX(34, 34, 990), 990);
  assert.equal(rulerX(1, 1, 990), 0);
  assert.equal(rulerStep(34, 990), 1);
  assert.equal(rulerStep(600, 900), 5);
  const chapters = [{ id: "a", title: "最小定义", page: 2 }, { id: "b", title: "数据还是模型", page: 5 }, { id: "c", title: "很挤的一章", page: 6 }, { id: "d", title: "没有页", page: null }, { id: "e", title: "是否可靠", page: 19 }];
  const labels = rulerLabels(chapters, "a", 34, 990);
  assert.deepEqual(labels.map(({ id }) => id), ["a", "c", "e"], "第 5 页那章离下一章太近，不写");
  const onB = rulerLabels(chapters, "b", 34, 990);
  assert.deepEqual(onB.map(({ id, current }) => [id, current]), [["a", false], ["b", true], ["e", false]], "手指到了那一章就写，挡着的让开");
  for (const label of rulerLabels(chapters, "e", 34, 120)) assert.ok(label.x >= 0 && label.x <= 120);
});

test("按真量出来的空白分三种：两边写得下目录和旁注才在空白里；手指点的按钮大，要更宽；窄的是手机那条线", () => {
  assert.equal(stageForm(1440, 299), "wide");
  assert.equal(stageForm(1000, 261), "wide");
  assert.equal(stageForm(1440, 11), "tight", "对照");
  assert.equal(stageForm(1100, 129), "tight", "右边停着面板");
  assert.equal(stageForm(1180, 299, true), "tight", "平板");
  assert.equal(stageForm(1440, 400, true), "wide");
  assert.equal(stageForm(799, 300), "phone");
});

test("手机上三种看法轮着换，不能用的跳过", () => {
  const next = (now, off = []) => nextView(["source", "compare", "translated"].map((key) => ({ key, active: key === now, disabled: off.includes(key) })))?.key;
  assert.equal(next("source"), "compare");
  assert.equal(next("translated"), "source");
  assert.equal(next("source", ["compare"]), "translated");
  assert.equal(next("source", ["compare", "translated"]), undefined);
});

test("生成过学习版：「译文」后面多一个「学习版」，点它换过去、点「译文」换回来；手机上轮到它；没有就不出现", async () => {
  const chosen = [];
  const study = (on, extra = {}) => ({ on, busy: false, error: "", choose: (next) => chosen.push(next), ...extra });
  const tabs = (line) => [...line().querySelectorAll('.reader-line-views [role="tab"]')];
  await withTools("wide", async ({ line, seen }) => {
    assert.deepEqual(tabs(line).map((tab) => [tab.textContent, tab.getAttribute("aria-selected")]), [["原文", "false"], ["对照", "false"], ["译文", "true"], ["学习版", "false"]]);
    await act(async () => tabs(line)[3].click());
    assert.deepEqual([chosen.splice(0), seen.mode.splice(0)], [[true], ["translated"]]);
  }, { study: study(false) });
  await withTools("wide", async ({ line, seen }) => {
    assert.deepEqual(tabs(line).filter((tab) => tab.getAttribute("aria-selected") === "true").map((tab) => tab.textContent), ["学习版"]);
    await act(async () => tabs(line)[2].click());
    assert.deepEqual([chosen.splice(0), seen.mode.splice(0)], [[false], ["translated"]]);
    await act(async () => tabs(line)[0].click());
    assert.deepEqual([chosen.splice(0), seen.mode.splice(0)], [[], ["source"]], "看原文不动读的是哪一份");
  }, { study: study(true) });
  await withTools("wide", async ({ line }) => {
    assert.equal(tabs(line)[3].disabled, true);
    assert.equal(tabs(line)[3].title, "学习版还没生成好。");
  }, { study: study(false, { busy: true, error: "学习版还没生成好。" }) });
  await withTools(null, async ({ line }) => {
    const key = line().querySelector(".reader-line-views button");
    assert.equal(key.getAttribute("aria-label"), "现在看译文，点一下换成学习版");
    await act(async () => key.click());
    assert.deepEqual(chosen.splice(0), [true]);
  }, { study: study(false) });
});

const names = (host) => [...host.querySelectorAll("button, summary")].map((button) => button.getAttribute("aria-label") ?? button.textContent);

/** corners：四个角（"wide" / "tight"），不写是手机那条线。 */
async function withTools(corners, run, { ink = {}, ...extra } = {}) {
  const env = installReaderDom();
  // 有了 DOM 再加载：先加载的话 react-dom 当成没有 input 事件的旧浏览器，输入框一聚焦就报错。
  const { createRoot } = await import("react-dom/client");
  const proto = env.dom.window.HTMLElement.prototype;
  Object.defineProperty(proto, "clientWidth", { configurable: true, get() { return 330; } });
  proto.getBoundingClientRect = function rect() { return { left: 0, right: 330, top: 0, bottom: 800, width: 330, height: 800 }; };
  const seen = { went: [], mode: [] };
  const held = { tool: null, color: "accent", strokes: [], setTool: (tool) => seen.mode.push(`笔:${tool}`), setColor() {}, undo: () => seen.mode.push("撤销"), ...ink };
  const store = createContributionStore();
  store.set("demo", "demo", { book: { ink: held }, toolbarItems: [{ key: "ink", label: "画笔", Icon: () => null, place: "bottom", onClick() {} }, { key: "crop", label: "截图", Icon: () => null, place: "bottom", onClick() {} }] });
  store.set("ask", "提问", { toolbarItems: [{ key: "ask", label: "提问", Icon: () => null, onClick: () => seen.mode.push("提问") }, { key: "asked", label: "问答", count: 2, Icon: () => null, place: "corner", pressed: true, onClick: () => seen.mode.push("问答") }] });
  // 面板按钮来自内置扩展，工具按钮这里只登记提问；画笔、截图挂在内置的 ink、ask 名下才画得出来。
  store.set("ink", "画笔", { toolbarItems: [{ key: "ink", label: "画笔", Icon: () => null, place: "bottom", onClick() {} }, { key: "marker", label: "荧光笔", Icon: () => null, place: "bottom", corner: true, onClick() {} }] });
  const stage = document.createElement("div");
  document.body.appendChild(stage);
  const root = createRoot(stage);
  const bookmarks = [{ id: "a", title: "最小定义", page: 2, level: 1, children: [{ id: "a1", title: "1.1 怎么定义", page: 9, level: 2, children: [] }] }, { id: "b", title: "是否可靠", page: 19, level: 1, children: [] }];
  const props = {
    mode: "translated", documentReady: true, sourceViewOnly: false, onModeChange: (mode) => seen.mode.push(mode), start: createElement("button", { "aria-label": "返回主页" }),
    bookmarkScope: "demo", panel: null,
    spread: { on: false, fits: true, available: true, onToggle() {} },
    book: { on: false, available: true, zoom: 1, pageTo: 1, shut: false, onTurn() {}, onToggle() {}, onZoom() {}, onZoomReset() {} },
    finder: { open: null, onToggle: () => seen.mode.push("搜索"), issueCount: 2 },
    toc: { open: false, onToggle: () => seen.mode.push("目录"), bookmarks, onJumpPage: (page) => seen.went.push(page), onJumpBlock() {} },
    ...extra,
  };
  const draw = () => createElement(ReaderProvider, { value: { userZoom: 1, onZoomChange() {}, goToPage: (page) => seen.went.push(page), docDark: false, toggleDocDark() {}, regions: [], assistant: { select: (id) => seen.mode.push(id), close() {} } }, hud: { currentPage: 10, numPages: 34 } },
    createElement(ReaderExtensionsProvider, { api: {}, store }, corners ? createElement(ReaderCorners, { ...props, wide: corners === "wide", title: "六个开放问题", contents: true }) : createElement(ReaderLine, props)));
  const fire = (target, type, init = {}) => act(async () => {
    const event = new env.dom.window.MouseEvent(type, { bubbles: true, cancelable: true, ...init });
    Object.defineProperty(event, "pointerType", { value: init.pointerType ?? "mouse" });
    target.dispatchEvent(event);
  });
  try {
    await act(async () => root.render(draw()));
    await run({ stage, seen, fire, line: () => stage.querySelector(corners ? ".reader-corners" : ".reader-line"), page: () => stage.querySelector(".reader-react-hud-page-btn") });
    await act(async () => root.unmount());
  } finally {
    delete proto.getBoundingClientRect;
    env.restore();
  }
}

test("四个角：左上返回、搜索、书签，正中三种看法，右上写过的各有几条，左下页码和怎么摆，右下动手的和面板；一样东西只有一个入口", async () => {
  await withTools("wide", async ({ line, seen, page }) => {
    assert.equal(line().dataset.form, "wide");
    const [topLeft] = line().querySelectorAll(".reader-corners-top > .reader-keys");
    const [bottomLeft, bottomRight] = line().querySelectorAll(".reader-corners-bottom > .reader-keys");
    assert.deepEqual(names(topLeft), ["返回主页", "左栏：搜索、书签、待改", "给第 10 页加书签"], "左边写着目录，不用再放「目录」");
    assert.deepEqual(names(line().querySelector(".reader-line-views")), ["原文", "对照", "译文"]);
    assert.equal(line().querySelector('[aria-selected="true"]').textContent, "译文");
    const word = line().querySelector('.reader-corner-words [data-word="asked"]');
    assert.equal(word.textContent, "问答2");
    assert.equal(word.getAttribute("aria-pressed"), "true");
    await act(async () => word.click());
    assert.deepEqual(seen.mode, ["问答"]);
    assert.ok(bottomLeft.contains(page()));
    for (const name of ["双页", "书本", "缩小", "放大"]) assert.ok(names(bottomLeft).includes(name), name);
    for (const name of ["画笔", "荧光笔", "打开Markdown", "打开白板", "下载 PDF"]) assert.ok(names(bottomRight).includes(name), name);
    for (const name of ["提问", "打开批注", "更多"]) assert.ok(!names(line()).includes(name), `${name} 又多一个入口`);
  });
});

test("书页占满时：目录换成按钮；往下读底下收起来、只留页码，顶上一行一直在；触屏点一下页码先露出来", async () => {
  await withTools("tight", async ({ line, stage, seen, fire, page }) => {
    assert.equal(line().dataset.form, "tight");
    assert.equal(line().querySelector(".reader-contents") === null, true);
    await act(async () => line().querySelector("[data-toc-key]").click());
    assert.deepEqual(seen.mode, ["目录"]);
    const shell = document.createElement("div");
    shell.className = "reader-react-scroll-shell";
    stage.appendChild(shell);
    await fire(stage, "wheel");
    await act(async () => shell.dispatchEvent(new window.Event("scroll")));
    assert.equal(line().dataset.open, "false");
    await fire(page(), "pointerdown", { clientX: 165, pointerType: "touch" });
    await fire(page(), "pointerup", { clientX: 165, pointerType: "touch" });
    await fire(page(), "click");
    assert.equal(line().dataset.open, "true");
    assert.equal(line().querySelector(".reader-react-hud-page-input") === null, true, "先露出来，再点才是输页码");
  });
  assert.match(corners, /\[data-open="false"\][^{]*\.reader-corners-bottom :is\(\.reader-corner-rest, \.reader-corner \+ \.reader-corner\) \{\s*opacity: 0;/);
  assert.doesNotMatch(corners, /\[data-open="false"\][^{]*\.reader-corners-top/, "顶上那一行不收");
});

test("左边的目录：书名、每一章；正读的那一章展开它的节，正读的一节标出来，点了跳过去；节的编号单独一列", async () => {
  await withTools("wide", async ({ line, seen }) => {
    const toc = line().querySelector(".reader-contents");
    assert.equal(toc.querySelector("h2").textContent, "六个开放问题");
    assert.deepEqual([...toc.querySelectorAll(".reader-contents-name")].map((name) => name.textContent), ["最小定义", "怎么定义", "是否可靠"]);
    const here = toc.querySelector('[aria-current="location"]');
    assert.equal(here.textContent, "1.1怎么定义9");
    assert.ok(here.closest("[data-current]"));
    await act(async () => [...toc.querySelectorAll("button")].at(-1).click());
    assert.deepEqual(seen.went, [19]);
  });
  assert.deepEqual(splitSection("3.2 为什么难"), { mark: "3.2", name: "为什么难" });
  assert.deepEqual(splitSection("3 个问题"), { mark: "", name: "3 个问题" });
});

test("手机：线上只剩返回、当前看法、页码、画笔、「更多」；别的都在「更多」里写着名字，点了就收", async () => {
  await withTools("", async ({ line, seen }) => {
    assert.deepEqual(names(line().querySelector(".reader-line-start")), ["返回主页", "现在看译文，点一下换成原文"]);
    await act(async () => line().querySelector(".reader-line-view").click());
    assert.deepEqual(seen.mode, ["source"]);
    await act(async () => line().querySelector('button[aria-label="更多"]').click());
    const more = () => line().querySelector(".reader-bar-more-panel");
    for (const name of ["目录", "搜索", "待改 2 处", "加书签", "双页", "书本", "深色文档", "提问", "Markdown", "批注", "白板", "下载", "快捷键"]) assert.ok(more().textContent.includes(name), name);
    await act(async () => more().querySelector("[data-toc-key]").click());
    assert.equal(seen.mode.at(-1), "目录");
    assert.equal(more() === null, true, "点了就收");
    await act(async () => line().querySelector('button[aria-label="更多"]').click());
    await act(async () => [...more().querySelectorAll(".reader-panel-toggle")].find((button) => button.textContent.includes("批注")).click());
    assert.equal(seen.mode.at(-1), "annotations");
    assert.equal(more() === null, true);
  });
});

test("拿起画笔：右下角（手机是线上）换成那套笔，有撤销和放下；页码还在；书页占满时也不收", async () => {
  for (const corners of ["tight", ""]) {
    await withTools(corners, async ({ line, seen, page }) => {
      assert.equal(line().dataset.pens, "true");
      if (corners) assert.equal(line().dataset.open, "true");
      assert.equal(line().querySelectorAll("[data-ink-tool]").length, 6);
      assert.equal(line().querySelector('[data-ink-tool="accent"]').getAttribute("aria-pressed"), "true");
      assert.ok(page());
      await act(async () => line().querySelector('[aria-label="撤销"]').click());
      await act(async () => [...line().querySelectorAll("button")].find((button) => button.textContent === "放下").click());
      assert.deepEqual(seen.mode, ["撤销", "笔:null"]);
      assert.ok(line().querySelector(".reader-react-shortcuts-btn"), "说明还挂着，按 ? 打得开");
    }, { ink: { tool: "pen" } });
  }
});

test("按住页码拖：换成尺子，松手才跳、只跳一次；Esc 不跳；没拖动是点一下、输页码", async () => {
  await withTools("wide", async ({ line, seen, fire, page }) => {
    await fire(page(), "pointerdown", { clientX: 165 });
    await fire(page(), "pointermove", { clientX: 167 });
    assert.equal(line().querySelector(".reader-ruler") === null, true, "手抖一下不算拖");
    await fire(page(), "pointermove", { clientX: 180 });
    assert.ok(line().querySelector(".reader-ruler"));
    await fire(page(), "pointermove", { clientX: 330 });
    assert.equal(line().querySelector(".reader-ruler-page").textContent, "34");
    assert.equal(line().querySelector(".reader-ruler-chapter[data-current]").textContent, "是否可靠");
    assert.deepEqual(seen.went, [], "拖着的时候不跳");
    await fire(page(), "pointerup", { clientX: 330 });
    await fire(page(), "click");
    assert.deepEqual(seen.went, [34]);
    assert.equal(line().querySelector(".reader-ruler") === null, true);
    assert.equal(line().querySelector(".reader-react-hud-page-input") === null, true, "松手补的那一下点击不变输入框");

    await fire(page(), "pointerdown", { clientX: 165 });
    await fire(page(), "pointermove", { clientX: 40 });
    await fire(page(), "pointermove", { clientX: 30 });
    await act(async () => window.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    assert.equal(line().querySelector(".reader-ruler") === null, true);
    await fire(page(), "pointerup", { clientX: 30 });
    assert.deepEqual(seen.went, [34], "Esc 之后松手不跳");

    await fire(page(), "pointerdown", { clientX: 165 });
    await fire(page(), "pointerup", { clientX: 165 });
    await fire(page(), "click");
    assert.ok(line().querySelector(".reader-react-hud-page-input"), "点一下输页码");
  });
});

test("翻译完成、重新排版的提示在顶上一小条里；没有就是空的（样式不画）", async () => {
  const edit = { pendingEdits: new Map([["x", 1]]), rerender: { phase: "idle" }, startRerender: async () => {} };
  let opened = 0;
  await withTools("wide", async ({ stage }) => {
    const notice = stage.querySelector(".reader-line-notice");
    assert.match(notice.textContent, /翻译完成 · 看对照改了 1 处，还没排进 PDF重新排版/);
    await act(async () => notice.querySelector(".reader-live-translation-toggle").click());
    assert.equal(opened, 1);
  }, { completion: { onOpenCompare: () => { opened += 1; } }, notice: createElement(ReaderPendingEditsPill, { edit }) });
  await withTools("wide", ({ stage }) => assert.equal(stage.querySelector(".reader-line-notice").childNodes.length, 0));
  assert.match(css, /\.reader-line-notice:empty \{\s*display: none;/);
});

test("接线：「书本」开着时是原来的顶栏、竖条、底栏，平时是四个角，手机是一条线；跳页走「页码」的足迹；减弱动效、触屏拖页码不滚书页", () => {
  const app = read("src/ReaderAppReactPdf.tsx");
  assert.match(app, /\{book\.on \? \(\s*<ReaderZoomHud[\s\S]*?\) : \(\s*room\.shape === "phone" \? <ReaderLine \{\.\.\.line\} \/> : <ReaderCorners \{\.\.\.line\} wide=\{room\.shape === "wide"\}/);
  assert.match(app, /goToPageFrom\(page, undefined, "页码"\)/);
  assert.match(read("styles/entry.css"), /@import "\.\/line\.css" layer\(pages\);\s*@import "\.\/corners\.css" layer\(pages\);/);
  assert.match(css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)")), /\.reader-line-pens \{\s*animation: none;/);
  assert.match(corners.slice(corners.indexOf("@media (prefers-reduced-motion: reduce)")), /transition: none;/);
  assert.match(css, /\.reader-keys \.reader-react-hud-page-btn \{[^}]*touch-action: none;/);
  for (const text of [css, corners]) assert.doesNotMatch(text, /box-shadow: (?!none)|(?<!#)#(?!000\b)[0-9a-f]{3,6}\b/i, "没有投影，颜色都用变量");
});

test("白底皮肤里底色和纸一样白、书页不带阴影，书和两边连成一张；深色文档、别的皮肤照旧是桌上放着书页", () => {
  assert.match(corners, /:root:not\(\[data-reader-doc="dark"\]\):is\(:not\(\[data-theme\]\), \[data-theme="classic"\]\) [^{]*\{\s*--bg: var\(--reader-page\);[^}]*--reader-page-shadow: none;/);
  assert.match(sheet("react-pdf.css"), /box-shadow: var\(--reader-page-shadow, 0 8px 28px/);
  assert.doesNotMatch(corners, /Kaiti|STKaiti|楷/i);
});

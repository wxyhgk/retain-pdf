/** 底栏和右缘竖条放不放得下（2026-12-25）。
 *
 * 起因：手机竖着（390 宽）底栏一行放不下，书签压着「10 / 34」、加号压着画笔；右边的竖条盖着正文每行的最后几个字。
 * 现在按真量出来的宽度收：放不下的进「更多」，竖条收成贴边的小把手。这里守「量了就会收」「收了不丢功能」。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

import { barNeed, nextBarFit } from "../../../packages/reader/src/components/react-pdf/use-bar-fit.ts";
import { isRailTight } from "../../../packages/reader/src/components/react-pdf/use-rail-room.ts";
import { ReaderBarTools } from "../../../packages/reader/src/components/react-pdf/ReaderBarTools.tsx";
import { ReaderZoomHud } from "../../../packages/reader/src/components/react-pdf/ReaderZoomHud.tsx";
import { ReaderProvider } from "../../../packages/reader/src/components/react-pdf/reader-context.tsx";
import { createContributionStore, ReaderExtensionsProvider } from "../../../packages/reader/src/extensions/registry.tsx";
import { installReaderDom } from "../helpers/dom.mjs";

const css = (name) => readFileSync(new URL(`../../../packages/reader/styles/${name}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

test("放不下就再收一档；宽了按以前量过的回去；中间那组在正中，两边都按宽的那边算", () => {
  assert.equal(barNeed(80, 300, 150), barNeed(150, 300, 80));
  assert.equal(nextBarFit(0, [700], 366), 1);
  assert.equal(nextBarFit(1, [700, 450], 366), 2);
  assert.equal(nextBarFit(2, [700, 450, 900], 366), 2, "最紧的一档不再收");
  assert.equal(nextBarFit(2, [700, 450, 300], 500), 1);
  assert.equal(nextBarFit(2, [700, 450, 300], 720), 0);
  assert.equal(nextBarFit(1, [700, 450], 699), 1, "差一点不来回跳");
});

test("书页右边空着的加上纸的白边，不够一条竖条宽就收起来", () => {
  assert.equal(isRailTight(12, 366, 50), true, "手机：书页铺满");
  assert.equal(isRailTight(204, 360, 50), false, "平板：两边空着");
  assert.equal(isRailTight(9, 690, 48), false, "宽屏对照：纸的白边放得下");
  assert.equal(isRailTight(0, 0, 48), false, "还没有书页");
  assert.equal(isRailTight(60, 1300, 48, true), true, "页边写着号码：不盖住它");
  assert.equal(isRailTight(90, 500, 48, true), false, "号码和竖条都放得下");
});

/** 每颗按钮 40 宽，底栏 room 宽。 */
async function withBar(room, run) {
  const env = installReaderDom();
  const proto = env.dom.window.HTMLElement.prototype;
  Object.defineProperty(proto, "clientWidth", { configurable: true, get() { return this.classList.contains("reader-bottombar") ? room.px : 0; } });
  Object.defineProperty(proto, "offsetWidth", { configurable: true, get() { return this.querySelectorAll("button").length * 40; } });
  const mount = document.createElement("div");
  document.body.appendChild(mount);
  const root = createRoot(mount);
  const tools = [{
    id: "demo", contribution: { toolbarItems: [
      { key: "ask", label: "提问", Icon: () => null, onClick: () => { env.asked = true; } },
      { key: "ink", label: "画笔", Icon: () => null, place: "bottom", onClick() {} },
      { key: "crop", label: "截图", Icon: () => null, place: "bottom", onClick: () => { env.cropped = true; } },
    ] },
  }];
  const store = createContributionStore();
  for (const { id, contribution } of tools) store.set(id, id, contribution);
  const hud = createElement(ReaderZoomHud, {
    mode: "translated", bookmarkScope: "demo",
    askSlot: createElement(ReaderBarTools, { place: "side", only: ["ask"], extensions: [{ id: "demo" }] }),
    toolsSlot: createElement(ReaderBarTools, { place: "bottom", extensions: [{ id: "demo" }] }),
    toc: { open: false, bookmarks: [{ id: "a", title: "引言", page: 2, level: 1, children: [] }], onToggle: () => { env.toc = true; } },
    spread: { on: false, fits: true, available: true, onToggle: () => { env.spread = true; } },
    book: { on: false, available: false, zoom: 1, pageTo: 1, shut: false, onTurn() {}, onToggle() {}, onZoom() {}, onZoomReset() {} },
  });
  const tree = createElement(ReaderProvider, { value: { userZoom: 1, onZoomChange() {}, goToPage() {}, docDark: false, toggleDocDark() {} }, hud: { currentPage: 10, numPages: 34 } },
    createElement(ReaderExtensionsProvider, { api: {}, store }, hud));
  try {
    await act(async () => root.render(tree));
    await run({ bar: () => mount.querySelector(".reader-bottombar"), env });
    await act(async () => root.unmount());
  } finally {
    env.restore();
  }
}
const names = (host) => [...host.querySelectorAll("button")].map((button) => button.getAttribute("aria-label") ?? button.textContent);
const onBar = (bar) => ["start", "center", "end"].flatMap((part) => names(bar.querySelector(`.reader-bottombar-${part}`)));

test("宽的时候都摆在栏上，没有「更多」", async () => {
  await withBar({ px: 1400 }, ({ bar }) => {
    assert.equal(bar().dataset.fit, "0");
    const all = onBar(bar());
    for (const name of ["双页", "书本", "缩小", "放大", "画笔", "截图", "快捷键说明"]) assert.ok(all.includes(name), name);
    assert.ok(!all.includes("更多"));
    assert.ok(!all.includes("目录"), "宽的时候左缘有章节书签，不放两份");
    assert.ok(!all.includes("提问"), "宽的时候提问在右边竖条里，不放两份");
  });
});

test("手机宽：栏上只剩书签、页码、画笔、「更多」；目录、双页、书本、深色、截图、缩放、快捷键都在「更多」里，灰着的写原因", async () => {
  await withBar({ px: 366 }, async ({ bar, env }) => {
    assert.equal(bar().dataset.fit, "2", "放不下却没收：按钮会叠在一起");
    assert.ok(!onBar(bar()).some((name) => ["双页", "书本", "缩小", "放大", "截图"].includes(name)));
    assert.ok(onBar(bar()).includes("画笔"), "画笔留在栏上");
    await act(async () => bar().querySelector('.reader-bottombar-start [data-bar-tool="ask"]').click());
    assert.equal(env.asked, true, "手机上提问直接在底栏");
    const more = bar().querySelector('[aria-label="更多"]');
    await act(async () => more.click());
    const panel = bar().querySelector(".reader-bar-more-panel");
    assert.equal(names(panel).length, 9);
    assert.match(panel.textContent, /100%目录双页书本对照已经是两栏深色文档截图快捷键/);
    assert.equal(panel.querySelector(".reader-react-hud-book").disabled, true);
    await act(async () => panel.querySelector(".reader-react-hud-spread").click());
    assert.equal(env.spread, true);
    assert.equal(bar().querySelector(".reader-bar-more-panel"), null, "点了就收起来");
    await act(async () => bar().querySelector('[aria-label="更多"]').click());
    await act(async () => bar().querySelector('.reader-bar-more-panel [data-bar-tool="crop"]').click());
    assert.equal(env.cropped, true);
    assert.equal(bar().querySelector(".reader-bar-more-panel"), null, "工具点了也收");
    await act(async () => bar().querySelector('[aria-label="更多"]').click());
    await act(async () => bar().querySelector('.reader-bar-more-panel [aria-label="目录"]').click());
    assert.equal(env.toc, true, "手机上没有章节书签，目录从这里开");
    // 快捷键说明一直挂着，从「更多」里也打得开。
    await act(async () => bar().querySelector('[aria-label="更多"]').click());
    await act(async () => [...bar().querySelectorAll(".reader-bar-more-row")].at(-1).click());
    assert.ok(bar().querySelector('[aria-label="阅读器快捷键"]'));
  });
});

test("三组不许挤扁（挤扁了量不出放不下）；触屏按钮 40；几条栏一套尺寸，离边 + 胶囊 + 留空都是 56", () => {
  assert.match(css("hud.css"), /\.reader-bottombar-start,\s*\.reader-bottombar-center,\s*\.reader-bottombar-end \{[^}]*min-width: max-content;/);
  const layout = css("layout.css");
  const [mouse, touch] = [layout.indexOf(".reader-stage {"), layout.indexOf("@media (pointer: coarse)")].map((at) => {
    const block = layout.slice(at, layout.indexOf("}", at));
    return Object.fromEntries([...block.matchAll(/--reader-bar-(\w+): (\d+)px/g)].map((match) => [match[1], Number(match[2])]));
  });
  assert.equal(touch.key, 40);
  for (const { key, pad, height, edge } of [mouse, touch]) {
    assert.equal(height, key + 2 * pad + 2, "胶囊高 = 按钮 + 内边 + 描边");
    assert.ok(edge + height <= 56 - 6);
  }
  for (const [file, selector] of [["chrome.css", ".reader-workspace-start"], ["chrome.css", ".reader-workspace-tabs"], ["hud.css", ".reader-bottombar-end"]]) {
    const text = css(file);
    const at = text.search(new RegExp(`\\${selector} \\{[^}]*height`));
    assert.match(text.slice(at, text.indexOf("}", at)), /height: var\(--reader-bar-height, 36px\)/, selector);
  }
});

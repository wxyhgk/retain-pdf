/** 安静的阅读页（2026-12-26 用户同意的重新设计第一批）：字大一些、页边写着东西就往左靠、整屏一张白纸、底栏往下读时淡掉、
 * 段落上没有框和圆钮（小字的摆法在 reader-hover-copy.test.mjs）。 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { act, createElement as h, useRef } from "react";
import { createRoot } from "react-dom/client";

import { usePageFrame } from "../../../packages/reader/src/app/use-page-frame.ts";
import { blockMenuItems } from "../../../packages/reader/src/components/react-pdf/block-menu-items.ts";
import { coveringSides, revealAfterScroll, useBottomBarReveal } from "../../../packages/reader/src/components/react-pdf/use-bottombar-reveal.ts";
import { marginSpace } from "../../../packages/reader/src/margin/margin-place.ts";
import { comfortZoom, pageWidthFromShell } from "../../../packages/reader/src/pdf/reader-zoom.ts";
import { installReaderDom } from "../helpers/dom.mjs";

const pageAt = (input) => pageWidthFromShell(input.basis, comfortZoom(input));

test("只看一栏默认约 18px 的字（书页 964）；窄了先收书页，最小约 16px；大屏不比半屏小", () => {
  const plain = (width) => pageAt({ basis: width, stage: width });
  assert.ok(Math.abs(plain(1440) - 964) <= 1);
  assert.ok(Math.abs(plain(1280) - 964) <= 1);
  assert.ok(Math.abs(plain(1180) - 874) <= 1);
  assert.ok(Math.abs(plain(1000) - 857) <= 1, "旁注收成号码，字不再小");
  assert.ok(plain(800) <= 800 - 24, "放不下就铺满，不撑出横向滚动");
  assert.equal(plain(2560), pageWidthFromShell(2560, 0.5));
  // 左边钉着目录：书页区少 248，缩放还按整个宽度算。
  assert.ok(Math.abs(pageAt({ basis: 1440, stage: 1192 }) - 886) <= 1);
  // 右边停着 372 的面板：放得下就不变大小，放不下收到刚好。
  assert.ok(Math.abs(pageAt({ basis: 1440, stage: 1440, room: 1068 }) - 964) <= 1);
  assert.ok(pageAt({ basis: 1280, stage: 1280, room: 908 }) <= 908 - 24);
  // Markdown 和书页平分：铺满左边那半。
  assert.ok(Math.abs(pageAt({ basis: 1440, stage: 720 }) - (720 - 24)) <= 1);
});

async function frameOf(options, shell, { layoutSpread = "off", userZoom } = {}) {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  let zoom = userZoom ?? 0.5;
  let frame;
  const c = { shell: { shellWidth: 1440, notesRoom: 0, notesFit: true, ...shell }, layoutSpread, autoZoom: 0.5, setZoomFrame: (next) => { zoom = userZoom ?? next.zoom; } };
  function Probe() {
    frame = usePageFrame({ ...c, userZoom: zoom }, { comparing: false, tocDocked: false, sideDocked: false, panelWidth: 0, written: false, ...options });
    return null;
  }
  await act(async () => root.render(h(Probe)));
  await act(async () => root.render(h(Probe)));
  await act(async () => root.unmount());
  return { zoom, blank: Number.parseFloat(frame.style?.["--reader-notes-blank"]) || 0, pad: Number.parseFloat(frame.style?.["--reader-notes-pad"]) || 0, frame };
}

test("页边写着东西的书往左靠，右边写得开旁注；没写过的在正中间；对照、双页不靠", async () => {
  const env = installReaderDom();
  try {
    Object.defineProperty(env.dom.window, "innerWidth", { value: 1440, configurable: true });
    Object.defineProperty(document.documentElement, "clientWidth", { value: 1440, configurable: true });
    const plain = await frameOf({}, {});
    assert.equal(plain.frame.style, undefined, "没写过东西");
    for (const width of [1180, 1280, 1440]) {
      const { blank } = await frameOf({ written: true }, { shellWidth: width });
      assert.equal(marginSpace(blank).room, "wide", `${width}：右边空 ${blank}`);
    }
    assert.equal((await frameOf({ written: true }, { shellWidth: 1000 })).frame.style, undefined, "挪过去也写不下就不挪");
    assert.equal((await frameOf({ written: true, comparing: true }, {})).zoom, 0.5);
    assert.equal((await frameOf({ written: true, comparing: true }, {})).frame.style, undefined);
    assert.equal((await frameOf({ written: true }, {}, { layoutSpread: "cover" })).frame.style, undefined);
    const pinned = await frameOf({}, { shellWidth: 1140, notesRoom: 300 });
    assert.ok(pinned.blank >= 299 && pinned.frame.notesHead);
    assert.equal(pinned.frame.fit, comfortZoom({ basis: 1440, stage: 1440 }), "钉住旁注书页不变小");
  } finally {
    env.restore();
  }
});

test("底栏：往下滚一点就让开，往回滚才出来；左右两颗只在压着正文时跟着淡", () => {
  assert.deepEqual([revealAfterScroll(10), revealAfterScroll(30), revealAfterScroll(-10), revealAfterScroll(-60)], [null, false, null, true]);
  const bars = { start: { left: 12, right: 78 }, end: { left: 1315, right: 1428 } };
  assert.deepEqual(coveringSides(bars, [{ left: 176, right: 1140 }]), [], "单栏：两边都在白边外");
  assert.deepEqual(coveringSides(bars, [{ left: 12, right: 708 }, { left: 733, right: 1428 }]), ["start", "end"], "对照压着字");
  assert.deepEqual(coveringSides(bars, [{ left: 8, right: 972 }]), [], "只压着纸的白边不算");
});

test("底栏真的听滚动：刚打开露着，过两秒往下滚才藏，往回滚、鼠标到底边、Tab 到上面都出来", async () => {
  const env = installReaderDom();
  const realNow = performance.now;
  let clock = 1000;
  performance.now = () => clock;
  try {
    let state;
    function Bar() {
      const bar = useRef(null);
      state = useBottomBarReveal(bar);
      return h("div", { className: "reader-stage" }, h("div", { className: "reader-react-scroll-shell" }), h("footer", { ref: bar }, h("div"), h("button")));
    }
    const host = document.body.appendChild(document.createElement("div"));
    const root = createRoot(host);
    await act(async () => root.render(h(Bar)));
    const stage = host.firstChild;
    const shell = stage.firstChild;
    let top = 0;
    Object.defineProperty(shell, "scrollTop", { get: () => top });
    let tall = 9000;
    Object.defineProperty(shell, "scrollHeight", { get: () => tall });
    const scroll = (by) => act(async () => { top += by; shell.dispatchEvent(new env.dom.window.Event("scroll")); });
    await scroll(0);
    await scroll(60);
    assert.equal(state.shown, true, "刚打开的两秒里不藏");
    clock += 3000;
    await scroll(10);
    assert.equal(state.shown, false);
    await scroll(-20);
    assert.equal(state.shown, false, "回弹一点点不算");
    await scroll(-30);
    assert.equal(state.shown, true);
    tall = 12000;
    await scroll(400);
    assert.equal(state.shown, true, "放大撑高了内容，不是人在滚");
    await scroll(40);
    assert.equal(state.shown, false);
    const move = new env.dom.window.Event("pointermove", { bubbles: true });
    Object.assign(move, { clientY: -10, pointerType: "mouse" });
    await act(async () => { stage.dispatchEvent(move); });
    assert.equal(state.shown, true, "鼠标到最底下");
    await scroll(200);
    assert.equal(state.shown, true, "鼠标还在那儿");
    await act(async () => root.unmount());
  } finally {
    performance.now = realNow;
    env.restore();
  }
});

test("右键一段：改、复制、放大单独一行；原文栏复制原文；表格不能改；没停在哪段上就没有", () => {
  const region = (itemId, regionType) => ({ itemId, regionType, source: { page: 1, text: "src" }, translated: { page: 1, text: "译" }, markdown: "", status: "", assetIds: [], assetUrls: [] });
  const regions = [region("a", "text"), region("b", "table")];
  const labels = (options) => blockMenuItems({ regions, itemId: "a", page: 1, pane: "translated", editBlock() {}, zoomBlock() {}, ...options }).map(({ label }) => label);
  assert.deepEqual(labels(), ["改这段译文", "复制这段", "放大看"]);
  assert.deepEqual(labels({ editBlock: null }), ["复制这段", "放大看"]);
  assert.deepEqual(labels({ itemId: "b" }), ["复制表格", "放大看"]);
  assert.deepEqual(labels({ itemId: null }), []);
  const app = readFileSync(new URL("../../../packages/reader/src/ReaderAppReactPdf.tsx", import.meta.url), "utf8");
  assert.match(app, /const blockItems = picked\.length \|\| pointerTaken \? \[\] : blockMenuItems/, "选着字说的是选中的字，画笔模式不出");
});

test("整屏一张白纸：白底皮肤里底色就是纸、没有页边的影子；「书本」还是书桌", () => {
  const css = readFileSync(new URL("../../../packages/reader/styles/react-pdf.css", import.meta.url), "utf8");
  assert.match(css, /\[data-theme="classic"\]\) \.reader-react-root:not\(\.is-book-open\) \{\s*--bg: var\(--reader-page\);/);
  assert.match(css, /--reader-page-shadow: none;/);
  assert.match(css, /\.reader-react-pdf-page \{\s*box-shadow: var\(--reader-page-shadow, var\(--ui-shadow-md\)\);/);
  assert.match(css, /\.reader-react-pdf-page-slot:not\(\.is-placeholder\)::after/, "没挂内容的空页槽不定位，线不能画在它身上");
});

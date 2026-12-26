/** 悬浮的几颗胶囊（2026-12-25 用户：「阅读 ui 还是回到我们最初的 ui」，挑了十二月初那版，页边的字留着）：
 * 顶上返回和页签、右缘竖条、底下三颗，上下滚、对照、手机、「书本」都是它们；试过的四个角、底下一条线不回来。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { act, createElement } from "react";

import { ReaderWorkspaceTabs } from "../../../packages/reader/src/components/react-pdf/ReaderWorkspaceTabs.tsx";
import { installReaderDom } from "../helpers/dom.mjs";

const at = (path) => new URL(`../../../packages/reader/${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), "utf8");

async function withTabs(props, run) {
  const env = installReaderDom();
  const { createRoot } = await import("react-dom/client");
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  const went = [];
  try {
    await act(async () => root.render(createElement(ReaderWorkspaceTabs, { mode: "translated", documentReady: true, sourceViewOnly: false, onModeChange: (mode) => went.push(mode), ...props })));
    await run([...host.querySelectorAll('[role="tab"]')], went, host);
    await act(async () => root.unmount());
  } finally {
    env.restore();
  }
}

test("有译文：「译文」后面多一个「学习版」，点它换过去、点「译文」换回来；没有译文就不出现", async () => {
  const chosen = [];
  const study = (on, extra = {}) => ({ on, busy: false, error: "", state: "ready", choose: (next) => chosen.push(next), ...extra });
  const picked = (tabs) => tabs.map((tab) => [tab.getAttribute("aria-label"), tab.getAttribute("aria-selected")]);
  await withTabs({}, (tabs) => assert.deepEqual(tabs.map((tab) => tab.getAttribute("aria-label")), ["原文", "对照", "译文"]));
  await withTabs({ study: study(false) }, async (tabs, went) => {
    assert.deepEqual(picked(tabs), [["原文", "false"], ["对照", "false"], ["译文", "true"], ["学习版", "false"]]);
    await act(async () => tabs[3].click());
    assert.deepEqual([chosen.splice(0), went.splice(0)], [[true], ["translated"]]);
  });
  await withTabs({ study: study(true) }, async (tabs, went) => {
    assert.deepEqual(picked(tabs).filter(([, on]) => on === "true"), [["学习版", "true"]]);
    await act(async () => tabs[2].click());
    assert.deepEqual([chosen.splice(0), went.splice(0)], [[false], ["translated"]]);
    await act(async () => tabs[0].click());
    assert.deepEqual([chosen.splice(0), went.splice(0)], [[], ["source"]], "看原文不动读的是哪一份");
  });
  await withTabs({ study: study(false, { busy: true, error: "学习版还没生成好。" }) }, (tabs) => {
    assert.equal(tabs[3].disabled, true);
    assert.equal(tabs[3].title, "学习版还没生成好。");
  });
});

test("学习版没生成过：说清楚点了就生成；正在生成、没做成、做好了没换过去都写在页签旁边，后两样点得动、不把顶栏一直挂着", async () => {
  const chosen = [];
  const study = (state, extra = {}) => ({ study: { on: false, busy: false, error: "", state, choose: (next) => chosen.push(next), ...extra } });
  const strip = (host) => host.querySelector(".reader-live-strip");
  await withTabs(study("none"), (tabs, went, host) => {
    assert.match(tabs[3].title, /点一下生成/);
    assert.equal(strip(host), null);
  });
  await withTabs(study("making"), (tabs, went, host) => {
    assert.deepEqual([strip(host).textContent, strip(host).querySelector("button"), strip(host).dataset.quiet], ["正在生成学习版…", null, undefined]);
    assert.equal(tabs[3].disabled, false);
  });
  await withTabs({ mode: "source", ...study("failed", { error: "学习版没生成成" }) }, async (tabs, went, host) => {
    assert.equal(strip(host).textContent, "学习版没生成成 · 再试一次");
    assert.equal(strip(host).dataset.quiet, "true");
    await act(async () => strip(host).querySelector("button").click());
    assert.deepEqual([chosen.splice(0), went.splice(0)], [[true], ["translated"]]);
  });
  await withTabs(study("fresh"), (tabs, went, host) => assert.equal(strip(host).textContent, "学习版做好了 · 去读"));
  assert.match(read("styles/chrome.css"), /\.reader-live-strip:not\(\[data-quiet\]\)/);
});

test("翻译完成的提示挂在页签右边，点了去对照", async () => {
  let opened = 0;
  await withTabs({ completion: { onOpenCompare: () => { opened += 1; } } }, async (tabs, went, host) => {
    await act(async () => host.querySelector(".reader-live-translation-toggle").click());
    assert.equal(opened, 1);
  });
});

test("接线：三处胶囊一直画，不看是不是「书本」；「书本」里画笔在中间那排，右下角不再放一份；跳页走「页码」的足迹", () => {
  const app = read("src/ReaderAppReactPdf.tsx");
  for (const name of ["ReaderWorkspaceTabs", "ReaderCornerMenu", "ReaderZoomHud"]) {
    assert.equal(app.split(`<${name}`).length - 1, 1, name);
    assert.doesNotMatch(app, new RegExp(`(?:\\?|&&) \\(?\\s*<${name}`), `${name} 有条件才画`);
  }
  assert.match(app, /<ReaderBarTools place="bottom" without=\{book\.on \? BOOK_HAS_OWN : undefined\}/);
  assert.match(app, /leftSlot=\{<ReaderPendingEditsPill edit=\{blockEdit\} \/>\}/);
  assert.match(app, /goToPageFrom\(page, undefined, "页码"\)/);
  for (const gone of ["src/components/react-pdf/ReaderCorners.tsx", "src/components/react-pdf/ReaderLine.tsx", "src/components/react-pdf/ReaderContents.tsx", "styles/corners.css", "styles/line.css"]) assert.ok(!existsSync(at(gone)), gone);
});

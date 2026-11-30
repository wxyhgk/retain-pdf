/** 回答出处接到阅读页（2026-11-30）：框换成占整页的比例、缩略图画哪一块；演示数据照后端规矩切句算框；书页上那几句亮一下。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { boxInRegion, citationBoxes, previewRegion, toFraction } from "../../../packages/reader/src/ask/citations/citation-geometry.ts";
import { mockReaderCitations } from "../../src/platform/mock/reader-citations.ts";

const size = { width: 600, height: 800 };

test("框换成比例：有行框用行框，没有用整块的；缩略图画整段的外框，太扁的上下撑开，再留边", () => {
  assert.deepEqual(toFraction([60, 80, 540, 120], size), { left: 0.1, top: 0.1, width: 0.8, height: 0.05 });
  const citation = { ref: "a", found: true, blockBox: [60, 400, 540, 410], sentenceBoxes: [[60, 400, 300, 405]] };
  assert.equal(citationBoxes(citation, size).length, 1);
  assert.equal(citationBoxes({ ...citation, sentenceBoxes: [] }, size)[0].width, 0.8, "没有行框用整块");
  assert.deepEqual(citationBoxes(citation, null), [], "不知道页多大就不画");
  const region = previewRegion(citation, size);
  assert.ok(region.height >= 0.06, "至少几行高");
  assert.ok(region.left < 0.1 && region.left + region.width > 0.9);
  const inside = boxInRegion({ left: region.left, top: region.top, width: region.width / 2, height: region.height }, region);
  assert.deepEqual(inside, { left: "0.00%", top: "0.00%", width: "50.00%", height: "100.00%" });
});

test("演示出处：按句切、几句占的那几行框出来；译文句数一样才给对应位置；段号、句号不对的查不到", async () => {
  const [one, range, whole, missing, over] = await mockReaderCitations("job", ["mock-live-p0-b1#1", "mock-live-p0-b2#1-2", "mock-live-p1-b1", "p999-b0001#3", "mock-live-p0-b1#9"]);
  assert.equal(one.found, true);
  assert.equal(one.page, 1);
  assert.deepEqual(one.sentences, [1, 1]);
  assert.equal(one.sourceText.slice(...one.sourceRange), "Scientific papers are written in a small number of languages, yet they are read all over the world.");
  assert.equal(one.translatedText.slice(...one.translatedRange), "科学论文只用少数几种语言写成，却在世界各地被阅读。");
  assert.equal(one.sentenceBoxes.length, 2, "第 1 句跨两行");
  assert.deepEqual(range.sentences, [1, 2]);
  assert.equal(range.sentenceCount, 2);
  assert.deepEqual(whole.sentences, [1, whole.sentenceCount], "不写句号是整段");
  assert.equal(missing.found, false);
  assert.equal(over.found, false, "句号超了");
});

test("书页上那几句亮一下：只在那一页画，框按这一页画出来的大小放", async () => {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "navigator", "HTMLElement", "Element", "Node"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const { ReaderCitationFlash } = await import("../../../packages/reader/src/ask/citations/use-reader-citations.tsx");
    const flash = { page: 2, boxes: [{ left: 0.1, top: 0.2, width: 0.5, height: 0.02 }], serial: 1 };
    const root = createRoot(document.getElementById("root"));
    await act(async () => root.render(React.createElement(ReaderCitationFlash, { flash, page: 1, width: 300, height: 400 })));
    assert.equal(document.querySelector(".reader-cite-flash"), null, "别的页不画");
    await act(async () => root.render(React.createElement(ReaderCitationFlash, { flash, page: 2, width: 300, height: 400 })));
    const box = document.querySelector(".reader-cite-flash span");
    assert.deepEqual([box.style.left, box.style.top, box.style.width, box.style.height], ["30px", "80px", "150px", "8px"]);
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});

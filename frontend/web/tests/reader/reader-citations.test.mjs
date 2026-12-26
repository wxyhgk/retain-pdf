/** 回答出处接到阅读页（2026-11-30）：框换成占整页的比例、缩略图画哪一块；演示数据照后端规矩切句算框；书页上那几句亮一下。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { boxInRegion, citationBoxes, citationTarget, previewRegion, toFraction } from "../../../packages/reader/src/ask/citations/citation-geometry.ts";
import { mockReaderCitations } from "../../src/platform/mock/reader-citations.ts";

const size = { width: 600, height: 800 };

test("框换成比例：有行框用行框，没有用整块的；缩略图画那几行加上下两行、按整段的宽，太扁的撑开，再留边", () => {
  assert.deepEqual(toFraction([60, 80, 540, 120], size), { left: 0.1, top: 0.1, width: 0.8, height: 0.05 });
  const citation = { ref: "a", found: true, blockBox: [60, 400, 540, 410], sentenceBoxes: [[60, 400, 300, 405]] };
  assert.equal(citationBoxes(citation, size).length, 1);
  assert.equal(citationBoxes({ ...citation, sentenceBoxes: [] }, size)[0].width, 0.8, "没有行框用整块");
  assert.deepEqual(citationBoxes(citation, null), [], "不知道页多大就不画");
  const region = previewRegion(citation, size);
  assert.ok(region.height >= 0.06, "至少几行高");
  assert.ok(region.left < 0.1 && region.left + region.width > 0.9, "左右按整段的宽");
  // 长段落（2026-11-30 真机：摘要整段很高，浮卡撑满屏）：只画那几行，上下各多两行，不超出整段。
  const tall = { ref: "b", found: true, blockBox: [80, 240, 280, 650], sentenceBoxes: [[190, 281, 276, 293], [85, 293, 276, 305]] };
  const narrow = previewRegion(tall, size);
  assert.ok(narrow.top * 800 > 240 && narrow.top * 800 < 270, `上面多留两行：${narrow.top * 800}`);
  assert.ok((narrow.top + narrow.height) * 800 < 360, "不画整段（整段到 650）");
  assert.ok(narrow.left * 600 < 85, "左右按整段的宽");
  const inside = boxInRegion({ left: region.left, top: region.top, width: region.width / 2, height: region.height }, region);
  assert.deepEqual(inside, { left: "0.00%", top: "0.00%", width: "50.00%", height: "100.00%" });
});

test("点了出处跳哪一栏：只看译文时跳译文栏（译文页号，没有按原文页号），原文、对照跳原文栏；查不到的不跳", () => {
  // 2026-12-04 用户：「ai 回答的时候点击上标的不能跳转」——译文模式下以前照样跳原文栏，原文栏不在屏幕上。
  const citation = { found: true, page: 3, translatedPage: 4 };
  assert.deepEqual(citationTarget(citation, "translated"), { pane: "translated", page: 4 });
  assert.deepEqual(citationTarget({ found: true, page: 3 }, "translated"), { pane: "translated", page: 3 });
  assert.deepEqual(citationTarget(citation, "source"), { pane: "source", page: 3 });
  assert.deepEqual(citationTarget(citation, "compare"), { pane: "source", page: 3 });
  assert.equal(citationTarget({ found: false, page: 3 }, "source"), null);
  assert.equal(citationTarget({ found: true }, "translated"), null);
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
    await act(async () => root.render(React.createElement(ReaderCitationFlash, { flash, page: 2, pane: "translated", width: 300, height: 400 })));
    assert.equal(document.querySelector(".reader-cite-flash"), null, "没写栏的亮在原文栏，译文栏不画");
    const translated = { ...flash, pane: "translated", serial: 2 };
    await act(async () => root.render(React.createElement(ReaderCitationFlash, { flash: translated, page: 2, pane: "translated", width: 300, height: 400 })));
    assert.ok(document.querySelector(".reader-cite-flash span"), "跳到译文栏的亮在译文栏");
    await act(async () => root.render(React.createElement(ReaderCitationFlash, { flash: translated, page: 2, pane: "source", width: 300, height: 400 })));
    assert.equal(document.querySelector(".reader-cite-flash"), null, "原文栏不画");
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});

test("笔记里的出处：[[…]] 画成按先后编号的角标，行内代码里的不动；后端字段换成阅读页的", async () => {
  // 角标现在由 @retainpdf/notes 画（写的时候、看的时候同一套），细的在 tests/notes/note-view.test.mjs。
  const { drawNote } = await import("../../../packages/notes/dist/view/render-note.js");
  const { window } = new JSDOM("");
  const before = globalThis.document;
  globalThis.document = window.document;
  try {
    const drawn = drawNote("见[[p012-b0003#2]]和[[p013-b0001]]，又见[[p012-b0003#2]]；代码 `[[p1-b1]]`");
    const marks = [...drawn.querySelectorAll("sup.note-cite")].map((mark) => [mark.dataset.ref, mark.textContent]);
    assert.deepEqual(marks, [["p012-b0003#2", "1"], ["p013-b0001", "2"], ["p012-b0003#2", "1"]], "同一处同一个号");
    assert.equal(drawn.querySelector("code").textContent, "[[p1-b1]]", "行内代码不换");
  } finally {
    globalThis.document = before;
  }
  const { fromCitationRecord } = await import("../../src/features/reader/domain/reader-citations-port.ts");
  assert.deepEqual(fromCitationRecord({
    ref: "p1-b1#2", found: true, item_id: "p1-b1", sentences: [2, 2], sentence_count: 3, page: 1, block_bbox: [1, 2, 3, 4],
    sentence_boxes: [[1, 2, 3, 3]], box_precision: "line", source_text: "A. B. C.", source_range: [3, 5], sentence_text: "B.",
    translated_text: "甲。乙。丙。", translated_range: [2, 4], translated_page: 1,
  }), {
    ref: "p1-b1#2", found: true, itemId: "p1-b1", sentences: [2, 2], sentenceCount: 3, page: 1, blockBox: [1, 2, 3, 4],
    sentenceBoxes: [[1, 2, 3, 3]], boxPrecision: "line", sourceText: "A. B. C.", sourceRange: [3, 5],
    translatedText: "甲。乙。丙。", translatedRange: [2, 4], translatedPage: 1,
  });
  assert.equal(fromCitationRecord({ ref: "x", found: false, translated_range: null }).translatedRange, null);
});

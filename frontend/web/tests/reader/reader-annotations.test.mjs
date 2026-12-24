/** 批注面板（2026-12-24）：高亮、笔记、收藏合成一张单子；给高亮写批注存成同一处的笔记；删了能撤销；读不出来说原因。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import {
  annotationsMarkdown,
  buildAnnotations,
  filterAnnotations,
  groupByPage,
  noteAnchorOfHighlight,
} from "../../../packages/reader/src/shared/content/reader-annotations.ts";
import { readerPanelWidth } from "../../../packages/reader/src/components/react-pdf/reader-dock-tabs.ts";
import { mockReaderHighlights } from "../../src/platform/mock/reader-highlights.ts";
import { mockReaderNotes } from "../../src/platform/mock/reader-notes.ts";

const highlight = (id, page, y, text, extra = {}) => ({ id, page, pane: "source", versionId: null, itemId: null, rects: [{ x: 0.1, y, w: 0.5, h: 0.02 }], text, color: "yellow", createdAt: "2026-12-24T00:00:00Z", ...extra });
const note = (id, anchor, body, extra = {}) => ({ id, documentId: "doc", anchor: { pane: "source", itemId: null, point: null, selectedText: "", ...anchor }, body, source: null, createdAt: "2026-12-24T00:00:00Z", updatedAt: "2026-12-24T00:00:00Z", ...extra });

test("合成一张：按页、页内高低排；高亮的批注按同一处同一段字认，不另排一条", () => {
  const a = highlight("a", 2, 0.5, "离子\n电导率");
  const list = buildAnnotations({
    highlights: [a, highlight("b", 1, 0.2, "背景")],
    notes: [note("n1", noteAnchorOfHighlight(a), "这里不对"), note("n2", { page: 2, point: { x: 0, y: 0.1 } }, "整页略读")],
    favorites: [{ id: "f", text: "以前收的", page: 3, pane: "translated", createdAt: "" }],
  });
  assert.deepEqual(list.map((entry) => [entry.key, entry.body]), [["highlight:b", ""], ["note:n2", "整页略读"], ["highlight:a", "这里不对"], ["favorite:f", ""]]);
  assert.equal(list[2].quote, "离子 电导率");
  assert.deepEqual(groupByPage(list).map(({ page, items }) => [page, items.length]), [[1, 1], [2, 2], [3, 1]]);
});

test("不该认成批注的：AI 回答存下来的、另一栏的、另一版译文的、没选字的；一条高亮只收一条", () => {
  const a = highlight("a", 2, 0.5, "离子", { pane: "translated", versionId: "v1" });
  const anchor = noteAnchorOfHighlight(a);
  const keysOf = (notes) => buildAnnotations({ highlights: [a], notes }).map((entry) => entry.key).sort();
  assert.deepEqual(keysOf([note("n", anchor, "批注")]), ["highlight:a"]);
  assert.deepEqual(keysOf([note("n", anchor, "回答", { source: { conversationId: "c", messageId: "m" } })]), ["highlight:a", "note:n"]);
  assert.deepEqual(keysOf([note("n", { ...anchor, pane: "source" }, "x")]), ["highlight:a", "note:n"]);
  assert.deepEqual(keysOf([note("n", { ...anchor, translationVersion: "v2" }, "x")]), ["highlight:a", "note:n"]);
  assert.deepEqual(keysOf([note("n", { ...anchor, selectedText: "" }, "x")]), ["highlight:a", "note:n"]);
  assert.deepEqual(keysOf([note("n", anchor, "一"), note("m", anchor, "二")]), ["highlight:a", "note:m"]);
});

test("筛和搜：只看写了字的；书上的字和自己写的都搜，几个词都要有", () => {
  const a = highlight("a", 1, 0.1, "Ionic Conductivity");
  const list = buildAnnotations({ highlights: [a, highlight("b", 1, 0.2, "ionic radius")], notes: [note("n", noteAnchorOfHighlight(a), "和第 3 节矛盾")] });
  assert.deepEqual(filterAnnotations(list, "written").map((entry) => entry.key), ["highlight:a"]);
  assert.equal(filterAnnotations(list, "all", "ionic").length, 2);
  assert.deepEqual(filterAnnotations(list, "all", "ionic 矛盾").map((entry) => entry.key), ["highlight:a"]);
});

test("导出 Markdown：书名、按页分、书上的字是引用、译文标出来、回答里的出处记号去掉；空的是空串", () => {
  const a = highlight("a", 2, 0.5, "离子", { pane: "translated" });
  const list = buildAnnotations({ highlights: [a], notes: [note("n", noteAnchorOfHighlight(a), "见 [[p2-b1#3]]。"), note("m", { page: 5 }, "略读")] });
  assert.equal(annotationsMarkdown(list, "电解质"), "# 电解质\n\n## 第 2 页\n\n> 离子（译文）\n\n见。\n\n## 第 5 页\n\n略读\n");
  assert.equal(annotationsMarkdown([]), "");
});

test("批注面板自己定宽度，不占半个屏幕；Markdown 照旧用分栏线拖的", () => {
  assert.equal(readerPanelWidth("annotations"), 340);
  assert.equal(readerPanelWidth("markdown"), 0);
});

async function withPanel(run, { highlights = mockReaderHighlights, notes = mockReaderNotes, documentId }) {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
  const keys = ["window", "document", "navigator", "localStorage", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent", "FocusEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const { getReaderAdapters, setReaderAdapters } = await import("../../../packages/reader/src/adapters.ts");
  const before = getReaderAdapters();
  try {
    setReaderAdapters({ sessionData: { highlights, ask: notes ? { notes } : null } });
    const React = await import("react");
    const { act, createElement: h } = React;
    const { createRoot } = await import("react-dom/client");
    const { ReaderExtensionsProvider, createContributionStore } = await import("../../../packages/reader/src/extensions/registry.tsx");
    const { ReaderAnnotationsProvider, useReaderAnnotations } = await import("../../../packages/reader/src/annotations/annotations-state.tsx");
    const { ReaderAnnotationsPanel } = await import("../../../packages/reader/src/annotations/AnnotationsPanel.tsx");
    const { AnnotationUndo } = await import("../../../packages/reader/src/annotations/AnnotationUndo.tsx");
    const jumps = [];
    let state;
    let closed = 0;
    const api = {
      documentId, resetKey: `document:${documentId}`, title: "", versionId: null, visibleMode: "source",
      currentPage: () => 4, goToPage: (...args) => jumps.push(args), setWorkspace: (mode) => jumps.push([mode]), openPanel() {},
    };
    function Body({ open }) {
      state = useReaderAnnotations();
      return h(React.Fragment, null, h(ReaderAnnotationsPanel, { open, onClose: () => { closed += 1; } }), h(AnnotationUndo, { removed: state.removed, onUndo: state.undo }));
    }
    const store = createContributionStore();
    const root = createRoot(document.getElementById("root"));
    const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    const render = async (open, over = {}) => {
      await act(async () => root.render(h(ReaderExtensionsProvider, { api: { ...api, ...over }, store }, h(ReaderAnnotationsProvider, null, h(Body, { open })))));
      await settle();
    };
    await render(true);
    const click = async (selector) => {
      const element = document.querySelector(selector);
      assert.ok(element, `没有 ${selector}`);
      await act(async () => element.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })));
      await settle();
    };
    const type = (selector, value) => act(async () => {
      const element = document.querySelector(selector);
      Object.getOwnPropertyDescriptor(dom.window.HTMLTextAreaElement.prototype, "value").set.call(element, value);
      element.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    });
    const press = async (selector, key, init = {}) => {
      await act(async () => document.querySelector(selector).dispatchEvent(new dom.window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init })));
      await settle();
    };
    await run({ click, type, press, render, settle, jumps, act, get state() { return state; }, get closed() { return closed; } });
    await act(async () => root.unmount());
    await new Promise((resolve) => setTimeout(resolve, 0));
  } finally {
    setReaderAdapters(before);
    for (const [key, descriptor] of Object.entries(previous)) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
    dom.window.close();
  }
}

const rows = () => [...document.querySelectorAll(".reader-annotation")];
const plain = { pane: "source", versionId: null, itemId: null, color: "yellow", rects: [{ x: 0.1, y: 0.3, w: 0.4, h: 0.02 }] };

test("给高亮写批注：Esc 就存下（不关面板），存成同一处的笔记；清空就是删掉，能撤销", async () => {
  const documentId = "ann-write";
  await mockReaderHighlights.create(documentId, { ...plain, page: 4, text: "离子电导率" });
  await withPanel(async (ui) => {
    assert.equal(rows().length, 1);
    await ui.click('[aria-label="写批注"]');
    await ui.type(".reader-annotation-editor textarea", "和第 3 节矛盾");
    await ui.press(".reader-annotation-editor textarea", "Escape");
    assert.equal(ui.closed, 0, "Esc 把面板也关了");
    assert.equal(document.querySelector(".reader-annotation-editor"), null);
    const [saved] = await mockReaderNotes.list(documentId);
    assert.equal(saved.body, "和第 3 节矛盾");
    assert.deepEqual([saved.anchor.page, saved.anchor.selectedText, saved.anchor.point], [4, "离子电导率", { x: 0.1, y: 0.3 }]);
    assert.equal(rows().length, 1, "批注另外排了一条");
    await ui.click('[aria-label="改"]');
    await ui.type(".reader-annotation-editor textarea", " ");
    await ui.press(".reader-annotation-editor textarea", "Enter", { metaKey: true });
    assert.equal((await mockReaderNotes.list(documentId)).length, 0);
    assert.equal(rows().length, 1, "高亮不该跟着没了");
    await ui.click(".reader-note-saved-show");
    assert.equal((await mockReaderNotes.list(documentId))[0].body, "和第 3 节矛盾");
  }, { documentId });
});

test("写到一半换书：字存在原来那本书上", async () => {
  const documentId = "ann-switch";
  await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "甲" });
  await withPanel(async (ui) => {
    await ui.click('[aria-label="写批注"]');
    await ui.type(".reader-annotation-editor textarea", "写到一半");
    await ui.render(true, { documentId: "ann-other", resetKey: "document:ann-other" });
    assert.equal((await mockReaderNotes.list(documentId))[0]?.body, "写到一半");
    assert.equal((await mockReaderNotes.list("ann-other")).length, 0, "记到新书上了");
    assert.equal(rows().length, 0);
  }, { documentId });
});

test("删带批注的高亮：两样一起删、不先问，撤销两样都回来", async () => {
  const documentId = "ann-undo";
  const made = await mockReaderHighlights.create(documentId, { ...plain, page: 2, text: "乙" });
  await mockReaderNotes.create({ documentId, anchor: noteAnchorOfHighlight(made), body: "批注" });
  await withPanel(async (ui) => {
    await ui.click('[aria-label="删除"]');
    assert.equal(rows().length, 0);
    assert.equal((await mockReaderHighlights.list(documentId)).length + (await mockReaderNotes.list(documentId)).length, 0);
    assert.match(document.querySelector(".reader-note-saved").textContent, /已删除高亮/);
    await ui.click(".reader-note-saved-show");
    assert.deepEqual(ui.state.annotations.map((entry) => [entry.quote, entry.body]), [["乙", "批注"]]);
  }, { documentId });
});

test("点一条跳过去：另一栏的先切过去；记一笔记在正读的那页", async () => {
  const documentId = "ann-jump";
  await mockReaderHighlights.create(documentId, { ...plain, pane: "translated", page: 3, text: "丙" });
  await withPanel(async (ui) => {
    await ui.click(".reader-annotation-quote");
    assert.deepEqual(ui.jumps, [["translated"], [3, "translated", "批注"]]);
    assert.equal(ui.state.focus.from, "list");
    await ui.act(async () => document.querySelector(".reader-annotation-composer textarea").focus());
    await ui.type(".reader-annotation-composer textarea", "整页略读");
    await ui.press(".reader-annotation-composer textarea", "Enter", { ctrlKey: true });
    const [saved] = await mockReaderNotes.list(documentId);
    assert.deepEqual([saved.body, saved.anchor.page], ["整页略读", 4]);
    assert.equal(document.querySelector(".reader-annotation-composer textarea").value, "");
  }, { documentId });
});

test("读不出来写原因、能重试，不说成「还没有」；没存成的字还在框里；没有笔记端口就灰掉写批注", async () => {
  const documentId = "ann-fail";
  let broken = true;
  const flaky = { ...mockReaderHighlights, list: async (id) => { if (broken) throw new Error("连不上后端"); return mockReaderHighlights.list(id); } };
  await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "丁" });
  await withPanel(async (ui) => {
    assert.match(document.querySelector(".reader-annotations-scroll").textContent, /高亮没读出来：连不上后端/);
    assert.equal(document.querySelector(".reader-annotations-empty"), null);
    broken = false;
    await ui.click(".reader-annotation-failure button");
    assert.equal(rows().length, 1);
    await ui.click('[aria-label="写批注"]');
    await ui.type(".reader-annotation-editor textarea", "没存成的字");
    await ui.press(".reader-annotation-editor textarea", "Escape");
    assert.equal(document.querySelector(".reader-annotation-editor textarea").value, "没存成的字");
    assert.match(document.querySelector(".reader-annotation-editor").textContent, /没存成：磁盘满了/);
  }, { documentId, highlights: flaky, notes: { ...mockReaderNotes, create: async () => { throw new Error("磁盘满了"); } } });
  await withPanel(async () => {
    const write = document.querySelector('[aria-label="写批注"]');
    assert.equal(write.disabled, true);
    assert.match(write.title, /只能看/);
    assert.equal(document.querySelector(".reader-annotation-composer"), null);
  }, { documentId, notes: null });
});

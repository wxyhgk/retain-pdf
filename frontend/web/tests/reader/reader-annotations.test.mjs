/** 笔记面板（2026-12-24）：高亮、笔记、收藏合成一张单子；给高亮写批注存成同一处的笔记；删了能撤销；读不出来说原因。 */
import test, { before } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { mergeNotes } from "@retainpdf/notes";

import {
  buildAnnotations,
  filterAnnotations,
  groupByPage,
  noteAnchorOfHighlight,
} from "../../../packages/reader/src/shared/content/reader-annotations.ts";
import { notesMarkdown, rulerEntries } from "../../../packages/reader/src/shared/content/reader-ruler.ts";
import { forgetAnnotationDraftsInMemory } from "../../../packages/reader/src/annotations/annotation-drafts.ts";
import { readerPanelWidth } from "../../../packages/reader/src/components/react-pdf/reader-dock-tabs.ts";
import { mockReaderHighlights } from "../../src/platform/mock/reader-highlights.ts";
import { mockReaderNotes } from "../../src/platform/mock/reader-notes.ts";

// 合正文的那块是用到才下的：先下好，慢的机器上不会等不及。
before(() => mergeNotes("", "", ""));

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

test("搜：书上的字和自己写的都搜，几个词都要有", () => {
  const a = highlight("a", 1, 0.1, "Ionic Conductivity");
  const list = buildAnnotations({ highlights: [a, highlight("b", 1, 0.2, "ionic radius")], notes: [note("n", noteAnchorOfHighlight(a), "和第 3 节矛盾")] });
  assert.equal(filterAnnotations(list, "ionic").length, 2);
  assert.deepEqual(filterAnnotations(list, "ionic 矛盾").map((entry) => entry.key), ["highlight:a"]);
});

test("导出 Markdown：书名、按页分、书上的字是引用、译文标出来、回答里的出处记号去掉；空的是空串", () => {
  const a = highlight("a", 2, 0.5, "离子", { pane: "translated" });
  const list = buildAnnotations({ highlights: [a], notes: [note("n", noteAnchorOfHighlight(a), "见 [[p2-b1#3]]。"), note("m", { page: 5 }, "略读")] });
  const asked = [{ key: "ask:1", kind: "ask", page: 5, pane: "source", y: 0.9, title: "为什么？" }, { key: "quiz:1", kind: "quiz", page: 6, pane: "source", y: 0, title: "哪一个对" }];
  assert.equal(notesMarkdown(rulerEntries(list, asked, (body) => body), "电解质"), "# 电解质\n\n## 第 2 页\n\n> 离子（译文）\n\n见。\n\n## 第 5 页\n\n略读\n\n问过：为什么？\n\n## 第 6 页\n\n做过的题：哪一个对\n");
  assert.equal(notesMarkdown([]), "");
});

test("笔记面板自己定宽度，不占半个屏幕；Markdown 照旧用分栏线拖的", () => {
  assert.equal(readerPanelWidth("annotations"), 340);
  assert.equal(readerPanelWidth("markdown"), 0);
});

async function withPanel(run, { highlights = mockReaderHighlights, notes = mockReaderNotes, documentId, stored = {} }) {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
  // 没给 addEventListener：笔记编辑器在这里装不起来，写字走的是普通输入框那条退路（编辑器真装上的在 tests/notes/）。
  const keys = ["window", "document", "navigator", "localStorage", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent", "FocusEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  for (const [key, value] of Object.entries(stored)) localStorage.setItem(key, value);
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
    const { useAnnotationMargin } = await import("../../../packages/reader/src/annotations/AnnotationMargin.tsx");
    const { AnnotationUndo } = await import("../../../packages/reader/src/annotations/AnnotationUndo.tsx");
    const jumps = [];
    let state;
    let margin;
    let opened = 0;
    let closed = 0;
    const api = {
      documentId, resetKey: `document:${documentId}`, title: "", versionId: null, bookmarks: [], visibleMode: "source",
      currentPage: () => 4, goToPage: (...args) => jumps.push(args), setWorkspace: (mode) => jumps.push([mode]), openPanel() { opened += 1; },
    };
    function Body({ open }) {
      state = useReaderAnnotations();
      margin = useAnnotationMargin();
      // 面板关着时画页边开着的那几条（页边够宽的样子）。
      return h(React.Fragment, null, open ? null : margin.filter((entry) => entry.open).map((entry) => h("aside", { key: entry.key }, entry.body(false))), h(ReaderAnnotationsPanel, { open, onClose: () => { closed += 1; } }), h(AnnotationUndo, { removed: state.removed, onUndo: state.undo }));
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
    await run({ click, type, press, render, settle, jumps, act, get state() { return state; }, get margin() { return margin; }, get opened() { return opened; }, get closed() { return closed; } });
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

test("标为重点：高亮带批注的记在高亮上，删了撤销还是重点；没标成退回去、说一句", async () => {
  const documentId = "ann-important";
  const made = await mockReaderHighlights.create(documentId, { ...plain, page: 2, text: "戊" });
  await mockReaderNotes.create({ documentId, anchor: noteAnchorOfHighlight(made), body: "批注" });
  await mockReaderNotes.create({ documentId, anchor: { page: 5, pane: "source", itemId: null, point: null, selectedText: "" }, body: "单独一条" });
  await withPanel(async (ui) => {
    await ui.click('[aria-label="标为重点"]');
    assert.deepEqual([(await mockReaderHighlights.list(documentId))[0].important, (await mockReaderNotes.list(documentId))[0].important], [true, false]);
    assert.match(rows()[0].textContent, /重点/);
    await ui.click('[aria-label="删除"]');
    await ui.click(".reader-note-saved-show");
    assert.deepEqual(ui.state.annotations.map((entry) => [entry.body, entry.important]), [["批注", true], ["单独一条", false]]);
    await ui.click('[aria-label="标为重点"]');
    assert.equal((await mockReaderNotes.list(documentId)).find(({ body }) => body === "单独一条").important, true);
    const { update } = mockReaderNotes;
    try {
      mockReaderNotes.update = async () => { throw new Error("断了"); };
      await ui.act(async () => { await ui.state.setImportant(ui.state.annotations[1], false); });
    } finally {
      mockReaderNotes.update = update;
    }
    assert.equal(ui.state.annotations[1].important, true, "没存成没退回去");
    assert.match(ui.state.problem, /没标成：断了/);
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

/** 能卡住、能弄坏的笔记端口。 */
function touchyNotes() {
  const gate = { hold: null, fail: "" };
  const pass = async () => {
    if (gate.hold) await gate.hold;
    if (gate.fail) throw new Error(gate.fail);
  };
  const wrap = (name) => async (...args) => { await pass(); return mockReaderNotes[name](...args); };
  return { gate, port: { ...mockReaderNotes, create: wrap("create"), update: wrap("update"), remove: wrap("remove") } };
}
const holdUp = (gate) => {
  let release;
  gate.hold = new Promise((resolve) => { release = () => { gate.hold = null; resolve(); }; });
  return () => release();
};
const EDITOR = ".reader-annotation-editor textarea";
const bodies = async (documentId) => (await mockReaderNotes.list(documentId)).map((entry) => entry.body).sort();

test("存的当口接着写：不收起、后写的不丢；这时关面板也存成最后写的那一版，不多出一条", async () => {
  const documentId = "ann-inflight";
  await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "戊" });
  const { gate, port } = touchyNotes();
  await withPanel(async (ui) => {
    await ui.click('[aria-label="写批注"]');
    await ui.type(EDITOR, "先写");
    const release = holdUp(gate);
    await ui.press(EDITOR, "Enter", { metaKey: true });
    await ui.type(EDITOR, "先写，再写");
    release();
    await ui.settle();
    assert.equal(document.querySelector(EDITOR).value, "先写，再写", "编辑框收起了");
    const again = holdUp(gate);
    await ui.press(EDITOR, "Enter", { metaKey: true });
    await ui.type(EDITOR, "先写，再写，最后写");
    await ui.render(false);
    again();
    await ui.settle();
    await ui.settle();
    assert.deepEqual(await bodies(documentId), ["先写，再写，最后写"]);
  }, { documentId, notes: port });
});

test("没存成就关了面板、换一条写：字还在那一条里，好了再存", async () => {
  const documentId = "ann-keep";
  await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "己" });
  const { gate, port } = touchyNotes();
  await withPanel(async (ui) => {
    gate.fail = "连不上后端";
    await ui.click('[aria-label="写批注"]');
    await ui.type(EDITOR, "别丢");
    await ui.render(false);
    await ui.settle();
    await ui.render(true);
    assert.equal(document.querySelector(EDITOR)?.value, "别丢");
    assert.match(document.querySelector(".reader-annotation-editor").textContent, /没存成：连不上后端/);
    gate.fail = "";
    await ui.press(EDITOR, "Escape");
    await ui.settle();
    assert.deepEqual(await bodies(documentId), ["别丢"]);
    assert.equal(document.querySelector(EDITOR), null);
  }, { documentId, notes: port });
});

test("写到一半页面整个没了（刷新、浏览器返回）：下次打开接着存上", async () => {
  const documentId = "ann-reload";
  const made = await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "庚" });
  forgetAnnotationDraftsInMemory();
  await withPanel(async (ui) => {
    await ui.settle();
    assert.deepEqual(await bodies(documentId), ["写到一半"]);
    assert.equal(localStorage.length, 0, "存成了草稿该清掉");
  }, { documentId, stored: { [`retainpdf:reader:annotation-draft:v1:${documentId}:highlight:${made.id}`]: JSON.stringify({ text: "写到一半", base: "" }) } });
});

test("笔记没读出来时不让写；动笔时没看到的旧批注不盖掉，接在后面", async () => {
  const documentId = "ann-merge";
  const made = await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "辛" });
  await mockReaderNotes.create({ documentId, anchor: noteAnchorOfHighlight(made), body: "旧批注" });
  let broken = true;
  const notes = { ...mockReaderNotes, list: async (id) => { if (broken) throw new Error("断了"); return mockReaderNotes.list(id); } };
  await withPanel(async (ui) => {
    assert.equal(document.querySelector('[aria-label="写批注"]').disabled, true);
    await ui.act(async () => ui.state.setEditing(`highlight:${made.id}`));
    await ui.type(EDITOR, "新写的");
    await ui.press(EDITOR, "Escape");
    assert.deepEqual(await bodies(documentId), ["旧批注"], "多建了一条");
    broken = false;
    await ui.click(".reader-annotation-failure button");
    await ui.settle();
    assert.deepEqual(await bodies(documentId), ["旧批注\n\n新写的"]);
    assert.equal(rows().length, 1);
  }, { documentId, notes });
});

test("连着删两条：一次撤销都回来；没放回来的留着能重试", async () => {
  const documentId = "ann-undo-two";
  for (const text of ["壬", "癸"]) {
    const made = await mockReaderHighlights.create(documentId, { ...plain, page: 1, text });
    await mockReaderNotes.create({ documentId, anchor: noteAnchorOfHighlight(made), body: `${text}的批注` });
  }
  const { gate, port } = touchyNotes();
  await withPanel(async (ui) => {
    await ui.click('[aria-label="删除"]');
    await ui.click('[aria-label="删除"]');
    assert.match(document.querySelector(".reader-note-saved").textContent, /已删除 2 条/);
    gate.fail = "断了";
    await ui.click(".reader-note-saved-show");
    await ui.settle();
    assert.match(document.querySelector(".reader-note-saved").textContent, /没放回来重试/);
    gate.fail = "";
    await ui.click(".reader-note-saved-show");
    await ui.settle();
    assert.deepEqual(ui.state.annotations.map((entry) => `${entry.quote}:${entry.body}`).sort(), ["壬:壬的批注", "癸:癸的批注"].sort());
    assert.equal(document.querySelector(".reader-note-saved"), null);
  }, { documentId, notes: port });
});

test("批注没删成：高亮也不动，说一句原因", async () => {
  const documentId = "ann-half";
  const made = await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "子" });
  await mockReaderNotes.create({ documentId, anchor: noteAnchorOfHighlight(made), body: "批注" });
  const { gate, port } = touchyNotes();
  await withPanel(async (ui) => {
    gate.fail = "断了";
    await ui.click('[aria-label="删除"]');
    assert.deepEqual(ui.state.annotations.map((entry) => [entry.quote, entry.body]), [["子", "批注"]]);
    assert.match(ui.state.problem, /没删成：断了/);
    assert.equal(document.querySelector(".reader-note-saved"), null);
  }, { documentId, notes: port });
});

test("记一笔连着记：存完接着写还有「记下」和页码；存的当口写的不丢", async () => {
  const documentId = "ann-jot";
  const { gate, port } = touchyNotes();
  const JOT = ".reader-annotation-composer textarea";
  await withPanel(async (ui) => {
    await ui.act(async () => document.querySelector(JOT).focus());
    await ui.type(JOT, "一");
    const release = holdUp(gate);
    await ui.press(JOT, "Enter", { metaKey: true });
    await ui.type(JOT, "一二");
    release();
    await ui.settle();
    assert.equal(document.querySelector(JOT).value, "二");
    assert.match(document.querySelector(".reader-annotation-composer-foot").textContent, /第 4 页/);
    await ui.press(JOT, "Enter", { metaKey: true });
    assert.deepEqual(await bodies(documentId), ["一", "二"]);
  }, { documentId, notes: port });
});

/** 假的书页区：书页右边空着 blank 像素。 */
function shellWith(blank) {
  const shell = document.createElement("div");
  shell.innerHTML = '<div class="reader-react-pdf-pane"><div class="reader-react-pdf-page-slot" data-reader-page="1" data-reader-pane="source"></div></div>';
  const rect = (left, right) => ({ left, right, width: right - left, top: 0, bottom: 900, height: 900 });
  shell.firstChild.getBoundingClientRect = () => rect(0, 1000 + blank);
  shell.firstChild.firstChild.getBoundingClientRect = () => rect(300, 1000);
  return shell;
}

test("页边够宽：批注直接写在页边，不开面板；只划了没写的不占页边；写完露出头一行", async () => {
  const documentId = "ann-margin";
  const made = await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "子" });
  await withPanel(async (ui) => {
    await ui.render(false, { shellEl: shellWith(380) });
    assert.equal(ui.margin.length, 0);
    await ui.act(async () => ui.state.annotate(ui.state.highlights.highlights[0]));
    assert.equal(ui.opened, 0);
    assert.deepEqual(ui.margin.map(({ key, open }) => [key, open]), [[`highlight:${made.id}`, true]]);
    await ui.type("aside textarea", "写在边上");
    await ui.press("aside textarea", "Escape");
    assert.deepEqual((await mockReaderNotes.list(documentId)).map(({ body }) => body), ["写在边上"]);
    assert.deepEqual(ui.margin.map(({ title, open }) => [title, open]), [["写在边上", false]], "写完收成一行");
    await ui.act(async () => ui.margin[0].toggle(true));
    assert.match(document.querySelector("aside").textContent, /子写在边上\s*改标为重点删/);
    await ui.act(async () => ui.state.margin.setOpen("ask:1"));
    assert.equal(ui.margin[0].open, false, "页边同一时间只开一条");
    await ui.act(async () => ui.margin[0].toggle(true));
    assert.equal(ui.state.margin.open, null);
  }, { documentId });
});

test("页边不够宽、面板已经开着：照旧写在面板里", async () => {
  const documentId = "ann-margin-narrow";
  await mockReaderHighlights.create(documentId, { ...plain, page: 1, text: "丑" });
  await withPanel(async (ui) => {
    await ui.render(false, { shellEl: shellWith(40) });
    await ui.act(async () => ui.state.annotate(ui.state.highlights.highlights[0]));
    assert.equal(ui.opened, 1);
    await ui.render(true, { shellEl: shellWith(380), activePanel: "annotations" });
    await ui.act(async () => ui.state.annotate(ui.state.highlights.highlights[0]));
    assert.equal(ui.opened, 2);
    assert.equal(ui.margin.length, 0, "面板里写着时页边不再开一份");
  }, { documentId });
});

test("右键记的一笔写在页边：点到别处就存，空着就不要了", async () => {
  const documentId = "ann-margin-draft";
  await withPanel(async (ui) => {
    await ui.render(false);
    const anchor = { page: 2, pane: "source", point: { x: 0.2, y: 0.6 }, itemId: null, selectedText: "" };
    await ui.act(async () => ui.state.notes.startDraft(anchor));
    assert.deepEqual(ui.margin.map(({ key, y, open }) => [key, y, open]), [["note:draft", 0.6, true]]);
    await ui.press("aside textarea", "Escape");
    assert.equal(ui.margin.length, 0);
    await ui.act(async () => ui.state.notes.startDraft(anchor));
    await ui.type("aside textarea", "记一下");
    await ui.press("aside textarea", "Enter", { metaKey: true });
    assert.deepEqual((await mockReaderNotes.list(documentId)).map(({ body, anchor: { page } }) => [body, page]), [["记一下", 2]]);
    assert.deepEqual(ui.margin.map(({ title }) => title), ["记一下"]);
  }, { documentId });
});

const changed = (note) => Object.assign(new Error("别处改过"), { status: 409, current: note });

test("写的当口别处也改了：不同的段合在一起，灰字说一句，下次改完就没了", async () => {
  const documentId = "ann-both-sides";
  const made = await mockReaderNotes.create({ documentId, anchor: { page: 1, pane: "source" }, body: "第一段\n\n第二段" });
  await withPanel(async (ui) => {
    await ui.act(async () => ui.state.setEditing(`note:${made.id}`));
    await ui.type(EDITOR, "第一段\n\n第二段我改了");
    await mockReaderNotes.update(documentId, made.id, { body: "第一段平板改了\n\n第二段" });
    await ui.press(EDITOR, "Escape");
    await ui.settle();
    assert.deepEqual(await bodies(documentId), ["第一段平板改了\n\n第二段我改了"]);
    assert.match(document.querySelector(".reader-note-mixed").textContent, /别处也改过，合在一起了/);
    await ui.act(async () => ui.state.setEditing(`note:${made.id}`));
    assert.equal(document.querySelector(EDITOR).value, "第一段平板改了\n\n第二段我改了");
    await ui.type(EDITOR, "都改好了");
    await ui.press(EDITOR, "Escape");
    assert.deepEqual(await bodies(documentId), ["都改好了"]);
    assert.equal(document.querySelector(".reader-note-mixed"), null);
  }, { documentId });
});

test("同一段两边都改：上下都留着；一直对不上就说一句，字还在框里", async () => {
  const documentId = "ann-same-place";
  const made = await mockReaderNotes.create({ documentId, anchor: { page: 1, pane: "source" }, body: "原来的" });
  let stuck = false;
  const notes = { ...mockReaderNotes, update: async (...args) => { if (stuck) throw changed({ ...made, body: `${Math.random()}` }); return mockReaderNotes.update(...args); } };
  await withPanel(async (ui) => {
    await ui.act(async () => ui.state.setEditing(`note:${made.id}`));
    await ui.type(EDITOR, "我说重力不管");
    await mockReaderNotes.update(documentId, made.id, { body: "平板说要算" });
    await ui.press(EDITOR, "Escape");
    await ui.settle();
    assert.deepEqual(await bodies(documentId), ["平板说要算\n\n我说重力不管"]);
    assert.match(document.querySelector(".reader-note-mixed").textContent, /同一段两边都改过，上下都留着/);
    stuck = true;
    await ui.act(async () => ui.state.setEditing(`note:${made.id}`));
    await ui.type(EDITOR, "再写一句");
    await ui.press(EDITOR, "Escape");
    await ui.settle();
    assert.match(document.querySelector(".reader-annotation-editor .reader-annotation-failure").textContent, /没存成/);
    assert.equal(document.querySelector(EDITOR).value, "再写一句");
  }, { documentId, notes });
});

test("合的当口又接着写：不打断，下一次存再合进去，一个字不少也不重复", async () => {
  const documentId = "ann-merge-later";
  const made = await mockReaderNotes.create({ documentId, anchor: { page: 1, pane: "source" }, body: "开头" });
  const { gate, port } = touchyNotes();
  await withPanel(async (ui) => {
    await ui.act(async () => ui.state.setEditing(`note:${made.id}`));
    await ui.type(EDITOR, "开头\n\n写了一");
    await mockReaderNotes.update(documentId, made.id, { body: "别处加的\n\n开头" });
    const release = holdUp(gate);
    await ui.press(EDITOR, "Escape");
    await ui.type(EDITOR, "开头\n\n写了一\n\n写了二");
    await ui.act(async () => release());
    await ui.settle();
    await ui.settle();
    assert.equal(document.querySelector(EDITOR).value, "开头\n\n写了一\n\n写了二", "正写着的框不动");
    await ui.press(EDITOR, "Escape");
    await ui.settle();
    assert.deepEqual(await bodies(documentId), ["别处加的\n\n开头\n\n写了一\n\n写了二"]);
  }, { documentId, notes: port });
});

test("看旧的：没有旧的灰着；打开看最近一份，换回去，现在的也留下一份", async () => {
  const documentId = "ann-versions";
  const made = await mockReaderNotes.create({ documentId, anchor: { page: 1, pane: "source" }, body: "第一版" });
  const clock = '[aria-label="看旧的"]';
  await withPanel(async (ui) => {
    await ui.act(async () => document.querySelector(clock).focus());
    await ui.settle();
    assert.equal(document.querySelector(clock).disabled, true);
    assert.match(document.querySelector(clock).title, /还没有旧的/);
    await ui.act(async () => ui.state.setEditing(`note:${made.id}`));
    await ui.type(EDITOR, "第二版");
    await ui.press(EDITOR, "Escape");
    await ui.click(clock);
    await ui.settle();
    const versions = [...document.querySelectorAll(".reader-note-version")];
    assert.deepEqual(versions.map((row) => row.getAttribute("aria-pressed")), ["false", "true"]);
    assert.match(versions[1].textContent, /^今天 \d\d:\d\d 换下的第一版$/);
    await ui.act(async () => [...document.querySelectorAll(".reader-note-versions-word")].find((word) => word.textContent === "换回这一份").click());
    await ui.settle();
    assert.deepEqual(await bodies(documentId), ["第一版"]);
    assert.equal(document.querySelector(".reader-note-versions"), null);
    assert.deepEqual((await mockReaderNotes.versions(documentId, made.id)).map(({ preview }) => preview), ["第二版", "第一版"]);
  }, { documentId });
});

test("旧后端没有版本：钟灰着写原因，不去问；宿主不给就没有钟", async () => {
  const documentId = "ann-old-backend";
  await mockReaderNotes.create({ documentId, anchor: { page: 1, pane: "source" }, body: "字" });
  const asked = [];
  const list = async (id) => (await mockReaderNotes.list(id)).map(({ revision: _revision, ...rest }) => rest);
  await withPanel(async (ui) => {
    await ui.act(async () => document.querySelector('[aria-label="复制"]').focus());
    assert.match(document.querySelector('[aria-label="看旧的"]').title, /后端版本太旧/);
    assert.deepEqual(asked, []);
  }, { documentId, notes: { ...mockReaderNotes, list, versions: async (...args) => { asked.push(args); return []; } } });
  const { versions: _versions, version: _version, ...plainPort } = mockReaderNotes;
  await withPanel(async () => assert.equal(document.querySelector('[aria-label="看旧的"]'), null), { documentId, notes: plainPort });
});

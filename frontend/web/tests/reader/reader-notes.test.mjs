/** 阅读页笔记（2026-11-29 用户定存库）：排序、标题、位置、「存成笔记」、演示数据、后端记录映射、便签和卡片。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

import { DRAFT_NOTE_ID, noteTitle, sortNotes } from "../../../packages/reader/src/ask/notes/use-reader-notes.ts";
import { anchorOfContext, answerNoteAction, toNoteAnchor } from "../../../packages/reader/src/ask/notes/note-actions.tsx";
import { mockReaderNotes } from "../../src/platform/mock/reader-notes.ts";
import { createNoteBody, fromNoteRecord, patchNoteBody } from "../../src/features/reader/domain/reader-notes-record.ts";
import { noteFailure } from "../../src/features/reader/domain/reader-notes-port.ts";

const note = (id, page, y, createdAt = "2026-11-29T00:00:00Z") => ({ id, documentId: "doc", anchor: { page, pane: "source", point: y === null ? null : { x: 0.5, y } }, body: id, createdAt, updatedAt: createdAt });

test("笔记按页、页内高低、建的先后排；标题取正文第一行有字的、去掉 Markdown 记号、太长截短", () => {
  assert.deepEqual(sortNotes([note("c", 3, 0.2), note("a", 1, 0.9), note("b", 3, 0.1), note("d", 3, 0.1, "2026-11-29T01:00:00Z")]).map((entry) => entry.id), ["a", "b", "d", "c"]);
  assert.equal(noteTitle("\n## **离子电导率** 为什么低\n后面"), "离子电导率 为什么低");
  assert.equal(noteTitle("   "), "（空笔记）");
  assert.equal(noteTitle("一".repeat(50), 10), `${"一".repeat(10)}…`);
});

test("右键那一处 → 笔记位置：译文栏带正在读的那版；问题的出处 → 位置：结构化出处照它，只带页码的钉在那页（没有点）", () => {
  const anchor = { pane: "translated", page: 5, itemId: "p5-b2", selection: "离子", sourceText: "", translatedText: "", section: "", point: { x: 0.1, y: 0.4 } };
  assert.deepEqual(toNoteAnchor(anchor, "v-2"), { page: 5, pane: "translated", translationVersion: "v-2", itemId: "p5-b2", point: { x: 0.1, y: 0.4 }, selectedText: "离子" });
  assert.equal(toNoteAnchor({ ...anchor, pane: "source" }, "v-2").translationVersion, undefined, "原文栏不带版本");
  const pointOf = (itemId) => (itemId ? { x: 0.2, y: 0.3 } : null);
  const structured = { page: 7, label: "第 7 页", data: { retainpdf: { selection: { page: 7, pane: "source", item_ids: ["p7-b1"], selected_text: "定义" } } } };
  assert.deepEqual(anchorOfContext(structured, pointOf, "translated"), { page: 7, pane: "source", itemId: "p7-b1", point: { x: 0.2, y: 0.3 }, selectedText: "定义" });
  assert.deepEqual(anchorOfContext({ page: 42, label: "第 42 页" }, pointOf, "translated"), { page: 42, pane: "translated", itemId: null, point: null, selectedText: "" });
  assert.equal(anchorOfContext({ label: "整本书" }, pointOf, "source"), null, "没页码的问（整本书）：不给存");
});

test("回答底下「存成笔记」：选着一段存那段、不然整条，记下来源；问的不在书上不出", () => {
  const saved = [];
  const action = answerNoteAction({
    anchorOf: (target) => (target.page ? { page: target.page, pane: "source" } : null),
    sourceOf: (questionId) => (questionId ? { conversationId: "c1", messageId: `stored-${questionId}` } : null),
    save: (...args) => saved.push(args),
  });
  assert.equal(action.label, "存成笔记");
  assert.equal(action.available({ label: "整本书" }), false);
  assert.equal(action.available({ page: 3, label: "第 3 页" }), true);
  action.run({ page: 3, label: "第 3 页" }, { text: "整条回答", selection: "  选的那段 ", questionId: "q1" });
  action.run({ page: 3, label: "第 3 页" }, { text: "整条回答", selection: "" });
  assert.deepEqual(saved, [
    [{ page: 3, pane: "source" }, "选的那段", { conversationId: "c1", messageId: "stored-q1" }],
    [{ page: 3, pane: "source" }, "整条回答", null],
  ]);
});

test("演示数据照后端规矩：正文不能空；按书列；改了更新时间；删了列不出来", async () => {
  await assert.rejects(mockReaderNotes.create({ documentId: "mock-doc", anchor: { page: 1, pane: "source" }, body: "  " }), /不能空/);
  const created = await mockReaderNotes.create({ documentId: "mock-doc", anchor: { page: 2, pane: "source" }, body: "  记一笔 " });
  assert.equal(created.body, "记一笔");
  assert.ok((await mockReaderNotes.list("mock-doc")).some((entry) => entry.id === created.id));
  assert.equal((await mockReaderNotes.list("other-doc")).length, 0);
  const changed = await mockReaderNotes.update("mock-doc", created.id, { body: "改过" });
  assert.equal(changed.body, "改过");
  await assert.rejects(mockReaderNotes.remove("other-doc", created.id), /没有这条/, "删要对上是哪本书");
  await mockReaderNotes.remove("mock-doc", created.id);
  assert.ok(!(await mockReaderNotes.list("mock-doc")).some((entry) => entry.id === created.id));
});

test("后端记录 ↔ 阅读页笔记（字段照 feat/notes-store）：版本叫 translation_version_id；没有对话或消息就没有来源；建的请求体带来源", () => {
  const record = { note_id: "n1", document_id: "doc", pane: "translated", page: 9, translation_version_id: "v1", item_id: null, point: { x: 0.3, y: 0.6 }, selected_text: null, body: "正文", conversation_id: "c1", message_id: null, created_at: "t0", updated_at: "t1" };
  const mapped = fromNoteRecord(record);
  assert.deepEqual(mapped.anchor, { page: 9, pane: "translated", translationVersion: "v1", itemId: null, point: { x: 0.3, y: 0.6 }, selectedText: "" });
  assert.equal(mapped.source, null, "只有对话没有消息：不算来源");
  assert.equal(mapped.important, false, "旧后端没有这个字段");
  assert.equal(createNoteBody({ anchor: mapped.anchor, body: "正文", important: true }).important, true);
  assert.deepEqual(createNoteBody({ anchor: mapped.anchor, body: "正文", source: { conversationId: "c1", messageId: "m1" } }), {
    pane: "translated", page: 9, translation_version_id: "v1", item_id: null, point: { x: 0.3, y: 0.6 }, selected_text: "", body: "正文", conversation_id: "c1", message_id: "m1",
  });
});

test("接后端（#261）：改正文只发 body，挪位置才带位置字段；满 2000 条、版本不对、不在了给一句中文", () => {
  assert.deepEqual(patchNoteBody({ body: "改过" }), { body: "改过" }, "只改正文不动位置，免得把位置清掉");
  assert.deepEqual(patchNoteBody({ anchor: { page: 3, pane: "source", itemId: null, point: null, selectedText: "" } }), {
    pane: "source", page: 3, translation_version_id: null, item_id: null, point: null, selected_text: "",
  });
  assert.deepEqual(patchNoteBody({ important: false }), { important: false });
  assert.match(noteFailure(400, { message: "unknown field `important`, expected one of …" }).message, /后端版本太旧/);
  const limit = noteFailure(409, { error: { message: "note limit", details: { reason: "note_limit", limit: 2000 } } });
  assert.match(limit.message, /满 2000 条/);
  assert.equal(limit.status, 409);
  assert.match(noteFailure(400, { error: { details: { reason: "translation_version_not_in_document" } } }).message, /不是这本书的/);
  assert.match(noteFailure(404, {}).message, /不在了/);
  assert.equal(noteFailure(500, { message: "磁盘满了" }).message, "磁盘满了(500)");
});

test("正文的版本：改正文时带上、挪位置不带；别处改过的 409 带回现在的那条", () => {
  const record = { note_id: "n1", document_id: "doc", pane: "source", page: 9, body: "别处写的", created_at: "t0", updated_at: "t1", revision: "abc" };
  assert.equal(fromNoteRecord(record).revision, "abc");
  assert.equal("revision" in fromNoteRecord({ ...record, revision: undefined }), false);
  assert.deepEqual(patchNoteBody({ body: "改过", expectedRevision: "abc" }), { body: "改过", expected_revision: "abc" });
  assert.deepEqual(patchNoteBody({ important: true, expectedRevision: "abc" }), { important: true });
  const failure = noteFailure(409, { error: { message: "note changed", details: { reason: "note_changed", note: record } } });
  assert.deepEqual([failure.status, failure.current.id, failure.current.body, failure.current.revision], [409, "n1", "别处写的", "abc"]);
  assert.equal("current" in noteFailure(404, {}), false);
});

test("笔记的浮卡：能看、改、删；右键记一笔那张开着改，存了换成真的", async () => {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "navigator", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const { useReaderNotes } = await import("../../../packages/reader/src/ask/notes/use-reader-notes.ts");
    const { NoteCard } = await import("../../../packages/reader/src/ask/notes/NoteCard.tsx");
    await mockReaderNotes.create({ documentId: "pin-doc", anchor: { page: 4, pane: "source", point: { x: 0.5, y: 0.5 } }, body: "第一条笔记" });
    let state;
    function Probe() {
      state = useReaderNotes({ port: mockReaderNotes, documentId: "pin-doc", resetKey: "r" });
      const note = state.notes.find(({ id }) => id === state.open?.id) ?? null;
      return state.open ? React.createElement(NoteCard, { note, anchor: note?.anchor ?? state.draft, editing: state.open.editing, notes: state }) : null;
    }
    const root = createRoot(document.getElementById("root"));
    await act(async () => root.render(React.createElement(Probe)));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    await act(async () => state.setOpen({ id: state.notes[0].id, editing: false }));
    assert.ok(document.querySelector(".reader-note-card"), "点开浮卡");
    await act(async () => document.querySelector("[aria-label='改这条笔记']").dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })));
    const area = document.querySelector(".reader-note-edit textarea");
    assert.equal(area.value, "第一条笔记");
    // 右键记一笔：一张没存的开着改
    await act(async () => state.startDraft({ page: 4, pane: "source", point: { x: 0.2, y: 0.1 }, itemId: null, selectedText: "" }));
    assert.equal(state.open.id, DRAFT_NOTE_ID);
    assert.equal(document.querySelector(".reader-note-card").getAttribute("aria-label"), "记一笔");
    await act(async () => state.save(DRAFT_NOTE_ID, "新记的一笔"));
    assert.equal(state.draft, null);
    assert.equal(state.notes.length, 2);
    assert.deepEqual(state.notes.map((entry) => entry.body), ["新记的一笔", "第一条笔记"], "按页内高低：0.1 在 0.5 前面");
    await act(async () => state.remove(state.notes[0].id));
    assert.equal(state.notes.length, 1);
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});

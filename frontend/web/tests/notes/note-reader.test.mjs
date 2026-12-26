/** 阅读页里写笔记（真的编辑器）：字一敲就进草稿，没存成时框和字都在；浮卡里 Esc 是写完，不是扔掉。 */
import test from "node:test";
import assert from "node:assert/strict";
import { installNoteDom, pause } from "./editor-dom.mjs";

async function mounted(make, run) {
  const { restore } = installNoteDom();
  try {
    const { createElement } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { flushSync } = await import("react-dom");
    const root = createRoot(document.getElementById("root"));
    const render = async () => { const element = await make(createElement); flushSync(() => root.render(element)); };
    await render();
    const box = () => (document.querySelector("textarea.note-editor-plain") ? null : document.querySelector(".note-editor-host:not([hidden]) .ProseMirror"));
    for (let step = 0; step < 300 && !box(); step += 1) await pause(10);
    assert.ok(box(), "编辑器没来");
    // jsdom 里没有真的键盘：在光标处粘一段字，走的是编辑器自己的粘贴。
    const write = async (text) => {
      const event = new window.Event("paste", { bubbles: true, cancelable: true });
      event.clipboardData = { types: ["text/plain"], items: [], files: [], getData: (type) => (type === "text/plain" ? text : "") };
      box().dispatchEvent(event);
      await pause();
    };
    const press = async (key, init = {}) => {
      box().dispatchEvent(new window.KeyboardEvent("keydown", { key, keyCode: key === "Escape" ? 27 : 13, bubbles: true, cancelable: true, ...init }));
      await pause();
    };
    await run({ box, write, press, render });
    flushSync(() => root.unmount());
    await pause();
  } finally {
    restore();
  }
}

test("批注：每改一下进草稿；没存成时编辑框、字、原因都在，再按一次存上才收起", async () => {
  const entry = { key: "note:1", body: "原来 $x$", highlight: null, note: { id: "1" } };
  const drafts = new Map();
  const failures = {};
  const saved = [];
  const done = [];
  let broken = true;
  const saver = {
    drafts: { get: (key) => drafts.get(key), set: (key, value) => { if (value) drafts.set(key, value); else drafts.delete(key); } },
    failures,
    flush: async (item) => {
      const draft = drafts.get(item.key);
      if (!draft) return;
      if (broken) { failures[item.key] = "磁盘满了"; throw new Error("磁盘满了"); }
      saved.push(draft.text);
      drafts.delete(item.key);
    },
  };
  const { AnnotationEditor } = await import("../../../packages/reader/src/annotations/AnnotationEditor.tsx");
  await mounted((h) => h(AnnotationEditor, { entry, saver: { ...saver }, focused: true, onDone: (key) => done.push(key) }), async ({ box, write, press, render }) => {
    await write("，后面加的");
    assert.equal(drafts.get(entry.key).text, "原来 $x$，后面加的");
    assert.equal(drafts.get(entry.key).base, "原来 $x$");
    await press("Escape");
    await render();
    assert.deepEqual(done, []);
    assert.match(box().textContent, /后面加的/);
    assert.match(document.querySelector("[role=alert]").textContent, /没存成：磁盘满了/);
    broken = false;
    await press("Enter", { metaKey: true });
    assert.deepEqual(saved, ["原来 $x$，后面加的"]);
    assert.deepEqual(done, [entry.key]);
  });
});

test("浮卡：改了字按 Esc 是存，没改按 Esc 是收起", async () => {
  const { NoteCard } = await import("../../../packages/reader/src/ask/notes/NoteCard.tsx");
  const note = { id: "n", documentId: "d", anchor: { page: 1, pane: "source", itemId: null, point: null, selectedText: "" }, body: "一条", source: null, createdAt: "", updatedAt: "" };
  const log = [];
  const notes = { error: "", save: async (id, body) => { log.push(["save", id, body]); }, close: () => log.push(["close"]), setOpen: () => {} };
  await mounted((h) => h(NoteCard, { note, anchor: note.anchor, editing: true, notes }), async ({ write, press }) => {
    await press("Escape");
    assert.deepEqual(log, [["close"]]);
    await write("改了");
    await press("Escape");
    assert.deepEqual(log, [["close"], ["save", "n", "一条改了"]]);
  });
});

/** 写笔记的框（NoteEditor 组件）：编辑器没下好先用普通输入框，写到一半换上不丢字；失焦、换内容、收起来。 */
import test from "node:test";
import assert from "node:assert/strict";
import { installNoteDom, pause } from "./editor-dom.mjs";

async function withInput(props, run) {
  const { restore } = installNoteDom();
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  try {
    const { createElement: h, useState } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { flushSync } = await import("react-dom");
    const { NoteEditor } = await import("../../../packages/notes/dist/index.js");
    const log = [];
    const at = { text: props.value ?? "", set: null };
    function Holder() {
      const [text, setText] = useState(at.text);
      at.set = (next) => flushSync(() => setText(next));
      return h("div", null,
        h(NoteEditor, {
          label: "笔记", placeholder: "写点什么", ...props, value: text,
          onChange: (next) => { at.text = next; setText(next); },
          onFocus: () => log.push("focus"), onBlur: () => log.push("blur"), onSubmit: () => log.push("submit"), onEscape: () => log.push("escape"),
        }),
        h("i", { id: "outside", tabIndex: 0 }));
    }
    const root = createRoot(document.getElementById("root"));
    flushSync(() => root.render(h(Holder)));
    const area = () => document.querySelector("textarea.note-editor-plain");
    const editor = () => (area() ? null : document.querySelector(".note-editor-host:not([hidden]) .ProseMirror"));
    const until = async (check) => { for (let step = 0; step < 200 && !check(); step += 1) await pause(10); assert.ok(check(), "等不到"); };
    const write = (value) => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set.call(area(), value);
      area().dispatchEvent(new window.Event("input", { bubbles: true }));
    };
    await run({ at, log, area, editor, until, write });
    flushSync(() => root.unmount());
    await pause();
    assert.ok(!document.querySelector(".ProseMirror"));
  } finally {
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    restore();
  }
}

test("一出来就能写：先是普通输入框，编辑器来了接着写过的字，焦点一直在框里", () => withInput({ value: "已有", autoFocus: true }, async ({ at, log, area, editor, until, write }) => {
  assert.ok(document.activeElement === area(), "焦点在输入框里");
  write("已有的字");
  await until(editor);
  assert.ok(area() === null);
  assert.ok(document.activeElement === editor(), "焦点接到编辑器里");
  assert.equal(editor().textContent, "已有的字");
  assert.equal(at.text, "已有的字");
  await pause();
  assert.ok(!log.includes("blur"), "换的那一下不算离开");
}));

test("正在拼字就等拼完再换；在字中间改的也先不换", () => withInput({ value: "", autoFocus: true }, async ({ area, editor, until, write }) => {
  area().dispatchEvent(new window.CompositionEvent("compositionstart", { bubbles: true }));
  write("ni");
  await pause(400);
  assert.ok(editor() === null, "拼着字不换");
  write("你好");
  area().dispatchEvent(new window.CompositionEvent("compositionend", { bubbles: true }));
  area().setSelectionRange(1, 1);
  await pause(60);
  assert.ok(editor() === null, "光标在字中间不换");
  area().setSelectionRange(2, 2);
  area().dispatchEvent(new window.KeyboardEvent("keyup", { key: "ArrowRight", bubbles: true }));
  await until(editor);
  assert.equal(editor().textContent, "你好");
}));

test("点进来才下编辑器（面板底下那一行）", () => withInput({ value: "", load: "focus" }, async ({ area, editor, until, log }) => {
  await pause(100);
  assert.ok(editor() === null);
  area().focus();
  assert.deepEqual(log, ["focus"]);
  await until(editor);
}));

test("外面清空（存完）：框还在、还能接着写；离开、⌘Enter、Esc 各说一次", () => withInput({ value: "一条", autoFocus: true }, async ({ at, log, editor, until }) => {
  await until(editor);
  const dom = editor();
  assert.ok(document.activeElement === dom, "焦点接到编辑器里");
  at.set("");
  assert.equal(editor().textContent, "");
  assert.ok(document.activeElement === dom, "清空不丢焦点");
  dom.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", metaKey: true, bubbles: true, cancelable: true }));
  dom.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true, cancelable: true }));
  document.getElementById("outside").focus();
  await pause();
  assert.deepEqual(log.filter((entry) => entry !== "focus"), ["submit", "escape", "blur"]);
}));

test("普通输入框里也认 Esc 和 ⌘Enter，拼字时不认", () => withInput({ value: "字", load: "focus" }, async ({ log, area }) => {
  const press = (init) => area().dispatchEvent(new window.KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
  press({ key: "Enter", metaKey: true, isComposing: true });
  press({ key: "Escape", isComposing: true });
  assert.deepEqual(log, []);
  press({ key: "Enter", ctrlKey: true });
  press({ key: "Escape" });
  assert.deepEqual(log, ["submit", "escape"]);
}));


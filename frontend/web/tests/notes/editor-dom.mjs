/** 笔记编辑器在 jsdom 里真跑起来：装 ProseMirror 要的全局、模拟打字和按键。jsdom 不排版，量宽高的都是 0。 */
import { JSDOM } from "jsdom";

const VALUES = [
  "Node", "Element", "HTMLElement", "Event", "KeyboardEvent", "MouseEvent", "FocusEvent", "CompositionEvent", "InputEvent", "CustomEvent", "MutationObserver",
  "DocumentFragment", "DOMParser", "Selection", "Range", "Text", "HTMLTextAreaElement", "HTMLInputElement", "HTMLImageElement", "navigator", "localStorage",
];
const FUNCTIONS = ["getComputedStyle", "getSelection", "requestAnimationFrame", "cancelAnimationFrame", "addEventListener", "removeEventListener", "dispatchEvent"];

export function installNoteDom() {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
  const { window } = dom;
  const zero = () => ({ left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 });
  window.Range.prototype.getClientRects = () => [];
  window.Range.prototype.getBoundingClientRect = zero;
  window.document.elementFromPoint = () => null;
  const all = { window, document: window.document };
  for (const key of VALUES) all[key] = window[key];
  for (const key of FUNCTIONS) all[key] = window[key].bind(window);
  const before = Object.keys(all).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  for (const [key, value] of Object.entries(all)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  return {
    dom,
    restore() {
      for (const [key, descriptor] of before) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
      window.close();
    },
  };
}

export const pause = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

/** 一个字一个字打：先问编辑器的打字规则，没人接就原样放进去。`\n` 是回车。 */
export function typeText(view, text) {
  for (const char of text) {
    if (char === "\n") {
      pressKey(view, "Enter");
      continue;
    }
    const { from, to } = view.state.selection;
    const plain = () => view.state.tr.insertText(char, from, to);
    if (!view.someProp("handleTextInput", (handle) => handle(view, from, to, char, plain))) view.dispatch(plain());
  }
}

const CODES = { Enter: 13, Tab: 9, Escape: 27, Backspace: 8, ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 };

/** 按一个键；回车、退格没人接时照浏览器的样子做一下。返回：编辑器接没接。 */
export function pressKey(view, key, init = {}) {
  const event = new window.KeyboardEvent("keydown", { key, keyCode: CODES[key] ?? key.toUpperCase().charCodeAt(0), bubbles: true, cancelable: true, ...init });
  view.dom.dispatchEvent(event);
  return event.defaultPrevented;
}

/** 装一个编辑器跑一段，收掉。 */
export async function withEditor(value, run, options = {}) {
  const { restore } = installNoteDom();
  try {
    const { createNoteEditor } = await import("../../../packages/notes/dist/editor/create-note-editor.js");
    const changes = [];
    const host = document.getElementById("root");
    const editor = await createNoteEditor({ host, value, label: "笔记", onChange: (markdown) => changes.push(markdown), ...options });
    try {
      await run({ editor, view: editor.view, host, changes, type: (text) => typeText(editor.view, text), press: (key, init) => pressKey(editor.view, key, init) });
    } finally {
      editor.destroy();
      await pause();
    }
  } finally {
    restore();
  }
}

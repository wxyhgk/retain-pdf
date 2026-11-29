/** 输入框那一行 ACP 按钮、模型按钮的弹窗（packages/ask/src/window/answerer-dialog.tsx，2026-11-29 从一个下拉拆成两颗按钮、弹窗两页左右滑）。
 * 单独一个文件：Radix 加载时看 globalThis.document 定挂载用的 layout effect，没有页面就永远不挂 Portal，所以先搭好 jsdom 再加载组件。 */
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/", pretendToBeVisual: true });
for (const key of ["window", "document", "navigator", "HTMLElement", "Element", "Node", "Event", "MouseEvent", "KeyboardEvent", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "MutationObserver", "FocusEvent", "CustomEvent", "NodeFilter", "HTMLInputElement", "DocumentFragment"]) {
  const value = dom.window[key];
  Object.defineProperty(globalThis, key, { value: typeof value === "function" && /^[a-z]/.test(key) ? value.bind(dom.window) : value, configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = await import("react");
const { act } = React;
const { createRoot } = await import("react-dom/client");
const { AgentDialog, ModelDialog } = await import("../../../packages/ask/src/window/answerer-dialog.tsx");
const click = (node) => act(async () => node.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })));
const escape = () => act(async () => document.querySelector(".ask-answerer-dialog").dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));
const page = () => document.querySelector(".ask-answerer-track")?.getAttribute("data-page");
const subText = () => document.querySelector(".ask-answerer-page:last-child .ask-answerer-scroll").textContent;

test("ACP 按钮：弹窗第一页列能用的 agent（点了换、关弹窗），没装的收进「更多 agent」那一页、点了给安装命令；只有一个 agent 不画", async () => {
  const chosen = [];
  const agents = [
    { id: "retainpdf", name: "RetainPDF 自带模型", available: true },
    { id: "claude-code", name: "Claude Code", available: true },
    { id: "codex", name: "Codex", available: false, install: "npm install -g codex-acp" },
  ];
  const root = createRoot(document.getElementById("root"));
  await act(async () => root.render(React.createElement(AgentDialog, { who: { agents, agentId: "retainpdf", onAgent: (id) => chosen.push(id) } })));
  const trigger = document.querySelector(".ask-config-trigger[data-kind='agent']");
  assert.equal(trigger.textContent, "", "只有图标，不写字（2026-11-29「减少文字」）");
  assert.equal(trigger.getAttribute("title"), "ACP agent：RetainPDF 自带模型", "名字在悬停里");
  assert.equal(document.querySelector(".ask-answerer-dialog"), null, "没点不弹");
  await click(trigger);
  assert.equal(page(), "main");
  const radios = [...document.querySelectorAll("[role='radio']")];
  assert.deepEqual(radios.map((button) => button.textContent), ["自带模型", "Claude Code"], "第一页只列能用的");
  assert.equal(radios[0].getAttribute("aria-checked"), "true");
  assert.match(document.querySelector(".ask-answerer-more").textContent, /更多 agent.*1 个要先装/);
  await click(document.querySelector(".ask-answerer-more"));
  assert.equal(page(), "sub");
  const missing = document.querySelector(".ask-answerer-agent[data-missing='true']");
  assert.equal(missing.textContent, "Codex要先装");
  await click(missing);
  assert.match(document.querySelector(".ask-answerer-install").textContent, /npm install -g codex-acp/);
  await escape();
  assert.equal(page(), "main", "第二页 Esc 先回第一页");
  await click(document.querySelectorAll("[role='radio']")[1]);
  assert.deepEqual(chosen, ["claude-code"]);
  assert.equal(document.querySelector(".ask-answerer-dialog"), null, "换了就关");
  await act(async () => root.render(React.createElement(AgentDialog, { who: { agents: agents.slice(0, 1), agentId: "retainpdf", onAgent: () => {} } })));
  assert.equal(document.querySelector(".ask-config-trigger"), null, "只有一个 agent：不画 ACP 按钮");
  await act(async () => root.unmount());
});

test("模型按钮：弹窗一页模型列表，点了交给宿主、关弹窗；点当前的不换；agent 不给模型不画", async () => {
  const picked = [];
  const model = { id: "model", name: "模型", category: "model", type: "select", currentValue: "qwen", options: [{ value: "qwen", name: "qwen3.8-flash", group: "Qwen" }, { value: "ds", name: "deepseek-v4-flash", group: "DeepSeek" }] };
  const props = (overrides = {}) => ({ trigger: { label: "qwen3.8-flash", title: "模型：qwen3.8-flash" }, model, setModel: (value) => picked.push(value), ...overrides });
  const root = createRoot(document.getElementById("root"));
  await act(async () => root.render(React.createElement(ModelDialog, props())));
  const trigger = () => document.querySelector(".ask-config-trigger[data-kind='model']");
  assert.equal(trigger().textContent, "qwen3.8-flash");
  await click(trigger());
  const models = () => [...document.querySelectorAll("[role='option']")];
  assert.equal(models()[0].getAttribute("aria-selected"), "true");
  assert.equal(document.querySelector(".ask-answerer-thinking-row"), null, "思考强度不在这里（单独一颗按钮）");
  await click(models()[0]);
  assert.deepEqual(picked, [], "点当前的不换");
  assert.equal(document.querySelector(".ask-answerer-dialog"), null, "点了就关");
  await click(trigger());
  await click(models()[1]);
  assert.deepEqual(picked, ["ds"]);
  assert.equal(document.querySelector(".ask-answerer-dialog"), null);
  await click(trigger());
  await escape();
  assert.equal(document.querySelector(".ask-answerer-dialog"), null, "Esc 关");
  await act(async () => root.render(React.createElement(ModelDialog, props({ model: null }))));
  assert.equal(trigger(), null, "agent 不给模型：不画模型按钮");
  await act(async () => root.unmount());
});

test("思考按钮几档的：点开在上方弹竖着的滑块（下面最弱、上面最强），方向键上下换档交给宿主", async () => {
  const { ThinkingButton } = await import("../../../packages/ask/src/window/thinking-dial.tsx");
  const { effortColor, levelName } = await import("../../../packages/ask/src/window/AskModelPicker.tsx");
  const calls = [];
  const thought = { id: "thought_level", name: "Thinking", category: "thought_level", type: "select", currentValue: "medium", options: ["off", "low", "medium", "high", "max"].map((value) => ({ value, name: value })) };
  const root = createRoot(document.getElementById("root"));
  await act(async () => root.render(React.createElement(ThinkingButton, { thought, set: (id, value) => calls.push([id, value]), colorAt: effortColor, nameOf: levelName })));
  await click(document.querySelector(".ask-thinking"));
  const slider = document.querySelector(".ask-thinking-pop .aui-effort-slider");
  assert.ok(slider, "弹出滑块");
  assert.equal(slider.getAttribute("data-orientation"), "vertical");
  const range = slider.querySelector("input[type='range']");
  assert.equal(range.getAttribute("aria-orientation"), "vertical");
  assert.equal(slider.querySelector(".aui-effort-slider-in").textContent, "medium");
  await act(async () => range.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true })));
  assert.deepEqual(calls, [["thought_level", "high"]], "往上是更深");
  await act(async () => range.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Home", bubbles: true, cancelable: true })));
  assert.deepEqual(calls.at(-1), ["thought_level", "off"]);
  await act(async () => root.unmount());
});

test("滚到某一条消息（书页上点「?」进来，2026-11-29）：找到就滚到中间、闪一下；刚换了消息找不到就下一帧再找", async () => {
  const { useFocusMessage } = await import("../../../packages/ask/src/window/focus-message.ts");
  const scrolled = [];
  dom.window.HTMLElement.prototype.scrollIntoView = function scrollIntoView(options) { scrolled.push([this.getAttribute("data-message-id"), options.block]); };
  globalThis.CSS = { escape: (value) => value };
  function Probe({ focus, late }) {
    const ref = React.useRef(null);
    useFocusMessage(ref, focus);
    return React.createElement("div", { ref }, React.createElement("div", { "data-message-id": "m1" }, "一"), late ? React.createElement("div", { "data-message-id": "m9" }, "九") : null);
  }
  const root = createRoot(document.getElementById("root"));
  await act(async () => root.render(React.createElement(Probe, { focus: { id: "m1", serial: 1 } })));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  assert.deepEqual(scrolled, [["m1", "center"]]);
  assert.ok(document.querySelector("[data-message-id='m1']").hasAttribute("data-ask-flash"), "闪一下");
  await act(async () => root.render(React.createElement(Probe, { focus: { id: "m9", serial: 2 } })));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  assert.equal(scrolled.length, 1, "还没画出来：先不滚");
  await act(async () => root.render(React.createElement(Probe, { focus: { id: "m9", serial: 2 }, late: true })));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 80)));
  assert.deepEqual(scrolled.at(-1), ["m9", "center"], "画出来了就滚过去");
  await act(async () => root.unmount());
});

test("改译文的确认卡片（2026-11-29）：「原来 → 改成」只标中间改了的那截，一样的太长只留两头二十几个字；按钮按 改 / 以后都不用问 / 不改 排，点了交出 optionId", async () => {
  const { splitChange, EditConfirm } = await import("../../../packages/ask/src/window/edit-diff.tsx");
  assert.deepEqual(splitChange("锂离子在正极里扩散", "锂离子在阴极里扩散"), { prefix: "锂离子在", removed: "正", added: "阴", suffix: "极里扩散" });
  assert.deepEqual(splitChange("一样", "一样"), { prefix: "一样", removed: "", added: "", suffix: "" });
  assert.deepEqual(splitChange("", "新加的"), { prefix: "", removed: "", added: "新加的", suffix: "" });
  const chosen = [];
  const root = createRoot(document.getElementById("root"));
  const long = "前".repeat(60);
  await act(async () => root.render(React.createElement(EditConfirm, {
    title: "改译文",
    edits: [{ path: "p003-b0002", oldText: `${long}正极`, newText: `${long}阴极` }],
    options: [{ optionId: "no", kind: "reject_once", name: "不改" }, { optionId: "always", kind: "allow_always", name: "以后都不用问" }, { optionId: "yes", kind: "allow_once", name: "改" }],
    onChoose: (id) => chosen.push(id),
  })));
  const card = document.querySelector(".ask-edit-confirm");
  assert.equal(card.querySelector(".ask-edit-line[data-side='old'] del").textContent, "正");
  assert.equal(card.querySelector(".ask-edit-line[data-side='new'] ins").textContent, "阴");
  assert.match(card.querySelector(".ask-edit-line[data-side='new']").textContent, /^改成…前{24}阴极$/, "前面太长：只留 24 个字");
  assert.match(card.querySelector(".ask-edit-path").textContent, /p003-b0002/);
  const buttons = [...card.querySelectorAll(".ask-edit-actions button")];
  assert.deepEqual(buttons.map((button) => button.textContent), ["改", "以后都不用问", "不改"]);
  await click(buttons[0]);
  assert.deepEqual(chosen, ["yes"]);
  await act(async () => root.unmount());
});

test("逐字比对（2026-11-29）：零散改了几个字只标那几个字，夹在两处改动中间的单个字并进去", async () => {
  const { diffChars } = await import("../../../packages/ask/src/window/edit-diff.tsx");
  const ops = diffChars("原始正极以及参比正极的电导率和电压变化", "原始阴极以及参比阴极的电导率与电压的变化");
  const removed = ops.filter((op) => op.type === "del").map((op) => op.text);
  const added = ops.filter((op) => op.type === "ins").map((op) => op.text);
  assert.deepEqual(removed, ["正", "正", "和"]);
  assert.deepEqual(added, ["阴", "阴", "与", "的"]);
  assert.equal(ops.filter((op) => op.type !== "ins").map((op) => op.text).join(""), "原始正极以及参比正极的电导率和电压变化", "旧的拼回原文");
  assert.equal(ops.filter((op) => op.type !== "del").map((op) => op.text).join(""), "原始阴极以及参比阴极的电导率与电压的变化", "新的拼回新文");
  assert.deepEqual(diffChars("ab", "ab"), [{ type: "eq", text: "ab" }]);
});

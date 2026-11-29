/** 提问窗的模型和思考强度：ACP 的 configOptions 归一化、新会话把用户选过的值再设一次、agent 推来的变化交给窗口、提前开会话。 */
import test from "node:test";
import assert from "node:assert/strict";

import { normalizeConfigOptions, pendingConfig } from "../../../packages/ask/src/acp/config.ts";
import { PermissionStore, createAcpChatAdapter } from "../../../packages/ask/src/acp/adapter.ts";
import { currentEffort, currentModelBrand, effortColor, levelName, splitConfig } from "../../../packages/ask/src/window/AskModelPicker.tsx";
import { ThinkingButton } from "../../../packages/ask/src/window/thinking-dial.tsx";
import { filterModels } from "../../../packages/ask/src/window/answerer-dialog.tsx";
import { JSDOM } from "jsdom";

/** 本机 Claude Code 适配器（claude-agent-acp）session/new 真给的样子（2026-11-26 本机握手抄的，选项删短了）。 */
const CLAUDE_CODE = [
  { id: "model", name: "Model", category: "model", type: "select", currentValue: "opus", options: [{ value: "default", name: "Default" }, { value: "opus", name: "Opus" }, { value: "haiku", name: "Haiku" }] },
  { id: "effort", name: "Effort", category: "thought_level", type: "select", currentValue: "high", options: [{ value: "low", name: "Low" }, { value: "high", name: "High" }, { value: "max", name: "Max" }] },
  { id: "fast", name: "Fast", category: "speed", type: "select", currentValue: "off", options: [{ value: "off", name: "Off" }, { value: "on", name: "On" }] },
  { id: "mode", name: "Mode", category: "mode", type: "select", currentValue: "auto", options: [{ group: "g", name: "Modes", options: [{ value: "auto", name: "Auto" }, { value: "plan", name: "Plan", description: "先出计划" }] }] },
  { id: "flag", name: "Flag", type: "boolean", currentValue: true },
  { name: "没有 id 的跳过" },
];

test("ACP 的设置项归一化：分组的可选值摊平记组名，boolean 照样认，没有 id 的跳过", () => {
  const options = normalizeConfigOptions(CLAUDE_CODE);
  assert.deepEqual(options.map((option) => option.id), ["model", "effort", "fast", "mode", "flag"]);
  assert.deepEqual(options[3].options, [{ value: "auto", name: "Auto", group: "Modes" }, { value: "plan", name: "Plan", description: "先出计划", group: "Modes" }]);
  assert.deepEqual(options[4], { id: "flag", name: "Flag", type: "boolean", currentValue: true, options: [] });
  assert.deepEqual(normalizeConfigOptions(null), []);
});

test("用户选过的值：只设和现在不一样、agent 又认的", () => {
  const options = normalizeConfigOptions(CLAUDE_CODE);
  assert.deepEqual(pendingConfig(options, { model: "haiku", effort: "high", mode: "nope", gone: "x", flag: false }), [["model", "haiku"], ["flag", false]]);
});

test("选择器：模型、思考强度分出来，别的进「更多」；模型多时按名字、值、组名找", () => {
  const { model, thought, rest } = splitConfig(normalizeConfigOptions(CLAUDE_CODE));
  assert.equal(model.id, "model");
  assert.equal(thought.id, "effort");
  assert.deepEqual(rest.map((option) => option.id), ["fast", "mode", "flag"]);
  assert.deepEqual(filterModels(model, "").map((choice) => choice.value), model.options.map((choice) => choice.value), "没输字全列");
  assert.deepEqual(filterModels(model, " OPUS ").map((choice) => choice.value), ["opus"], "不分大小写、去空白");
  assert.deepEqual(filterModels(model, "没有这个"), []);
});

test("思考强度的颜色只看档位在 agent 列表里的位置：第一档灰，往后绿 → 橙 → 红，几档都行", () => {
  assert.equal(effortColor(0, 5), "var(--muted)");
  assert.equal(effortColor(1, 5), "color-mix(in srgb, var(--warn) 50%, var(--ok))");
  assert.equal(effortColor(2, 5), "color-mix(in srgb, var(--warn) 100%, var(--ok))");
  assert.equal(effortColor(4, 5), "color-mix(in srgb, var(--danger) 100%, var(--warn))");
  assert.equal(effortColor(1, 2), "var(--warn)", "只有开 / 关：开着是橙色，不是最强的红（2026-11-27）");
  assert.equal(effortColor(-1, 3), "var(--muted)", "当前值不在列表里");
});

test("适配层：提前开会话交出设置项并把用户选过的再设一次；agent 推来的变化也交出去；发问用同一个会话", async () => {
  const calls = [];
  let opened = 0;
  let handlers;
  const port = {
    listAgents: async () => [],
    openSession: async (_options, h) => {
      opened += 1;
      handlers = h;
      let config = normalizeConfigOptions(CLAUDE_CODE);
      return {
        configOptions: config,
        setConfigOption: async (id, value) => {
          calls.push([id, value]);
          config = config.map((option) => (option.id === id ? { ...option, currentValue: value } : option));
          return config;
        },
        prompt: async () => {
          handlers.onUpdate({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "好" } });
          return { stopReason: "end_turn" };
        },
        cancel() {},
        close() {},
      };
    },
  };
  const seen = [];
  const chat = createAcpChatAdapter({
    port,
    permissions: new PermissionStore(),
    getAgentId: () => "claude-code",
    getContext: () => null,
    onConfig: (options) => seen.push(options.map((option) => `${option.id}=${option.currentValue}`).join(",")),
    getDesiredConfig: () => ({ model: "haiku" }),
  });
  await Promise.all([chat.prepare(), chat.prepare()]);
  assert.equal(opened, 1, "同时提前开两次只开一个会话");
  assert.deepEqual(calls, [["model", "haiku"]], "用户选过的模型再设一次");
  assert.match(seen.at(-1), /model=haiku,effort=high/);

  assert.equal(await chat.setConfig("effort", "max"), true);
  assert.match(seen.at(-1), /effort=max/);

  handlers.onUpdate({ sessionUpdate: "config_option_update", configOptions: [{ id: "model", name: "Model", category: "model", type: "select", currentValue: "opus", options: [] }] });
  assert.equal(seen.at(-1), "model=opus", "agent 自己改了也交给窗口");

  for await (const _ of chat.adapter.run({ messages: [{ role: "user", content: [{ type: "text", text: "Q" }] }], abortSignal: new AbortController().signal })) { /* 收完 */ }
  assert.equal(opened, 1, "发问用提前开好的会话");
});

test("设置是开会话时定的（reopenOnConfigChange，自带 agent）：改了关掉会话，下一问带上新设置重开、之前几轮照样带", async () => {
  const opens = [];
  const prompts = [];
  const port = {
    listAgents: async () => [],
    openSession: async (options, handlers) => {
      opens.push(options.config);
      let config = [{ id: "model", name: "模型", category: "model", type: "select", currentValue: options.config?.model || "a", options: [{ value: "a", name: "A" }, { value: "b", name: "B" }] }];
      let closed = false;
      return {
        configOptions: config,
        reopenOnConfigChange: true,
        setConfigOption: async (id, value) => (config = config.map((option) => (option.id === id ? { ...option, currentValue: value } : option))),
        prompt: async (blocks) => {
          assert.equal(closed, false, "关掉的会话不该再用");
          prompts.push(blocks.map((block) => block.text).join("\n"));
          handlers.onUpdate({ sessionUpdate: "agent_message_chunk", content: { type: "text", text: "答" } });
          return { stopReason: "end_turn" };
        },
        cancel() {},
        close() {
          closed = true;
        },
      };
    },
  };
  let desired = {};
  const chat = createAcpChatAdapter({ port, permissions: new PermissionStore(), getAgentId: () => "retainpdf", getContext: () => ({ label: "x", preamble: "出处" }), getDesiredConfig: () => desired, onConfig: () => {} });
  const run = async (messages) => { for await (const _ of chat.adapter.run({ messages, abortSignal: new AbortController().signal })) { /* 收完 */ } };
  const u = (t) => ({ role: "user", content: [{ type: "text", text: t }] });
  const a = (t) => ({ role: "assistant", content: [{ type: "text", text: t }], metadata: { custom: {} } });
  await run([u("Q1")]);
  desired = { model: "b" };
  await chat.setConfig("model", "b");
  await run([u("Q1"), a("答"), u("Q2")]);
  assert.deepEqual(opens, [{}, { model: "b" }], "第二个会话按新设置开");
  assert.match(prompts[1], /我：Q1\n\n你：答[\s\S]*出处[\s\S]*Q2/, "新会话带之前几轮和这一问的出处");
});

test("窗口的颜色和水印：当前思考强度的颜色（第一档算没开），当前模型的厂商", () => {
  const options = normalizeConfigOptions(CLAUDE_CODE);
  assert.deepEqual(currentEffort(options), { color: effortColor(1, 3), on: true }, "high 在 low / high / max 里排第二");
  const off = options.map((option) => (option.id === "effort" ? { ...option, currentValue: "low" } : option));
  assert.deepEqual(currentEffort(off), { color: "var(--muted)", on: false });
  assert.equal(currentEffort(options.filter((option) => option.category !== "thought_level")), null);
  assert.equal(currentModelBrand(options), "claude", "opus → Claude 的标志");
  const qwen = [{ id: "model", name: "模型", category: "model", type: "select", currentValue: "qwen::qwen3.8-flash", options: [{ value: "qwen::qwen3.8-flash", name: "qwen3.8-flash", group: "通义千问" }] }];
  assert.equal(currentModelBrand(qwen), "qwen");
  assert.equal(currentModelBrand([]), "");
});

test("按设置项判断要不要重开：换模型重开，思考强度直接交给 agent 改；新会话把选过的思考强度再设一次", async () => {
  const opens = [];
  const sets = [];
  let closes = 0;
  const port = {
    listAgents: async () => [],
    openSession: async (options) => {
      opens.push(options.config);
      let config = normalizeConfigOptions([
        { id: "model", name: "模型", category: "model", type: "select", currentValue: options.config?.model || "a", options: [{ value: "a", name: "A" }, { value: "b", name: "B" }] },
        { id: "thought", name: "思考", category: "thought_level", type: "select", currentValue: "low", options: [{ value: "low", name: "low" }, { value: "high", name: "high" }] },
      ]);
      return {
        configOptions: config,
        reopenOnConfigChange: (id) => id === "model",
        setConfigOption: async (id, value) => {
          sets.push([id, value]);
          return (config = config.map((option) => (option.id === id ? { ...option, currentValue: value } : option)));
        },
        prompt: async () => ({ stopReason: "end_turn" }),
        cancel() {},
        close() { closes += 1; },
      };
    },
  };
  let desired = {};
  const chat = createAcpChatAdapter({ port, permissions: new PermissionStore(), getAgentId: () => "retainpdf", getContext: () => null, getDesiredConfig: () => desired, onConfig: () => {} });
  await chat.prepare();
  desired = { thought: "high" };
  await chat.setConfig("thought", "high");
  assert.equal(closes, 0, "改思考强度不重开");
  assert.deepEqual(sets, [["thought", "high"]]);
  desired = { thought: "high", model: "b" };
  await chat.setConfig("model", "b");
  assert.equal(closes, 1, "换模型重开");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(opens.length, 2, "换完模型马上开新会话（拿新模型的思考档位，2026-11-29 弹窗换完模型滑到思考那页），不等下一问");
  await chat.prepare();
  assert.equal(opens.length, 2, "已经开好的不再开");
  assert.deepEqual(opens.at(-1), { thought: "high", model: "b" }, "新会话按新模型开");
  assert.deepEqual(sets.at(-1), ["thought", "high"], "新会话把选过的思考强度再设一次（模型那项是握手定的，不再设）");
});

/** 自带 agent（backend/ask-agent，2026-11-27 feat/ask-thinking-levels 起）报的样子：档位名英文（用户：「思考不要用中文!」），说明中文；
 * 自己部署的 Qwen3 只有开 / 关，百炼上的 Qwen 五档。 */
const BUILTIN_SWITCH = { id: "thought_level", name: "Thinking", category: "thought_level", type: "select", currentValue: "on", options: [{ value: "off", name: "Off" }, { value: "on", name: "On" }] };
const BUILTIN_LEVELS = { id: "thought_level", name: "Thinking", category: "thought_level", type: "select", currentValue: "high", options: [["off", "Off"], ["low", "Low"], ["medium", "Medium"], ["high", "High"], ["max", "Max"]].map(([value, name]) => ({ value, name })) };

test("档位名照 agent 报的（前端不再换中文），没名字写值", () => {
  assert.equal(levelName({ value: "high", name: "High" }), "High", "Claude Code 的 High 照原样");
  assert.equal(levelName({ value: "xhigh", name: "很深" }), "很深");
  assert.equal(levelName({ value: "max", name: "" }), "max", "没名字写值");
});

test("思考按钮（2026-11-29 单独一颗、不写字）：只有开 / 关的点一下就换、不弹东西；几档的信号格亮到当前那档，颜色按档位位置", async () => {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "HTMLElement", "Element", "Node", "Event", "MouseEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const calls = [];
    const props = (thought) => ({ thought, set: (id, value) => calls.push([id, value]), colorAt: effortColor, nameOf: levelName });
    const root = createRoot(document.getElementById("root"));
    await act(async () => root.render(React.createElement(ThinkingButton, props(BUILTIN_SWITCH))));
    const button = () => document.querySelector(".ask-thinking");
    assert.equal(button().getAttribute("role"), "switch", "两档的是开关");
    assert.equal(button().getAttribute("aria-checked"), "true");
    assert.equal(button().textContent, "", "按钮上不写字");
    assert.equal(button().getAttribute("aria-label"), "思考：On");
    await act(async () => button().dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })));
    assert.deepEqual(calls, [["thought_level", "off"]]);
    await act(async () => root.render(React.createElement(ThinkingButton, props({ ...BUILTIN_SWITCH, currentValue: "off" }))));
    assert.equal(button().getAttribute("data-on"), null, "关着不上色");
    await act(async () => button().dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })));
    assert.deepEqual(calls.at(-1), ["thought_level", "on"]);
    await act(async () => root.render(React.createElement(ThinkingButton, props(BUILTIN_LEVELS))));
    assert.equal(button().getAttribute("role"), null, "几档的不是开关，点开弹竖滑块");
    assert.equal(button().getAttribute("aria-haspopup"), "dialog");
    const bars = [...document.querySelectorAll(".ask-thinking-meter > span")];
    assert.equal(bars.length, 4, "五档：关以外四格");
    assert.deepEqual(bars.map((bar) => bar.getAttribute("data-on")), ["true", "true", "true", null], "High 亮三格");
    assert.equal(button().style.getPropertyValue("--ask-thinking-color"), effortColor(3, 5));
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});

test("后端 2026-11-27 的思考提示：_meta.retainpdf.usage.thinking 读进用量（notice 去空白，没有不带）；档位说明和这一项的说明在思考按钮的悬停里", async () => {
  const { usageFromMeta } = await import("../../../packages/ask/src/acp/parts.ts");
  assert.deepEqual(usageFromMeta({ retainpdf: { usage: { thinking: { level: "on", thought: false, notice: " 选了思考，但这一问模型没有思考。 " } } } }).thinking,
    { level: "on", thought: false, notice: "选了思考，但这一问模型没有思考。" });
  assert.deepEqual(usageFromMeta({ retainpdf: { usage: { thinking: { level: "high", thought: true } } } }).thinking, { level: "high", thought: true });
  assert.equal(usageFromMeta({ retainpdf: { usage: { thinking: { level: "on" } } } }).thinking, undefined, "没有 thought 不认");
  // 档位说明、这一项的说明（档位是猜的时写「不一定起作用」）不再占地方写在下面（2026-11-29「减少文字」），放在思考按钮的悬停里。
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "HTMLElement", "Element", "Node", "Event", "MouseEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const root = createRoot(document.getElementById("root"));
    const guessed = { ...BUILTIN_SWITCH, description: "这个模型认不出来，开关不一定起作用；回答完会告诉你它有没有真的思考", options: [{ value: "off", name: "Off", description: "直接答，最快、最省" }, { value: "on", name: "On", description: "先想再答，慢一些、多花 token" }] };
    await act(async () => root.render(React.createElement(ThinkingButton, { thought: guessed, set: () => {}, colorAt: effortColor, nameOf: levelName })));
    const title = document.querySelector(".ask-thinking").getAttribute("title");
    assert.match(title, /思考强度：On/);
    assert.match(title, /先想再答，慢一些、多花 token/, "当前那档的说明");
    assert.match(title, /不一定起作用/, "这一项的说明");
    await act(async () => root.render(React.createElement(ThinkingButton, { thought: BUILTIN_LEVELS, set: () => {}, colorAt: effortColor, nameOf: levelName })));
    assert.equal(document.querySelector(".ask-thinking").getAttribute("title"), "思考强度：High", "没说明就只写档位");
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});

test("常问按带的东西换（2026-11-29）：有图先问图；带一段字讲讲、推式子，有原文和译文才问译文准不准；只带页码问这一页；最多三个", async () => {
  const { startersFor } = await import("../../../packages/ask/src/window/blocks.tsx");
  const texts = (pending, image = false) => startersFor(pending, image).map((starter) => starter.text);
  assert.deepEqual(texts({ label: "第 3 页", quote: { source: "x", translated: "译" } }), ["讲讲这段", "式子怎么来的", "译文准不准"]);
  assert.deepEqual(texts({ label: "第 3 页", quote: { source: "x" } }), ["讲讲这段", "式子怎么来的"], "只看原文、没译文：不问译文准不准");
  assert.deepEqual(texts({ label: "第 3 页", quote: { source: "x", translated: "译" } }, true), ["图里是什么", "讲讲这段", "式子怎么来的"], "截了图：先问图，最多三个");
  assert.deepEqual(texts({ label: "第 42 页", page: 42 }), ["讲讲这页", "这页的图表"], "只带页码");
  assert.deepEqual(texts(null, true), ["图里是什么", "讲讲这页", "这页的图表"]);
});

test("这一问走到哪一步（2026-11-29）：没开会话时先是 connecting，会话开好、问出去是 asking；已经开着的直接 asking", async () => {
  const seen = [];
  let release;
  const port = {
    listAgents: async () => [],
    openSession: async () => {
      await new Promise((resolve) => { release = resolve; });
      return { configOptions: [], prompt: async () => ({ stopReason: "end_turn" }), cancel() {}, close() {} };
    },
  };
  const chat = createAcpChatAdapter({ port, permissions: new PermissionStore(), getAgentId: () => "retainpdf", getContext: () => null, onConfig: () => {} });
  chat.phase.subscribe(() => seen.push(chat.phase.get()));
  const run = async (messages) => { for await (const _ of chat.adapter.run({ messages, abortSignal: new AbortController().signal })) { /* 收完 */ } };
  const done = run([{ role: "user", content: [{ type: "text", text: "Q1" }] }]);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(chat.phase.get(), "connecting", "还在开会话");
  release();
  await done;
  assert.deepEqual(seen, ["connecting", "asking"]);
  await run([{ role: "user", content: [{ type: "text", text: "Q1" }] }, { role: "assistant", content: [{ type: "text", text: "答" }], metadata: { custom: {} } }, { role: "user", content: [{ type: "text", text: "Q2" }] }]);
  assert.deepEqual(seen, ["connecting", "asking"], "会话开着：直接 asking，不再闪 connecting");
});

test("等回答时的提示（2026-11-29）：连 agent 时写「连上 X…」，问出去写「在想」；开着深度思考带档位名（按档位上色）", async () => {
  const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", { url: "http://localhost/" });
  const keys = ["window", "document", "HTMLElement", "Element", "Node", "Event", "MouseEvent"];
  const previous = Object.fromEntries(keys.map((key) => [key, globalThis[key]]));
  for (const key of keys) Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  try {
    const React = await import("react");
    const { act } = React;
    const { createRoot } = await import("react-dom/client");
    const { Waiting, AskPhaseContext } = await import("../../../packages/ask/src/window/blocks.tsx");
    const { AskConfigContext } = await import("../../../packages/ask/src/window/AskModelPicker.tsx");
    const { AskAgentsContext } = await import("../../../packages/ask/src/window/agent-row.tsx");
    let phase = "connecting";
    const listeners = new Set();
    const store = { get: () => phase, subscribe: (listener) => (listeners.add(listener), () => listeners.delete(listener)) };
    const tree = (options) => React.createElement(AskPhaseContext.Provider, { value: store },
      React.createElement(AskConfigContext.Provider, { value: { options, set: () => {} } },
        React.createElement(AskAgentsContext.Provider, { value: { agents: [{ id: "claude-code", name: "Claude Code" }], agentId: "claude-code", onAgent: () => {} } },
          React.createElement(Waiting))));
    const root = createRoot(document.getElementById("root"));
    await act(async () => root.render(tree([BUILTIN_LEVELS])));
    const box = () => document.querySelector(".ask-waiting");
    assert.match(box().textContent, /^连上 Claude Code…/);
    assert.equal(document.querySelector(".ask-waiting-effort").textContent, "High", "开着深度思考：带档位名");
    assert.equal(document.querySelector(".ask-waiting-effort").style.color, effortColor(3, 5).replace(/\s+/g, " "));
    await act(async () => { phase = "asking"; for (const listener of listeners) listener(); });
    assert.match(box().textContent, /^在想/);
    await act(async () => root.render(tree([{ ...BUILTIN_LEVELS, currentValue: "off" }])));
    assert.equal(document.querySelector(".ask-waiting-effort"), null, "没开思考不带");
    await act(async () => root.unmount());
  } finally {
    for (const [key, value] of Object.entries(previous)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    dom.window.close();
  }
});

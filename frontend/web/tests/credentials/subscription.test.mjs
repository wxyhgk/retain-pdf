// 「RetainPDF 订阅」的账号：激活、解绑、什么时候查额度；选了它怎么保存；设置里那一块画什么。
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { waitFor } from "../helpers/async.mjs";
import { DOM_GLOBAL_KEYS, click, makeDom } from "../helpers/dom.mjs";
import { createSubscriptionController, hasActivePeriod, needsInvite, planLabel, SETTLE_DELAY_MS } from "../../src/features/credentials/domain/subscription.js";
import { createBrowserCredentialSaveFlow } from "../../src/features/credentials/domain/save-flow.js";

const INACTIVE = { available: true, activated: false, device_name: null, activated_at: null, account: null, error: null };
const ACTIVE = {
  ...INACTIVE,
  activated: true,
  account: { plan: "standard", period_ends_at: "2027-01-24T12:00:00Z", credits_total: 1200, credits_left: 873 },
};

function controller(overrides = {}) {
  const calls = [];
  const timers = [];
  const subject = createSubscriptionController({
    fetchView: async () => { calls.push("get"); return ACTIVE; },
    activateDevice: async (code) => { calls.push(["activate", code]); return ACTIVE; },
    deactivateDevice: async () => { calls.push("delete"); return INACTIVE; },
    setTimer: (run, ms) => { timers.push({ run, ms, live: true }); return timers.length - 1; },
    clearTimer: (id) => { timers[id].live = false; },
    ...overrides,
  });
  return { subject, calls, timers };
}

test("激活：邀请码去掉两头空白；激活后知道还剩几页；邀请码不留在状态里", async () => {
  const { subject, calls } = controller();
  assert.equal(subject.creditsLeft(), null);
  assert.equal(await subject.activate("  inv_test  "), true);
  assert.deepEqual(calls, [["activate", "inv_test"]]);
  assert.equal(subject.isActivated(), true);
  assert.equal(subject.creditsLeft(), 873);
  assert.doesNotMatch(JSON.stringify(subject.store.getSnapshot()), /inv_test/);
});

test("没激活成：写后端给的原因，状态不变，可以再试", async () => {
  const { subject } = controller({ activateDevice: async () => { throw new Error("邀请码不对"); } });
  assert.equal(await subject.activate("inv_bad"), false);
  assert.deepEqual([subject.store.getSnapshot().error, subject.store.getSnapshot().busy], ["邀请码不对", ""]);
  assert.equal(subject.isActivated(), false);
});

test("被后台解绑的设备：先删掉本机旧的再激活", async () => {
  const revoked = { ...ACTIVE, account: null, error: { code: "device_revoked", message: "" } };
  const { subject, calls } = controller({ fetchView: async () => revoked });
  await subject.refresh();
  assert.equal(needsInvite(subject.store.getSnapshot().view), true);
  await subject.activate("inv_new");
  assert.deepEqual(calls, ["delete", ["activate", "inv_new"]]);
});

test("激活时更早发出去的查询回来晚了，不盖掉激活的结果", async () => {
  let release;
  const { subject } = controller({ fetchView: () => new Promise((done) => { release = () => done(INACTIVE); }) });
  const pending = subject.refresh();
  await subject.activate("inv_test");
  release();
  await pending;
  assert.equal(subject.isActivated(), true);
});

test("任务跑完：等后端结清再查，连着跑完几本只查一次；关掉页面就不查了", async () => {
  const { subject, calls, timers } = controller();
  subject.refreshAfterJob();
  subject.refreshAfterJob();
  assert.deepEqual(timers.map((timer) => [timer.ms, timer.live]), [[SETTLE_DELAY_MS, false], [SETTLE_DELAY_MS, true]]);
  timers[1].run();
  assert.deepEqual(calls, ["get"]);
  subject.refreshAfterJob();
  subject.dispose();
  assert.equal(timers[2].live, false);
});

test("到期了：中转照样回以前的档位，靠到期日是空的来认", () => {
  assert.equal(hasActivePeriod(ACTIVE), true);
  assert.equal(hasActivePeriod({ ...ACTIVE, account: { plan: "basic", period_ends_at: null, credits_total: 0, credits_left: 0 } }), false);
  assert.equal(hasActivePeriod({ ...ACTIVE, account: null }), false);
});

test("档位名：没见过的原样写", () => {
  assert.deepEqual(["basic", "standard", "pro", "max", ""].map(planLabel), ["基础版", "标准版", "专业版", "max", ""]);
});

function saveFlow({ selected, activated }) {
  const saved = [];
  const status = [];
  const flow = createBrowserCredentialSaveFlow({
    viewPort: { subscriptionSelected: () => selected, setDialogStatus: (...args) => status.push(args), closeDialog() {} },
    credentialsStatePort: { setCredentials: () => saved.push("credentials") },
    access: { readCurrentCredentials: () => ({}) },
    translation: {},
    saveTaskOptions: (options) => { saved.push(options); },
    setupModePort: { currentSetupMode: () => false },
    dialogElementsPort: { elements: () => ({}) },
    syncBrowserDialogFromCredentialState() {},
    runtimeEnv: { isDesktopMode: () => false },
    subscriptionActivated: () => activated,
    now: () => new Date(2026, 11, 25, 9, 5),
  });
  return { flow, saved, status };
}

test("保存：只记下走订阅，自己的 Key 不动；没激活不让存", async () => {
  const active = saveFlow({ selected: true, activated: true });
  await active.flow.performSave();
  assert.deepEqual(active.saved, [{ useSubscription: true }]);
  assert.equal(active.status.at(-1)[1], "valid");
  const inactive = saveFlow({ selected: true, activated: false });
  await inactive.flow.performSave();
  assert.deepEqual(inactive.saved, []);
  assert.deepEqual(inactive.status.at(-1), ["先填邀请码激活订阅", "error"]);
});

/** 海报上那一页能左右拉：键盘一下一下走，到头就停；拖着走时按手指那一高度的纸有多宽算（纸上窄下宽）。 */
async function dragsPoster(window, slider) {
  const at = (value) => waitFor(() => slider.getAttribute("aria-valuenow") === value);
  const press = (key) => slider.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true }));
  const point = (type, clientX, clientY) => slider.dispatchEvent(new window.MouseEvent(type, { clientX, clientY, button: 0, bubbles: true }));
  press("End");
  await at("100");
  press("ArrowRight");
  press("ArrowLeft");
  await at("96");

  let captured = false;
  slider.setPointerCapture = () => { captured = true; };
  slider.hasPointerCapture = () => captured;
  slider.querySelector(".subscription-poster-edge").getBoundingClientRect = () => ({ width: 400 });
  slider.querySelector(".subscription-poster-page").getBoundingClientRect = () => ({ left: 0, width: 500, top: 0, height: 200 });
  point("pointermove", 350, 0);
  point("pointerdown", 150, 0);
  await at("25");
  point("pointermove", 125, 200);
  await waitFor(() => slider.style.getPropertyValue("--split") === "25%");
  point("pointermove", 450, 200);
  await at("90");
  point("pointermove", 900, 200);
  await at("100");
}

test("设置里那一块：没激活填邀请码，激活后顺手保存；激活了写档位和剩余，能解绑", async () => {
  const dom = makeDom("", { keys: [...DOM_GLOBAL_KEYS, "localStorage"] });
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { SubscriptionPanel } = await import("../../src/features/credentials/ui/SubscriptionPanel.jsx");
  const { CredentialsProvider } = await import("../../src/features/credentials/ui/credentials-context.jsx");
  const { createCredentialsViewFeature } = await import("../../src/features/credentials/index.js");
  const { subject, calls } = controller({ fetchView: async () => INACTIVE });
  const view = createCredentialsViewFeature({ closeDialog() {} });
  const saves = [];
  view.viewPort.bindEvents?.({ save: () => saves.push("save") });
  const host = dom.window.document.createElement("div");
  dom.window.document.body.appendChild(host);
  const root = createRoot(host);
  root.render(React.createElement(CredentialsProvider, { value: { feature: {}, view, credentialsStatePort: { store: { getSnapshot: () => ({}), subscribe: () => () => {} } }, subscription: subject } }, React.createElement(SubscriptionPanel)));
  try {
    const input = await waitFor(() => host.querySelector("#subscription-invite-code"));
    assert.equal(host.querySelector("#subscription-activate").disabled, true, "没填不能激活");
    const group = host.querySelector(".subscription-poster");
    assert.match(group.textContent, /进群，找群主获取.*1101779791/);
    assert.doesNotMatch(group.textContent, /¥|购买|元/, "海报上不写价格，不放购买");
    assert.ok(existsSync(new URL(`../../${group.querySelector("img").getAttribute("src")}`, import.meta.url)), "二维码图在");
    await dragsPoster(dom.window, group.querySelector('[role="slider"]'));
    Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(input, "inv_test");
    input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    await waitFor(() => !host.querySelector("#subscription-activate").disabled);
    host.querySelector("form").dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
    await waitFor(() => host.querySelector('[data-subscription-state="active"]'));
    assert.deepEqual(calls, [["activate", "inv_test"]]);
    assert.match(host.textContent, /873\s*\/ 1,200 页额度/);
    assert.equal(host.querySelector(".subscription-poster"), null, "激活了就不用再进群要码");
    assert.match(host.textContent, /标准版 · 2027 年 1 月 24 日到期/);
    assert.doesNotMatch(host.textContent, /¥|购买/, "不写价格，不放购买");
    await waitFor(() => saves.length === 1);
    click(dom, host.querySelector("#subscription-deactivate"));
    await waitFor(() => host.querySelector('[data-subscription-state="invite"]'));
    assert.equal(host.querySelector("#subscription-invite-code").value, "", "邀请码交出去就清空");
  } finally {
    root.unmount();
  }
});

test("订阅到期：放海报，写的是进群续期；连不上订阅服务时不放", async () => {
  const dom = makeDom("", { keys: [...DOM_GLOBAL_KEYS, "localStorage"] });
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { SubscriptionPanel } = await import("../../src/features/credentials/ui/SubscriptionPanel.jsx");
  const { CredentialsProvider } = await import("../../src/features/credentials/ui/credentials-context.jsx");
  const { createCredentialsViewFeature } = await import("../../src/features/credentials/index.js");
  const show = async (view) => {
    const { subject } = controller({ fetchView: async () => view });
    const host = dom.window.document.createElement("div");
    dom.window.document.body.appendChild(host);
    const root = createRoot(host);
    const value = { feature: {}, view: createCredentialsViewFeature({ closeDialog() {} }), credentialsStatePort: { store: { getSnapshot: () => ({}), subscribe: () => () => {} } }, subscription: subject };
    root.render(React.createElement(CredentialsProvider, { value }, React.createElement(SubscriptionPanel)));
    await waitFor(() => host.querySelector('[data-subscription-state="active"]'));
    const text = host.textContent;
    const poster = host.querySelector(".subscription-poster")?.textContent ?? "";
    root.unmount();
    return { text, poster };
  };
  const expired = await show({ ...ACTIVE, account: { plan: "standard", period_ends_at: null, credits_total: 0, credits_left: 0 } });
  assert.match(expired.text, /订阅已到期。/);
  assert.match(expired.poster, /进群，找群主续期.*1101779791/);
  assert.doesNotMatch(expired.poster, /邀请码|¥|购买|元/);
  assert.equal((await show({ ...ACTIVE, account: null, error: { code: "relay_unreachable", message: "" } })).poster, "");
});

test("接口设置最上面选订阅还是自己的 Key：没接订阅服务就没有这张卡；还在填邀请码时没有保存按钮", async () => {
  const dom = makeDom("", { keys: [...DOM_GLOBAL_KEYS, "localStorage"] });
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { AccessCard } = await import("../../src/features/credentials/ui/AccessCard.jsx");
  const { CredentialsProvider } = await import("../../src/features/credentials/ui/credentials-context.jsx");
  const { createCredentialsViewFeature } = await import("../../src/features/credentials/index.js");
  const render = (fetchView) => {
    const { subject } = controller({ fetchView });
    const view = createCredentialsViewFeature({ closeDialog() {} });
    const picked = [];
    view.viewPort.bindEvents?.({ changeTranslationProvider: (id) => { picked.push(id); view.viewPort.setSubscriptionSelected(id === "retainpdf_subscription"); } });
    view.viewPort.setTranslationProvider?.("deepseek");
    const host = dom.window.document.createElement("div");
    dom.window.document.body.appendChild(host);
    const root = createRoot(host);
    const footerAction = React.createElement("button", { type: "button", id: "save" }, "保存");
    root.render(React.createElement(CredentialsProvider, { value: { feature: {}, view, credentialsStatePort: { store: { getSnapshot: () => ({}), subscribe: () => () => {} } }, subscription: subject } }, React.createElement(AccessCard, { footerAction })));
    return { host, root, subject, picked, option: (name) => host.querySelector(`[data-credential-access-option="${name}"]`) };
  };

  const without = render(async () => ({ ...INACTIVE, available: false }));
  await waitFor(() => without.subject.store.getSnapshot().view);
  assert.equal(without.host.innerHTML, "");
  without.root.unmount();

  const card = render(async () => INACTIVE);
  try {
    await waitFor(() => card.option("subscription"));
    assert.equal(card.option("own").getAttribute("aria-checked"), "true", "默认还是自己的 Key");
    click(dom, card.option("subscription"));
    await waitFor(() => card.host.querySelector("#subscription-invite-code"));
    assert.equal(card.host.querySelector("#save"), null);
    assert.doesNotMatch(card.host.textContent, /¥|购买/, "不写价格，不放购买");
    await card.subject.activate("inv_test");
    await waitFor(() => card.host.querySelector("#save"));
    click(dom, card.option("own"));
    await waitFor(() => !card.host.querySelector('[data-subscription-state]'));
    assert.deepEqual(card.picked, ["retainpdf_subscription", "deepseek"], "换回来还是原来那家");
  } finally {
    card.root.unmount();
  }
});

"use strict";
// 价钱只用来显示；额度以服务器给的为准。
const PRICES = { basic: "9.9", standard: "29.9", pro: "59.9" };
const $ = (selector) => document.querySelector(selector);
const dialog = $("#dialog");
let accounts = [];
let plans = [];

/** 建一个元素。文字一律走 textContent，备注、电脑名里有什么都不会被当成网页代码。 */
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((child) => child !== null));
  return node;
}

async function api(method, path, body) {
  let response;
  try {
    response = await fetch(`/admin/api/${path}`, {
      method,
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("连不上服务器");
  }
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && path !== "login") show("login");
  if (!response.ok) throw new Error(data?.error?.message || `没有办成（${response.status}）`);
  return data;
}

function show(name) {
  $("#login").hidden = name !== "login";
  $("#home").hidden = name !== "home";
  if (name === "login") {
    if (dialog.open) dialog.close();
    $("#login-form").password.focus();
  }
}

let toastTimer;
function toast(text) {
  $("#toast").textContent = text;
  $("#toast").classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("on"), 3500);
}

const day = (time) => new Date(time).toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" });
const planName = (name) => `${PRICES[name] || name} 套餐`;
const planOption = (plan, chosen) =>
  el("option", { value: plan.name, selected: plan.name === chosen, textContent: `${planName(plan.name)}（30 天，${plan.credits} 额度）` });

async function load() {
  const data = await api("GET", "accounts");
  accounts = data.accounts;
  plans = data.plans;
  show("home");
  draw();
}

function draw() {
  const wanted = $("#search").value.trim().toLowerCase();
  const found = accounts.filter((it) => `${it.note} ${it.account_id}`.toLowerCase().includes(wanted));
  $("#list").replaceChildren(...(found.length ? found.map(card) : [el("p", { className: "soft", textContent: "没有账户" })]));
}

function fact(name, value, isWarning = false) {
  return el("div", {}, el("span", { textContent: name }), el("div", { className: isWarning ? "warn" : "", textContent: value }));
}

function card(it) {
  const daysLeft = it.paid_until ? Math.ceil((new Date(it.paid_until) - Date.now()) / 86400000) : 0;
  const isOver = !it.period_ends_at;
  const isOff = it.status !== "active";
  const until = isOver ? "已到期" : `${day(it.paid_until)}（还有 ${daysLeft} 天）`;
  const act = (text, run, className = "") => el("button", { textContent: text, className, onclick: run });
  return el("article", { className: `card${isOff ? " off" : ""}` },
    el("div", { className: "top" }, el("b", { textContent: it.note || "（没写备注）" }),
      el("span", { className: "soft", textContent: planName(it.plan) }),
      isOff ? el("span", { className: "warn", textContent: "已停用" }) : null),
    el("div", { className: "facts" },
      fact("剩余额度", isOver ? "0" : `${it.credits_left} / ${it.credits_total}`, !isOver && it.credits_left < it.credits_total * 0.1),
      fact("用到", until, isOver || daysLeft <= 3),
      fact("电脑", it.device_name === null ? "还没激活" : it.device_name || "已绑定"),
      fact("最近使用", it.last_used_at ? day(it.last_used_at) : "—")),
    el("div", { className: "acts" },
      act("续期", () => renew(it)), act("加额度", () => grant(it)), act("用量", () => usage(it)),
      it.device_name === null ? null : act("换电脑", () => unbind(it)),
      isOff ? act("恢复", () => setStatus(it, true)) : act("停用", () => setStatus(it, false), "danger")),
    el("div", { className: "soft", textContent: it.account_id }));
}

/** 弹一个窗口。`run` 做完才关；出错留在原处，写明原因。 */
function ask(title, content, button, run, className = "primary") {
  const error = el("p", { className: "warn" });
  const ok = button ? el("button", { textContent: button, className, type: "submit" }) : null;
  const cancel = el("button", { textContent: button ? "取消" : "关闭", type: "button", onclick: () => dialog.close() });
  const form = el("form", {}, el("h2", { textContent: title }), ...content, error, el("div", { className: "acts" }, cancel, ok));
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (!ok || ok.disabled) return;
    ok.disabled = true;
    try {
      await run(form);
    } catch (failure) {
      error.textContent = failure.message;
      ok.disabled = false;
    }
  };
  dialog.oncancel = null;
  dialog.replaceChildren(form);
  if (!dialog.open) dialog.showModal();
}

async function done(text) {
  dialog.close();
  toast(text);
  await load().catch((failure) => toast(failure.message));
}

const para = (text) => el("p", { textContent: text });
const nameOf = (it) => it.note || it.account_id;
const change = (it, what, body = {}) => api("POST", `accounts/${encodeURIComponent(it.account_id)}/${what}`, body);

function create() {
  const note = el("input", { name: "note", maxLength: 60, placeholder: "比如群昵称", autocomplete: "off" });
  const plan = el("select", { name: "plan" }, ...plans.map((it) => planOption(it, "basic")));
  ask("开新账户", [el("label", {}, "备注", note), el("label", {}, "套餐", plan)], "开户", async () => {
    const made = await api("POST", "accounts", { plan: plan.value, note: note.value });
    handOver(made);
    load().catch((failure) => toast(failure.message));
  });
}

function invitation(made) {
  return `你的 RetainPDF 订阅邀请码（30 天，${made.credits} 页额度）：

${made.invite_code}

说明：
- 普通翻译 1 页扣 1 个额度，精翻 1 页扣 3 个
- 一个邀请码只能绑一台电脑，请在你常用的那台上激活
- 额度从 ${day(made.starts_at)} 起 30 天内有效，到期没用完会清零
- 要换电脑或续期，找我就行
- 遇到问题可以随时群里说明或者找我`;
}

function handOver(made) {
  const text = el("textarea", { value: invitation(made), readOnly: true });
  ask("开好了，把这段发给用户", [el("p", { className: "warn", textContent: "邀请码只显示这一次，关掉就看不到了。" }), text], "复制全文", async (form) => {
    try {
      await navigator.clipboard.writeText(text.value);
    } catch {
      text.select();
      throw new Error("没能自动复制，请长按或按 Ctrl/⌘ + C 复制");
    }
    toast("已复制");
    form.querySelector("[type=submit]").disabled = false;
  });
  // 邀请码关掉就没了：按 Esc 不关，只认「关闭」
  dialog.querySelector("[type=button]").textContent = "关闭";
  dialog.oncancel = (event) => event.preventDefault();
}

function renew(it) {
  const plan = el("select", {}, ...plans.map((one) => planOption(one, it.plan)));
  const when = it.period_ends_at ? `现在的用到 ${day(it.paid_until)}，新的 30 天接在后面。` : "已经到期，新的 30 天从现在算。";
  ask(`给「${nameOf(it)}」续期`, [para(`${when}没用完的额度不带到下一期。`), el("label", {}, "套餐", plan)], "续期", async () => {
    await change(it, "renew", { plan: plan.value });
    await done("已续期");
  });
}

function grant(it) {
  const credits = el("input", { type: "number", min: 1, max: 5000, step: 1, value: 100, required: true, inputMode: "numeric" });
  ask(`给「${nameOf(it)}」加额度`, [para("加在当前这一期，到期一起清零。"), el("label", {}, "加多少", credits)], "加上", async () => {
    await change(it, "grant", { credits: Number(credits.value) });
    await done("已加上");
  });
}

function unbind(it) {
  ask(`让「${nameOf(it)}」换电脑`, [para("解绑现在这台。旧电脑上还在跑的翻译会停下，用户在新电脑上填原来的邀请码就能激活。")], "解绑", async () => {
    await change(it, "unbind");
    await done("已解绑");
  });
}

function setStatus(it, active) {
  const text = active ? "恢复后，原来的邀请码和电脑都能接着用。" : "停用后用户马上不能翻译，额度和记录都留着，随时能恢复。";
  ask(`${active ? "恢复" : "停用"}「${nameOf(it)}」`, [para(text)], active ? "恢复" : "停用", async () => {
    await change(it, "status", { active });
    await done(active ? "已恢复" : "已停用");
  });
}

async function usage(it) {
  try {
    const { days } = await api("GET", `accounts/${encodeURIComponent(it.account_id)}/usage`);
    const row = (tag, ...cells) => el("tr", {}, ...cells.map((cell) => el(tag, { textContent: cell })));
    const table = el("table", {}, row("th", "日期", "任务", "扣的额度"), ...days.map((one) => row("td", one.day, one.orders, one.credits)));
    ask(`「${nameOf(it)}」的用量`, [days.length ? table : para("还没用过")]);
  } catch (failure) {
    toast(failure.message);
  }
}

$("#login-form").onsubmit = async (event) => {
  event.preventDefault();
  const form = event.target;
  try {
    await api("POST", "login", { password: form.password.value });
    form.password.value = "";
    await load();
  } catch (failure) {
    toast(failure.message);
  }
};
$("#logout").onclick = async () => {
  await api("POST", "logout", {}).catch(() => {});
  accounts = [];
  $("#list").replaceChildren();
  show("login");
};
$("#new").onclick = create;
$("#search").oninput = draw;
load().catch((failure) => {
  show("login");
  if (!/登录/.test(failure.message)) toast(failure.message);
});

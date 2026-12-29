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
  checkKeys().catch(() => {});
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

const TIER_NAMES = { classic: "普通翻译", agent: "精翻", ocr: "OCR（识别 PDF）" };
const clock = (time) => new Date(time).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
const small = (text, run, className = "") => el("button", { textContent: text, type: "button", className: `small ${className}`, onclick: run });

/** 用着的 key 坏了，在首页上说。 */
async function checkKeys() {
  const { providers } = await api("GET", "tiers");
  const broken = keysOf(providers).filter((one) => one.used && one.broken);
  $("#alarm").hidden = broken.length === 0;
  $("#alarm").textContent = broken.map((one) => `${one.label} 的 key 从 ${clock(one.broken.since)} 起用不了：${one.broken.reason}。点这里处理`).join("\n");
}

/** 几个服务商共用一把 key 的（智谱翻译和 OCR），只列一次。 */
const keysOf = (providers) => providers.filter((one, at) => providers.findIndex((other) => other.key === one.key) === at);

const hasKey = (one) => one.keyless || one.key_tail !== null;

async function showTiers() {
  try {
    const data = await api("GET", "tiers");
    const nameOfProvider = (id) => data.providers.find((one) => one.id === id)?.label || "别的服务商";
    const tiers = data.tiers.map((it) => {
      const can = data.providers.filter((one) => one.ocr === (it.tier === "ocr"));
      const move = (what, position, text) => async () => {
        try {
          await api("POST", `tiers/${it.tier}/${what}`, { position });
          toast(text);
        } catch (failure) {
          toast(failure.message);
        }
        await showTiers();
      };
      const lines = it.routes.map((route, at) => el("div", { className: "line" },
        el("div", {}, el("span", { className: "soft", textContent: at === 0 ? "首选 " : `备用 ${at} ` }), `${nameOfProvider(route.provider)} · ${route.model}`,
          route.usable ? null : el("span", { className: "warn", textContent: " 用不了" })),
        small("更换", () => changeTier(it, at, can)),
        at === 0 ? null : small("设为首选", move("first", at, "已设为首选")),
        at === 0 ? null : small("去掉", move("remove", at, "已去掉"), "danger")));
      // OCR 现在只有一家，没有备用可加
      const canAdd = it.routes.length === 0 || (it.routes.length < 5 && it.tier !== "ocr");
      return el("div", { className: "tier" }, el("b", { textContent: TIER_NAMES[it.tier] }), ...lines,
        canAdd ? small(it.routes.length ? "加一家备用" : "配置", () => changeTier(it, it.routes.length, can)) : null);
    });
    const keys = keysOf(data.providers).map((one) => el("div", { className: "line" },
      el("div", {}, one.label, el("div", { className: one.broken ? "warn" : "soft",
        textContent: !hasKey(one) ? "还没填" : `${one.keyless ? "免 key 连接" : `末尾 ${one.key_tail || "看不出"}`}${one.broken ? `，${clock(one.broken.since)} 起用不了：${one.broken.reason}` : ""}` })),
      one.keyless ? null : small(one.key_tail === null ? "填 key" : "换 key", () => changeKey(one)),
      data.keyless?.key === one.key ? small("免 key 连接", () => keyless(data.keyless)) : null,
      hasKey(one) ? small("试一下", () => tryKey(one)) : null));
    ask("模型和 key", [el("p", { className: "soft", textContent: "首选的 key 失效或没钱了，自动换到下一家备用。" }), ...tiers, el("h3", { textContent: "各家的 key" }), ...keys]);
  } catch (failure) {
    toast(failure.message);
  }
}

const passwordInput = () => el("input", { type: "password", required: true, autocomplete: "current-password" });

function changeKey(one) {
  // 不用 type=password：浏览器会把 key 当成登录密码记下来
  const key = el("input", { className: "secret", required: true, maxLength: 400, autocomplete: "off", spellcheck: false });
  const password = passwordInput();
  ask(`${one.key_tail === null ? "填" : "换"} ${one.label} 的 key`, [el("label", {}, "新的 key", key), el("label", {}, "管理密码（再输一次）", password),
    para("会先拿它试一次，能用才换；马上生效，不用重启。")], "试一下并保存", async () => {
    await api("POST", `keys/${one.id}`, { key: key.value, password: password.value });
    toast("已保存");
    await Promise.all([showTiers(), checkKeys()]);
  });
}

/** Anthropic 不放长期 key：左边照抄到 Claude Console 登记，登记完把编号填回来。 */
function keyless(info) {
  const copy = (name, text) => el("div", { className: "line" },
    el("div", {}, el("div", { className: "soft", textContent: name }), text),
    small("复制", () => navigator.clipboard.writeText(text).then(() => toast("已复制"), () => toast("没能自动复制，请手动选中"))));
  const old = info.federation || {};
  const input = (name, placeholder, required = true) => el("input", { name, placeholder, required, value: old[name] || "", autocomplete: "off", spellcheck: false });
  const fields = [
    ["组织编号", input("organization_id", "00000000-0000-0000-0000-000000000000")], ["规则编号", input("federation_rule_id", "fdrl_…")],
    ["服务账号编号（可不填）", input("service_account_id", "svac_…", false)], ["工作区编号（规则只开给一个工作区时可不填）", input("workspace_id", "wrkspc_…", false)],
  ];
  const password = passwordInput();
  const send = async (federation, text) => {
    await api("POST", "keyless", { federation, password: password.value });
    toast(text);
    await Promise.all([showTiers(), checkKeys()]);
  };
  ask("Anthropic 免 key 连接", [
    para("服务器用自己的私钥换几分钟就过期的凭证，不用放长期 key。"),
    el("h3", { textContent: "1. 在 Claude Console 登记（Workload identity）" }),
    copy("颁发者", info.issuer), copy("JWKS 来源选「内联」，贴这段公钥", JSON.stringify(info.public_keys)), copy("规则里的主体（subject）", info.subject),
    copy("规则里的受众（audience）", info.audience), copy("权限范围（scope）", "workspace:inference"),
    el("h3", { textContent: "2. 把编号填回来" }),
    ...fields.map(([name, node]) => el("label", {}, name, node)), el("label", {}, "管理密码（再输一次）", password),
    info.federation ? small("停用，改回用 key", async () => {
      try {
        await send(null, "已停用");
      } catch (failure) {
        toast(failure.message);
      }
    }, "danger") : null,
  ].filter(Boolean), "试一下并开启", () => send(Object.fromEntries(fields.map(([, node]) => [node.name, node.value.trim()])), "已开启"));
}

function tryKey(one) {
  const password = passwordInput();
  ask(`试一下 ${one.label} 的 key`, [para("真发一个最小的请求，看还能不能用。"), el("label", {}, "管理密码（再输一次）", password)], "试一下", async () => {
    try {
      await api("POST", `keys/${one.id}`, { password: password.value });
    } finally {
      checkKeys().catch(() => {});
    }
    toast("能用");
    await showTiers();
  });
}

function changeTier(it, position, can) {
  const now = it.routes[position];
  const ready = can.filter(hasKey);
  if (!ready.length) return toast("先在下面填一家的 key");
  const provider = el("select", {}, ...ready.map((one) => el("option", { value: one.id, selected: one.id === now?.provider, textContent: one.label })));
  const model = el("input", { required: true, maxLength: 100, autocomplete: "off", spellcheck: false, value: now?.model || "" });
  provider.onchange = () => {
    model.value = provider.value === now?.provider ? now.model : ready.find((one) => one.id === provider.value).model;
  };
  if (!ready.some((one) => one.id === now?.provider)) provider.onchange();
  const place = position === 0 ? "首选" : `备用 ${position}`;
  ask(`${TIER_NAMES[it.tier]}的${place}`, [el("label", {}, "服务商（只列填好 key 的）", provider), el("label", {}, "模型", model),
    para("会先试一次，能用才换。正在跑的任务接着用原来的，新任务用新的。")], "试一下并保存", async () => {
    await api("POST", `tiers/${it.tier}`, { provider: provider.value, model: model.value, position });
    toast("已保存");
    await showTiers();
  });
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
$("#tiers").onclick = showTiers;
$("#alarm").onclick = showTiers;
$("#search").oninput = draw;
load().catch((failure) => {
  show("login");
  if (!/登录/.test(failure.message)) toast(failure.message);
});

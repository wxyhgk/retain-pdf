"use strict";
// 价钱只用来显示；额度以服务器给的为准。
const PRICES = { basic: "9.9", standard: "29.9", pro: "59.9" };
const $ = (selector) => document.querySelector(selector);
const dialog = $("#dialog");
let accounts = [];
let plans = [];
/** 一个额度值多少微元（百万分之一元）。 */
let creditMicro = 0;
/** 账户页的筛选和搜索，换页签、刷新后还在。 */
let wantedKind = "all";
let wantedText = "";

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
const clock = (time) => new Date(time).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
const planOption = (plan, chosen) =>
  el("option", { value: plan.name, selected: plan.name === chosen, textContent: `${planName(plan.name)}（30 天，${plan.credits} 额度）` });

const small = (text, run, className = "") => el("button", { textContent: text, type: "button", className: `small ${className}`, onclick: run });
const act = (text, run, className = "") => el("button", { textContent: text, type: "button", className, onclick: run });
const soft = (text) => el("p", { className: "soft", textContent: text });
const tag = (text, kind = "") => el("span", { className: `tag ${kind}`, textContent: text });
/** 微元 → 元。不到一毛的多写一位，不然都成了 0。 */
const yuan = (micro) => `${micro < 0 ? "-" : ""}¥${(Math.abs(micro) / 1e6).toFixed(micro !== 0 && Math.abs(micro) < 1e5 ? 3 : 2)}`;
const earned = (credits) => credits * creditMicro;
const many = (number) => (number >= 10000 ? `${(number / 10000).toFixed(1)} 万` : String(number));

/** 表格。手机上每行变成一张卡片，表头写在每格前面。 */
function table(heads, rows, empty) {
  if (!rows.length) return soft(empty);
  const row = (cells) => el("tr", {}, ...cells.map((cell, at) => {
    const node = el("td", {}, cell ?? "—");
    node.dataset.name = heads[at];
    return node;
  }));
  return el("table", { className: "wide" }, el("thead", {}, el("tr", {}, ...heads.map((head) => el("th", { textContent: head })))),
    el("tbody", {}, ...rows.map(row)));
}

const VIEWS = { home: ["总览", showHome], accounts: ["账户", showAccounts], orders: ["翻译记录", showOrders], tiers: ["模型和 key", showTiers], log: ["操作记录", showLog] };
const tabNow = () => (VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : "home");
let drawing = 0;

/** 画当前页签。画到一半又切走了，旧的那次作废。 */
async function load() {
  const turn = ++drawing;
  const tab = tabNow();
  const [data, tiers] = await Promise.all([api("GET", "accounts"), api("GET", "tiers")]);
  creditMicro = data.credit_micro;
  const content = await VIEWS[tab][1](tiers, data);
  if (turn !== drawing) return;
  ({ accounts, plans } = data);
  $("#tabs").replaceChildren(...Object.entries(VIEWS).map(([name, [text]]) => {
    const link = el("a", { href: `#${name}`, textContent: text });
    if (name === tab) link.setAttribute("aria-current", "page");
    return link;
  }));
  const broken = keysOf(tiers.providers).filter((one) => one.used && one.broken);
  $("#alarm").hidden = broken.length === 0;
  $("#alarm").textContent = broken.map((one) => `${one.label} 的 key 从 ${clock(one.broken.since)} 起用不了：${one.broken.reason}。点这里处理`).join("\n");
  $("#hint").hidden = true;
  $("#view").replaceChildren(...content);
  show("home");
  if (tab === "accounts") drawAccounts();
}
const reload = () => load().catch((failure) => toast(failure.message));

const daysLeft = (it) => (it.paid_until ? Math.ceil((new Date(it.paid_until) - Date.now()) / 86400000) : 0);
const isOff = (it) => it.status !== "active";
const isOver = (it) => !it.period_ends_at;
const isEnding = (it) => !isOff(it) && !isOver(it) && daysLeft(it) <= 3;
const isLow = (it) => !isOff(it) && !isOver(it) && it.credits_left < it.credits_total * 0.1;
const KINDS = {
  all: ["全部", () => true], busy: ["正在翻", (it) => it.open_orders > 0], ending: ["3 天内到期", isEnding], low: ["额度快用完", isLow],
  over: ["已到期", (it) => !isOff(it) && isOver(it)], new: ["没激活", (it) => !isOff(it) && it.device_name === null], off: ["已停用", isOff],
};

// ---- 图。都是自己画的：柱子是 HTML，圆环是 SVG，没有图表库 ----

const PAGE_KINDS = [["普通翻译", "one"], ["精翻", "two"], ["只识别", "three"]];
const MONEY_KINDS = [["收入", "one"], ["API 费用", "two"]];
const RUN_KINDS = [["译成", "good"], ["没译完", "bad"], ["正在翻", "busy"]];

/** 鼠标停上去、键盘移过去显示的小窗。所有图共用一个。 */
function hint(node, title, rows) {
  const open = () => {
    const box = $("#hint");
    box.replaceChildren(el("div", { className: "soft", textContent: title }), ...rows.map(([name, value, kind]) =>
      el("div", { className: "key" }, el("i", { className: `line-key ${kind || ""}` }), el("b", { textContent: value }), el("span", { className: "soft", textContent: name }))));
    // 窗口开着时画在窗口里面，不然会被挡住
    (dialog.open ? dialog : document.body).append(box);
    box.hidden = false;
    const at = node.getBoundingClientRect();
    const left = Math.min(Math.max(8, at.left + at.width / 2 - box.offsetWidth / 2), innerWidth - box.offsetWidth - 8);
    box.style.left = `${left}px`;
    box.style.top = `${at.top - box.offsetHeight - 8 > 0 ? at.top - box.offsetHeight - 8 : at.bottom + 8}px`;
  };
  const close = () => ($("#hint").hidden = true);
  node.tabIndex = 0;
  node.setAttribute("aria-label", `${title}：${rows.map(([name, value]) => `${name} ${value}`).join("，")}`);
  node.onpointerenter = node.onfocus = open;
  node.onpointerleave = node.onblur = close;
  return node;
}

const legend = (kinds) => el("div", { className: "legend" }, ...kinds.map(([name, kind]) => el("span", {}, el("i", { className: kind }), name)));

/** 纵轴顶上那个数：取整好读。 */
function niceTop(value, least) {
  const unit = 10 ** Math.floor(Math.log10(Math.max(value, least)));
  return Math.max(least, [1, 2, 4, 5, 10].map((step) => step * unit).find((top) => top >= value));
}

/** 最近 30 天的柱子，没用的日子也占位。`parts(那天)` 回和 `kinds` 对应的几个数；`side` 是并排放，不是摞起来。 */
function columns(days, kinds, parts, unit, { side = false, write = (value) => `${value} ${unit}` } = {}) {
  const known = new Map(days.map((one) => [one.day, one]));
  const list = Array.from({ length: 30 }, (_, at) => day(Date.now() - (29 - at) * 86400000)).map((date) => {
    const values = known.has(date) ? parts(known.get(date)) : kinds.map(() => 0);
    return { date, values, total: values.reduce((sum, value) => sum + value, 0) };
  });
  const top = niceTop(Math.max(...list.map((one) => (side ? Math.max(...one.values) : one.total))), unit === "元" ? 0.02 : 2);
  const bars = list.map(({ date, values, total }) => {
    const stack = el("div", { className: "stack" }, ...values.map((value, at) => {
      if (!value) return null;
      const part = el("i", { className: kinds[at][1] });
      if (side) part.style.height = `${(value / top) * 100}%`;
      else part.style.flexGrow = value;
      return part;
    })[side ? "slice" : "reverse"]().filter(Boolean));
    stack.classList.toggle("side", side);
    if (!side) stack.style.height = `${(total / top) * 100}%`;
    const rows = kinds.map(([name, kind], at) => [name, write(values[at]), kind]);
    const last = side ? [["赚", write(values[0] - values[1])]] : kinds.length > 1 ? [["合计", write(total)]] : [];
    return hint(el("div", { className: "column" }, stack), date, [...rows, ...last]);
  });
  const short = (date) => date.slice(5).replace("-", "/");
  return el("div", { className: "plot" },
    el("div", { className: "scale" }, ...[top, top / 2, 0].map((value) => el("span", { textContent: Number(value.toPrecision(3)) }))),
    el("div", { className: "columns" }, ...bars),
    el("div", { className: "dates" }, ...[0, 10, 20, 29].map((at) => el("span", { textContent: at === 29 ? "今天" : short(list[at].date) }))));
}

const chart = (title, kinds, body) => el("div", { className: "card chart" }, el("h3", { textContent: title }), kinds.length > 1 ? legend(kinds) : null, body);

/** 一条分几段的细条，段宽按数目。 */
function strip(kinds, values, unit, write = (value) => `${value} ${unit}`) {
  const total = values.reduce((sum, value) => sum + value, 0);
  const bar = el("div", { className: "strip" }, ...values.map((value, at) => {
    if (!value) return null;
    const part = el("i", { className: kinds[at][1] });
    part.style.flexGrow = value;
    return part;
  }));
  return total ? hint(bar, "一共", kinds.map(([name, kind], at) => [name, write(values[at]), kind])) : bar;
}

/** 圆环：还剩几成，中间写数。 */
function ring(share, value, name, kind) {
  const svg = (tag, props) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, text] of Object.entries(props)) node.setAttribute(key, text);
    return node;
  };
  const round = 2 * Math.PI * 34;
  const part = Math.min(Math.max(share, 0), 1);
  const picture = svg("svg", { viewBox: "0 0 80 80", "aria-hidden": "true" });
  picture.append(svg("circle", { cx: 40, cy: 40, r: 34, class: "track" }));
  if (part > 0) picture.append(svg("circle", { cx: 40, cy: 40, r: 34, class: `arc ${kind}`, "stroke-dasharray": `${round * part} ${round}`, transform: "rotate(-90 40 40)" }));
  return el("div", { className: "ring" }, el("div", {}, picture, el("b", { textContent: value })), el("span", { className: "soft", textContent: name }));
}

/** 横条，长的在前。每项 `{ name, value, text, rows, open }`。 */
function bars(list, empty) {
  const shown = list.filter((one) => one.value > 0).sort((a, b) => b.value - a.value).slice(0, 8);
  if (!shown.length) return soft(empty);
  return el("div", { className: "bars" }, ...shown.map((one) => {
    const bar = el("i", { className: "one" });
    bar.style.width = `${(one.value / shown[0].value) * 100}%`;
    const inside = [el("span", { textContent: one.name }), el("span", { className: "room" }, bar, el("b", { textContent: one.text }))];
    return hint(one.open ? el("button", { type: "button", className: "bar", onclick: one.open }, ...inside) : el("div", { className: "bar" }, ...inside), one.name, one.rows);
  }));
}

/** 谁用得多：开户以来扣掉的额度、花掉的 API 费用、赚了多少。 */
const ranking = (all) => bars(all.map((it) => ({ name: nameOf(it), value: it.charged_total, text: it.charged_total, open: () => detail(it.account_id),
  rows: [["扣了", `${it.charged_total} 额度`, "one"], ["收入", yuan(earned(it.charged_total))], ["API 费用", yuan(it.cost_micro)], ["赚", yuan(earned(it.charged_total) - it.cost_micro)]] })), "还没人用过");

/** 钱花在哪个模型上。 */
const spending = (models) => bars(models.map((it) => ({ name: it.model, value: it.cost_micro, text: yuan(it.cost_micro),
  rows: [["费用", yuan(it.cost_micro), "one"], ["请求", `${it.requests} 次`], ["输入", many(it.input)], ["读缓存", many(it.cache_read)], ["写缓存", many(it.cache_write)], ["输出", many(it.output)]] })), "最近 30 天没花钱");

/** 每档的线路：首选 → 备用，亮着的那家正在用。 */
function lines(tiers) {
  return el("div", { className: "routes" }, ...tiers.tiers.map((it) => {
    const using = it.routes.find((route) => route.usable && !route.resting) || it.routes.find((route) => route.usable);
    const stops = it.routes.flatMap((route, at) => [
      at ? el("span", { className: "soft", textContent: "→" }) : null,
      el("span", { className: `stop ${route === using ? "using" : ""}` }, el("i", { className: `dot ${!route.usable ? "bad" : route === using ? "good" : ""}` }),
        el("span", {}, el("b", { textContent: route.model }), el("small", { textContent: `${providerName(tiers, route)} · ${!route.usable ? "用不了" : route === using ? "正在用" : route.resting ? "太忙，先歇一会儿" : "备用"}` }))),
    ].filter(Boolean));
    const lonely = it.tier !== "ocr" && it.routes.length === 1;
    return el("div", {}, el("div", { className: "soft", textContent: TIER_NAMES[it.tier] }), el("div", { className: "stops" }, ...(stops.length ? stops : [el("span", { className: "warn", textContent: "还没配置" })]),
      lonely ? el("span", { className: "warn", textContent: "→ 没有备用，这家坏了就停" }) : null));
  }));
}

async function showHome(tiers, { accounts: all }) {
  const [{ days }, { orders }, { models }] = await Promise.all([api("GET", "days"), api("GET", "orders"), api("GET", "costs")]);
  const today = day(Date.now());
  const weekAgo = day(Date.now() - 6 * 86400000);
  const runs = (one) => [one.orders - one.unfinished - one.open, one.unfinished, one.open];
  const box = (name, list) => {
    const of = (key) => list.reduce((total, one) => total + one[key], 0);
    return el("div", { className: "card stat" }, el("span", { className: "soft", textContent: name }), el("b", { textContent: `${of("pages")} 页` }),
      strip(RUN_KINDS, runs({ orders: of("orders"), unfinished: of("unfinished"), open: of("open") }), "次"),
      el("div", { textContent: `${of("orders")} 次翻译${of("unfinished") ? `，${of("unfinished")} 次没译完` : ""}` }),
      el("div", { className: "soft", textContent: `扣了 ${of("credits")} 额度` }));
  };
  const money = (name, list) => {
    const income = earned(list.reduce((total, one) => total + one.credits, 0));
    const cost = list.reduce((total, one) => total + one.cost_micro, 0);
    return el("div", { className: "card stat" }, el("span", { className: "soft", textContent: `${name}赚了` }), el("b", { className: income < cost ? "warn" : "", textContent: yuan(income - cost) }),
      strip([["API 费用", "two"], ["赚的", "one"]], [Math.min(cost, income), Math.max(income - cost, 0)], "", yuan),
      el("div", { textContent: `收入 ${yuan(income)}` }), el("div", { className: "soft", textContent: `API 费用 ${yuan(cost)}` }));
  };
  const spans = [["今天", days.filter((one) => one.day === today)], ["最近 7 天", days.filter((one) => one.day >= weekAgo)], ["最近 30 天", days]];
  const unpriced = models.filter((it) => it.unpriced);
  const busy = all.reduce((total, it) => total + it.open_orders, 0);
  const good = all.filter((it) => !isOff(it) && !isOver(it) && it.device_name !== null).length;
  const fresh = all.filter(KINDS.new[1]).filter((it) => !isOver(it)).length;
  const todo = ["ending", "low", "over", "new"].map((kind) => [kind, all.filter(KINDS[kind][1])]).filter(([, list]) => list.length);
  const pick = (kind) => () => {
    wantedKind = kind;
    location.hash = "accounts";
  };
  const pagesOf = (one) => [one.pages - one.agent_pages - one.ocr_pages, one.agent_pages, one.ocr_pages];
  return [
    unpriced.length ? el("p", { className: "warn", textContent: `${unpriced.map((it) => it.model).join("、")} 还没有单价，费用没算进去。到「模型和 key」里填` }) : "",
    el("div", { className: "stats three" }, ...spans.map(([name, list]) => money(name, list))),
    el("div", { className: "stats" }, ...spans.map(([name, list]) => box(name, list)),
      el("div", { className: "card stat" }, el("span", { className: "soft", textContent: "账户" }), el("b", { textContent: `${all.length} 个` }),
        strip([["在用", "good"], ["没激活", "part"], ["停用或到期", "idle"]], [good, fresh, all.length - good - fresh], "个"),
        el("div", { textContent: `${good} 个在用` }), el("div", { className: "soft", textContent: busy ? `正在翻 ${busy} 本` : "现在没人在翻" }))),
    el("div", { className: "pair" },
      chart("每天的收入和 API 费用（元）", MONEY_KINDS, columns(days, MONEY_KINDS, (one) => [earned(one.credits), one.cost_micro].map((micro) => micro / 1e6), "元", { side: true, write: (value) => yuan(value * 1e6) })),
      chart("最近 30 天钱花在哪个模型", [], spending(models)),
      chart("每天译了多少页", PAGE_KINDS, columns(days, PAGE_KINDS, pagesOf, "页")),
      chart("每天翻译几次", RUN_KINDS, columns(days, RUN_KINDS, runs, "次")),
      chart("现在走哪家", [], lines(tiers)),
      chart("谁用得多（扣掉的额度）", [], ranking(all))),
    ...(todo.length ? [el("h2", { textContent: "要留意的账户" }), el("div", { className: "chips" }, ...todo.map(([kind, list]) => small(`${KINDS[kind][0]} ${list.length} 个：${list.slice(0, 3).map(nameOf).join("、")}${list.length > 3 ? "……" : ""}`, pick(kind))))] : []),
    el("h2", { textContent: "最近的翻译" }),
    ordersTable(orders.slice(0, 8)),
    orders.length > 8 ? act("看全部", () => (location.hash = "orders")) : "",
    el("details", {}, el("summary", { textContent: "每天的数字" }),
      table(["日期", "普通", "精翻", "只识别", "翻译", "没译完", "扣的额度", "收入", "API 费用", "赚", "用的人"], days.map((one) => [one.day, ...pagesOf(one).map((pages) => `${pages} 页`), `${one.orders} 次`, one.unfinished ? el("span", { className: "warn", textContent: `${one.unfinished} 次` }) : "0", String(one.credits), yuan(earned(one.credits)), yuan(one.cost_micro), yuan(earned(one.credits) - one.cost_micro), `${one.accounts} 个`]), "最近 30 天没有人用过")),
  ];
}

const MODES = { classic: "普通", agent: "精翻", ocr: "只识别" };
const providerName = (tiers, route) => tiers.providers.find((one) => one.id === route.provider)?.label || "别的服务商";

function result(it) {
  if (it.status === "open") return tag("正在翻", "busy");
  if (it.status === "expired") return tag("超时收掉", "bad");
  if (it.status === "cancelled") return tag("没译完", "bad");
  if (it.translated_pages === 0) return tag("一页没译成", "bad");
  return it.translated_pages < it.pages ? tag(`译了 ${it.translated_pages} / ${it.pages} 页`, "part") : tag("译完", "good");
}

const moneyOf = (income, cost) => el("div", { className: income < cost ? "warn" : "", textContent: `${yuan(income)} / ${yuan(cost)}` });

/** 译成了几成；正在翻的还不知道，不画。 */
function progressOf(it) {
  if (it.status === "open") return "";
  const done = Math.min(it.translated_pages ?? 0, it.pages);
  return strip([["译成", done === it.pages ? "good" : "part"], ["没译", "idle"]], [done, it.pages - done], "页");
}

/** 对方回的状态码是什么意思。 */
function failureText(code) {
  if (code === 401 || code === 403) return "不认 key";
  if (code === 402) return "没钱了";
  if (code === 429) return "请求太快或额度用完";
  if (code >= 500) return "对方服务器出错或连不上";
  return "请求被拒";
}

function duration(it) {
  if (!it.closed_at) return "—";
  const seconds = Math.round((new Date(it.closed_at) - new Date(it.created_at)) / 1000);
  return seconds < 60 ? `${seconds} 秒` : seconds < 3600 ? `${Math.round(seconds / 60)} 分钟` : `${(seconds / 3600).toFixed(1)} 小时`;
}

function ordersTable(orders, hasUser = true) {
  const heads = ["时间", "用户", "方式", "结果", "页数", "额度", "收入 / 费用", "用时", "模型", "请求"];
  const rows = orders.map((it) => {
    const requests = el("div", { textContent: it.requests ? `${it.requests} 次，${many(it.tokens)} token` : "没发出请求" });
    if (it.failed_requests) requests.append(el("div", { className: "warn", textContent: `${it.failed_requests} 次失败：${failureText(it.last_failure)}（${it.last_failure}）` }));
    if (it.anomaly) requests.append(el("div", { className: "warn", textContent: `异常：${it.anomaly}` }));
    return [clock(it.created_at), hasUser ? el("button", { type: "button", className: "link", textContent: nameOf(it), onclick: () => detail(it.account_id) }) : "",
      MODES[it.mode], el("div", {}, result(it), progressOf(it)), String(it.pages), it.status === "open" ? `先扣 ${it.credits_reserved}` : String(it.credits_charged ?? 0), moneyOf(earned(it.credits_charged ?? 0), it.cost_micro), duration(it), it.model || "—", requests];
  });
  const drop = (cells) => cells.filter((_, at) => hasUser || at !== 1);
  return table(drop(heads), rows.map(drop), "还没有翻译");
}

/** 一页一页往下加的表。`read` 拿一页，`make` 把已有的全部画出来。 */
async function paged(read, make) {
  const box = el("div", {});
  let rows = [];
  const next = async () => {
    const got = await read(rows.length ? rows[rows.length - 1].row : null);
    rows = rows.concat(got.rows);
    box.replaceChildren(make(rows), got.more ? act("再看 50 条", () => next().catch((failure) => toast(failure.message))) : "");
  };
  await next();
  return box;
}

async function showOrders() {
  return [soft("「没译完」是用户取消了，或者中途失败；只按已经用掉的扣额度。"), await ordersOf("")];
}

const ordersOf = (account) => paged(async (before) => {
  const got = await api("GET", `orders?account=${encodeURIComponent(account)}${before ? `&before=${before}` : ""}`);
  return { rows: got.orders, more: got.more };
}, (rows) => ordersTable(rows, !account));

const ACTIONS = { login: "登录", create: "开户", renew: "续期", grant: "加额度", note: "改名字", unbind: "换电脑（解绑）", active: "恢复", disabled: "停用", key: "换 key", tier: "改模型", keyless: "免 key 连接", price: "改单价" };
function actionDetail({ action, detail }) {
  if (action === "create" || action === "renew") return planName(detail);
  if (action === "grant") return `${detail} 个`;
  if (action === "keyless") return detail === "on" ? "开启" : "停用";
  if (action !== "tier") return detail || "—";
  const [tier, what, ...rest] = detail.split(" ");
  const place = what === "first" ? "设为首选" : what === "remove" ? "去掉" : what === "#0" ? "首选换成" : what.startsWith("#") ? `备用 ${what.slice(1)} 换成` : what;
  return `${TIER_NAMES[tier] || tier}：${place} ${rest.join(" ")}`;
}

async function showLog() {
  const rows = await paged(async (before) => {
    const got = await api("GET", `log${before ? `?before=${before}` : ""}`);
    return { rows: got.log, more: got.more };
  }, (log) => table(["时间", "做了什么", "内容", "账户", "从哪个地址"], log.map((it) =>
    [clock(it.created_at), ACTIONS[it.action] || it.action, actionDetail(it), it.account_id ? nameOf(it) : "—", it.source]), "还没有记录"));
  return [soft("在这个页面上做过的事。用命令行做的不在里面。"), rows];
}

async function showAccounts() {
  const search = el("input", { type: "search", id: "search", placeholder: "搜名字、电脑名、账号编号", value: wantedText, oninput: () => {
    wantedText = search.value;
    drawAccounts();
  } });
  search.setAttribute("aria-label", "搜索");
  return [search, el("div", { className: "chips", id: "kinds" }), el("div", { id: "list" })];
}

function drawAccounts() {
  $("#kinds").replaceChildren(...Object.entries(KINDS).map(([kind, [text, has]]) => {
    const button = small(`${text} ${accounts.filter(has).length}`, () => {
      wantedKind = kind;
      drawAccounts();
    });
    button.setAttribute("aria-pressed", String(kind === wantedKind));
    return button;
  }));
  const wanted = wantedText.trim().toLowerCase();
  const found = accounts.filter(KINDS[wantedKind][1]).filter((it) => `${it.note} ${it.device_name || ""} ${it.account_id}`.toLowerCase().includes(wanted));
  $("#list").replaceChildren(...(found.length ? found.map(card) : [soft("没有这样的账户")]));
}

function fact(name, value, isWarning = false) {
  return el("div", {}, el("span", { textContent: name }), el("div", { className: isWarning ? "warn" : "", textContent: value }));
}

function tagsOf(it) {
  return [isOff(it) ? tag("已停用", "bad") : isOver(it) ? tag("已到期", "bad") : isEnding(it) ? tag("快到期", "part") : it.device_name === null ? tag("没激活", "part") : tag("正常", "good"),
    isLow(it) ? tag("额度快用完", "part") : null, it.open_orders ? tag(`正在翻 ${it.open_orders} 本`, "busy") : null].filter(Boolean);
}

function factsOf(it) {
  const used = it.credits_total - it.credits_left;
  const left = isOver(it) ? 0 : it.credits_left;
  const days = isOver(it) ? 0 : daysLeft(it);
  return el("div", { className: "sight" },
    el("div", { className: "rings" }, ring(left / Math.max(it.credits_total, 1), left, "剩余额度", isLow(it) ? "bad" : "good"), ring(days / 30, days, "剩几天", days <= 3 ? "bad" : "one")),
    el("div", { className: "facts" },
      fact("额度", isOver(it) ? "已到期" : `共 ${it.credits_total}，用了 ${used}`, isLow(it)),
      fact("用到", it.paid_until ? day(it.paid_until) : "—", isOver(it) || isEnding(it)),
      fact("电脑", it.device_name === null ? "还没激活" : it.device_name || "已绑定（没有名字）", it.device_name === null),
      fact("最近使用", it.last_used_at ? clock(it.last_used_at) : "没用过"),
      fact("一共译了", `${it.pages_total} 页`), fact("API 费用", yuan(it.cost_micro)), fact("赚了", yuan(earned(it.charged_total) - it.cost_micro), earned(it.charged_total) < it.cost_micro), fact("开户", day(it.created_at))));
}

function card(it) {
  return el("article", { className: `card${isOff(it) ? " off" : ""}` },
    el("div", { className: "top" }, el("b", { textContent: it.note || "（没写名字）" }), el("span", { className: "soft", textContent: planName(it.plan) }), ...tagsOf(it)),
    factsOf(it),
    el("div", { className: "acts" }, act("详情", () => detail(it.account_id)), act("续期", () => renew(it)), act("加额度", () => grant(it)), act("改名字", () => rename(it)),
      it.device_name === null ? null : act("换电脑", () => unbind(it)),
      isOff(it) ? act("恢复", () => setStatus(it, true)) : act("停用", () => setStatus(it, false), "danger")),
    el("div", { className: "soft", textContent: it.account_id }));
}

/** 一个账户的全部：额度怎么来的、每天用多少、每一次翻译。 */
async function detail(id) {
  try {
    const it = accounts.find((one) => one.account_id === id);
    const [{ days, grants }, orders] = await Promise.all([api("GET", `accounts/${encodeURIComponent(id)}/usage`), ordersOf(id)]);
    const why = (one) => (one.note.startsWith("plan ") ? planName(one.note.slice(5)) : "另外加的");
    ask(nameOf(it), [el("div", { className: "top" }, el("span", { className: "soft", textContent: `${planName(it.plan)} · ${id}` }), ...tagsOf(it)), factsOf(it),
      chart("每天扣的额度", [], columns(days, [["扣的额度", "one"]], (one) => [one.credits], "个")),
      el("h3", { textContent: "每一次翻译" }), orders,
      el("h3", { textContent: "每天的数字" }), table(["日期", "翻译", "扣的额度"], days.map((one) => [one.day, `${one.orders} 次`, String(one.credits)]), "还没用过"),
      el("h3", { textContent: "发过的额度" }), table(["发放时间", "来源", "额度", "哪一期"], grants.map((one) => [clock(one.created_at), why(one), String(one.credits), `${day(one.starts_at)} 到 ${day(one.ends_at)}`]), "没有")]);
    dialog.classList.add("big");
    // 浏览器打开窗口时会滚到「关闭」按钮，拉回开头
    dialog.scrollTop = 0;
  } catch (failure) {
    toast(failure.message);
  }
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
  dialog.classList.remove("big");
  $("#hint").hidden = true;
  document.body.append($("#hint"));
  dialog.replaceChildren(form);
  if (!dialog.open) dialog.showModal();
}

async function done(text) {
  dialog.close();
  toast(text);
  await reload();
}

const para = (text) => el("p", { textContent: text });
const nameOf = (it) => it.note || it.account_id;
const change = (it, what, body = {}) => api("POST", `accounts/${encodeURIComponent(it.account_id)}/${what}`, body);

function create() {
  const note = el("input", { name: "note", maxLength: 60, placeholder: "比如群昵称", autocomplete: "off" });
  const plan = el("select", { name: "plan" }, ...plans.map((it) => planOption(it, "basic")));
  ask("开新账户", [el("label", {}, "客户名字", note), el("label", {}, "套餐", plan)], "开户", async () => {
    const made = await api("POST", "accounts", { plan: plan.value, note: note.value });
    handOver(made);
    reload();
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

function rename(it) {
  const note = el("input", { name: "note", maxLength: 60, value: it.note, placeholder: "比如群昵称", autocomplete: "off" });
  ask("改名字", [el("label", {}, "客户名字", note), soft("只有你看得到，用户那边不显示。")], "保存", async () => {
    await change(it, "note", { note: note.value });
    await done("改好了");
  });
  note.select();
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

const TIER_NAMES = { classic: "普通翻译", agent: "精翻", ocr: "OCR（识别 PDF）" };
/** 几个服务商共用一把 key 的（智谱翻译和 OCR），只列一次。 */
const keysOf = (providers) => providers.filter((one, at) => providers.findIndex((other) => other.key === one.key) === at);

const hasKey = (one) => one.keyless || one.key_tail !== null;

/** 单价：每百万 token 多少，美元标价的乘汇率。 */
function priceTable(prices, inUse) {
  const list = [...prices, ...inUse.filter((model) => !prices.some((one) => one.model === model)).map((model) => ({ model }))];
  const sign = (it) => (it.rate === 1 ? "¥" : "$");
  return table(["模型", "输入", "读缓存", "写缓存", "输出", "汇率", ""], list.map((it) => [el("span", {}, it.model, inUse.includes(it.model) ? tag("在用", "good") : ""),
    ...["input", "cache_read", "cache_write", "output"].map((key) => (it.rate ? `${sign(it)}${it[key]}` : el("span", { className: "warn", textContent: "没填" }))),
    it.rate === 1 ? "人民币" : it.rate ? String(it.rate) : "—", small("改", () => changePrice(it))]), "还没有单价");
}

function changePrice(it) {
  const number = (key) => el("input", { type: "number", min: 0, step: "any", required: true, inputMode: "decimal", value: it[key] ?? "" });
  const fields = [["input", "输入"], ["cache_read", "读缓存"], ["cache_write", "写缓存（没有就填 0）"], ["output", "输出"]].map(([key, name]) => [key, name, number(key)]);
  const rate = el("input", { type: "number", min: 0.01, step: "any", required: true, inputMode: "decimal", value: it.rate ?? 1 });
  const all = el("input", { type: "checkbox" });
  ask(`${it.model} 的单价`, [para("每百万 token 多少钱，照服务商网页上的填。"), ...fields.map(([, name, node]) => el("label", {}, name, node)),
    el("label", {}, "汇率（标价是人民币填 1，是美元填 1 美元换多少人民币）", rate), el("label", { className: "check" }, all, "以前的也按新单价重算")], "保存", async () => {
    await api("POST", "prices", { price: { model: it.model, rate: Number(rate.value), ...Object.fromEntries(fields.map(([key, , node]) => [key, Number(node.value)])) }, all: all.checked });
    await done("已保存");
  });
}

async function showTiers(data) {
  const { prices } = await api("GET", "costs");
  const inUse = [...new Set(data.tiers.flatMap((it) => it.routes.map((route) => route.model)))];
  const tiers = data.tiers.map((it) => {
    const can = data.providers.filter((one) => one.ocr === (it.tier === "ocr"));
    const move = (what, position, text) => async () => {
      try {
        await api("POST", `tiers/${it.tier}/${what}`, { position });
        toast(text);
      } catch (failure) {
        toast(failure.message);
      }
      await reload();
    };
    const lines = it.routes.map((route, at) => el("div", { className: "line" },
      el("div", {}, el("span", { className: "soft", textContent: at === 0 ? "首选 " : `备用 ${at} ` }), `${providerName(data, route)} · ${route.model}`,
        route.usable ? null : el("span", { className: "warn", textContent: " 用不了" })),
      small("更换", () => changeTier(it, at, can)),
      at === 0 ? null : small("设为首选", move("first", at, "已设为首选")),
      at === 0 ? null : small("去掉", move("remove", at, "已去掉"), "danger")));
    // OCR 现在只有一家，没有备用可加
    const canAdd = it.routes.length === 0 || (it.routes.length < 5 && it.tier !== "ocr");
    return el("div", { className: "card" }, el("b", { textContent: TIER_NAMES[it.tier] }), ...lines,
      canAdd ? small(it.routes.length ? "加一家备用" : "配置", () => changeTier(it, it.routes.length, can)) : null);
  });
  const keys = keysOf(data.providers).map((one) => el("div", { className: "line" },
    el("div", {}, one.label, el("div", { className: one.broken ? "warn" : "soft",
      textContent: !hasKey(one) ? "还没填" : `${one.keyless ? "免 key 连接" : `末尾 ${one.key_tail || "看不出"}`}${one.broken ? `，${clock(one.broken.since)} 起用不了：${one.broken.reason}` : ""}` })),
    one.keyless ? null : small(one.key_tail === null ? "填 key" : "换 key", () => changeKey(one)),
    data.keyless?.key === one.key ? small("免 key 连接", () => keyless(data.keyless)) : null,
    hasKey(one) ? small("试一下", () => tryKey(one)) : null));
  return [soft("首选不行了自动换下一家备用，正在翻的那本也当场接上，哪家换哪家都行。key 失效或没钱了，一直用备用，等它好了再换回来；限速、连着出错，歇一会儿就换回来。"),
    ...tiers, el("h2", { textContent: "各家的 key" }), el("div", { className: "card" }, ...keys),
    el("h2", { textContent: "单价（每百万 token）" }), soft("照各家官网 2026-12-29 的标价。涨价降价了在这里改，只影响以后的。"), priceTable(prices, inUse)];
}

const passwordInput = () => el("input", { type: "password", required: true, autocomplete: "current-password" });

function changeKey(one) {
  // 不用 type=password：浏览器会把 key 当成登录密码记下来
  const key = el("input", { className: "secret", required: true, maxLength: 400, autocomplete: "off", spellcheck: false });
  const password = passwordInput();
  ask(`${one.key_tail === null ? "填" : "换"} ${one.label} 的 key`, [el("label", {}, "新的 key", key), el("label", {}, "管理密码（再输一次）", password),
    para("会先拿它试一次，能用才换；马上生效，不用重启。")], "试一下并保存", async () => {
    await api("POST", `keys/${one.id}`, { key: key.value, password: password.value });
    await done("已保存");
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
    await done(text);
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
    } catch (failure) {
      reload();
      throw failure;
    }
    await done("能用");
  });
}

function changeTier(it, position, can) {
  const now = it.routes[position];
  const ready = can.filter(hasKey);
  if (!ready.length) return toast("先在「各家的 key」里填一把");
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
    await done("已保存");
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
  $("#view").replaceChildren();
  show("login");
};
$("#new").onclick = create;
$("#refresh").onclick = async () => {
  await load().then(() => toast("已刷新"), (failure) => toast(failure.message));
};
$("#alarm").onclick = () => (location.hash = "tiers");
window.onhashchange = () => {
  if (!$("#home").hidden) reload();
};
// 总览开着就每 30 秒自己刷新
setInterval(() => {
  if (!document.hidden && !dialog.open && !$("#home").hidden && tabNow() === "home") load().catch(() => {});
}, 30000);
load().catch((failure) => {
  show("login");
  if (!/登录/.test(failure.message)) toast(failure.message);
});

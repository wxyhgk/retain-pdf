import { jsx as r, jsxs as h, Fragment as D } from "react/jsx-runtime";
import { useState as m, useEffect as B, useCallback as pe, useMemo as W } from "react";
import ee, { AskHeadMenu as he, AskHeadMenuItem as te, AskSpinner as ge } from "@retainpdf/ask/window";
import { BackIcon as ve, ITEM_ICON as M, CaretIcon as ye, CARET_ICON as be, DoneIcon as $e, CloseIcon as le, GlossaryIcon as Ce, EditIcon as xe, DeleteIcon as Ne, SettingsIcon as _e } from "@retainpdf/icons";
import { Sheet as Se, Checkbox as ne, SegmentedControl as Ie, Input as P, Button as A, Select as Te } from "@retainpdf/ui";
import { n as we, o as re, q as Ee, t as Ae, v as Me, w as Oe } from "./ReaderApp-DFGhxXOK.js";
const Re = 4e3, ae = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function R(e, t = Re) {
  const s = `${e || ""}`.trim();
  return s.length > t ? `${s.slice(0, t)}…` : s;
}
function F(e, t) {
  const s = e.sentences;
  if (!s) return `这一块的${t}：`;
  const i = s.from === s.to ? `第 ${s.from} 句` : `第 ${s.from}–${s.to} 句`;
  return t === "原文" ? `这一块原文的${i}（共 ${s.count} 句，只带了这几句）：` : "这几句的译文：";
}
function oe(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function De(e, t, s = "") {
  const i = [], n = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return i.push(`我在读${s ? `《${s}》` : "一本书"}，${n}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && i.push("", "我选中的这段：", R(e.selection)), e.sourceText && i.push("", F(e, "原文"), R(e.sourceText)), e.translatedText && i.push("", F(e, "译文"), R(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && i.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), i.push("", `（RetainPDF 任务 ${t}${oe(e)}，第 ${e.page} 页）`), i.push(ae), i.join(`
`);
}
function Be(e, t, s, i = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${i ? `《${i}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${s}，第 ${e} 页）`,
      ae
    ].join(`
`)
  };
}
function Pe(e) {
  return e.map((t, s) => {
    const i = [`另外一处（${s + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? i.push("选中的这段：", R(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && i.push(F(t, "原文"), R(t.sourceText)), t.translatedText && i.push(F(t, "译文"), R(t.translatedText))), t.itemId && i.push(`（${oe(t).slice(1)}）`), i.join(`
`);
  }).join(`

`);
}
function se(e, t, s = "", i, n = []) {
  const l = e.sentences, f = l ? `第 ${l.from === l.to ? l.from : `${l.from}–${l.to}`} 句` : "", o = [`第 ${e.page} 页`, e.section, f].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [o, ...n.map((c) => c.page === e.page ? "同页另一段" : `第 ${c.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: De(e, t, s),
    ...i ? { meta: { retainpdf: { selection: i } } } : {},
    ...n.length ? { extra: Pe(n) } : {}
  };
}
function ze(e, t, s) {
  const i = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (n, l) => e.openSession({ ...n, jobId: t, ...s ? { conversationId: s.id } : {} }, l),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...s && i ? { conversationPreamble: () => i.contextText(s.id, s.documentId) } : {}
  };
}
const ie = { top: 0, bottom: 0 };
function ce(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function Le(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${ce(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Fe(e, t) {
  const [s, i] = m(null), [n, l] = m("");
  return B(() => {
    if (!t || !e.persistent) return;
    let f = !1;
    return l(""), e.listArchived().then(
      (o) => !f && i(o),
      (o) => !f && l(o instanceof Error ? o.message : String(o))
    ), () => {
      f = !0;
    };
  }, [t, e.persistent, e.view.key]), { list: s, error: n };
}
function Ge({ ask: e, canList: t }) {
  const { list: s, error: i } = Fe(e, t), n = e.view.conversation, l = Le(n), f = !!(n && (n.kind === "side" || n.status === "archived")), o = t && (!!(s != null && s.length) || !!i);
  if (!e.persistent || !o && !f)
    return /* @__PURE__ */ r("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: l });
  const c = n == null ? void 0 : n.conversation_id;
  return /* @__PURE__ */ r(
    he,
    {
      className: "reader-ask-conversations",
      title: `${l}：看以前的对话`,
      label: /* @__PURE__ */ h(D, { children: [
        /* @__PURE__ */ r("span", { className: "reader-ask-crumb", children: l }),
        /* @__PURE__ */ r(ye, { ...be, "aria-hidden": !0 })
      ] }),
      children: (v) => /* @__PURE__ */ h(D, { children: [
        f ? /* @__PURE__ */ r(
          te,
          {
            icon: /* @__PURE__ */ r(ve, { ...M, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (n == null ? void 0 : n.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              v(), e.backToMain();
            }
          }
        ) : null,
        o ? /* @__PURE__ */ r("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: i ? /* @__PURE__ */ r("p", { className: "reader-ask-history-note", children: i }) : (s || []).map((p) => /* @__PURE__ */ r(
          te,
          {
            label: ce(p),
            trailing: `${p.message_count} 条`,
            current: p.conversation_id === c,
            onClick: () => {
              v(), e.viewArchived(p);
            }
          },
          p.conversation_id
        )) }) : null
      ] })
    }
  );
}
const Ue = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, je = /\s*[：:]\s*/, ke = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function K(e) {
  return e.replace(ke, "").trim();
}
function de(e) {
  const t = `${e || ""}`.trim(), s = t.split(Ue), [i, ...n] = s.length > 1 ? s : t.split(je);
  if (!n.length) return { source: K(t), target: "" };
  const l = n.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: K(i ?? ""), target: K(l) };
}
function qe(e) {
  return e.category === "term" || e.scope === "book" && !!de(e.text).target;
}
const Q = "阅读时定的术语", L = "__new__";
function We({ memory: e, port: t, onDone: s }) {
  const i = de(e.text), [n, l] = m(i.source), [f, o] = m(i.target), [c, v] = m(null), [p, N] = m(L), [$, x] = m(!1), [_, g] = m("");
  B(() => {
    let d = !1;
    return t.list().then(
      (y) => {
        var I;
        d || (v(y), N(((I = y.find((E) => E.name === Q)) == null ? void 0 : I.id) || L));
      },
      () => !d && v([])
    ), () => {
      d = !0;
    };
  }, [t]);
  const C = async (d) => {
    if (d.preventDefault(), !(!n.trim() || !f.trim())) {
      x(!0), g("");
      try {
        const y = await t.addEntry(p === L ? { name: Q } : { id: p }, { source: n.trim(), target: f.trim(), note: "阅读页提问时定的" });
        s(`${y.replaced ? "换掉了" : "加进了"}「${y.name}」。以后翻译时选这张表才用得上。`);
      } catch (y) {
        g(y instanceof Error ? y.message : String(y));
      } finally {
        x(!1);
      }
    }
  };
  return /* @__PURE__ */ h("form", { className: "reader-memory-glossary", onSubmit: (d) => void C(d), children: [
    /* @__PURE__ */ h("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ r(P, { size: "sm", value: n, onChange: (d) => l(d.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ r(P, { size: "sm", value: f, onChange: (d) => o(d.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ h(Te, { size: "sm", value: p, onChange: (d) => N(d.target.value), "aria-label": "加进哪张术语表", disabled: c === null, children: [
        /* @__PURE__ */ h("option", { value: L, children: [
          "新建一张「",
          Q,
          "」"
        ] }),
        (c || []).map((d) => /* @__PURE__ */ h("option", { value: d.id, children: [
          d.name,
          "（",
          d.entryCount,
          " 条）"
        ] }, d.id))
      ] }),
      /* @__PURE__ */ r(A, { type: "submit", variant: "secondary", size: "sm", disabled: $ || !n.trim() || !f.trim() || c === null, children: "加进去" }),
      /* @__PURE__ */ r(A, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => s(""), children: /* @__PURE__ */ r(le, { ...M, "aria-hidden": !0 }) })
    ] }),
    _ ? /* @__PURE__ */ r("p", { className: "reader-memory-note", "data-tone": "error", children: _ }) : null
  ] });
}
const Ke = {
  preference: "偏好",
  background: "背景",
  style: "回答风格",
  progress: "读到哪",
  term: "术语",
  conclusion: "结论",
  other: "其他"
};
function Qe({ memory: e, port: t, glossaries: s, onChanged: i }) {
  const [n, l] = m(!1), [f, o] = m(!1), [c, v] = m(""), [p, N] = m(e.text), [$, x] = m(!1), _ = async (g) => {
    x(!0);
    try {
      await g(), i();
    } finally {
      x(!1);
    }
  };
  return /* @__PURE__ */ r("li", { className: "reader-memory-row", "data-origin": e.origin, children: n ? /* @__PURE__ */ h(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (g) => {
        g.preventDefault(), p.trim() && _(() => t.update(e.memory_id, { text: p.trim() })).then(() => l(!1));
      },
      children: [
        /* @__PURE__ */ r(P, { size: "sm", value: p, maxLength: 500, onChange: (g) => N(g.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ r(A, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: $ || !p.trim(), children: /* @__PURE__ */ r($e, { ...M, "aria-hidden": !0 }) }),
        /* @__PURE__ */ r(A, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          N(e.text), l(!1);
        }, children: /* @__PURE__ */ r(le, { ...M, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ h(D, { children: [
    /* @__PURE__ */ r("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ h("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ r("span", { children: Ke[e.category] || e.category }),
      /* @__PURE__ */ r("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ r("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ h("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ r("span", { className: "reader-memory-gap" }),
      s && qe(e) ? /* @__PURE__ */ r(A, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        v(""), o((g) => !g);
      }, children: /* @__PURE__ */ r(Ce, { ...M, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ r(A, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => l(!0), children: /* @__PURE__ */ r(xe, { ...M, "aria-hidden": !0 }) }),
      /* @__PURE__ */ r(A, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: $, onClick: () => void _(() => t.remove(e.memory_id)), children: /* @__PURE__ */ r(Ne, { ...M, "aria-hidden": !0 }) })
    ] }),
    f && s ? /* @__PURE__ */ r(We, { memory: e, port: s, onDone: (g) => {
      o(!1), v(g);
    } }) : null,
    c ? /* @__PURE__ */ r("p", { className: "reader-memory-note", "data-tone": "ok", children: c }) : null
  ] }) });
}
function He({ port: e, glossaries: t, documentId: s, open: i, onOpenChange: n }) {
  const [l, f] = m("user"), [o, c] = m(""), [v, p] = m(null), [N, $] = m(null), [x, _] = m(null), [g, C] = m(""), [d, y] = m(""), I = l === "book" && s, E = pe(async () => {
    if (l === "book" && !s) return p([]);
    try {
      const a = await e.list({ scope: l, ...I ? { document_id: s } : {}, ...o.trim() ? { q: o.trim() } : {}, limit: 200 });
      p(a), y("");
    } catch (a) {
      y(a instanceof Error ? a.message : String(a));
    }
  }, [e, l, I, s, o]);
  B(() => {
    if (!i) return;
    const a = setTimeout(() => void E(), o ? 250 : 0);
    return () => clearTimeout(a);
  }, [i, E, o]), B(() => {
    i && e.settings().then((a) => {
      $(a.memory_enabled), _(typeof a.confirm_agent_edits == "boolean" ? a.confirm_agent_edits : null);
    }, () => $(null));
  }, [i, e]);
  const G = async () => {
    const a = g.trim();
    if (a)
      try {
        await e.create({ scope: l, text: a, ...I ? { document_id: s } : {} }), C(""), await E();
      } catch (u) {
        y(u instanceof Error ? u.message : String(u));
      }
  };
  return /* @__PURE__ */ r(Se, { open: i, onOpenChange: n, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ h("div", { className: "reader-memory", children: [
    /* @__PURE__ */ r(
      ne,
      {
        label: "让 AI 使用记忆",
        checked: N ?? !0,
        disabled: N === null,
        onChange: (a) => {
          const u = a.target.checked;
          $(u), e.setEnabled(u).then((S) => $(S.memory_enabled), () => $(!u));
        }
      }
    ),
    N === !1 ? /* @__PURE__ */ r("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && x !== null ? /* @__PURE__ */ h(D, { children: [
      /* @__PURE__ */ r(
        ne,
        {
          label: "改译文前问我",
          checked: x,
          onChange: (a) => {
            var S;
            const u = a.target.checked;
            _(u), (S = e.setConfirmEdits) == null || S.call(e, u).then((z) => _(z.confirm_agent_edits ?? u), () => _(!u));
          }
        }
      ),
      x === !1 ? /* @__PURE__ */ r("p", { className: "reader-memory-note", children: "关着：AI 改译文直接改，不再弹卡片问你。改过的照样记在修订历史里，能撤回。" }) : null
    ] }) : null,
    /* @__PURE__ */ r(
      Ie,
      {
        label: "哪一层",
        size: "sm",
        value: l,
        onChange: (a) => f(a),
        options: [
          { value: "user", label: "关于你" },
          { value: "book", label: "这本书", disabled: !s }
        ]
      }
    ),
    /* @__PURE__ */ r(P, { size: "sm", type: "search", placeholder: "搜记忆", value: o, onChange: (a) => c(a.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ h("form", { className: "reader-memory-add", onSubmit: (a) => {
      a.preventDefault(), G();
    }, children: [
      /* @__PURE__ */ r(P, { size: "sm", placeholder: l === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: g, maxLength: 500, onChange: (a) => C(a.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ r(A, { type: "submit", variant: "secondary", size: "sm", disabled: !g.trim(), children: "记下" })
    ] }),
    d ? /* @__PURE__ */ r("p", { className: "reader-memory-note", "data-tone": "error", children: d }) : null,
    v === null ? null : v.length ? /* @__PURE__ */ r("ul", { className: "reader-memory-list", children: v.map((a) => /* @__PURE__ */ r(Qe, { memory: a, port: e, glossaries: t, onChanged: () => void E() }, `${a.memory_id}:${a.updated_at}`)) }) : /* @__PURE__ */ r("p", { className: "reader-memory-note", children: o ? "没搜到。" : l === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function Ye({ ask: e }) {
  const t = e.view.conversation;
  return (t == null ? void 0 : t.kind) !== "side" ? null : t.status !== "open" ? /* @__PURE__ */ r("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ h("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ r("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ h(A, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ r(ge, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function nt({ port: e, jobId: t, bookTitle: s, book: i, ask: n, onShowSelection: l, onJumpToPage: f, pageCount: o, legacy: c, onLayout: v, dockTaken: p, dockHost: N, onEditBlock: $, canEditBlock: x, attachTools: _, attachRequest: g, reading: C = null, contextOffer: d = null, focusMessage: y = null, extraAnswerActions: I, citations: E }) {
  var Z;
  const [G, a] = m(!1), u = n.view.conversation, S = c ? null : u ? { id: u.conversation_id, documentId: i.documentId } : null, z = W(() => ze(e, t, S), [e, t, S == null ? void 0 : S.id, S == null ? void 0 : S.documentId]), O = c ? null : n.pending, H = n.extras, [U, Y] = m(0);
  B(() => {
    U && (C == null ? void 0 : C.page) !== U && Y(0);
  }, [C == null ? void 0 : C.page]);
  const T = !c && C && C.page !== U ? C : null, ue = W(() => O ? se(O, t, s, we(O, i), H) : T ? Be(T.page, T.pane, t, s) : null, [O, t, s, i, H, T == null ? void 0 : T.page, T == null ? void 0 : T.pane]), me = l ? (w) => {
    const b = Oe(w);
    !b || b.document_id && i.documentId && b.document_id !== i.documentId || l({ page: b.page, pane: b.pane === "source" ? "source" : "translated" });
  } : void 0, j = i.documentId, k = W(() => $ ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (w) => {
      const b = re(w, j);
      return !!(b && (!x || x(b)));
    },
    run: (w, b) => {
      const J = re(w, j);
      J && $(J, Ee(b));
    }
  } : void 0, [$, x, j]), V = Ae() || void 0;
  if (c)
    return /* @__PURE__ */ r(
      ee,
      {
        port: z,
        context: null,
        title: /* @__PURE__ */ h("span", { className: "reader-ask-crumb", title: "2026-11-26 以前按书存的提问，只能看；新的问题都在主对话里", children: [
          "以前的提问 · 第 ",
          c.anchor.page,
          " 页"
        ] }),
        initialMessages: c.messages,
        readOnly: !0,
        onClose: c.onClose,
        onDelete: c.onDelete,
        onJumpToPage: f,
        citations: E,
        pageCount: o,
        katexStylesheetUrl: V,
        onLayout: v,
        dockTaken: p,
        dockInsets: ie,
        dockHost: N
      },
      `legacy:${c.anchor.page}:${c.messages.length}`
    );
  const X = (u == null ? void 0 : u.kind) === "main" && u.status !== "archived", fe = (u == null ? void 0 : u.kind) === "main" && u.status === "archived", q = e.memories ?? null;
  return /* @__PURE__ */ h(D, { children: [
    /* @__PURE__ */ r(
      ee,
      {
        port: z,
        context: ue,
        onContextUsed: () => {
          O && n.setPending(null);
        },
        onContextClear: () => {
          O ? n.setPending(null) : T && Y(T.page);
        },
        onClose: n.close,
        readOnly: fe,
        title: /* @__PURE__ */ r(Ge, { ask: n, canList: !!((Z = e.conversations) != null && Z.archived) }),
        onNewConversation: X && n.persistent ? n.archiveMain : void 0,
        headerMenu: q ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ r(_e, { ...M, "aria-hidden": !0 }),
          onSelect: () => a(!0)
        }] : void 0,
        footer: /* @__PURE__ */ h(D, { children: [
          n.error ? /* @__PURE__ */ r("p", { className: "reader-ask-error", children: n.error }) : null,
          /* @__PURE__ */ r(Ye, { ask: n })
        ] }),
        onShowContext: me,
        initialMessages: n.view.initial,
        earlier: n.view.hasMore ? { loading: n.loading, load: () => void n.loadEarlier() } : null,
        onTurn: n.persistent ? n.onTurn : void 0,
        onFork: X && n.persistent ? (w) => void n.fork(w) : void 0,
        onOpenSide: n.persistent ? (w) => void n.openSide(w) : void 0,
        onForgetMemory: n.forgetMemory,
        onRewrite: n.persistent ? async (w) => {
          const b = await n.rewrite(w);
          return b ? se(Me(b), t, s, { ...b, item_ids: b.item_ids || [] }) : null;
        } : void 0,
        memories: n.notices,
        onJumpToPage: f,
        citations: E,
        pageCount: o,
        katexStylesheetUrl: V,
        onLayout: v,
        dockTaken: p,
        dockInsets: ie,
        dockHost: N,
        answerAction: I != null && I.length ? [...k ? [k] : [], ...I] : k,
        attachTools: _,
        attachRequest: g,
        contextOffer: d,
        focusMessage: y,
        renewSession: n.compacted
      },
      n.view.key
    ),
    q ? /* @__PURE__ */ r(He, { port: q, glossaries: e.glossaries, documentId: i.documentId, open: G, onOpenChange: a }) : null
  ] });
}
export {
  nt as default
};
//# sourceMappingURL=ReaderAskPanel-Bp01e1fY.js.map

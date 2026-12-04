import { jsx as n, jsxs as h, Fragment as O } from "react/jsx-runtime";
import { useState as d, useEffect as k, useCallback as he, useMemo as q } from "react";
import ee, { AskHeadMenu as pe, AskHeadMenuItem as K, AskSpinner as ie } from "@retainpdf/ask/window";
import { CornerUpLeft as ge, ChevronDown as ve, History as ye, SquarePen as be, Check as $e, X as le, BookPlus as Ce, Pencil as Ne, Trash2 as xe, BookmarkCheck as _e } from "lucide-react";
import { Sheet as Se, Checkbox as te, SegmentedControl as we, Input as R, Button as E, Select as Te } from "@retainpdf/ui";
import { b as Ie, c as ne, s as Ae, r as Ee, d as Me, e as ze } from "./ReaderApp-C5-y0qwX.js";
const Oe = 4e3, ae = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function z(e, t = Oe) {
  const s = `${e || ""}`.trim();
  return s.length > t ? `${s.slice(0, t)}…` : s;
}
function B(e, t) {
  const s = e.sentences;
  if (!s) return `这一块的${t}：`;
  const r = s.from === s.to ? `第 ${s.from} 句` : `第 ${s.from}–${s.to} 句`;
  return t === "原文" ? `这一块原文的${r}（共 ${s.count} 句，只带了这几句）：` : "这几句的译文：";
}
function oe(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function ke(e, t, s = "") {
  const r = [], i = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return r.push(`我在读${s ? `《${s}》` : "一本书"}，${i}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && r.push("", "我选中的这段：", z(e.selection)), e.sourceText && r.push("", B(e, "原文"), z(e.sourceText)), e.translatedText && r.push("", B(e, "译文"), z(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && r.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), r.push("", `（RetainPDF 任务 ${t}${oe(e)}，第 ${e.page} 页）`), r.push(ae), r.join(`
`);
}
function Re(e, t, s, r = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${r ? `《${r}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${s}，第 ${e} 页）`,
      ae
    ].join(`
`)
  };
}
function Pe(e) {
  return e.map((t, s) => {
    const r = [`另外一处（${s + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? r.push("选中的这段：", z(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && r.push(B(t, "原文"), z(t.sourceText)), t.translatedText && r.push(B(t, "译文"), z(t.translatedText))), t.itemId && r.push(`（${oe(t).slice(1)}）`), r.join(`
`);
  }).join(`

`);
}
function se(e, t, s = "", r, i = []) {
  const l = e.sentences, p = l ? `第 ${l.from === l.to ? l.from : `${l.from}–${l.to}`} 句` : "", f = [`第 ${e.page} 页`, e.section, p].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [f, ...i.map((o) => o.page === e.page ? "同页另一段" : `第 ${o.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: ke(e, t, s),
    ...r ? { meta: { retainpdf: { selection: r } } } : {},
    ...i.length ? { extra: Pe(i) } : {}
  };
}
function De(e, t, s) {
  const r = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (i, l) => e.openSession({ ...i, jobId: t, ...s ? { conversationId: s.id } : {} }, l),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...s && r ? { conversationPreamble: () => r.contextText(s.id, s.documentId) } : {}
  };
}
const re = { top: 0, bottom: 0 };
function ce(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function Be(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${ce(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Le({ onArchive: e, close: t }) {
  const [s, r] = d(!1);
  return /* @__PURE__ */ n("div", { className: "reader-ask-new-conversation", children: /* @__PURE__ */ n(
    K,
    {
      icon: s ? /* @__PURE__ */ n(ie, {}) : /* @__PURE__ */ n(be, { size: 14, "aria-hidden": !0 }),
      label: "开个新对话",
      disabled: s,
      onClick: async () => {
        r(!0);
        try {
          await e(), t();
        } finally {
          r(!1);
        }
      }
    }
  ) });
}
function Fe({ ask: e, open: t, close: s }) {
  var o;
  const [r, i] = d(null), [l, p] = d("");
  k(() => {
    if (!t) return;
    let c = !1;
    return p(""), e.listArchived().then(
      (g) => !c && i(g),
      (g) => !c && p(g instanceof Error ? g.message : String(g))
    ), () => {
      c = !0;
    };
  }, [t]);
  const f = (o = e.view.conversation) == null ? void 0 : o.conversation_id;
  return /* @__PURE__ */ h("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: [
    /* @__PURE__ */ h("p", { className: "reader-ask-history-head", children: [
      /* @__PURE__ */ n(ye, { size: 12, "aria-hidden": !0 }),
      " 以前的对话"
    ] }),
    l ? /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: l }) : r === null ? /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: "在读……" }) : r.length ? r.map((c) => /* @__PURE__ */ n(
      K,
      {
        label: ce(c),
        trailing: `${c.message_count} 条`,
        current: c.conversation_id === f,
        onClick: () => {
          s(), e.viewArchived(c);
        }
      },
      c.conversation_id
    )) : /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: "这本书还没有以前的对话。" })
  ] });
}
function Ue({ ask: e, canArchive: t, canList: s }) {
  const [r, i] = d(!1), l = e.view.conversation, p = Be(l), f = !!(l && (l.kind === "side" || l.status === "archived")), o = (l == null ? void 0 : l.kind) === "main" && l.status !== "archived";
  return !e.persistent || !t && !s && !f ? /* @__PURE__ */ n("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: p }) : /* @__PURE__ */ n(
    pe,
    {
      className: "reader-ask-conversations",
      title: `${p}：开个新对话、看以前的对话`,
      onOpenChange: i,
      label: /* @__PURE__ */ h(O, { children: [
        /* @__PURE__ */ n("span", { className: "reader-ask-crumb", children: p }),
        /* @__PURE__ */ n(ve, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (c) => /* @__PURE__ */ h(O, { children: [
        f ? /* @__PURE__ */ n(
          K,
          {
            icon: /* @__PURE__ */ n(ge, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (l == null ? void 0 : l.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              c(), e.backToMain();
            }
          }
        ) : null,
        s ? /* @__PURE__ */ n(Fe, { ask: e, open: r, close: c }) : null,
        o && t ? /* @__PURE__ */ n(Le, { onArchive: e.archiveMain, close: c }) : null
      ] })
    }
  );
}
const je = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, Ge = /\s*[：:]\s*/, qe = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function W(e) {
  return e.replace(qe, "").trim();
}
function de(e) {
  const t = `${e || ""}`.trim(), s = t.split(je), [r, ...i] = s.length > 1 ? s : t.split(Ge);
  if (!i.length) return { source: W(t), target: "" };
  const l = i.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: W(r ?? ""), target: W(l) };
}
function We(e) {
  return e.category === "term" || e.scope === "book" && !!de(e.text).target;
}
const H = "阅读时定的术语", D = "__new__";
function He({ memory: e, port: t, onDone: s }) {
  const r = de(e.text), [i, l] = d(r.source), [p, f] = d(r.target), [o, c] = d(null), [g, x] = d(D), [$, N] = d(!1), [_, v] = d("");
  k(() => {
    let u = !1;
    return t.list().then(
      (y) => {
        var w;
        u || (c(y), x(((w = y.find((A) => A.name === H)) == null ? void 0 : w.id) || D));
      },
      () => !u && c([])
    ), () => {
      u = !0;
    };
  }, [t]);
  const C = async (u) => {
    if (u.preventDefault(), !(!i.trim() || !p.trim())) {
      N(!0), v("");
      try {
        const y = await t.addEntry(g === D ? { name: H } : { id: g }, { source: i.trim(), target: p.trim(), note: "阅读页提问时定的" });
        s(`${y.replaced ? "换掉了" : "加进了"}「${y.name}」。以后翻译时选这张表才用得上。`);
      } catch (y) {
        v(y instanceof Error ? y.message : String(y));
      } finally {
        N(!1);
      }
    }
  };
  return /* @__PURE__ */ h("form", { className: "reader-memory-glossary", onSubmit: (u) => void C(u), children: [
    /* @__PURE__ */ h("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ n(R, { size: "sm", value: i, onChange: (u) => l(u.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ n(R, { size: "sm", value: p, onChange: (u) => f(u.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ h(Te, { size: "sm", value: g, onChange: (u) => x(u.target.value), "aria-label": "加进哪张术语表", disabled: o === null, children: [
        /* @__PURE__ */ h("option", { value: D, children: [
          "新建一张「",
          H,
          "」"
        ] }),
        (o || []).map((u) => /* @__PURE__ */ h("option", { value: u.id, children: [
          u.name,
          "（",
          u.entryCount,
          " 条）"
        ] }, u.id))
      ] }),
      /* @__PURE__ */ n(E, { type: "submit", variant: "secondary", size: "sm", disabled: $ || !i.trim() || !p.trim() || o === null, children: "加进去" }),
      /* @__PURE__ */ n(E, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => s(""), children: /* @__PURE__ */ n(le, { size: 13, "aria-hidden": !0 }) })
    ] }),
    _ ? /* @__PURE__ */ n("p", { className: "reader-memory-note", "data-tone": "error", children: _ }) : null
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
function Qe({ memory: e, port: t, glossaries: s, onChanged: r }) {
  const [i, l] = d(!1), [p, f] = d(!1), [o, c] = d(""), [g, x] = d(e.text), [$, N] = d(!1), _ = async (v) => {
    N(!0);
    try {
      await v(), r();
    } finally {
      N(!1);
    }
  };
  return /* @__PURE__ */ n("li", { className: "reader-memory-row", "data-origin": e.origin, children: i ? /* @__PURE__ */ h(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (v) => {
        v.preventDefault(), g.trim() && _(() => t.update(e.memory_id, { text: g.trim() })).then(() => l(!1));
      },
      children: [
        /* @__PURE__ */ n(R, { size: "sm", value: g, maxLength: 500, onChange: (v) => x(v.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ n(E, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: $ || !g.trim(), children: /* @__PURE__ */ n($e, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(E, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          x(e.text), l(!1);
        }, children: /* @__PURE__ */ n(le, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ h(O, { children: [
    /* @__PURE__ */ n("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ h("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ n("span", { children: Ke[e.category] || e.category }),
      /* @__PURE__ */ n("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ n("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ h("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ n("span", { className: "reader-memory-gap" }),
      s && We(e) ? /* @__PURE__ */ n(E, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        c(""), f((v) => !v);
      }, children: /* @__PURE__ */ n(Ce, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ n(E, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => l(!0), children: /* @__PURE__ */ n(Ne, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ n(E, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: $, onClick: () => void _(() => t.remove(e.memory_id)), children: /* @__PURE__ */ n(xe, { size: 12, "aria-hidden": !0 }) })
    ] }),
    p && s ? /* @__PURE__ */ n(He, { memory: e, port: s, onDone: (v) => {
      f(!1), c(v);
    } }) : null,
    o ? /* @__PURE__ */ n("p", { className: "reader-memory-note", "data-tone": "ok", children: o }) : null
  ] }) });
}
function Ye({ port: e, glossaries: t, documentId: s, open: r, onOpenChange: i }) {
  const [l, p] = d("user"), [f, o] = d(""), [c, g] = d(null), [x, $] = d(null), [N, _] = d(null), [v, C] = d(""), [u, y] = d(""), w = l === "book" && s, A = he(async () => {
    if (l === "book" && !s) return g([]);
    try {
      const a = await e.list({ scope: l, ...w ? { document_id: s } : {}, ...f.trim() ? { q: f.trim() } : {}, limit: 200 });
      g(a), y("");
    } catch (a) {
      y(a instanceof Error ? a.message : String(a));
    }
  }, [e, l, w, s, f]);
  k(() => {
    if (!r) return;
    const a = setTimeout(() => void A(), f ? 250 : 0);
    return () => clearTimeout(a);
  }, [r, A, f]), k(() => {
    r && e.settings().then((a) => {
      $(a.memory_enabled), _(typeof a.confirm_agent_edits == "boolean" ? a.confirm_agent_edits : null);
    }, () => $(null));
  }, [r, e]);
  const L = async () => {
    const a = v.trim();
    if (a)
      try {
        await e.create({ scope: l, text: a, ...w ? { document_id: s } : {} }), C(""), await A();
      } catch (m) {
        y(m instanceof Error ? m.message : String(m));
      }
  };
  return /* @__PURE__ */ n(Se, { open: r, onOpenChange: i, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ h("div", { className: "reader-memory", children: [
    /* @__PURE__ */ n(
      te,
      {
        label: "让 AI 使用记忆",
        checked: x ?? !0,
        disabled: x === null,
        onChange: (a) => {
          const m = a.target.checked;
          $(m), e.setEnabled(m).then((S) => $(S.memory_enabled), () => $(!m));
        }
      }
    ),
    x === !1 ? /* @__PURE__ */ n("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && N !== null ? /* @__PURE__ */ h(O, { children: [
      /* @__PURE__ */ n(
        te,
        {
          label: "改译文前问我",
          checked: N,
          onChange: (a) => {
            var S;
            const m = a.target.checked;
            _(m), (S = e.setConfirmEdits) == null || S.call(e, m).then((P) => _(P.confirm_agent_edits ?? m), () => _(!m));
          }
        }
      ),
      N === !1 ? /* @__PURE__ */ n("p", { className: "reader-memory-note", children: "关着：AI 改译文直接改，不再弹卡片问你。改过的照样记在修订历史里，能撤回。" }) : null
    ] }) : null,
    /* @__PURE__ */ n(
      we,
      {
        label: "哪一层",
        size: "sm",
        value: l,
        onChange: (a) => p(a),
        options: [
          { value: "user", label: "关于你" },
          { value: "book", label: "这本书", disabled: !s }
        ]
      }
    ),
    /* @__PURE__ */ n(R, { size: "sm", type: "search", placeholder: "搜记忆", value: f, onChange: (a) => o(a.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ h("form", { className: "reader-memory-add", onSubmit: (a) => {
      a.preventDefault(), L();
    }, children: [
      /* @__PURE__ */ n(R, { size: "sm", placeholder: l === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: v, maxLength: 500, onChange: (a) => C(a.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ n(E, { type: "submit", variant: "secondary", size: "sm", disabled: !v.trim(), children: "记下" })
    ] }),
    u ? /* @__PURE__ */ n("p", { className: "reader-memory-note", "data-tone": "error", children: u }) : null,
    c === null ? null : c.length ? /* @__PURE__ */ n("ul", { className: "reader-memory-list", children: c.map((a) => /* @__PURE__ */ n(Qe, { memory: a, port: e, glossaries: t, onChanged: () => void A() }, `${a.memory_id}:${a.updated_at}`)) }) : /* @__PURE__ */ n("p", { className: "reader-memory-note", children: f ? "没搜到。" : l === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function Xe({ ask: e }) {
  const t = e.view.conversation;
  return (t == null ? void 0 : t.kind) !== "side" ? null : t.status !== "open" ? /* @__PURE__ */ n("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ h("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ n("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ h(E, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ n(ie, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function st({ port: e, jobId: t, bookTitle: s, book: r, ask: i, onShowSelection: l, onJumpToPage: p, pageCount: f, legacy: o, onLayout: c, dockTaken: g, dockHost: x, onEditBlock: $, canEditBlock: N, attachTools: _, attachRequest: v, reading: C = null, contextOffer: u = null, focusMessage: y = null, extraAnswerActions: w, citations: A }) {
  var Z;
  const [L, a] = d(!1), m = i.view.conversation, S = o ? null : m ? { id: m.conversation_id, documentId: r.documentId } : null, P = q(() => De(e, t, S), [e, t, S == null ? void 0 : S.id, S == null ? void 0 : S.documentId]), M = o ? null : i.pending, Q = i.extras, [F, Y] = d(0);
  k(() => {
    F && (C == null ? void 0 : C.page) !== F && Y(0);
  }, [C == null ? void 0 : C.page]);
  const T = !o && C && C.page !== F ? C : null, ue = q(() => M ? se(M, t, s, Ie(M, r), Q) : T ? Re(T.page, T.pane, t, s) : null, [M, t, s, r, Q, T == null ? void 0 : T.page, T == null ? void 0 : T.pane]), me = l ? (I) => {
    const b = ze(I);
    !b || b.document_id && r.documentId && b.document_id !== r.documentId || l({ page: b.page, pane: b.pane === "source" ? "source" : "translated" });
  } : void 0, U = r.documentId, j = q(() => $ ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (I) => {
      const b = ne(I, U);
      return !!(b && (!N || N(b)));
    },
    run: (I, b) => {
      const J = ne(I, U);
      J && $(J, Ae(b));
    }
  } : void 0, [$, N, U]), X = Ee() || void 0;
  if (o)
    return /* @__PURE__ */ n(
      ee,
      {
        port: P,
        context: null,
        title: /* @__PURE__ */ h("span", { className: "reader-ask-crumb", title: "2026-11-26 以前按书存的提问，只能看；新的问题都在主对话里", children: [
          "以前的提问 · 第 ",
          o.anchor.page,
          " 页"
        ] }),
        initialMessages: o.messages,
        readOnly: !0,
        onClose: o.onClose,
        onDelete: o.onDelete,
        onJumpToPage: p,
        citations: A,
        pageCount: f,
        katexStylesheetUrl: X,
        onLayout: c,
        dockTaken: g,
        dockInsets: re,
        dockHost: x
      },
      `legacy:${o.anchor.page}:${o.messages.length}`
    );
  const V = (m == null ? void 0 : m.kind) === "main" && m.status !== "archived", fe = (m == null ? void 0 : m.kind) === "main" && m.status === "archived", G = e.memories ?? null;
  return /* @__PURE__ */ h(O, { children: [
    /* @__PURE__ */ n(
      ee,
      {
        port: P,
        context: ue,
        onContextUsed: () => {
          M && i.setPending(null);
        },
        onContextClear: () => {
          M ? i.setPending(null) : T && Y(T.page);
        },
        onClose: i.close,
        readOnly: fe,
        title: /* @__PURE__ */ n(Ue, { ask: i, canArchive: V, canList: !!((Z = e.conversations) != null && Z.archived) }),
        headerMenu: G ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ n(_e, { size: 14, "aria-hidden": !0 }),
          onSelect: () => a(!0)
        }] : void 0,
        footer: /* @__PURE__ */ h(O, { children: [
          i.error ? /* @__PURE__ */ n("p", { className: "reader-ask-error", children: i.error }) : null,
          /* @__PURE__ */ n(Xe, { ask: i })
        ] }),
        onShowContext: me,
        initialMessages: i.view.initial,
        earlier: i.view.hasMore ? { loading: i.loading, load: () => void i.loadEarlier() } : null,
        onTurn: i.persistent ? i.onTurn : void 0,
        onFork: V && i.persistent ? (I) => void i.fork(I) : void 0,
        onOpenSide: i.persistent ? (I) => void i.openSide(I) : void 0,
        onForgetMemory: i.forgetMemory,
        onRewrite: i.persistent ? async (I) => {
          const b = await i.rewrite(I);
          return b ? se(Me(b), t, s, { ...b, item_ids: b.item_ids || [] }) : null;
        } : void 0,
        memories: i.notices,
        onJumpToPage: p,
        citations: A,
        pageCount: f,
        katexStylesheetUrl: X,
        onLayout: c,
        dockTaken: g,
        dockInsets: re,
        dockHost: x,
        answerAction: w != null && w.length ? [...j ? [j] : [], ...w] : j,
        attachTools: _,
        attachRequest: v,
        contextOffer: u,
        focusMessage: y,
        renewSession: i.compacted
      },
      i.view.key
    ),
    G ? /* @__PURE__ */ n(Ye, { port: G, glossaries: e.glossaries, documentId: r.documentId, open: L, onOpenChange: a }) : null
  ] });
}
export {
  st as default
};
//# sourceMappingURL=ReaderAskPanel-DZBykJvZ.js.map

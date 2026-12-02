import { jsx as n, jsxs as u, Fragment as k } from "react/jsx-runtime";
import { useState as d, useEffect as O, useCallback as fe, useMemo as q } from "react";
import ee, { AskHeadMenu as he, AskHeadMenuItem as H, AskSpinner as ie } from "@retainpdf/ask/window";
import { CornerUpLeft as pe, ChevronDown as ge, SquarePen as ve, History as ye, Check as be, X as le, BookPlus as $e, Pencil as Ce, Trash2 as Ne, BookmarkCheck as xe } from "lucide-react";
import { Button as A, Sheet as Se, Checkbox as te, SegmentedControl as _e, Input as R, Select as we } from "@retainpdf/ui";
import { b as Te, c as ne, s as Ie, r as Ae, d as Ee, e as Me } from "./ReaderApp-BpVsPLrB.js";
const ze = 4e3;
function z(e, t = ze) {
  const s = `${e || ""}`.trim();
  return s.length > t ? `${s.slice(0, t)}…` : s;
}
function B(e, t) {
  const s = e.sentences;
  if (!s) return `这一块的${t}：`;
  const r = s.from === s.to ? `第 ${s.from} 句` : `第 ${s.from}–${s.to} 句`;
  return t === "原文" ? `这一块原文的${r}（共 ${s.count} 句，只带了这几句）：` : "这几句的译文：";
}
function ae(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function ke(e, t, s = "") {
  const r = [], i = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return r.push(`我在读${s ? `《${s}》` : "一本书"}，${i}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && r.push("", "我选中的这段：", z(e.selection)), e.sourceText && r.push("", B(e, "原文"), z(e.sourceText)), e.translatedText && r.push("", B(e, "译文"), z(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && r.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), r.push("", `（RetainPDF 任务 ${t}${ae(e)}，第 ${e.page} 页）`), r.join(`
`);
}
function Oe(e, t, s, r = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${r ? `《${r}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它。`,
      "",
      `（RetainPDF 任务 ${s}，第 ${e} 页）`
    ].join(`
`)
  };
}
function Re(e) {
  return e.map((t, s) => {
    const r = [`另外一处（${s + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? r.push("选中的这段：", z(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && r.push(B(t, "原文"), z(t.sourceText)), t.translatedText && r.push(B(t, "译文"), z(t.translatedText))), t.itemId && r.push(`（${ae(t).slice(1)}）`), r.join(`
`);
  }).join(`

`);
}
function se(e, t, s = "", r, i = []) {
  const l = e.sentences, p = l ? `第 ${l.from === l.to ? l.from : `${l.from}–${l.to}`} 句` : "", h = [`第 ${e.page} 页`, e.section, p].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [h, ...i.map((o) => o.page === e.page ? "同页另一段" : `第 ${o.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: ke(e, t, s),
    ...r ? { meta: { retainpdf: { selection: r } } } : {},
    ...i.length ? { extra: Re(i) } : {}
  };
}
function Pe(e, t, s) {
  const r = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (i, l) => e.openSession({ ...i, jobId: t, ...s ? { conversationId: s.id } : {} }, l),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...s && r ? { conversationPreamble: () => r.contextText(s.id, s.documentId) } : {}
  };
}
const re = { top: 0, bottom: 0 };
function oe(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function De(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${oe(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Be({ onArchive: e, close: t }) {
  const [s, r] = d(!1), [i, l] = d(!1);
  return s ? /* @__PURE__ */ u("div", { className: "reader-ask-confirm", role: "group", "aria-label": "确认开新对话", children: [
    /* @__PURE__ */ n("span", { children: "现在这段收起来，开个新的？" }),
    /* @__PURE__ */ u(
      A,
      {
        className: "reader-ask-confirm-yes",
        disabled: i,
        onClick: async () => {
          l(!0);
          try {
            await e(), t();
          } finally {
            l(!1), r(!1);
          }
        },
        children: [
          i ? /* @__PURE__ */ n(ie, {}) : null,
          "开新的"
        ]
      }
    ),
    /* @__PURE__ */ n(A, { className: "reader-ask-confirm-no", onClick: () => r(!1), children: "算了" })
  ] }) : /* @__PURE__ */ n(
    H,
    {
      icon: /* @__PURE__ */ n(ve, { size: 14, "aria-hidden": !0 }),
      label: "开个新对话",
      hint: "现在这段收进下面「以前的对话」，还能看；AI 记住的不受影响",
      onClick: () => r(!0)
    }
  );
}
function Le({ ask: e, open: t, close: s }) {
  var o;
  const [r, i] = d(null), [l, p] = d("");
  O(() => {
    if (!t) return;
    let c = !1;
    return p(""), e.listArchived().then(
      (g) => !c && i(g),
      (g) => !c && p(g instanceof Error ? g.message : String(g))
    ), () => {
      c = !0;
    };
  }, [t]);
  const h = (o = e.view.conversation) == null ? void 0 : o.conversation_id;
  return /* @__PURE__ */ u("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: [
    /* @__PURE__ */ u("p", { className: "reader-ask-history-head", children: [
      /* @__PURE__ */ n(ye, { size: 12, "aria-hidden": !0 }),
      " 以前的对话"
    ] }),
    l ? /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: l }) : r === null ? /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: "在读……" }) : r.length ? r.map((c) => /* @__PURE__ */ n(
      H,
      {
        label: oe(c),
        trailing: `${c.message_count} 条`,
        current: c.conversation_id === h,
        onClick: () => {
          s(), e.viewArchived(c);
        }
      },
      c.conversation_id
    )) : /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: "这本书还没有以前的对话。" })
  ] });
}
function Fe({ ask: e, canArchive: t, canList: s }) {
  const [r, i] = d(!1), l = e.view.conversation, p = De(l), h = !!(l && (l.kind === "side" || l.status === "archived")), o = (l == null ? void 0 : l.kind) === "main" && l.status !== "archived";
  return !e.persistent || !t && !s && !h ? /* @__PURE__ */ n("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: p }) : /* @__PURE__ */ n(
    he,
    {
      className: "reader-ask-conversations",
      title: `${p}：开个新对话、看以前的对话`,
      onOpenChange: i,
      label: /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ n("span", { className: "reader-ask-crumb", children: p }),
        /* @__PURE__ */ n(ge, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (c) => /* @__PURE__ */ u(k, { children: [
        h ? /* @__PURE__ */ n(
          H,
          {
            icon: /* @__PURE__ */ n(pe, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (l == null ? void 0 : l.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              c(), e.backToMain();
            }
          }
        ) : null,
        o && t ? /* @__PURE__ */ n(Be, { onArchive: e.archiveMain, close: c }) : null,
        s ? /* @__PURE__ */ n(Le, { ask: e, open: r, close: c }) : null
      ] })
    }
  );
}
const Ue = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, je = /\s*[：:]\s*/, Ge = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function W(e) {
  return e.replace(Ge, "").trim();
}
function ce(e) {
  const t = `${e || ""}`.trim(), s = t.split(Ue), [r, ...i] = s.length > 1 ? s : t.split(je);
  if (!i.length) return { source: W(t), target: "" };
  const l = i.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: W(r ?? ""), target: W(l) };
}
function qe(e) {
  return e.category === "term" || e.scope === "book" && !!ce(e.text).target;
}
const Q = "阅读时定的术语", D = "__new__";
function We({ memory: e, port: t, onDone: s }) {
  const r = ce(e.text), [i, l] = d(r.source), [p, h] = d(r.target), [o, c] = d(null), [g, x] = d(D), [$, N] = d(!1), [S, v] = d("");
  O(() => {
    let m = !1;
    return t.list().then(
      (y) => {
        var w;
        m || (c(y), x(((w = y.find((E) => E.name === Q)) == null ? void 0 : w.id) || D));
      },
      () => !m && c([])
    ), () => {
      m = !0;
    };
  }, [t]);
  const C = async (m) => {
    if (m.preventDefault(), !(!i.trim() || !p.trim())) {
      N(!0), v("");
      try {
        const y = await t.addEntry(g === D ? { name: Q } : { id: g }, { source: i.trim(), target: p.trim(), note: "阅读页提问时定的" });
        s(`${y.replaced ? "换掉了" : "加进了"}「${y.name}」。以后翻译时选这张表才用得上。`);
      } catch (y) {
        v(y instanceof Error ? y.message : String(y));
      } finally {
        N(!1);
      }
    }
  };
  return /* @__PURE__ */ u("form", { className: "reader-memory-glossary", onSubmit: (m) => void C(m), children: [
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ n(R, { size: "sm", value: i, onChange: (m) => l(m.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ n(R, { size: "sm", value: p, onChange: (m) => h(m.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ u(we, { size: "sm", value: g, onChange: (m) => x(m.target.value), "aria-label": "加进哪张术语表", disabled: o === null, children: [
        /* @__PURE__ */ u("option", { value: D, children: [
          "新建一张「",
          Q,
          "」"
        ] }),
        (o || []).map((m) => /* @__PURE__ */ u("option", { value: m.id, children: [
          m.name,
          "（",
          m.entryCount,
          " 条）"
        ] }, m.id))
      ] }),
      /* @__PURE__ */ n(A, { type: "submit", variant: "secondary", size: "sm", disabled: $ || !i.trim() || !p.trim() || o === null, children: "加进去" }),
      /* @__PURE__ */ n(A, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => s(""), children: /* @__PURE__ */ n(le, { size: 13, "aria-hidden": !0 }) })
    ] }),
    S ? /* @__PURE__ */ n("p", { className: "reader-memory-note", "data-tone": "error", children: S }) : null
  ] });
}
const Qe = {
  preference: "偏好",
  background: "背景",
  style: "回答风格",
  progress: "读到哪",
  term: "术语",
  conclusion: "结论",
  other: "其他"
};
function He({ memory: e, port: t, glossaries: s, onChanged: r }) {
  const [i, l] = d(!1), [p, h] = d(!1), [o, c] = d(""), [g, x] = d(e.text), [$, N] = d(!1), S = async (v) => {
    N(!0);
    try {
      await v(), r();
    } finally {
      N(!1);
    }
  };
  return /* @__PURE__ */ n("li", { className: "reader-memory-row", "data-origin": e.origin, children: i ? /* @__PURE__ */ u(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (v) => {
        v.preventDefault(), g.trim() && S(() => t.update(e.memory_id, { text: g.trim() })).then(() => l(!1));
      },
      children: [
        /* @__PURE__ */ n(R, { size: "sm", value: g, maxLength: 500, onChange: (v) => x(v.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ n(A, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: $ || !g.trim(), children: /* @__PURE__ */ n(be, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(A, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          x(e.text), l(!1);
        }, children: /* @__PURE__ */ n(le, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ n("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ u("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ n("span", { children: Qe[e.category] || e.category }),
      /* @__PURE__ */ n("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ n("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ u("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ n("span", { className: "reader-memory-gap" }),
      s && qe(e) ? /* @__PURE__ */ n(A, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        c(""), h((v) => !v);
      }, children: /* @__PURE__ */ n($e, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ n(A, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => l(!0), children: /* @__PURE__ */ n(Ce, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ n(A, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: $, onClick: () => void S(() => t.remove(e.memory_id)), children: /* @__PURE__ */ n(Ne, { size: 12, "aria-hidden": !0 }) })
    ] }),
    p && s ? /* @__PURE__ */ n(We, { memory: e, port: s, onDone: (v) => {
      h(!1), c(v);
    } }) : null,
    o ? /* @__PURE__ */ n("p", { className: "reader-memory-note", "data-tone": "ok", children: o }) : null
  ] }) });
}
function Ke({ port: e, glossaries: t, documentId: s, open: r, onOpenChange: i }) {
  const [l, p] = d("user"), [h, o] = d(""), [c, g] = d(null), [x, $] = d(null), [N, S] = d(null), [v, C] = d(""), [m, y] = d(""), w = l === "book" && s, E = fe(async () => {
    if (l === "book" && !s) return g([]);
    try {
      const a = await e.list({ scope: l, ...w ? { document_id: s } : {}, ...h.trim() ? { q: h.trim() } : {}, limit: 200 });
      g(a), y("");
    } catch (a) {
      y(a instanceof Error ? a.message : String(a));
    }
  }, [e, l, w, s, h]);
  O(() => {
    if (!r) return;
    const a = setTimeout(() => void E(), h ? 250 : 0);
    return () => clearTimeout(a);
  }, [r, E, h]), O(() => {
    r && e.settings().then((a) => {
      $(a.memory_enabled), S(typeof a.confirm_agent_edits == "boolean" ? a.confirm_agent_edits : null);
    }, () => $(null));
  }, [r, e]);
  const L = async () => {
    const a = v.trim();
    if (a)
      try {
        await e.create({ scope: l, text: a, ...w ? { document_id: s } : {} }), C(""), await E();
      } catch (f) {
        y(f instanceof Error ? f.message : String(f));
      }
  };
  return /* @__PURE__ */ n(Se, { open: r, onOpenChange: i, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ u("div", { className: "reader-memory", children: [
    /* @__PURE__ */ n(
      te,
      {
        label: "让 AI 使用记忆",
        checked: x ?? !0,
        disabled: x === null,
        onChange: (a) => {
          const f = a.target.checked;
          $(f), e.setEnabled(f).then((_) => $(_.memory_enabled), () => $(!f));
        }
      }
    ),
    x === !1 ? /* @__PURE__ */ n("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && N !== null ? /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ n(
        te,
        {
          label: "改译文前问我",
          checked: N,
          onChange: (a) => {
            var _;
            const f = a.target.checked;
            S(f), (_ = e.setConfirmEdits) == null || _.call(e, f).then((P) => S(P.confirm_agent_edits ?? f), () => S(!f));
          }
        }
      ),
      N === !1 ? /* @__PURE__ */ n("p", { className: "reader-memory-note", children: "关着：AI 改译文直接改，不再弹卡片问你。改过的照样记在修订历史里，能撤回。" }) : null
    ] }) : null,
    /* @__PURE__ */ n(
      _e,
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
    /* @__PURE__ */ n(R, { size: "sm", type: "search", placeholder: "搜记忆", value: h, onChange: (a) => o(a.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ u("form", { className: "reader-memory-add", onSubmit: (a) => {
      a.preventDefault(), L();
    }, children: [
      /* @__PURE__ */ n(R, { size: "sm", placeholder: l === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: v, maxLength: 500, onChange: (a) => C(a.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ n(A, { type: "submit", variant: "secondary", size: "sm", disabled: !v.trim(), children: "记下" })
    ] }),
    m ? /* @__PURE__ */ n("p", { className: "reader-memory-note", "data-tone": "error", children: m }) : null,
    c === null ? null : c.length ? /* @__PURE__ */ n("ul", { className: "reader-memory-list", children: c.map((a) => /* @__PURE__ */ n(He, { memory: a, port: e, glossaries: t, onChanged: () => void E() }, `${a.memory_id}:${a.updated_at}`)) }) : /* @__PURE__ */ n("p", { className: "reader-memory-note", children: h ? "没搜到。" : l === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function Ye({ ask: e }) {
  const t = e.view.conversation;
  return (t == null ? void 0 : t.kind) !== "side" ? null : t.status !== "open" ? /* @__PURE__ */ n("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ u("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ n("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ u(A, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ n(ie, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function nt({ port: e, jobId: t, bookTitle: s, book: r, ask: i, onShowSelection: l, onJumpToPage: p, pageCount: h, legacy: o, onLayout: c, dockTaken: g, dockHost: x, onEditBlock: $, canEditBlock: N, attachTools: S, attachRequest: v, reading: C = null, contextOffer: m = null, focusMessage: y = null, extraAnswerActions: w, citations: E }) {
  var Z;
  const [L, a] = d(!1), f = i.view.conversation, _ = o ? null : f ? { id: f.conversation_id, documentId: r.documentId } : null, P = q(() => Pe(e, t, _), [e, t, _ == null ? void 0 : _.id, _ == null ? void 0 : _.documentId]), M = o ? null : i.pending, K = i.extras, [F, Y] = d(0);
  O(() => {
    F && (C == null ? void 0 : C.page) !== F && Y(0);
  }, [C == null ? void 0 : C.page]);
  const T = !o && C && C.page !== F ? C : null, de = q(() => M ? se(M, t, s, Te(M, r), K) : T ? Oe(T.page, T.pane, t, s) : null, [M, t, s, r, K, T == null ? void 0 : T.page, T == null ? void 0 : T.pane]), ue = l ? (I) => {
    const b = Me(I);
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
      J && $(J, Ie(b));
    }
  } : void 0, [$, N, U]), X = Ae() || void 0;
  if (o)
    return /* @__PURE__ */ n(
      ee,
      {
        port: P,
        context: null,
        title: /* @__PURE__ */ u("span", { className: "reader-ask-crumb", title: "2026-11-26 以前按书存的提问，只能看；新的问题都在主对话里", children: [
          "以前的提问 · 第 ",
          o.anchor.page,
          " 页"
        ] }),
        initialMessages: o.messages,
        readOnly: !0,
        onClose: o.onClose,
        onDelete: o.onDelete,
        onJumpToPage: p,
        citations: E,
        pageCount: h,
        katexStylesheetUrl: X,
        onLayout: c,
        dockTaken: g,
        dockInsets: re,
        dockHost: x
      },
      `legacy:${o.anchor.page}:${o.messages.length}`
    );
  const V = (f == null ? void 0 : f.kind) === "main" && f.status !== "archived", me = (f == null ? void 0 : f.kind) === "main" && f.status === "archived", G = e.memories ?? null;
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ n(
      ee,
      {
        port: P,
        context: de,
        onContextUsed: () => {
          M && i.setPending(null);
        },
        onContextClear: () => {
          M ? i.setPending(null) : T && Y(T.page);
        },
        onClose: i.close,
        readOnly: me,
        title: /* @__PURE__ */ n(Fe, { ask: i, canArchive: V, canList: !!((Z = e.conversations) != null && Z.archived) }),
        headerMenu: G ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ n(xe, { size: 14, "aria-hidden": !0 }),
          onSelect: () => a(!0)
        }] : void 0,
        footer: /* @__PURE__ */ u(k, { children: [
          i.error ? /* @__PURE__ */ n("p", { className: "reader-ask-error", children: i.error }) : null,
          /* @__PURE__ */ n(Ye, { ask: i })
        ] }),
        onShowContext: ue,
        initialMessages: i.view.initial,
        earlier: i.view.hasMore ? { loading: i.loading, load: () => void i.loadEarlier() } : null,
        onTurn: i.persistent ? i.onTurn : void 0,
        onFork: V && i.persistent ? (I) => void i.fork(I) : void 0,
        onOpenSide: i.persistent ? (I) => void i.openSide(I) : void 0,
        onForgetMemory: i.forgetMemory,
        onRewrite: i.persistent ? async (I) => {
          const b = await i.rewrite(I);
          return b ? se(Ee(b), t, s, { ...b, item_ids: b.item_ids || [] }) : null;
        } : void 0,
        memories: i.notices,
        onJumpToPage: p,
        citations: E,
        pageCount: h,
        katexStylesheetUrl: X,
        onLayout: c,
        dockTaken: g,
        dockInsets: re,
        dockHost: x,
        answerAction: w != null && w.length ? [...j ? [j] : [], ...w] : j,
        attachTools: S,
        attachRequest: v,
        contextOffer: m,
        focusMessage: y,
        renewSession: i.compacted
      },
      i.view.key
    ),
    G ? /* @__PURE__ */ n(Ke, { port: G, glossaries: e.glossaries, documentId: r.documentId, open: L, onOpenChange: a }) : null
  ] });
}
export {
  nt as default
};
//# sourceMappingURL=ReaderAskPanel-DYYAYVMl.js.map

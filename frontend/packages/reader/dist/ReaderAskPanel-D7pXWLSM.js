import { jsx as t, jsxs as m, Fragment as E } from "react/jsx-runtime";
import { useState as u, useEffect as k, useCallback as oe, useMemo as L } from "react";
import X, { AskHeadMenu as ce, AskHeadMenuItem as j, AskSpinner as ee } from "@retainpdf/ask/window";
import { CornerUpLeft as de, ChevronDown as ue, SquarePen as me, History as pe, Check as he, X as te, BookPlus as fe, Pencil as ge, Trash2 as ve, BookmarkCheck as ye } from "lucide-react";
import { Button as w, Sheet as be, Checkbox as xe, SegmentedControl as Ce, Input as O, Select as Ne } from "@retainpdf/ui";
import { b as $e, c as V, s as Se, r as _e, d as we, e as Ae } from "./ReaderApp-DlDVwBEn.js";
const Te = 4e3;
function z(e, n = Te) {
  const i = `${e || ""}`.trim();
  return i.length > n ? `${i.slice(0, n)}…` : i;
}
function Ie(e, n, i = "") {
  const s = [], r = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return s.push(`我在读${i ? `《${i}》` : "一本书"}，${r}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && s.push("", "我选中的这段：", z(e.selection)), e.sourceText && s.push("", "这一块的原文：", z(e.sourceText)), e.translatedText && s.push("", "这一块的译文：", z(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && s.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), s.push("", `（RetainPDF 任务 ${n}${e.itemId ? `，块 ${e.itemId}` : ""}，第 ${e.page} 页）`), s.join(`
`);
}
function Me(e, n, i, s = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${s ? `《${s}》` : "一本书"}，现在停在第 ${e} 页（${n === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它。`,
      "",
      `（RetainPDF 任务 ${i}，第 ${e} 页）`
    ].join(`
`)
  };
}
function ze(e) {
  return e.map((n, i) => {
    const s = [`另外一处（${i + 2}）：第 ${n.page} 页${n.section ? `，「${n.section}」` : ""}（${n.pane === "source" ? "原文" : "译文"}栏）。`];
    return n.selection ? s.push("选中的这段：", z(n.selection)) : (n.sourceText || n.translatedText) && (n.sourceText && s.push("这一块的原文：", z(n.sourceText)), n.translatedText && s.push("这一块的译文：", z(n.translatedText))), n.itemId && s.push(`（块 ${n.itemId}）`), s.join(`
`);
  }).join(`

`);
}
function Z(e, n, i = "", s, r = []) {
  const a = [`第 ${e.page} 页`, e.section].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [a, ...r.map((p) => p.page === e.page ? "同页另一段" : `第 ${p.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: Ie(e, n, i),
    ...s ? { meta: { retainpdf: { selection: s } } } : {},
    ...r.length ? { extra: ze(r) } : {}
  };
}
function Ee(e, n, i) {
  const s = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (r, a) => e.openSession({ ...r, jobId: n, ...i ? { conversationId: i.id } : {} }, a),
    ...i && s ? { conversationPreamble: () => s.contextText(i.id, i.documentId) } : {}
  };
}
const J = { top: 0, bottom: 0 };
function ne(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function ke(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${ne(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Oe({ onArchive: e, close: n }) {
  const [i, s] = u(!1), [r, a] = u(!1);
  return i ? /* @__PURE__ */ m("div", { className: "reader-ask-confirm", role: "group", "aria-label": "确认开新对话", children: [
    /* @__PURE__ */ t("span", { children: "现在这段收起来，开个新的？" }),
    /* @__PURE__ */ m(
      w,
      {
        className: "reader-ask-confirm-yes",
        disabled: r,
        onClick: async () => {
          a(!0);
          try {
            await e(), n();
          } finally {
            a(!1), s(!1);
          }
        },
        children: [
          r ? /* @__PURE__ */ t(ee, {}) : null,
          "开新的"
        ]
      }
    ),
    /* @__PURE__ */ t(w, { className: "reader-ask-confirm-no", onClick: () => s(!1), children: "算了" })
  ] }) : /* @__PURE__ */ t(
    j,
    {
      icon: /* @__PURE__ */ t(me, { size: 14, "aria-hidden": !0 }),
      label: "开个新对话",
      hint: "现在这段收进下面「以前的对话」，还能看；AI 记住的不受影响",
      onClick: () => s(!0)
    }
  );
}
function Pe({ ask: e, open: n, close: i }) {
  var c;
  const [s, r] = u(null), [a, p] = u("");
  k(() => {
    if (!n) return;
    let o = !1;
    return p(""), e.listArchived().then(
      (f) => !o && r(f),
      (f) => !o && p(f instanceof Error ? f.message : String(f))
    ), () => {
      o = !0;
    };
  }, [n]);
  const h = (c = e.view.conversation) == null ? void 0 : c.conversation_id;
  return /* @__PURE__ */ m("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: [
    /* @__PURE__ */ m("p", { className: "reader-ask-history-head", children: [
      /* @__PURE__ */ t(pe, { size: 12, "aria-hidden": !0 }),
      " 以前的对话"
    ] }),
    a ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: a }) : s === null ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "在读……" }) : s.length ? s.map((o) => /* @__PURE__ */ t(
      j,
      {
        label: ne(o),
        trailing: `${o.message_count} 条`,
        current: o.conversation_id === h,
        onClick: () => {
          i(), e.viewArchived(o);
        }
      },
      o.conversation_id
    )) : /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "这本书还没有以前的对话。" })
  ] });
}
function Re({ ask: e, canArchive: n, canList: i }) {
  const [s, r] = u(!1), a = e.view.conversation, p = ke(a), h = !!(a && (a.kind === "side" || a.status === "archived")), c = (a == null ? void 0 : a.kind) === "main" && a.status !== "archived";
  return !e.persistent || !n && !i && !h ? /* @__PURE__ */ t("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: p }) : /* @__PURE__ */ t(
    ce,
    {
      className: "reader-ask-conversations",
      title: `${p}：开个新对话、看以前的对话`,
      onOpenChange: r,
      label: /* @__PURE__ */ m(E, { children: [
        /* @__PURE__ */ t("span", { className: "reader-ask-crumb", children: p }),
        /* @__PURE__ */ t(ue, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (o) => /* @__PURE__ */ m(E, { children: [
        h ? /* @__PURE__ */ t(
          j,
          {
            icon: /* @__PURE__ */ t(de, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (a == null ? void 0 : a.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              o(), e.backToMain();
            }
          }
        ) : null,
        c && n ? /* @__PURE__ */ t(Oe, { onArchive: e.archiveMain, close: o }) : null,
        i ? /* @__PURE__ */ t(Pe, { ask: e, open: s, close: o }) : null
      ] })
    }
  );
}
const De = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, Be = /\s*[：:]\s*/, Le = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function F(e) {
  return e.replace(Le, "").trim();
}
function se(e) {
  const n = `${e || ""}`.trim(), i = n.split(De), [s, ...r] = i.length > 1 ? i : n.split(Be);
  if (!r.length) return { source: F(n), target: "" };
  const a = r.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: F(s ?? ""), target: F(a) };
}
function Fe(e) {
  return e.category === "term" || e.scope === "book" && !!se(e.text).target;
}
const U = "阅读时定的术语", P = "__new__";
function Ue({ memory: e, port: n, onDone: i }) {
  const s = se(e.text), [r, a] = u(s.source), [p, h] = u(s.target), [c, o] = u(null), [f, $] = u(P), [C, N] = u(!1), [A, v] = u("");
  k(() => {
    let d = !1;
    return n.list().then(
      (y) => {
        var I;
        d || (o(y), $(((I = y.find((l) => l.name === U)) == null ? void 0 : I.id) || P));
      },
      () => !d && o([])
    ), () => {
      d = !0;
    };
  }, [n]);
  const b = async (d) => {
    if (d.preventDefault(), !(!r.trim() || !p.trim())) {
      N(!0), v("");
      try {
        const y = await n.addEntry(f === P ? { name: U } : { id: f }, { source: r.trim(), target: p.trim(), note: "阅读页提问时定的" });
        i(`${y.replaced ? "换掉了" : "加进了"}「${y.name}」。以后翻译时选这张表才用得上。`);
      } catch (y) {
        v(y instanceof Error ? y.message : String(y));
      } finally {
        N(!1);
      }
    }
  };
  return /* @__PURE__ */ m("form", { className: "reader-memory-glossary", onSubmit: (d) => void b(d), children: [
    /* @__PURE__ */ m("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ t(O, { size: "sm", value: r, onChange: (d) => a(d.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ t(O, { size: "sm", value: p, onChange: (d) => h(d.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ m(Ne, { size: "sm", value: f, onChange: (d) => $(d.target.value), "aria-label": "加进哪张术语表", disabled: c === null, children: [
        /* @__PURE__ */ m("option", { value: P, children: [
          "新建一张「",
          U,
          "」"
        ] }),
        (c || []).map((d) => /* @__PURE__ */ m("option", { value: d.id, children: [
          d.name,
          "（",
          d.entryCount,
          " 条）"
        ] }, d.id))
      ] }),
      /* @__PURE__ */ t(w, { type: "submit", variant: "secondary", size: "sm", disabled: C || !r.trim() || !p.trim() || c === null, children: "加进去" }),
      /* @__PURE__ */ t(w, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => i(""), children: /* @__PURE__ */ t(te, { size: 13, "aria-hidden": !0 }) })
    ] }),
    A ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: A }) : null
  ] });
}
const je = {
  preference: "偏好",
  background: "背景",
  style: "回答风格",
  progress: "读到哪",
  term: "术语",
  conclusion: "结论",
  other: "其他"
};
function Ge({ memory: e, port: n, glossaries: i, onChanged: s }) {
  const [r, a] = u(!1), [p, h] = u(!1), [c, o] = u(""), [f, $] = u(e.text), [C, N] = u(!1), A = async (v) => {
    N(!0);
    try {
      await v(), s();
    } finally {
      N(!1);
    }
  };
  return /* @__PURE__ */ t("li", { className: "reader-memory-row", "data-origin": e.origin, children: r ? /* @__PURE__ */ m(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (v) => {
        v.preventDefault(), f.trim() && A(() => n.update(e.memory_id, { text: f.trim() })).then(() => a(!1));
      },
      children: [
        /* @__PURE__ */ t(O, { size: "sm", value: f, maxLength: 500, onChange: (v) => $(v.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ t(w, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: C || !f.trim(), children: /* @__PURE__ */ t(he, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(w, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          $(e.text), a(!1);
        }, children: /* @__PURE__ */ t(te, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ m(E, { children: [
    /* @__PURE__ */ t("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ m("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ t("span", { children: je[e.category] || e.category }),
      /* @__PURE__ */ t("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ t("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ m("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ t("span", { className: "reader-memory-gap" }),
      i && Fe(e) ? /* @__PURE__ */ t(w, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        o(""), h((v) => !v);
      }, children: /* @__PURE__ */ t(fe, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ t(w, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => a(!0), children: /* @__PURE__ */ t(ge, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(w, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: C, onClick: () => void A(() => n.remove(e.memory_id)), children: /* @__PURE__ */ t(ve, { size: 12, "aria-hidden": !0 }) })
    ] }),
    p && i ? /* @__PURE__ */ t(Ue, { memory: e, port: i, onDone: (v) => {
      h(!1), o(v);
    } }) : null,
    c ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "ok", children: c }) : null
  ] }) });
}
function qe({ port: e, glossaries: n, documentId: i, open: s, onOpenChange: r }) {
  const [a, p] = u("user"), [h, c] = u(""), [o, f] = u(null), [$, C] = u(null), [N, A] = u(""), [v, b] = u(""), d = a === "book" && i, y = oe(async () => {
    if (a === "book" && !i) return f([]);
    try {
      const l = await e.list({ scope: a, ...d ? { document_id: i } : {}, ...h.trim() ? { q: h.trim() } : {}, limit: 200 });
      f(l), b("");
    } catch (l) {
      b(l instanceof Error ? l.message : String(l));
    }
  }, [e, a, d, i, h]);
  k(() => {
    if (!s) return;
    const l = setTimeout(() => void y(), h ? 250 : 0);
    return () => clearTimeout(l);
  }, [s, y, h]), k(() => {
    s && e.settings().then((l) => C(l.memory_enabled), () => C(null));
  }, [s, e]);
  const I = async () => {
    const l = N.trim();
    if (l)
      try {
        await e.create({ scope: a, text: l, ...d ? { document_id: i } : {} }), A(""), await y();
      } catch (g) {
        b(g instanceof Error ? g.message : String(g));
      }
  };
  return /* @__PURE__ */ t(be, { open: s, onOpenChange: r, title: "记忆", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ m("div", { className: "reader-memory", children: [
    /* @__PURE__ */ t(
      xe,
      {
        label: "让 AI 使用记忆",
        checked: $ ?? !0,
        disabled: $ === null,
        onChange: (l) => {
          const g = l.target.checked;
          C(g), e.setEnabled(g).then((T) => C(T.memory_enabled), () => C(!g));
        }
      }
    ),
    $ === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    /* @__PURE__ */ t(
      Ce,
      {
        label: "哪一层",
        size: "sm",
        value: a,
        onChange: (l) => p(l),
        options: [
          { value: "user", label: "关于你" },
          { value: "book", label: "这本书", disabled: !i }
        ]
      }
    ),
    /* @__PURE__ */ t(O, { size: "sm", type: "search", placeholder: "搜记忆", value: h, onChange: (l) => c(l.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ m("form", { className: "reader-memory-add", onSubmit: (l) => {
      l.preventDefault(), I();
    }, children: [
      /* @__PURE__ */ t(O, { size: "sm", placeholder: a === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: N, maxLength: 500, onChange: (l) => A(l.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ t(w, { type: "submit", variant: "secondary", size: "sm", disabled: !N.trim(), children: "记下" })
    ] }),
    v ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: v }) : null,
    o === null ? null : o.length ? /* @__PURE__ */ t("ul", { className: "reader-memory-list", children: o.map((l) => /* @__PURE__ */ t(Ge, { memory: l, port: e, glossaries: n, onChanged: () => void y() }, `${l.memory_id}:${l.updated_at}`)) }) : /* @__PURE__ */ t("p", { className: "reader-memory-note", children: h ? "没搜到。" : a === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function We({ ask: e }) {
  const n = e.view.conversation;
  return (n == null ? void 0 : n.kind) !== "side" ? null : n.status !== "open" ? /* @__PURE__ */ t("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ m("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ t("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ m(w, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ t(ee, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function Ze({ port: e, jobId: n, bookTitle: i, book: s, ask: r, onShowSelection: a, onJumpToPage: p, pageCount: h, legacy: c, onLayout: o, dockTaken: f, dockHost: $, onEditBlock: C, canEditBlock: N, attachTools: A, attachRequest: v, reading: b = null, contextOffer: d = null, focusMessage: y = null }) {
  var K;
  const [I, l] = u(!1), g = r.view.conversation, T = c ? null : g ? { id: g.conversation_id, documentId: s.documentId } : null, G = L(() => Ee(e, n, T), [e, n, T == null ? void 0 : T.id, T == null ? void 0 : T.documentId]), M = c ? null : r.pending, q = r.extras, [R, W] = u(0);
  k(() => {
    R && (b == null ? void 0 : b.page) !== R && W(0);
  }, [b == null ? void 0 : b.page]);
  const S = !c && b && b.page !== R ? b : null, re = L(() => M ? Z(M, n, i, $e(M, s), q) : S ? Me(S.page, S.pane, n, i) : null, [M, n, i, s, q, S == null ? void 0 : S.page, S == null ? void 0 : S.pane]), ie = a ? (_) => {
    const x = Ae(_);
    !x || x.document_id && s.documentId && x.document_id !== s.documentId || a({ page: x.page, pane: x.pane === "source" ? "source" : "translated" });
  } : void 0, D = s.documentId, ae = L(() => C ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (_) => {
      const x = V(_, D);
      return !!(x && (!N || N(x)));
    },
    run: (_, x) => {
      const Y = V(_, D);
      Y && C(Y, Se(x));
    }
  } : void 0, [C, N, D]), Q = _e() || void 0;
  if (c)
    return /* @__PURE__ */ t(
      X,
      {
        port: G,
        context: null,
        title: /* @__PURE__ */ m("span", { className: "reader-ask-crumb", title: "2026-11-26 以前按书存的提问，只能看；新的问题都在主对话里", children: [
          "以前的提问 · 第 ",
          c.anchor.page,
          " 页"
        ] }),
        initialMessages: c.messages,
        readOnly: !0,
        onClose: c.onClose,
        onDelete: c.onDelete,
        onJumpToPage: p,
        pageCount: h,
        katexStylesheetUrl: Q,
        onLayout: o,
        dockTaken: f,
        dockInsets: J,
        dockHost: $
      },
      `legacy:${c.anchor.page}:${c.messages.length}`
    );
  const H = (g == null ? void 0 : g.kind) === "main" && g.status !== "archived", le = (g == null ? void 0 : g.kind) === "main" && g.status === "archived", B = e.memories ?? null;
  return /* @__PURE__ */ m(E, { children: [
    /* @__PURE__ */ t(
      X,
      {
        port: G,
        context: re,
        onContextUsed: () => {
          M && r.setPending(null);
        },
        onContextClear: () => {
          M ? r.setPending(null) : S && W(S.page);
        },
        onClose: r.close,
        readOnly: le,
        title: /* @__PURE__ */ t(Re, { ask: r, canArchive: H, canList: !!((K = e.conversations) != null && K.archived) }),
        headerMenu: B ? [{
          key: "memory",
          label: "记忆",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉",
          icon: /* @__PURE__ */ t(ye, { size: 14, "aria-hidden": !0 }),
          onSelect: () => l(!0)
        }] : void 0,
        footer: /* @__PURE__ */ m(E, { children: [
          r.error ? /* @__PURE__ */ t("p", { className: "reader-ask-error", children: r.error }) : null,
          /* @__PURE__ */ t(We, { ask: r })
        ] }),
        onShowContext: ie,
        initialMessages: r.view.initial,
        earlier: r.view.hasMore ? { loading: r.loading, load: () => void r.loadEarlier() } : null,
        onTurn: r.persistent ? r.onTurn : void 0,
        onFork: H && r.persistent ? (_) => void r.fork(_) : void 0,
        onOpenSide: r.persistent ? (_) => void r.openSide(_) : void 0,
        onForgetMemory: r.forgetMemory,
        onRewrite: r.persistent ? async (_) => {
          const x = await r.rewrite(_);
          return x ? Z(we(x), n, i, { ...x, item_ids: x.item_ids || [] }) : null;
        } : void 0,
        memories: r.notices,
        onJumpToPage: p,
        pageCount: h,
        katexStylesheetUrl: Q,
        onLayout: o,
        dockTaken: f,
        dockInsets: J,
        dockHost: $,
        answerAction: ae,
        attachTools: A,
        attachRequest: v,
        contextOffer: d,
        focusMessage: y
      },
      r.view.key
    ),
    B ? /* @__PURE__ */ t(qe, { port: B, glossaries: e.glossaries, documentId: s.documentId, open: I, onOpenChange: l }) : null
  ] });
}
export {
  Ze as default
};
//# sourceMappingURL=ReaderAskPanel-D7pXWLSM.js.map

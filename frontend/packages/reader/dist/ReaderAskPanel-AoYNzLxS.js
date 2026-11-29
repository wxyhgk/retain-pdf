import { jsx as t, jsxs as m, Fragment as z } from "react/jsx-runtime";
import { useState as u, useEffect as E, useCallback as ae, useMemo as B } from "react";
import K, { AskHeadMenu as le, AskHeadMenuItem as U, AskSpinner as Z } from "@retainpdf/ask/window";
import { CornerUpLeft as oe, ChevronDown as ce, SquarePen as de, History as ue, Check as me, X as J, BookPlus as pe, Pencil as he, Trash2 as fe, BookmarkCheck as ge } from "lucide-react";
import { Button as w, Sheet as ve, Checkbox as ye, SegmentedControl as be, Input as k, Select as xe } from "@retainpdf/ui";
import { b as Ce, c as Y, s as Ne, r as $e, d as Se, e as _e } from "./ReaderApp-BizGSqa8.js";
const we = 4e3;
function M(e, n = we) {
  const i = `${e || ""}`.trim();
  return i.length > n ? `${i.slice(0, n)}…` : i;
}
function Ae(e, n, i = "") {
  const s = [], r = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return s.push(`我在读${i ? `《${i}》` : "一本书"}，${r}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && s.push("", "我选中的这段：", M(e.selection)), e.sourceText && s.push("", "这一块的原文：", M(e.sourceText)), e.translatedText && s.push("", "这一块的译文：", M(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && s.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), s.push("", `（RetainPDF 任务 ${n}${e.itemId ? `，块 ${e.itemId}` : ""}，第 ${e.page} 页）`), s.join(`
`);
}
function Te(e, n, i, s = "") {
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
function Ie(e) {
  return e.map((n, i) => {
    const s = [`另外一处（${i + 2}）：第 ${n.page} 页${n.section ? `，「${n.section}」` : ""}（${n.pane === "source" ? "原文" : "译文"}栏）。`];
    return n.selection ? s.push("选中的这段：", M(n.selection)) : (n.sourceText || n.translatedText) && (n.sourceText && s.push("这一块的原文：", M(n.sourceText)), n.translatedText && s.push("这一块的译文：", M(n.translatedText))), n.itemId && s.push(`（块 ${n.itemId}）`), s.join(`
`);
  }).join(`

`);
}
function X(e, n, i = "", s, r = []) {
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
    preamble: Ae(e, n, i),
    ...s ? { meta: { retainpdf: { selection: s } } } : {},
    ...r.length ? { extra: Ie(r) } : {}
  };
}
function Me(e, n, i) {
  const s = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (r, a) => e.openSession({ ...r, jobId: n, ...i ? { conversationId: i.id } : {} }, a),
    ...i && s ? { conversationPreamble: () => s.contextText(i.id, i.documentId) } : {}
  };
}
const V = { top: 0, bottom: 0 };
function ee(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function ze(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${ee(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Ee({ onArchive: e, close: n }) {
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
          r ? /* @__PURE__ */ t(Z, {}) : null,
          "开新的"
        ]
      }
    ),
    /* @__PURE__ */ t(w, { className: "reader-ask-confirm-no", onClick: () => s(!1), children: "算了" })
  ] }) : /* @__PURE__ */ t(
    U,
    {
      icon: /* @__PURE__ */ t(de, { size: 14, "aria-hidden": !0 }),
      label: "开个新对话",
      hint: "现在这段收进下面「以前的对话」，还能看；AI 记住的不受影响",
      onClick: () => s(!0)
    }
  );
}
function ke({ ask: e, open: n, close: i }) {
  var c;
  const [s, r] = u(null), [a, p] = u("");
  E(() => {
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
      /* @__PURE__ */ t(ue, { size: 12, "aria-hidden": !0 }),
      " 以前的对话"
    ] }),
    a ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: a }) : s === null ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "在读……" }) : s.length ? s.map((o) => /* @__PURE__ */ t(
      U,
      {
        label: ee(o),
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
function Oe({ ask: e, canArchive: n, canList: i }) {
  const [s, r] = u(!1), a = e.view.conversation, p = ze(a), h = !!(a && (a.kind === "side" || a.status === "archived")), c = (a == null ? void 0 : a.kind) === "main" && a.status !== "archived";
  return !e.persistent || !n && !i && !h ? /* @__PURE__ */ t("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: p }) : /* @__PURE__ */ t(
    le,
    {
      className: "reader-ask-conversations",
      title: `${p}：开个新对话、看以前的对话`,
      onOpenChange: r,
      label: /* @__PURE__ */ m(z, { children: [
        /* @__PURE__ */ t("span", { className: "reader-ask-crumb", children: p }),
        /* @__PURE__ */ t(ce, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (o) => /* @__PURE__ */ m(z, { children: [
        h ? /* @__PURE__ */ t(
          U,
          {
            icon: /* @__PURE__ */ t(oe, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (a == null ? void 0 : a.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              o(), e.backToMain();
            }
          }
        ) : null,
        c && n ? /* @__PURE__ */ t(Ee, { onArchive: e.archiveMain, close: o }) : null,
        i ? /* @__PURE__ */ t(ke, { ask: e, open: s, close: o }) : null
      ] })
    }
  );
}
const Pe = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, Re = /\s*[：:]\s*/, De = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function L(e) {
  return e.replace(De, "").trim();
}
function te(e) {
  const n = `${e || ""}`.trim(), i = n.split(Pe), [s, ...r] = i.length > 1 ? i : n.split(Re);
  if (!r.length) return { source: L(n), target: "" };
  const a = r.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: L(s ?? ""), target: L(a) };
}
function Be(e) {
  return e.category === "term" || e.scope === "book" && !!te(e.text).target;
}
const F = "阅读时定的术语", O = "__new__";
function Le({ memory: e, port: n, onDone: i }) {
  const s = te(e.text), [r, a] = u(s.source), [p, h] = u(s.target), [c, o] = u(null), [f, $] = u(O), [C, N] = u(!1), [A, g] = u("");
  E(() => {
    let d = !1;
    return n.list().then(
      (v) => {
        var b;
        d || (o(v), $(((b = v.find((l) => l.name === F)) == null ? void 0 : b.id) || O));
      },
      () => !d && o([])
    ), () => {
      d = !0;
    };
  }, [n]);
  const y = async (d) => {
    if (d.preventDefault(), !(!r.trim() || !p.trim())) {
      N(!0), g("");
      try {
        const v = await n.addEntry(f === O ? { name: F } : { id: f }, { source: r.trim(), target: p.trim(), note: "阅读页提问时定的" });
        i(`${v.replaced ? "换掉了" : "加进了"}「${v.name}」。以后翻译时选这张表才用得上。`);
      } catch (v) {
        g(v instanceof Error ? v.message : String(v));
      } finally {
        N(!1);
      }
    }
  };
  return /* @__PURE__ */ m("form", { className: "reader-memory-glossary", onSubmit: (d) => void y(d), children: [
    /* @__PURE__ */ m("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ t(k, { size: "sm", value: r, onChange: (d) => a(d.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ t(k, { size: "sm", value: p, onChange: (d) => h(d.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ m(xe, { size: "sm", value: f, onChange: (d) => $(d.target.value), "aria-label": "加进哪张术语表", disabled: c === null, children: [
        /* @__PURE__ */ m("option", { value: O, children: [
          "新建一张「",
          F,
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
      /* @__PURE__ */ t(w, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => i(""), children: /* @__PURE__ */ t(J, { size: 13, "aria-hidden": !0 }) })
    ] }),
    A ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: A }) : null
  ] });
}
const Fe = {
  preference: "偏好",
  background: "背景",
  style: "回答风格",
  progress: "读到哪",
  term: "术语",
  conclusion: "结论",
  other: "其他"
};
function Ue({ memory: e, port: n, glossaries: i, onChanged: s }) {
  const [r, a] = u(!1), [p, h] = u(!1), [c, o] = u(""), [f, $] = u(e.text), [C, N] = u(!1), A = async (g) => {
    N(!0);
    try {
      await g(), s();
    } finally {
      N(!1);
    }
  };
  return /* @__PURE__ */ t("li", { className: "reader-memory-row", "data-origin": e.origin, children: r ? /* @__PURE__ */ m(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (g) => {
        g.preventDefault(), f.trim() && A(() => n.update(e.memory_id, { text: f.trim() })).then(() => a(!1));
      },
      children: [
        /* @__PURE__ */ t(k, { size: "sm", value: f, maxLength: 500, onChange: (g) => $(g.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ t(w, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: C || !f.trim(), children: /* @__PURE__ */ t(me, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(w, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          $(e.text), a(!1);
        }, children: /* @__PURE__ */ t(J, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ m(z, { children: [
    /* @__PURE__ */ t("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ m("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ t("span", { children: Fe[e.category] || e.category }),
      /* @__PURE__ */ t("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ t("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ m("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ t("span", { className: "reader-memory-gap" }),
      i && Be(e) ? /* @__PURE__ */ t(w, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        o(""), h((g) => !g);
      }, children: /* @__PURE__ */ t(pe, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ t(w, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => a(!0), children: /* @__PURE__ */ t(he, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(w, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: C, onClick: () => void A(() => n.remove(e.memory_id)), children: /* @__PURE__ */ t(fe, { size: 12, "aria-hidden": !0 }) })
    ] }),
    p && i ? /* @__PURE__ */ t(Le, { memory: e, port: i, onDone: (g) => {
      h(!1), o(g);
    } }) : null,
    c ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "ok", children: c }) : null
  ] }) });
}
function je({ port: e, glossaries: n, documentId: i, open: s, onOpenChange: r }) {
  const [a, p] = u("user"), [h, c] = u(""), [o, f] = u(null), [$, C] = u(null), [N, A] = u(""), [g, y] = u(""), d = a === "book" && i, v = ae(async () => {
    if (a === "book" && !i) return f([]);
    try {
      const l = await e.list({ scope: a, ...d ? { document_id: i } : {}, ...h.trim() ? { q: h.trim() } : {}, limit: 200 });
      f(l), y("");
    } catch (l) {
      y(l instanceof Error ? l.message : String(l));
    }
  }, [e, a, d, i, h]);
  E(() => {
    if (!s) return;
    const l = setTimeout(() => void v(), h ? 250 : 0);
    return () => clearTimeout(l);
  }, [s, v, h]), E(() => {
    s && e.settings().then((l) => C(l.memory_enabled), () => C(null));
  }, [s, e]);
  const b = async () => {
    const l = N.trim();
    if (l)
      try {
        await e.create({ scope: a, text: l, ...d ? { document_id: i } : {} }), A(""), await v();
      } catch (T) {
        y(T instanceof Error ? T.message : String(T));
      }
  };
  return /* @__PURE__ */ t(ve, { open: s, onOpenChange: r, title: "记忆", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ m("div", { className: "reader-memory", children: [
    /* @__PURE__ */ t(
      ye,
      {
        label: "让 AI 使用记忆",
        checked: $ ?? !0,
        disabled: $ === null,
        onChange: (l) => {
          const T = l.target.checked;
          C(T), e.setEnabled(T).then((I) => C(I.memory_enabled), () => C(!T));
        }
      }
    ),
    $ === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    /* @__PURE__ */ t(
      be,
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
    /* @__PURE__ */ t(k, { size: "sm", type: "search", placeholder: "搜记忆", value: h, onChange: (l) => c(l.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ m("form", { className: "reader-memory-add", onSubmit: (l) => {
      l.preventDefault(), b();
    }, children: [
      /* @__PURE__ */ t(k, { size: "sm", placeholder: a === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: N, maxLength: 500, onChange: (l) => A(l.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ t(w, { type: "submit", variant: "secondary", size: "sm", disabled: !N.trim(), children: "记下" })
    ] }),
    g ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: g }) : null,
    o === null ? null : o.length ? /* @__PURE__ */ t("ul", { className: "reader-memory-list", children: o.map((l) => /* @__PURE__ */ t(Ue, { memory: l, port: e, glossaries: n, onChanged: () => void v() }, `${l.memory_id}:${l.updated_at}`)) }) : /* @__PURE__ */ t("p", { className: "reader-memory-note", children: h ? "没搜到。" : a === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function Ge({ ask: e }) {
  const n = e.view.conversation;
  return (n == null ? void 0 : n.kind) !== "side" ? null : n.status !== "open" ? /* @__PURE__ */ t("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ m("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ t("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ m(w, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ t(Z, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function Xe({ port: e, jobId: n, bookTitle: i, book: s, ask: r, onShowSelection: a, onJumpToPage: p, pageCount: h, legacy: c, onLayout: o, dockTaken: f, dockHost: $, onEditBlock: C, canEditBlock: N, attachTools: A, attachRequest: g, reading: y = null }) {
  var Q;
  const [d, v] = u(!1), b = r.view.conversation, l = c ? null : b ? { id: b.conversation_id, documentId: s.documentId } : null, T = B(() => Me(e, n, l), [e, n, l == null ? void 0 : l.id, l == null ? void 0 : l.documentId]), I = c ? null : r.pending, j = r.extras, [P, G] = u(0);
  E(() => {
    P && (y == null ? void 0 : y.page) !== P && G(0);
  }, [y == null ? void 0 : y.page]);
  const S = !c && y && y.page !== P ? y : null, ne = B(() => I ? X(I, n, i, Ce(I, s), j) : S ? Te(S.page, S.pane, n, i) : null, [I, n, i, s, j, S == null ? void 0 : S.page, S == null ? void 0 : S.pane]), se = a ? (_) => {
    const x = _e(_);
    !x || x.document_id && s.documentId && x.document_id !== s.documentId || a({ page: x.page, pane: x.pane === "source" ? "source" : "translated" });
  } : void 0, R = s.documentId, re = B(() => C ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (_) => {
      const x = Y(_, R);
      return !!(x && (!N || N(x)));
    },
    run: (_, x) => {
      const H = Y(_, R);
      H && C(H, Ne(x));
    }
  } : void 0, [C, N, R]), q = $e() || void 0;
  if (c)
    return /* @__PURE__ */ t(
      K,
      {
        port: T,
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
        katexStylesheetUrl: q,
        onLayout: o,
        dockTaken: f,
        dockInsets: V,
        dockHost: $
      },
      `legacy:${c.anchor.page}:${c.messages.length}`
    );
  const W = (b == null ? void 0 : b.kind) === "main" && b.status !== "archived", ie = (b == null ? void 0 : b.kind) === "main" && b.status === "archived", D = e.memories ?? null;
  return /* @__PURE__ */ m(z, { children: [
    /* @__PURE__ */ t(
      K,
      {
        port: T,
        context: ne,
        onContextUsed: () => {
          I && r.setPending(null);
        },
        onContextClear: () => {
          I ? r.setPending(null) : S && G(S.page);
        },
        onClose: r.close,
        readOnly: ie,
        title: /* @__PURE__ */ t(Oe, { ask: r, canArchive: W, canList: !!((Q = e.conversations) != null && Q.archived) }),
        headerMenu: D ? [{
          key: "memory",
          label: "记忆",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉",
          icon: /* @__PURE__ */ t(ge, { size: 14, "aria-hidden": !0 }),
          onSelect: () => v(!0)
        }] : void 0,
        footer: /* @__PURE__ */ m(z, { children: [
          r.error ? /* @__PURE__ */ t("p", { className: "reader-ask-error", children: r.error }) : null,
          /* @__PURE__ */ t(Ge, { ask: r })
        ] }),
        onShowContext: se,
        initialMessages: r.view.initial,
        earlier: r.view.hasMore ? { loading: r.loading, load: () => void r.loadEarlier() } : null,
        onTurn: r.persistent ? r.onTurn : void 0,
        onFork: W && r.persistent ? (_) => void r.fork(_) : void 0,
        onOpenSide: r.persistent ? (_) => void r.openSide(_) : void 0,
        onForgetMemory: r.forgetMemory,
        onRewrite: r.persistent ? async (_) => {
          const x = await r.rewrite(_);
          return x ? X(Se(x), n, i, { ...x, item_ids: x.item_ids || [] }) : null;
        } : void 0,
        memories: r.notices,
        onJumpToPage: p,
        pageCount: h,
        katexStylesheetUrl: q,
        onLayout: o,
        dockTaken: f,
        dockInsets: V,
        dockHost: $,
        answerAction: re,
        attachTools: A,
        attachRequest: g
      },
      r.view.key
    ),
    D ? /* @__PURE__ */ t(je, { port: D, glossaries: e.glossaries, documentId: s.documentId, open: d, onOpenChange: v }) : null
  ] });
}
export {
  Xe as default
};
//# sourceMappingURL=ReaderAskPanel-AoYNzLxS.js.map

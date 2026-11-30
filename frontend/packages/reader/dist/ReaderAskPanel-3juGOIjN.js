import { jsx as t, jsxs as u, Fragment as k } from "react/jsx-runtime";
import { useState as c, useEffect as O, useCallback as de, useMemo as j } from "react";
import Z, { AskHeadMenu as ue, AskHeadMenuItem as W, AskSpinner as se } from "@retainpdf/ask/window";
import { CornerUpLeft as me, ChevronDown as he, SquarePen as fe, History as pe, Check as ge, X as ie, BookPlus as ve, Pencil as ye, Trash2 as be, BookmarkCheck as Ce } from "lucide-react";
import { Button as I, Sheet as Ne, Checkbox as J, SegmentedControl as xe, Input as P, Select as $e } from "@retainpdf/ui";
import { b as Se, c as ee, s as _e, r as Te, d as we, e as Ie } from "./ReaderApp-CDoZGto0.js";
const Ee = 4e3;
function A(e, n = Ee) {
  const r = `${e || ""}`.trim();
  return r.length > n ? `${r.slice(0, n)}…` : r;
}
function Me(e, n, r = "") {
  const s = [], i = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return s.push(`我在读${r ? `《${r}》` : "一本书"}，${i}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && s.push("", "我选中的这段：", A(e.selection)), e.sourceText && s.push("", "这一块的原文：", A(e.sourceText)), e.translatedText && s.push("", "这一块的译文：", A(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && s.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), s.push("", `（RetainPDF 任务 ${n}${e.itemId ? `，块 ${e.itemId}` : ""}，第 ${e.page} 页）`), s.join(`
`);
}
function ze(e, n, r, s = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${s ? `《${s}》` : "一本书"}，现在停在第 ${e} 页（${n === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它。`,
      "",
      `（RetainPDF 任务 ${r}，第 ${e} 页）`
    ].join(`
`)
  };
}
function Ae(e) {
  return e.map((n, r) => {
    const s = [`另外一处（${r + 2}）：第 ${n.page} 页${n.section ? `，「${n.section}」` : ""}（${n.pane === "source" ? "原文" : "译文"}栏）。`];
    return n.selection ? s.push("选中的这段：", A(n.selection)) : (n.sourceText || n.translatedText) && (n.sourceText && s.push("这一块的原文：", A(n.sourceText)), n.translatedText && s.push("这一块的译文：", A(n.translatedText))), n.itemId && s.push(`（块 ${n.itemId}）`), s.join(`
`);
  }).join(`

`);
}
function te(e, n, r = "", s, i = []) {
  const a = [`第 ${e.page} 页`, e.section].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [a, ...i.map((h) => h.page === e.page ? "同页另一段" : `第 ${h.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: Me(e, n, r),
    ...s ? { meta: { retainpdf: { selection: s } } } : {},
    ...i.length ? { extra: Ae(i) } : {}
  };
}
function ke(e, n, r) {
  const s = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (i, a) => e.openSession({ ...i, jobId: n, ...r ? { conversationId: r.id } : {} }, a),
    ...r && s ? { conversationPreamble: () => s.contextText(r.id, r.documentId) } : {}
  };
}
const ne = { top: 0, bottom: 0 };
function re(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function Oe(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${re(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Pe({ onArchive: e, close: n }) {
  const [r, s] = c(!1), [i, a] = c(!1);
  return r ? /* @__PURE__ */ u("div", { className: "reader-ask-confirm", role: "group", "aria-label": "确认开新对话", children: [
    /* @__PURE__ */ t("span", { children: "现在这段收起来，开个新的？" }),
    /* @__PURE__ */ u(
      I,
      {
        className: "reader-ask-confirm-yes",
        disabled: i,
        onClick: async () => {
          a(!0);
          try {
            await e(), n();
          } finally {
            a(!1), s(!1);
          }
        },
        children: [
          i ? /* @__PURE__ */ t(se, {}) : null,
          "开新的"
        ]
      }
    ),
    /* @__PURE__ */ t(I, { className: "reader-ask-confirm-no", onClick: () => s(!1), children: "算了" })
  ] }) : /* @__PURE__ */ t(
    W,
    {
      icon: /* @__PURE__ */ t(fe, { size: 14, "aria-hidden": !0 }),
      label: "开个新对话",
      hint: "现在这段收进下面「以前的对话」，还能看；AI 记住的不受影响",
      onClick: () => s(!0)
    }
  );
}
function Re({ ask: e, open: n, close: r }) {
  var d;
  const [s, i] = c(null), [a, h] = c("");
  O(() => {
    if (!n) return;
    let o = !1;
    return h(""), e.listArchived().then(
      (p) => !o && i(p),
      (p) => !o && h(p instanceof Error ? p.message : String(p))
    ), () => {
      o = !0;
    };
  }, [n]);
  const f = (d = e.view.conversation) == null ? void 0 : d.conversation_id;
  return /* @__PURE__ */ u("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: [
    /* @__PURE__ */ u("p", { className: "reader-ask-history-head", children: [
      /* @__PURE__ */ t(pe, { size: 12, "aria-hidden": !0 }),
      " 以前的对话"
    ] }),
    a ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: a }) : s === null ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "在读……" }) : s.length ? s.map((o) => /* @__PURE__ */ t(
      W,
      {
        label: re(o),
        trailing: `${o.message_count} 条`,
        current: o.conversation_id === f,
        onClick: () => {
          r(), e.viewArchived(o);
        }
      },
      o.conversation_id
    )) : /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "这本书还没有以前的对话。" })
  ] });
}
function De({ ask: e, canArchive: n, canList: r }) {
  const [s, i] = c(!1), a = e.view.conversation, h = Oe(a), f = !!(a && (a.kind === "side" || a.status === "archived")), d = (a == null ? void 0 : a.kind) === "main" && a.status !== "archived";
  return !e.persistent || !n && !r && !f ? /* @__PURE__ */ t("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: h }) : /* @__PURE__ */ t(
    ue,
    {
      className: "reader-ask-conversations",
      title: `${h}：开个新对话、看以前的对话`,
      onOpenChange: i,
      label: /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ t("span", { className: "reader-ask-crumb", children: h }),
        /* @__PURE__ */ t(he, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (o) => /* @__PURE__ */ u(k, { children: [
        f ? /* @__PURE__ */ t(
          W,
          {
            icon: /* @__PURE__ */ t(me, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (a == null ? void 0 : a.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              o(), e.backToMain();
            }
          }
        ) : null,
        d && n ? /* @__PURE__ */ t(Pe, { onArchive: e.archiveMain, close: o }) : null,
        r ? /* @__PURE__ */ t(Re, { ask: e, open: s, close: o }) : null
      ] })
    }
  );
}
const Be = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, Le = /\s*[：:]\s*/, Fe = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function G(e) {
  return e.replace(Fe, "").trim();
}
function ae(e) {
  const n = `${e || ""}`.trim(), r = n.split(Be), [s, ...i] = r.length > 1 ? r : n.split(Le);
  if (!i.length) return { source: G(n), target: "" };
  const a = i.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: G(s ?? ""), target: G(a) };
}
function Ue(e) {
  return e.category === "term" || e.scope === "book" && !!ae(e.text).target;
}
const q = "阅读时定的术语", D = "__new__";
function je({ memory: e, port: n, onDone: r }) {
  const s = ae(e.text), [i, a] = c(s.source), [h, f] = c(s.target), [d, o] = c(null), [p, $] = c(D), [C, x] = c(!1), [S, v] = c("");
  O(() => {
    let m = !1;
    return n.list().then(
      (y) => {
        var _;
        m || (o(y), $(((_ = y.find((E) => E.name === q)) == null ? void 0 : _.id) || D));
      },
      () => !m && o([])
    ), () => {
      m = !0;
    };
  }, [n]);
  const N = async (m) => {
    if (m.preventDefault(), !(!i.trim() || !h.trim())) {
      x(!0), v("");
      try {
        const y = await n.addEntry(p === D ? { name: q } : { id: p }, { source: i.trim(), target: h.trim(), note: "阅读页提问时定的" });
        r(`${y.replaced ? "换掉了" : "加进了"}「${y.name}」。以后翻译时选这张表才用得上。`);
      } catch (y) {
        v(y instanceof Error ? y.message : String(y));
      } finally {
        x(!1);
      }
    }
  };
  return /* @__PURE__ */ u("form", { className: "reader-memory-glossary", onSubmit: (m) => void N(m), children: [
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ t(P, { size: "sm", value: i, onChange: (m) => a(m.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ t(P, { size: "sm", value: h, onChange: (m) => f(m.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ u($e, { size: "sm", value: p, onChange: (m) => $(m.target.value), "aria-label": "加进哪张术语表", disabled: d === null, children: [
        /* @__PURE__ */ u("option", { value: D, children: [
          "新建一张「",
          q,
          "」"
        ] }),
        (d || []).map((m) => /* @__PURE__ */ u("option", { value: m.id, children: [
          m.name,
          "（",
          m.entryCount,
          " 条）"
        ] }, m.id))
      ] }),
      /* @__PURE__ */ t(I, { type: "submit", variant: "secondary", size: "sm", disabled: C || !i.trim() || !h.trim() || d === null, children: "加进去" }),
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => r(""), children: /* @__PURE__ */ t(ie, { size: 13, "aria-hidden": !0 }) })
    ] }),
    S ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: S }) : null
  ] });
}
const Ge = {
  preference: "偏好",
  background: "背景",
  style: "回答风格",
  progress: "读到哪",
  term: "术语",
  conclusion: "结论",
  other: "其他"
};
function qe({ memory: e, port: n, glossaries: r, onChanged: s }) {
  const [i, a] = c(!1), [h, f] = c(!1), [d, o] = c(""), [p, $] = c(e.text), [C, x] = c(!1), S = async (v) => {
    x(!0);
    try {
      await v(), s();
    } finally {
      x(!1);
    }
  };
  return /* @__PURE__ */ t("li", { className: "reader-memory-row", "data-origin": e.origin, children: i ? /* @__PURE__ */ u(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (v) => {
        v.preventDefault(), p.trim() && S(() => n.update(e.memory_id, { text: p.trim() })).then(() => a(!1));
      },
      children: [
        /* @__PURE__ */ t(P, { size: "sm", value: p, maxLength: 500, onChange: (v) => $(v.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: C || !p.trim(), children: /* @__PURE__ */ t(ge, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          $(e.text), a(!1);
        }, children: /* @__PURE__ */ t(ie, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ t("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ u("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ t("span", { children: Ge[e.category] || e.category }),
      /* @__PURE__ */ t("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ t("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ u("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ t("span", { className: "reader-memory-gap" }),
      r && Ue(e) ? /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        o(""), f((v) => !v);
      }, children: /* @__PURE__ */ t(ve, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => a(!0), children: /* @__PURE__ */ t(ye, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: C, onClick: () => void S(() => n.remove(e.memory_id)), children: /* @__PURE__ */ t(be, { size: 12, "aria-hidden": !0 }) })
    ] }),
    h && r ? /* @__PURE__ */ t(je, { memory: e, port: r, onDone: (v) => {
      f(!1), o(v);
    } }) : null,
    d ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "ok", children: d }) : null
  ] }) });
}
function We({ port: e, glossaries: n, documentId: r, open: s, onOpenChange: i }) {
  const [a, h] = c("user"), [f, d] = c(""), [o, p] = c(null), [$, C] = c(null), [x, S] = c(null), [v, N] = c(""), [m, y] = c(""), _ = a === "book" && r, E = de(async () => {
    if (a === "book" && !r) return p([]);
    try {
      const l = await e.list({ scope: a, ..._ ? { document_id: r } : {}, ...f.trim() ? { q: f.trim() } : {}, limit: 200 });
      p(l), y("");
    } catch (l) {
      y(l instanceof Error ? l.message : String(l));
    }
  }, [e, a, _, r, f]);
  O(() => {
    if (!s) return;
    const l = setTimeout(() => void E(), f ? 250 : 0);
    return () => clearTimeout(l);
  }, [s, E, f]), O(() => {
    s && e.settings().then((l) => {
      C(l.memory_enabled), S(typeof l.confirm_agent_edits == "boolean" ? l.confirm_agent_edits : null);
    }, () => C(null));
  }, [s, e]);
  const R = async () => {
    const l = v.trim();
    if (l)
      try {
        await e.create({ scope: a, text: l, ..._ ? { document_id: r } : {} }), N(""), await E();
      } catch (g) {
        y(g instanceof Error ? g.message : String(g));
      }
  };
  return /* @__PURE__ */ t(Ne, { open: s, onOpenChange: i, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ u("div", { className: "reader-memory", children: [
    /* @__PURE__ */ t(
      J,
      {
        label: "让 AI 使用记忆",
        checked: $ ?? !0,
        disabled: $ === null,
        onChange: (l) => {
          const g = l.target.checked;
          C(g), e.setEnabled(g).then((z) => C(z.memory_enabled), () => C(!g));
        }
      }
    ),
    $ === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && x !== null ? /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ t(
        J,
        {
          label: "改译文前问我",
          checked: x,
          onChange: (l) => {
            var z;
            const g = l.target.checked;
            S(g), (z = e.setConfirmEdits) == null || z.call(e, g).then((M) => S(M.confirm_agent_edits ?? g), () => S(!g));
          }
        }
      ),
      x === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 改译文直接改，不再弹卡片问你。改过的照样记在修订历史里，能撤回。" }) : null
    ] }) : null,
    /* @__PURE__ */ t(
      xe,
      {
        label: "哪一层",
        size: "sm",
        value: a,
        onChange: (l) => h(l),
        options: [
          { value: "user", label: "关于你" },
          { value: "book", label: "这本书", disabled: !r }
        ]
      }
    ),
    /* @__PURE__ */ t(P, { size: "sm", type: "search", placeholder: "搜记忆", value: f, onChange: (l) => d(l.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ u("form", { className: "reader-memory-add", onSubmit: (l) => {
      l.preventDefault(), R();
    }, children: [
      /* @__PURE__ */ t(P, { size: "sm", placeholder: a === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: v, maxLength: 500, onChange: (l) => N(l.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ t(I, { type: "submit", variant: "secondary", size: "sm", disabled: !v.trim(), children: "记下" })
    ] }),
    m ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: m }) : null,
    o === null ? null : o.length ? /* @__PURE__ */ t("ul", { className: "reader-memory-list", children: o.map((l) => /* @__PURE__ */ t(qe, { memory: l, port: e, glossaries: n, onChanged: () => void E() }, `${l.memory_id}:${l.updated_at}`)) }) : /* @__PURE__ */ t("p", { className: "reader-memory-note", children: f ? "没搜到。" : a === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function Qe({ ask: e }) {
  const n = e.view.conversation;
  return (n == null ? void 0 : n.kind) !== "side" ? null : n.status !== "open" ? /* @__PURE__ */ t("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ u("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ t("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ u(I, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ t(se, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function Je({ port: e, jobId: n, bookTitle: r, book: s, ask: i, onShowSelection: a, onJumpToPage: h, pageCount: f, legacy: d, onLayout: o, dockTaken: p, dockHost: $, onEditBlock: C, canEditBlock: x, attachTools: S, attachRequest: v, reading: N = null, contextOffer: m = null, focusMessage: y = null, extraAnswerActions: _ }) {
  var X;
  const [E, R] = c(!1), l = i.view.conversation, g = d ? null : l ? { id: l.conversation_id, documentId: s.documentId } : null, z = j(() => ke(e, n, g), [e, n, g == null ? void 0 : g.id, g == null ? void 0 : g.documentId]), M = d ? null : i.pending, Q = i.extras, [B, H] = c(0);
  O(() => {
    B && (N == null ? void 0 : N.page) !== B && H(0);
  }, [N == null ? void 0 : N.page]);
  const T = !d && N && N.page !== B ? N : null, le = j(() => M ? te(M, n, r, Se(M, s), Q) : T ? ze(T.page, T.pane, n, r) : null, [M, n, r, s, Q, T == null ? void 0 : T.page, T == null ? void 0 : T.pane]), oe = a ? (w) => {
    const b = Ie(w);
    !b || b.document_id && s.documentId && b.document_id !== s.documentId || a({ page: b.page, pane: b.pane === "source" ? "source" : "translated" });
  } : void 0, L = s.documentId, F = j(() => C ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (w) => {
      const b = ee(w, L);
      return !!(b && (!x || x(b)));
    },
    run: (w, b) => {
      const V = ee(w, L);
      V && C(V, _e(b));
    }
  } : void 0, [C, x, L]), K = Te() || void 0;
  if (d)
    return /* @__PURE__ */ t(
      Z,
      {
        port: z,
        context: null,
        title: /* @__PURE__ */ u("span", { className: "reader-ask-crumb", title: "2026-11-26 以前按书存的提问，只能看；新的问题都在主对话里", children: [
          "以前的提问 · 第 ",
          d.anchor.page,
          " 页"
        ] }),
        initialMessages: d.messages,
        readOnly: !0,
        onClose: d.onClose,
        onDelete: d.onDelete,
        onJumpToPage: h,
        pageCount: f,
        katexStylesheetUrl: K,
        onLayout: o,
        dockTaken: p,
        dockInsets: ne,
        dockHost: $
      },
      `legacy:${d.anchor.page}:${d.messages.length}`
    );
  const Y = (l == null ? void 0 : l.kind) === "main" && l.status !== "archived", ce = (l == null ? void 0 : l.kind) === "main" && l.status === "archived", U = e.memories ?? null;
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ t(
      Z,
      {
        port: z,
        context: le,
        onContextUsed: () => {
          M && i.setPending(null);
        },
        onContextClear: () => {
          M ? i.setPending(null) : T && H(T.page);
        },
        onClose: i.close,
        readOnly: ce,
        title: /* @__PURE__ */ t(De, { ask: i, canArchive: Y, canList: !!((X = e.conversations) != null && X.archived) }),
        headerMenu: U ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ t(Ce, { size: 14, "aria-hidden": !0 }),
          onSelect: () => R(!0)
        }] : void 0,
        footer: /* @__PURE__ */ u(k, { children: [
          i.error ? /* @__PURE__ */ t("p", { className: "reader-ask-error", children: i.error }) : null,
          /* @__PURE__ */ t(Qe, { ask: i })
        ] }),
        onShowContext: oe,
        initialMessages: i.view.initial,
        earlier: i.view.hasMore ? { loading: i.loading, load: () => void i.loadEarlier() } : null,
        onTurn: i.persistent ? i.onTurn : void 0,
        onFork: Y && i.persistent ? (w) => void i.fork(w) : void 0,
        onOpenSide: i.persistent ? (w) => void i.openSide(w) : void 0,
        onForgetMemory: i.forgetMemory,
        onRewrite: i.persistent ? async (w) => {
          const b = await i.rewrite(w);
          return b ? te(we(b), n, r, { ...b, item_ids: b.item_ids || [] }) : null;
        } : void 0,
        memories: i.notices,
        onJumpToPage: h,
        pageCount: f,
        katexStylesheetUrl: K,
        onLayout: o,
        dockTaken: p,
        dockInsets: ne,
        dockHost: $,
        answerAction: _ != null && _.length ? [...F ? [F] : [], ..._] : F,
        attachTools: S,
        attachRequest: v,
        contextOffer: m,
        focusMessage: y
      },
      i.view.key
    ),
    U ? /* @__PURE__ */ t(We, { port: U, glossaries: e.glossaries, documentId: s.documentId, open: E, onOpenChange: R }) : null
  ] });
}
export {
  Je as default
};
//# sourceMappingURL=ReaderAskPanel-3juGOIjN.js.map

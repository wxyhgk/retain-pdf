import { jsx as t, jsxs as u, Fragment as k } from "react/jsx-runtime";
import { useState as c, useEffect as O, useCallback as ue, useMemo as G } from "react";
import J, { AskHeadMenu as me, AskHeadMenuItem as Q, AskSpinner as ie } from "@retainpdf/ask/window";
import { CornerUpLeft as he, ChevronDown as fe, SquarePen as pe, History as ge, Check as ve, X as re, BookPlus as ye, Pencil as be, Trash2 as Ce, BookmarkCheck as Ne } from "lucide-react";
import { Button as I, Sheet as xe, Checkbox as ee, SegmentedControl as $e, Input as P, Select as Se } from "@retainpdf/ui";
import { b as _e, c as te, s as Te, r as we, d as Ae, e as Ie } from "./ReaderApp-BffbMb01.js";
const Ee = 4e3;
function z(e, n = Ee) {
  const r = `${e || ""}`.trim();
  return r.length > n ? `${r.slice(0, n)}…` : r;
}
function Me(e, n, r = "") {
  const s = [], i = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return s.push(`我在读${r ? `《${r}》` : "一本书"}，${i}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && s.push("", "我选中的这段：", z(e.selection)), e.sourceText && s.push("", "这一块的原文：", z(e.sourceText)), e.translatedText && s.push("", "这一块的译文：", z(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && s.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), s.push("", `（RetainPDF 任务 ${n}${e.itemId ? `，块 ${e.itemId}` : ""}，第 ${e.page} 页）`), s.join(`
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
function ke(e) {
  return e.map((n, r) => {
    const s = [`另外一处（${r + 2}）：第 ${n.page} 页${n.section ? `，「${n.section}」` : ""}（${n.pane === "source" ? "原文" : "译文"}栏）。`];
    return n.selection ? s.push("选中的这段：", z(n.selection)) : (n.sourceText || n.translatedText) && (n.sourceText && s.push("这一块的原文：", z(n.sourceText)), n.translatedText && s.push("这一块的译文：", z(n.translatedText))), n.itemId && s.push(`（块 ${n.itemId}）`), s.join(`
`);
  }).join(`

`);
}
function ne(e, n, r = "", s, i = []) {
  const l = [`第 ${e.page} 页`, e.section].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [l, ...i.map((f) => f.page === e.page ? "同页另一段" : `第 ${f.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: Me(e, n, r),
    ...s ? { meta: { retainpdf: { selection: s } } } : {},
    ...i.length ? { extra: ke(i) } : {}
  };
}
function Oe(e, n, r) {
  const s = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (i, l) => e.openSession({ ...i, jobId: n, ...r ? { conversationId: r.id } : {} }, l),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...r && s ? { conversationPreamble: () => s.contextText(r.id, r.documentId) } : {}
  };
}
const se = { top: 0, bottom: 0 };
function le(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function Pe(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${le(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Re({ onArchive: e, close: n }) {
  const [r, s] = c(!1), [i, l] = c(!1);
  return r ? /* @__PURE__ */ u("div", { className: "reader-ask-confirm", role: "group", "aria-label": "确认开新对话", children: [
    /* @__PURE__ */ t("span", { children: "现在这段收起来，开个新的？" }),
    /* @__PURE__ */ u(
      I,
      {
        className: "reader-ask-confirm-yes",
        disabled: i,
        onClick: async () => {
          l(!0);
          try {
            await e(), n();
          } finally {
            l(!1), s(!1);
          }
        },
        children: [
          i ? /* @__PURE__ */ t(ie, {}) : null,
          "开新的"
        ]
      }
    ),
    /* @__PURE__ */ t(I, { className: "reader-ask-confirm-no", onClick: () => s(!1), children: "算了" })
  ] }) : /* @__PURE__ */ t(
    Q,
    {
      icon: /* @__PURE__ */ t(pe, { size: 14, "aria-hidden": !0 }),
      label: "开个新对话",
      hint: "现在这段收进下面「以前的对话」，还能看；AI 记住的不受影响",
      onClick: () => s(!0)
    }
  );
}
function De({ ask: e, open: n, close: r }) {
  var d;
  const [s, i] = c(null), [l, f] = c("");
  O(() => {
    if (!n) return;
    let o = !1;
    return f(""), e.listArchived().then(
      (g) => !o && i(g),
      (g) => !o && f(g instanceof Error ? g.message : String(g))
    ), () => {
      o = !0;
    };
  }, [n]);
  const p = (d = e.view.conversation) == null ? void 0 : d.conversation_id;
  return /* @__PURE__ */ u("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: [
    /* @__PURE__ */ u("p", { className: "reader-ask-history-head", children: [
      /* @__PURE__ */ t(ge, { size: 12, "aria-hidden": !0 }),
      " 以前的对话"
    ] }),
    l ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: l }) : s === null ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "在读……" }) : s.length ? s.map((o) => /* @__PURE__ */ t(
      Q,
      {
        label: le(o),
        trailing: `${o.message_count} 条`,
        current: o.conversation_id === p,
        onClick: () => {
          r(), e.viewArchived(o);
        }
      },
      o.conversation_id
    )) : /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "这本书还没有以前的对话。" })
  ] });
}
function Be({ ask: e, canArchive: n, canList: r }) {
  const [s, i] = c(!1), l = e.view.conversation, f = Pe(l), p = !!(l && (l.kind === "side" || l.status === "archived")), d = (l == null ? void 0 : l.kind) === "main" && l.status !== "archived";
  return !e.persistent || !n && !r && !p ? /* @__PURE__ */ t("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: f }) : /* @__PURE__ */ t(
    me,
    {
      className: "reader-ask-conversations",
      title: `${f}：开个新对话、看以前的对话`,
      onOpenChange: i,
      label: /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ t("span", { className: "reader-ask-crumb", children: f }),
        /* @__PURE__ */ t(fe, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (o) => /* @__PURE__ */ u(k, { children: [
        p ? /* @__PURE__ */ t(
          Q,
          {
            icon: /* @__PURE__ */ t(he, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (l == null ? void 0 : l.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              o(), e.backToMain();
            }
          }
        ) : null,
        d && n ? /* @__PURE__ */ t(Re, { onArchive: e.archiveMain, close: o }) : null,
        r ? /* @__PURE__ */ t(De, { ask: e, open: s, close: o }) : null
      ] })
    }
  );
}
const Le = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, Fe = /\s*[：:]\s*/, Ue = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function q(e) {
  return e.replace(Ue, "").trim();
}
function ae(e) {
  const n = `${e || ""}`.trim(), r = n.split(Le), [s, ...i] = r.length > 1 ? r : n.split(Fe);
  if (!i.length) return { source: q(n), target: "" };
  const l = i.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: q(s ?? ""), target: q(l) };
}
function je(e) {
  return e.category === "term" || e.scope === "book" && !!ae(e.text).target;
}
const W = "阅读时定的术语", D = "__new__";
function Ge({ memory: e, port: n, onDone: r }) {
  const s = ae(e.text), [i, l] = c(s.source), [f, p] = c(s.target), [d, o] = c(null), [g, $] = c(D), [C, x] = c(!1), [S, v] = c("");
  O(() => {
    let m = !1;
    return n.list().then(
      (y) => {
        var T;
        m || (o(y), $(((T = y.find((E) => E.name === W)) == null ? void 0 : T.id) || D));
      },
      () => !m && o([])
    ), () => {
      m = !0;
    };
  }, [n]);
  const N = async (m) => {
    if (m.preventDefault(), !(!i.trim() || !f.trim())) {
      x(!0), v("");
      try {
        const y = await n.addEntry(g === D ? { name: W } : { id: g }, { source: i.trim(), target: f.trim(), note: "阅读页提问时定的" });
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
      /* @__PURE__ */ t(P, { size: "sm", value: i, onChange: (m) => l(m.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ t(P, { size: "sm", value: f, onChange: (m) => p(m.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ u(Se, { size: "sm", value: g, onChange: (m) => $(m.target.value), "aria-label": "加进哪张术语表", disabled: d === null, children: [
        /* @__PURE__ */ u("option", { value: D, children: [
          "新建一张「",
          W,
          "」"
        ] }),
        (d || []).map((m) => /* @__PURE__ */ u("option", { value: m.id, children: [
          m.name,
          "（",
          m.entryCount,
          " 条）"
        ] }, m.id))
      ] }),
      /* @__PURE__ */ t(I, { type: "submit", variant: "secondary", size: "sm", disabled: C || !i.trim() || !f.trim() || d === null, children: "加进去" }),
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => r(""), children: /* @__PURE__ */ t(re, { size: 13, "aria-hidden": !0 }) })
    ] }),
    S ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: S }) : null
  ] });
}
const qe = {
  preference: "偏好",
  background: "背景",
  style: "回答风格",
  progress: "读到哪",
  term: "术语",
  conclusion: "结论",
  other: "其他"
};
function We({ memory: e, port: n, glossaries: r, onChanged: s }) {
  const [i, l] = c(!1), [f, p] = c(!1), [d, o] = c(""), [g, $] = c(e.text), [C, x] = c(!1), S = async (v) => {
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
        v.preventDefault(), g.trim() && S(() => n.update(e.memory_id, { text: g.trim() })).then(() => l(!1));
      },
      children: [
        /* @__PURE__ */ t(P, { size: "sm", value: g, maxLength: 500, onChange: (v) => $(v.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: C || !g.trim(), children: /* @__PURE__ */ t(ve, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          $(e.text), l(!1);
        }, children: /* @__PURE__ */ t(re, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ t("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ u("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ t("span", { children: qe[e.category] || e.category }),
      /* @__PURE__ */ t("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ t("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ u("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ t("span", { className: "reader-memory-gap" }),
      r && je(e) ? /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        o(""), p((v) => !v);
      }, children: /* @__PURE__ */ t(ye, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => l(!0), children: /* @__PURE__ */ t(be, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: C, onClick: () => void S(() => n.remove(e.memory_id)), children: /* @__PURE__ */ t(Ce, { size: 12, "aria-hidden": !0 }) })
    ] }),
    f && r ? /* @__PURE__ */ t(Ge, { memory: e, port: r, onDone: (v) => {
      p(!1), o(v);
    } }) : null,
    d ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "ok", children: d }) : null
  ] }) });
}
function Qe({ port: e, glossaries: n, documentId: r, open: s, onOpenChange: i }) {
  const [l, f] = c("user"), [p, d] = c(""), [o, g] = c(null), [$, C] = c(null), [x, S] = c(null), [v, N] = c(""), [m, y] = c(""), T = l === "book" && r, E = ue(async () => {
    if (l === "book" && !r) return g([]);
    try {
      const a = await e.list({ scope: l, ...T ? { document_id: r } : {}, ...p.trim() ? { q: p.trim() } : {}, limit: 200 });
      g(a), y("");
    } catch (a) {
      y(a instanceof Error ? a.message : String(a));
    }
  }, [e, l, T, r, p]);
  O(() => {
    if (!s) return;
    const a = setTimeout(() => void E(), p ? 250 : 0);
    return () => clearTimeout(a);
  }, [s, E, p]), O(() => {
    s && e.settings().then((a) => {
      C(a.memory_enabled), S(typeof a.confirm_agent_edits == "boolean" ? a.confirm_agent_edits : null);
    }, () => C(null));
  }, [s, e]);
  const B = async () => {
    const a = v.trim();
    if (a)
      try {
        await e.create({ scope: l, text: a, ...T ? { document_id: r } : {} }), N(""), await E();
      } catch (h) {
        y(h instanceof Error ? h.message : String(h));
      }
  };
  return /* @__PURE__ */ t(xe, { open: s, onOpenChange: i, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ u("div", { className: "reader-memory", children: [
    /* @__PURE__ */ t(
      ee,
      {
        label: "让 AI 使用记忆",
        checked: $ ?? !0,
        disabled: $ === null,
        onChange: (a) => {
          const h = a.target.checked;
          C(h), e.setEnabled(h).then((_) => C(_.memory_enabled), () => C(!h));
        }
      }
    ),
    $ === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && x !== null ? /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ t(
        ee,
        {
          label: "改译文前问我",
          checked: x,
          onChange: (a) => {
            var _;
            const h = a.target.checked;
            S(h), (_ = e.setConfirmEdits) == null || _.call(e, h).then((R) => S(R.confirm_agent_edits ?? h), () => S(!h));
          }
        }
      ),
      x === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 改译文直接改，不再弹卡片问你。改过的照样记在修订历史里，能撤回。" }) : null
    ] }) : null,
    /* @__PURE__ */ t(
      $e,
      {
        label: "哪一层",
        size: "sm",
        value: l,
        onChange: (a) => f(a),
        options: [
          { value: "user", label: "关于你" },
          { value: "book", label: "这本书", disabled: !r }
        ]
      }
    ),
    /* @__PURE__ */ t(P, { size: "sm", type: "search", placeholder: "搜记忆", value: p, onChange: (a) => d(a.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ u("form", { className: "reader-memory-add", onSubmit: (a) => {
      a.preventDefault(), B();
    }, children: [
      /* @__PURE__ */ t(P, { size: "sm", placeholder: l === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: v, maxLength: 500, onChange: (a) => N(a.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ t(I, { type: "submit", variant: "secondary", size: "sm", disabled: !v.trim(), children: "记下" })
    ] }),
    m ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: m }) : null,
    o === null ? null : o.length ? /* @__PURE__ */ t("ul", { className: "reader-memory-list", children: o.map((a) => /* @__PURE__ */ t(We, { memory: a, port: e, glossaries: n, onChanged: () => void E() }, `${a.memory_id}:${a.updated_at}`)) }) : /* @__PURE__ */ t("p", { className: "reader-memory-note", children: p ? "没搜到。" : l === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function He({ ask: e }) {
  const n = e.view.conversation;
  return (n == null ? void 0 : n.kind) !== "side" ? null : n.status !== "open" ? /* @__PURE__ */ t("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ u("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ t("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ u(I, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ t(ie, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function et({ port: e, jobId: n, bookTitle: r, book: s, ask: i, onShowSelection: l, onJumpToPage: f, pageCount: p, legacy: d, onLayout: o, dockTaken: g, dockHost: $, onEditBlock: C, canEditBlock: x, attachTools: S, attachRequest: v, reading: N = null, contextOffer: m = null, focusMessage: y = null, extraAnswerActions: T, citations: E }) {
  var V;
  const [B, a] = c(!1), h = i.view.conversation, _ = d ? null : h ? { id: h.conversation_id, documentId: s.documentId } : null, R = G(() => Oe(e, n, _), [e, n, _ == null ? void 0 : _.id, _ == null ? void 0 : _.documentId]), M = d ? null : i.pending, H = i.extras, [L, K] = c(0);
  O(() => {
    L && (N == null ? void 0 : N.page) !== L && K(0);
  }, [N == null ? void 0 : N.page]);
  const w = !d && N && N.page !== L ? N : null, oe = G(() => M ? ne(M, n, r, _e(M, s), H) : w ? ze(w.page, w.pane, n, r) : null, [M, n, r, s, H, w == null ? void 0 : w.page, w == null ? void 0 : w.pane]), ce = l ? (A) => {
    const b = Ie(A);
    !b || b.document_id && s.documentId && b.document_id !== s.documentId || l({ page: b.page, pane: b.pane === "source" ? "source" : "translated" });
  } : void 0, F = s.documentId, U = G(() => C ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (A) => {
      const b = te(A, F);
      return !!(b && (!x || x(b)));
    },
    run: (A, b) => {
      const Z = te(A, F);
      Z && C(Z, Te(b));
    }
  } : void 0, [C, x, F]), Y = we() || void 0;
  if (d)
    return /* @__PURE__ */ t(
      J,
      {
        port: R,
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
        onJumpToPage: f,
        citations: E,
        pageCount: p,
        katexStylesheetUrl: Y,
        onLayout: o,
        dockTaken: g,
        dockInsets: se,
        dockHost: $
      },
      `legacy:${d.anchor.page}:${d.messages.length}`
    );
  const X = (h == null ? void 0 : h.kind) === "main" && h.status !== "archived", de = (h == null ? void 0 : h.kind) === "main" && h.status === "archived", j = e.memories ?? null;
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ t(
      J,
      {
        port: R,
        context: oe,
        onContextUsed: () => {
          M && i.setPending(null);
        },
        onContextClear: () => {
          M ? i.setPending(null) : w && K(w.page);
        },
        onClose: i.close,
        readOnly: de,
        title: /* @__PURE__ */ t(Be, { ask: i, canArchive: X, canList: !!((V = e.conversations) != null && V.archived) }),
        headerMenu: j ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ t(Ne, { size: 14, "aria-hidden": !0 }),
          onSelect: () => a(!0)
        }] : void 0,
        footer: /* @__PURE__ */ u(k, { children: [
          i.error ? /* @__PURE__ */ t("p", { className: "reader-ask-error", children: i.error }) : null,
          /* @__PURE__ */ t(He, { ask: i })
        ] }),
        onShowContext: ce,
        initialMessages: i.view.initial,
        earlier: i.view.hasMore ? { loading: i.loading, load: () => void i.loadEarlier() } : null,
        onTurn: i.persistent ? i.onTurn : void 0,
        onFork: X && i.persistent ? (A) => void i.fork(A) : void 0,
        onOpenSide: i.persistent ? (A) => void i.openSide(A) : void 0,
        onForgetMemory: i.forgetMemory,
        onRewrite: i.persistent ? async (A) => {
          const b = await i.rewrite(A);
          return b ? ne(Ae(b), n, r, { ...b, item_ids: b.item_ids || [] }) : null;
        } : void 0,
        memories: i.notices,
        onJumpToPage: f,
        citations: E,
        pageCount: p,
        katexStylesheetUrl: Y,
        onLayout: o,
        dockTaken: g,
        dockInsets: se,
        dockHost: $,
        answerAction: T != null && T.length ? [...U ? [U] : [], ...T] : U,
        attachTools: S,
        attachRequest: v,
        contextOffer: m,
        focusMessage: y
      },
      i.view.key
    ),
    j ? /* @__PURE__ */ t(Qe, { port: j, glossaries: e.glossaries, documentId: s.documentId, open: B, onOpenChange: a }) : null
  ] });
}
export {
  et as default
};
//# sourceMappingURL=ReaderAskPanel-B8735t6G.js.map

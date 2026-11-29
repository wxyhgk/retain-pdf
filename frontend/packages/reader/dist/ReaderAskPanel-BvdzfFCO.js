import { jsx as t, jsxs as u, Fragment as k } from "react/jsx-runtime";
import { useState as c, useEffect as O, useCallback as ce, useMemo as U } from "react";
import X, { AskHeadMenu as de, AskHeadMenuItem as q, AskSpinner as te } from "@retainpdf/ask/window";
import { CornerUpLeft as ue, ChevronDown as me, SquarePen as he, History as fe, Check as pe, X as ne, BookPlus as ge, Pencil as ve, Trash2 as ye, BookmarkCheck as be } from "lucide-react";
import { Button as I, Sheet as Ce, Checkbox as V, SegmentedControl as xe, Input as P, Select as Ne } from "@retainpdf/ui";
import { b as $e, c as Z, s as Se, r as _e, d as Ae, e as we } from "./ReaderApp-CpiHvP8U.js";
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
function Ee(e, n, i, s = "") {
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
function Me(e) {
  return e.map((n, i) => {
    const s = [`另外一处（${i + 2}）：第 ${n.page} 页${n.section ? `，「${n.section}」` : ""}（${n.pane === "source" ? "原文" : "译文"}栏）。`];
    return n.selection ? s.push("选中的这段：", z(n.selection)) : (n.sourceText || n.translatedText) && (n.sourceText && s.push("这一块的原文：", z(n.sourceText)), n.translatedText && s.push("这一块的译文：", z(n.translatedText))), n.itemId && s.push(`（块 ${n.itemId}）`), s.join(`
`);
  }).join(`

`);
}
function J(e, n, i = "", s, r = []) {
  const a = [`第 ${e.page} 页`, e.section].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [a, ...r.map((h) => h.page === e.page ? "同页另一段" : `第 ${h.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: Ie(e, n, i),
    ...s ? { meta: { retainpdf: { selection: s } } } : {},
    ...r.length ? { extra: Me(r) } : {}
  };
}
function ze(e, n, i) {
  const s = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (r, a) => e.openSession({ ...r, jobId: n, ...i ? { conversationId: i.id } : {} }, a),
    ...i && s ? { conversationPreamble: () => s.contextText(i.id, i.documentId) } : {}
  };
}
const ee = { top: 0, bottom: 0 };
function se(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function ke(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${se(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Oe({ onArchive: e, close: n }) {
  const [i, s] = c(!1), [r, a] = c(!1);
  return i ? /* @__PURE__ */ u("div", { className: "reader-ask-confirm", role: "group", "aria-label": "确认开新对话", children: [
    /* @__PURE__ */ t("span", { children: "现在这段收起来，开个新的？" }),
    /* @__PURE__ */ u(
      I,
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
          r ? /* @__PURE__ */ t(te, {}) : null,
          "开新的"
        ]
      }
    ),
    /* @__PURE__ */ t(I, { className: "reader-ask-confirm-no", onClick: () => s(!1), children: "算了" })
  ] }) : /* @__PURE__ */ t(
    q,
    {
      icon: /* @__PURE__ */ t(he, { size: 14, "aria-hidden": !0 }),
      label: "开个新对话",
      hint: "现在这段收进下面「以前的对话」，还能看；AI 记住的不受影响",
      onClick: () => s(!0)
    }
  );
}
function Pe({ ask: e, open: n, close: i }) {
  var d;
  const [s, r] = c(null), [a, h] = c("");
  O(() => {
    if (!n) return;
    let o = !1;
    return h(""), e.listArchived().then(
      (p) => !o && r(p),
      (p) => !o && h(p instanceof Error ? p.message : String(p))
    ), () => {
      o = !0;
    };
  }, [n]);
  const f = (d = e.view.conversation) == null ? void 0 : d.conversation_id;
  return /* @__PURE__ */ u("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: [
    /* @__PURE__ */ u("p", { className: "reader-ask-history-head", children: [
      /* @__PURE__ */ t(fe, { size: 12, "aria-hidden": !0 }),
      " 以前的对话"
    ] }),
    a ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: a }) : s === null ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "在读……" }) : s.length ? s.map((o) => /* @__PURE__ */ t(
      q,
      {
        label: se(o),
        trailing: `${o.message_count} 条`,
        current: o.conversation_id === f,
        onClick: () => {
          i(), e.viewArchived(o);
        }
      },
      o.conversation_id
    )) : /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: "这本书还没有以前的对话。" })
  ] });
}
function Re({ ask: e, canArchive: n, canList: i }) {
  const [s, r] = c(!1), a = e.view.conversation, h = ke(a), f = !!(a && (a.kind === "side" || a.status === "archived")), d = (a == null ? void 0 : a.kind) === "main" && a.status !== "archived";
  return !e.persistent || !n && !i && !f ? /* @__PURE__ */ t("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: h }) : /* @__PURE__ */ t(
    de,
    {
      className: "reader-ask-conversations",
      title: `${h}：开个新对话、看以前的对话`,
      onOpenChange: r,
      label: /* @__PURE__ */ u(k, { children: [
        /* @__PURE__ */ t("span", { className: "reader-ask-crumb", children: h }),
        /* @__PURE__ */ t(me, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (o) => /* @__PURE__ */ u(k, { children: [
        f ? /* @__PURE__ */ t(
          q,
          {
            icon: /* @__PURE__ */ t(ue, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (a == null ? void 0 : a.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              o(), e.backToMain();
            }
          }
        ) : null,
        d && n ? /* @__PURE__ */ t(Oe, { onArchive: e.archiveMain, close: o }) : null,
        i ? /* @__PURE__ */ t(Pe, { ask: e, open: s, close: o }) : null
      ] })
    }
  );
}
const De = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, Be = /\s*[：:]\s*/, Le = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function j(e) {
  return e.replace(Le, "").trim();
}
function re(e) {
  const n = `${e || ""}`.trim(), i = n.split(De), [s, ...r] = i.length > 1 ? i : n.split(Be);
  if (!r.length) return { source: j(n), target: "" };
  const a = r.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: j(s ?? ""), target: j(a) };
}
function Fe(e) {
  return e.category === "term" || e.scope === "book" && !!re(e.text).target;
}
const G = "阅读时定的术语", D = "__new__";
function Ue({ memory: e, port: n, onDone: i }) {
  const s = re(e.text), [r, a] = c(s.source), [h, f] = c(s.target), [d, o] = c(null), [p, $] = c(D), [C, N] = c(!1), [S, g] = c("");
  O(() => {
    let m = !1;
    return n.list().then(
      (v) => {
        var M;
        m || (o(v), $(((M = v.find((E) => E.name === G)) == null ? void 0 : M.id) || D));
      },
      () => !m && o([])
    ), () => {
      m = !0;
    };
  }, [n]);
  const x = async (m) => {
    if (m.preventDefault(), !(!r.trim() || !h.trim())) {
      N(!0), g("");
      try {
        const v = await n.addEntry(p === D ? { name: G } : { id: p }, { source: r.trim(), target: h.trim(), note: "阅读页提问时定的" });
        i(`${v.replaced ? "换掉了" : "加进了"}「${v.name}」。以后翻译时选这张表才用得上。`);
      } catch (v) {
        g(v instanceof Error ? v.message : String(v));
      } finally {
        N(!1);
      }
    }
  };
  return /* @__PURE__ */ u("form", { className: "reader-memory-glossary", onSubmit: (m) => void x(m), children: [
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ t(P, { size: "sm", value: r, onChange: (m) => a(m.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ t(P, { size: "sm", value: h, onChange: (m) => f(m.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ u(Ne, { size: "sm", value: p, onChange: (m) => $(m.target.value), "aria-label": "加进哪张术语表", disabled: d === null, children: [
        /* @__PURE__ */ u("option", { value: D, children: [
          "新建一张「",
          G,
          "」"
        ] }),
        (d || []).map((m) => /* @__PURE__ */ u("option", { value: m.id, children: [
          m.name,
          "（",
          m.entryCount,
          " 条）"
        ] }, m.id))
      ] }),
      /* @__PURE__ */ t(I, { type: "submit", variant: "secondary", size: "sm", disabled: C || !r.trim() || !h.trim() || d === null, children: "加进去" }),
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => i(""), children: /* @__PURE__ */ t(ne, { size: 13, "aria-hidden": !0 }) })
    ] }),
    S ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: S }) : null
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
  const [r, a] = c(!1), [h, f] = c(!1), [d, o] = c(""), [p, $] = c(e.text), [C, N] = c(!1), S = async (g) => {
    N(!0);
    try {
      await g(), s();
    } finally {
      N(!1);
    }
  };
  return /* @__PURE__ */ t("li", { className: "reader-memory-row", "data-origin": e.origin, children: r ? /* @__PURE__ */ u(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (g) => {
        g.preventDefault(), p.trim() && S(() => n.update(e.memory_id, { text: p.trim() })).then(() => a(!1));
      },
      children: [
        /* @__PURE__ */ t(P, { size: "sm", value: p, maxLength: 500, onChange: (g) => $(g.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: C || !p.trim(), children: /* @__PURE__ */ t(pe, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(I, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          $(e.text), a(!1);
        }, children: /* @__PURE__ */ t(ne, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ t("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ u("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ t("span", { children: je[e.category] || e.category }),
      /* @__PURE__ */ t("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ t("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ u("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ t("span", { className: "reader-memory-gap" }),
      i && Fe(e) ? /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        o(""), f((g) => !g);
      }, children: /* @__PURE__ */ t(ge, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => a(!0), children: /* @__PURE__ */ t(ve, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(I, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: C, onClick: () => void S(() => n.remove(e.memory_id)), children: /* @__PURE__ */ t(ye, { size: 12, "aria-hidden": !0 }) })
    ] }),
    h && i ? /* @__PURE__ */ t(Ue, { memory: e, port: i, onDone: (g) => {
      f(!1), o(g);
    } }) : null,
    d ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "ok", children: d }) : null
  ] }) });
}
function qe({ port: e, glossaries: n, documentId: i, open: s, onOpenChange: r }) {
  const [a, h] = c("user"), [f, d] = c(""), [o, p] = c(null), [$, C] = c(null), [N, S] = c(null), [g, x] = c(""), [m, v] = c(""), M = a === "book" && i, E = ce(async () => {
    if (a === "book" && !i) return p([]);
    try {
      const l = await e.list({ scope: a, ...M ? { document_id: i } : {}, ...f.trim() ? { q: f.trim() } : {}, limit: 200 });
      p(l), v("");
    } catch (l) {
      v(l instanceof Error ? l.message : String(l));
    }
  }, [e, a, M, i, f]);
  O(() => {
    if (!s) return;
    const l = setTimeout(() => void E(), f ? 250 : 0);
    return () => clearTimeout(l);
  }, [s, E, f]), O(() => {
    s && e.settings().then((l) => {
      C(l.memory_enabled), S(typeof l.confirm_agent_edits == "boolean" ? l.confirm_agent_edits : null);
    }, () => C(null));
  }, [s, e]);
  const _ = async () => {
    const l = g.trim();
    if (l)
      try {
        await e.create({ scope: a, text: l, ...M ? { document_id: i } : {} }), x(""), await E();
      } catch (y) {
        v(y instanceof Error ? y.message : String(y));
      }
  };
  return /* @__PURE__ */ t(Ce, { open: s, onOpenChange: r, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ u("div", { className: "reader-memory", children: [
    /* @__PURE__ */ t(
      V,
      {
        label: "让 AI 使用记忆",
        checked: $ ?? !0,
        disabled: $ === null,
        onChange: (l) => {
          const y = l.target.checked;
          C(y), e.setEnabled(y).then((A) => C(A.memory_enabled), () => C(!y));
        }
      }
    ),
    $ === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && N !== null ? /* @__PURE__ */ u(k, { children: [
      /* @__PURE__ */ t(
        V,
        {
          label: "改译文前问我",
          checked: N,
          onChange: (l) => {
            var A;
            const y = l.target.checked;
            S(y), (A = e.setConfirmEdits) == null || A.call(e, y).then((R) => S(R.confirm_agent_edits ?? y), () => S(!y));
          }
        }
      ),
      N === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 改译文直接改，不再弹卡片问你。改过的照样记在修订历史里，能撤回。" }) : null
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
          { value: "book", label: "这本书", disabled: !i }
        ]
      }
    ),
    /* @__PURE__ */ t(P, { size: "sm", type: "search", placeholder: "搜记忆", value: f, onChange: (l) => d(l.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ u("form", { className: "reader-memory-add", onSubmit: (l) => {
      l.preventDefault(), _();
    }, children: [
      /* @__PURE__ */ t(P, { size: "sm", placeholder: a === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: g, maxLength: 500, onChange: (l) => x(l.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ t(I, { type: "submit", variant: "secondary", size: "sm", disabled: !g.trim(), children: "记下" })
    ] }),
    m ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: m }) : null,
    o === null ? null : o.length ? /* @__PURE__ */ t("ul", { className: "reader-memory-list", children: o.map((l) => /* @__PURE__ */ t(Ge, { memory: l, port: e, glossaries: n, onChanged: () => void E() }, `${l.memory_id}:${l.updated_at}`)) }) : /* @__PURE__ */ t("p", { className: "reader-memory-note", children: f ? "没搜到。" : a === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function We({ ask: e }) {
  const n = e.view.conversation;
  return (n == null ? void 0 : n.kind) !== "side" ? null : n.status !== "open" ? /* @__PURE__ */ t("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ u("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ t("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ u(I, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ t(te, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function Ze({ port: e, jobId: n, bookTitle: i, book: s, ask: r, onShowSelection: a, onJumpToPage: h, pageCount: f, legacy: d, onLayout: o, dockTaken: p, dockHost: $, onEditBlock: C, canEditBlock: N, attachTools: S, attachRequest: g, reading: x = null, contextOffer: m = null, focusMessage: v = null }) {
  var K;
  const [M, E] = c(!1), _ = r.view.conversation, l = d ? null : _ ? { id: _.conversation_id, documentId: s.documentId } : null, y = U(() => ze(e, n, l), [e, n, l == null ? void 0 : l.id, l == null ? void 0 : l.documentId]), A = d ? null : r.pending, R = r.extras, [B, W] = c(0);
  O(() => {
    B && (x == null ? void 0 : x.page) !== B && W(0);
  }, [x == null ? void 0 : x.page]);
  const w = !d && x && x.page !== B ? x : null, ie = U(() => A ? J(A, n, i, $e(A, s), R) : w ? Ee(w.page, w.pane, n, i) : null, [A, n, i, s, R, w == null ? void 0 : w.page, w == null ? void 0 : w.pane]), ae = a ? (T) => {
    const b = we(T);
    !b || b.document_id && s.documentId && b.document_id !== s.documentId || a({ page: b.page, pane: b.pane === "source" ? "source" : "translated" });
  } : void 0, L = s.documentId, le = U(() => C ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (T) => {
      const b = Z(T, L);
      return !!(b && (!N || N(b)));
    },
    run: (T, b) => {
      const Y = Z(T, L);
      Y && C(Y, Se(b));
    }
  } : void 0, [C, N, L]), Q = _e() || void 0;
  if (d)
    return /* @__PURE__ */ t(
      X,
      {
        port: y,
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
        katexStylesheetUrl: Q,
        onLayout: o,
        dockTaken: p,
        dockInsets: ee,
        dockHost: $
      },
      `legacy:${d.anchor.page}:${d.messages.length}`
    );
  const H = (_ == null ? void 0 : _.kind) === "main" && _.status !== "archived", oe = (_ == null ? void 0 : _.kind) === "main" && _.status === "archived", F = e.memories ?? null;
  return /* @__PURE__ */ u(k, { children: [
    /* @__PURE__ */ t(
      X,
      {
        port: y,
        context: ie,
        onContextUsed: () => {
          A && r.setPending(null);
        },
        onContextClear: () => {
          A ? r.setPending(null) : w && W(w.page);
        },
        onClose: r.close,
        readOnly: oe,
        title: /* @__PURE__ */ t(Re, { ask: r, canArchive: H, canList: !!((K = e.conversations) != null && K.archived) }),
        headerMenu: F ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ t(be, { size: 14, "aria-hidden": !0 }),
          onSelect: () => E(!0)
        }] : void 0,
        footer: /* @__PURE__ */ u(k, { children: [
          r.error ? /* @__PURE__ */ t("p", { className: "reader-ask-error", children: r.error }) : null,
          /* @__PURE__ */ t(We, { ask: r })
        ] }),
        onShowContext: ae,
        initialMessages: r.view.initial,
        earlier: r.view.hasMore ? { loading: r.loading, load: () => void r.loadEarlier() } : null,
        onTurn: r.persistent ? r.onTurn : void 0,
        onFork: H && r.persistent ? (T) => void r.fork(T) : void 0,
        onOpenSide: r.persistent ? (T) => void r.openSide(T) : void 0,
        onForgetMemory: r.forgetMemory,
        onRewrite: r.persistent ? async (T) => {
          const b = await r.rewrite(T);
          return b ? J(Ae(b), n, i, { ...b, item_ids: b.item_ids || [] }) : null;
        } : void 0,
        memories: r.notices,
        onJumpToPage: h,
        pageCount: f,
        katexStylesheetUrl: Q,
        onLayout: o,
        dockTaken: p,
        dockInsets: ee,
        dockHost: $,
        answerAction: le,
        attachTools: S,
        attachRequest: g,
        contextOffer: m,
        focusMessage: v
      },
      r.view.key
    ),
    F ? /* @__PURE__ */ t(qe, { port: F, glossaries: e.glossaries, documentId: s.documentId, open: M, onOpenChange: E }) : null
  ] });
}
export {
  Ze as default
};
//# sourceMappingURL=ReaderAskPanel-BvdzfFCO.js.map

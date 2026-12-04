import { jsx as n, jsxs as u, Fragment as z } from "react/jsx-runtime";
import { useState as d, useEffect as O, useCallback as he, useMemo as q } from "react";
import ee, { AskHeadMenu as pe, AskHeadMenuItem as K, AskSpinner as ie } from "@retainpdf/ask/window";
import { CornerUpLeft as ge, ChevronDown as ve, History as ye, SquarePen as be, Check as $e, X as ae, BookPlus as Ce, Pencil as Ne, Trash2 as xe, BookmarkCheck as _e } from "lucide-react";
import { Button as k, Sheet as Se, Checkbox as te, SegmentedControl as we, Input as R, Select as Te } from "@retainpdf/ui";
import { b as Ie, c as ne, s as ke, r as Ae, d as Ee, e as Me } from "./ReaderApp-hH2UuCQe.js";
const ze = 4e3, le = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function M(e, t = ze) {
  const r = `${e || ""}`.trim();
  return r.length > t ? `${r.slice(0, t)}…` : r;
}
function B(e, t) {
  const r = e.sentences;
  if (!r) return `这一块的${t}：`;
  const s = r.from === r.to ? `第 ${r.from} 句` : `第 ${r.from}–${r.to} 句`;
  return t === "原文" ? `这一块原文的${s}（共 ${r.count} 句，只带了这几句）：` : "这几句的译文：";
}
function oe(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function Oe(e, t, r = "") {
  const s = [], i = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return s.push(`我在读${r ? `《${r}》` : "一本书"}，${i}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && s.push("", "我选中的这段：", M(e.selection)), e.sourceText && s.push("", B(e, "原文"), M(e.sourceText)), e.translatedText && s.push("", B(e, "译文"), M(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && s.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), s.push("", `（RetainPDF 任务 ${t}${oe(e)}，第 ${e.page} 页）`), s.push(le), s.join(`
`);
}
function Re(e, t, r, s = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${s ? `《${s}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${r}，第 ${e} 页）`,
      le
    ].join(`
`)
  };
}
function Pe(e) {
  return e.map((t, r) => {
    const s = [`另外一处（${r + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? s.push("选中的这段：", M(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && s.push(B(t, "原文"), M(t.sourceText)), t.translatedText && s.push(B(t, "译文"), M(t.translatedText))), t.itemId && s.push(`（${oe(t).slice(1)}）`), s.join(`
`);
  }).join(`

`);
}
function se(e, t, r = "", s, i = []) {
  const a = e.sentences, p = a ? `第 ${a.from === a.to ? a.from : `${a.from}–${a.to}`} 句` : "", h = [`第 ${e.page} 页`, e.section, p].filter(Boolean).join(" · ");
  return {
    page: e.page,
    label: [h, ...i.map((o) => o.page === e.page ? "同页另一段" : `第 ${o.page} 页`)].join(" + "),
    quote: {
      selection: e.selection || void 0,
      source: e.sourceText || void 0,
      translated: e.translatedText || void 0,
      prefer: e.pane === "translated" ? "translated" : "source"
    },
    preamble: Oe(e, t, r),
    ...s ? { meta: { retainpdf: { selection: s } } } : {},
    ...i.length ? { extra: Pe(i) } : {}
  };
}
function De(e, t, r) {
  const s = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (i, a) => e.openSession({ ...i, jobId: t, ...r ? { conversationId: r.id } : {} }, a),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...r && s ? { conversationPreamble: () => s.contextText(r.id, r.documentId) } : {}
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
  const [r, s] = d(!1), [i, a] = d(!1);
  return r ? /* @__PURE__ */ u("div", { className: "reader-ask-new-conversation reader-ask-confirm", role: "group", "aria-label": "确认开新对话", children: [
    /* @__PURE__ */ n("span", { children: "现在这段收起来，开个新的？" }),
    /* @__PURE__ */ u(
      k,
      {
        className: "reader-ask-confirm-yes",
        disabled: i,
        onClick: async () => {
          a(!0);
          try {
            await e(), t();
          } finally {
            a(!1), s(!1);
          }
        },
        children: [
          i ? /* @__PURE__ */ n(ie, {}) : null,
          "开新的"
        ]
      }
    ),
    /* @__PURE__ */ n(k, { className: "reader-ask-confirm-no", onClick: () => s(!1), children: "算了" })
  ] }) : /* @__PURE__ */ n("div", { className: "reader-ask-new-conversation", children: /* @__PURE__ */ n(K, { icon: /* @__PURE__ */ n(be, { size: 14, "aria-hidden": !0 }), label: "开个新对话", onClick: () => s(!0) }) });
}
function Fe({ ask: e, open: t, close: r }) {
  var o;
  const [s, i] = d(null), [a, p] = d("");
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
    a ? /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: a }) : s === null ? /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: "在读……" }) : s.length ? s.map((c) => /* @__PURE__ */ n(
      K,
      {
        label: ce(c),
        trailing: `${c.message_count} 条`,
        current: c.conversation_id === h,
        onClick: () => {
          r(), e.viewArchived(c);
        }
      },
      c.conversation_id
    )) : /* @__PURE__ */ n("p", { className: "reader-ask-history-note", children: "这本书还没有以前的对话。" })
  ] });
}
function Ue({ ask: e, canArchive: t, canList: r }) {
  const [s, i] = d(!1), a = e.view.conversation, p = Be(a), h = !!(a && (a.kind === "side" || a.status === "archived")), o = (a == null ? void 0 : a.kind) === "main" && a.status !== "archived";
  return !e.persistent || !t && !r && !h ? /* @__PURE__ */ n("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: p }) : /* @__PURE__ */ n(
    pe,
    {
      className: "reader-ask-conversations",
      title: `${p}：开个新对话、看以前的对话`,
      onOpenChange: i,
      label: /* @__PURE__ */ u(z, { children: [
        /* @__PURE__ */ n("span", { className: "reader-ask-crumb", children: p }),
        /* @__PURE__ */ n(ve, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (c) => /* @__PURE__ */ u(z, { children: [
        h ? /* @__PURE__ */ n(
          K,
          {
            icon: /* @__PURE__ */ n(ge, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (a == null ? void 0 : a.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              c(), e.backToMain();
            }
          }
        ) : null,
        r ? /* @__PURE__ */ n(Fe, { ask: e, open: s, close: c }) : null,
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
  const t = `${e || ""}`.trim(), r = t.split(je), [s, ...i] = r.length > 1 ? r : t.split(Ge);
  if (!i.length) return { source: W(t), target: "" };
  const a = i.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: W(s ?? ""), target: W(a) };
}
function We(e) {
  return e.category === "term" || e.scope === "book" && !!de(e.text).target;
}
const H = "阅读时定的术语", D = "__new__";
function He({ memory: e, port: t, onDone: r }) {
  const s = de(e.text), [i, a] = d(s.source), [p, h] = d(s.target), [o, c] = d(null), [g, x] = d(D), [$, N] = d(!1), [_, v] = d("");
  O(() => {
    let m = !1;
    return t.list().then(
      (y) => {
        var w;
        m || (c(y), x(((w = y.find((A) => A.name === H)) == null ? void 0 : w.id) || D));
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
        const y = await t.addEntry(g === D ? { name: H } : { id: g }, { source: i.trim(), target: p.trim(), note: "阅读页提问时定的" });
        r(`${y.replaced ? "换掉了" : "加进了"}「${y.name}」。以后翻译时选这张表才用得上。`);
      } catch (y) {
        v(y instanceof Error ? y.message : String(y));
      } finally {
        N(!1);
      }
    }
  };
  return /* @__PURE__ */ u("form", { className: "reader-memory-glossary", onSubmit: (m) => void C(m), children: [
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ n(R, { size: "sm", value: i, onChange: (m) => a(m.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ n(R, { size: "sm", value: p, onChange: (m) => h(m.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ u("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ u(Te, { size: "sm", value: g, onChange: (m) => x(m.target.value), "aria-label": "加进哪张术语表", disabled: o === null, children: [
        /* @__PURE__ */ u("option", { value: D, children: [
          "新建一张「",
          H,
          "」"
        ] }),
        (o || []).map((m) => /* @__PURE__ */ u("option", { value: m.id, children: [
          m.name,
          "（",
          m.entryCount,
          " 条）"
        ] }, m.id))
      ] }),
      /* @__PURE__ */ n(k, { type: "submit", variant: "secondary", size: "sm", disabled: $ || !i.trim() || !p.trim() || o === null, children: "加进去" }),
      /* @__PURE__ */ n(k, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => r(""), children: /* @__PURE__ */ n(ae, { size: 13, "aria-hidden": !0 }) })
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
function Qe({ memory: e, port: t, glossaries: r, onChanged: s }) {
  const [i, a] = d(!1), [p, h] = d(!1), [o, c] = d(""), [g, x] = d(e.text), [$, N] = d(!1), _ = async (v) => {
    N(!0);
    try {
      await v(), s();
    } finally {
      N(!1);
    }
  };
  return /* @__PURE__ */ n("li", { className: "reader-memory-row", "data-origin": e.origin, children: i ? /* @__PURE__ */ u(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (v) => {
        v.preventDefault(), g.trim() && _(() => t.update(e.memory_id, { text: g.trim() })).then(() => a(!1));
      },
      children: [
        /* @__PURE__ */ n(R, { size: "sm", value: g, maxLength: 500, onChange: (v) => x(v.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ n(k, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: $ || !g.trim(), children: /* @__PURE__ */ n($e, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(k, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          x(e.text), a(!1);
        }, children: /* @__PURE__ */ n(ae, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ u(z, { children: [
    /* @__PURE__ */ n("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ u("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ n("span", { children: Ke[e.category] || e.category }),
      /* @__PURE__ */ n("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ n("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ u("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ n("span", { className: "reader-memory-gap" }),
      r && We(e) ? /* @__PURE__ */ n(k, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        c(""), h((v) => !v);
      }, children: /* @__PURE__ */ n(Ce, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ n(k, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => a(!0), children: /* @__PURE__ */ n(Ne, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ n(k, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: $, onClick: () => void _(() => t.remove(e.memory_id)), children: /* @__PURE__ */ n(xe, { size: 12, "aria-hidden": !0 }) })
    ] }),
    p && r ? /* @__PURE__ */ n(He, { memory: e, port: r, onDone: (v) => {
      h(!1), c(v);
    } }) : null,
    o ? /* @__PURE__ */ n("p", { className: "reader-memory-note", "data-tone": "ok", children: o }) : null
  ] }) });
}
function Ye({ port: e, glossaries: t, documentId: r, open: s, onOpenChange: i }) {
  const [a, p] = d("user"), [h, o] = d(""), [c, g] = d(null), [x, $] = d(null), [N, _] = d(null), [v, C] = d(""), [m, y] = d(""), w = a === "book" && r, A = he(async () => {
    if (a === "book" && !r) return g([]);
    try {
      const l = await e.list({ scope: a, ...w ? { document_id: r } : {}, ...h.trim() ? { q: h.trim() } : {}, limit: 200 });
      g(l), y("");
    } catch (l) {
      y(l instanceof Error ? l.message : String(l));
    }
  }, [e, a, w, r, h]);
  O(() => {
    if (!s) return;
    const l = setTimeout(() => void A(), h ? 250 : 0);
    return () => clearTimeout(l);
  }, [s, A, h]), O(() => {
    s && e.settings().then((l) => {
      $(l.memory_enabled), _(typeof l.confirm_agent_edits == "boolean" ? l.confirm_agent_edits : null);
    }, () => $(null));
  }, [s, e]);
  const L = async () => {
    const l = v.trim();
    if (l)
      try {
        await e.create({ scope: a, text: l, ...w ? { document_id: r } : {} }), C(""), await A();
      } catch (f) {
        y(f instanceof Error ? f.message : String(f));
      }
  };
  return /* @__PURE__ */ n(Se, { open: s, onOpenChange: i, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ u("div", { className: "reader-memory", children: [
    /* @__PURE__ */ n(
      te,
      {
        label: "让 AI 使用记忆",
        checked: x ?? !0,
        disabled: x === null,
        onChange: (l) => {
          const f = l.target.checked;
          $(f), e.setEnabled(f).then((S) => $(S.memory_enabled), () => $(!f));
        }
      }
    ),
    x === !1 ? /* @__PURE__ */ n("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && N !== null ? /* @__PURE__ */ u(z, { children: [
      /* @__PURE__ */ n(
        te,
        {
          label: "改译文前问我",
          checked: N,
          onChange: (l) => {
            var S;
            const f = l.target.checked;
            _(f), (S = e.setConfirmEdits) == null || S.call(e, f).then((P) => _(P.confirm_agent_edits ?? f), () => _(!f));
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
        value: a,
        onChange: (l) => p(l),
        options: [
          { value: "user", label: "关于你" },
          { value: "book", label: "这本书", disabled: !r }
        ]
      }
    ),
    /* @__PURE__ */ n(R, { size: "sm", type: "search", placeholder: "搜记忆", value: h, onChange: (l) => o(l.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ u("form", { className: "reader-memory-add", onSubmit: (l) => {
      l.preventDefault(), L();
    }, children: [
      /* @__PURE__ */ n(R, { size: "sm", placeholder: a === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: v, maxLength: 500, onChange: (l) => C(l.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ n(k, { type: "submit", variant: "secondary", size: "sm", disabled: !v.trim(), children: "记下" })
    ] }),
    m ? /* @__PURE__ */ n("p", { className: "reader-memory-note", "data-tone": "error", children: m }) : null,
    c === null ? null : c.length ? /* @__PURE__ */ n("ul", { className: "reader-memory-list", children: c.map((l) => /* @__PURE__ */ n(Qe, { memory: l, port: e, glossaries: t, onChanged: () => void A() }, `${l.memory_id}:${l.updated_at}`)) }) : /* @__PURE__ */ n("p", { className: "reader-memory-note", children: h ? "没搜到。" : a === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function Xe({ ask: e }) {
  const t = e.view.conversation;
  return (t == null ? void 0 : t.kind) !== "side" ? null : t.status !== "open" ? /* @__PURE__ */ n("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ u("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ n("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ u(k, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ n(ie, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function st({ port: e, jobId: t, bookTitle: r, book: s, ask: i, onShowSelection: a, onJumpToPage: p, pageCount: h, legacy: o, onLayout: c, dockTaken: g, dockHost: x, onEditBlock: $, canEditBlock: N, attachTools: _, attachRequest: v, reading: C = null, contextOffer: m = null, focusMessage: y = null, extraAnswerActions: w, citations: A }) {
  var Z;
  const [L, l] = d(!1), f = i.view.conversation, S = o ? null : f ? { id: f.conversation_id, documentId: s.documentId } : null, P = q(() => De(e, t, S), [e, t, S == null ? void 0 : S.id, S == null ? void 0 : S.documentId]), E = o ? null : i.pending, Q = i.extras, [F, Y] = d(0);
  O(() => {
    F && (C == null ? void 0 : C.page) !== F && Y(0);
  }, [C == null ? void 0 : C.page]);
  const T = !o && C && C.page !== F ? C : null, ue = q(() => E ? se(E, t, r, Ie(E, s), Q) : T ? Re(T.page, T.pane, t, r) : null, [E, t, r, s, Q, T == null ? void 0 : T.page, T == null ? void 0 : T.pane]), me = a ? (I) => {
    const b = Me(I);
    !b || b.document_id && s.documentId && b.document_id !== s.documentId || a({ page: b.page, pane: b.pane === "source" ? "source" : "translated" });
  } : void 0, U = s.documentId, j = q(() => $ ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (I) => {
      const b = ne(I, U);
      return !!(b && (!N || N(b)));
    },
    run: (I, b) => {
      const J = ne(I, U);
      J && $(J, ke(b));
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
        citations: A,
        pageCount: h,
        katexStylesheetUrl: X,
        onLayout: c,
        dockTaken: g,
        dockInsets: re,
        dockHost: x
      },
      `legacy:${o.anchor.page}:${o.messages.length}`
    );
  const V = (f == null ? void 0 : f.kind) === "main" && f.status !== "archived", fe = (f == null ? void 0 : f.kind) === "main" && f.status === "archived", G = e.memories ?? null;
  return /* @__PURE__ */ u(z, { children: [
    /* @__PURE__ */ n(
      ee,
      {
        port: P,
        context: ue,
        onContextUsed: () => {
          E && i.setPending(null);
        },
        onContextClear: () => {
          E ? i.setPending(null) : T && Y(T.page);
        },
        onClose: i.close,
        readOnly: fe,
        title: /* @__PURE__ */ n(Ue, { ask: i, canArchive: V, canList: !!((Z = e.conversations) != null && Z.archived) }),
        headerMenu: G ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ n(_e, { size: 14, "aria-hidden": !0 }),
          onSelect: () => l(!0)
        }] : void 0,
        footer: /* @__PURE__ */ u(z, { children: [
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
          return b ? se(Ee(b), t, r, { ...b, item_ids: b.item_ids || [] }) : null;
        } : void 0,
        memories: i.notices,
        onJumpToPage: p,
        citations: A,
        pageCount: h,
        katexStylesheetUrl: X,
        onLayout: c,
        dockTaken: g,
        dockInsets: re,
        dockHost: x,
        answerAction: w != null && w.length ? [...j ? [j] : [], ...w] : j,
        attachTools: _,
        attachRequest: v,
        contextOffer: m,
        focusMessage: y,
        renewSession: i.compacted
      },
      i.view.key
    ),
    G ? /* @__PURE__ */ n(Ye, { port: G, glossaries: e.glossaries, documentId: s.documentId, open: L, onOpenChange: l }) : null
  ] });
}
export {
  st as default
};
//# sourceMappingURL=ReaderAskPanel-Dhbk7uZv.js.map

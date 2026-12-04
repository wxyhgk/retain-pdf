import { jsx as s, jsxs as h, Fragment as O } from "react/jsx-runtime";
import { useState as m, useEffect as R, useCallback as fe, useMemo as W } from "react";
import J, { AskHeadMenu as pe, AskHeadMenuItem as ee, AskSpinner as he } from "@retainpdf/ask/window";
import { CornerUpLeft as ge, ChevronDown as ve, Check as be, X as ie, BookPlus as ye, Pencil as $e, Trash2 as xe, BookmarkCheck as Ce } from "lucide-react";
import { Sheet as Ne, Checkbox as te, SegmentedControl as _e, Input as D, Button as E, Select as Se } from "@retainpdf/ui";
import { b as Te, c as ne, s as we, r as Ie, d as Ae, e as Ee } from "./ReaderApp-DNO6Azz3.js";
const Me = 4e3, le = "有 RetainPDF 的读书工具就用它读这本书（read_pages 读几页、search_book 搜全书、view_page 看页面图；问整本书先用 control_read 读 /book/overview 看页数和目录），不用去翻本机的文件和文件夹。";
function z(e, t = Me) {
  const r = `${e || ""}`.trim();
  return r.length > t ? `${r.slice(0, t)}…` : r;
}
function L(e, t) {
  const r = e.sentences;
  if (!r) return `这一块的${t}：`;
  const i = r.from === r.to ? `第 ${r.from} 句` : `第 ${r.from}–${r.to} 句`;
  return t === "原文" ? `这一块原文的${i}（共 ${r.count} 句，只带了这几句）：` : "这几句的译文：";
}
function ae(e) {
  if (!e.itemId) return "";
  const t = e.sentences;
  return t ? `，块 ${e.itemId}#${t.from === t.to ? t.from : `${t.from}-${t.to}`}（整块要看就按块号 ${e.itemId} 去读）` : `，块 ${e.itemId}`;
}
function ze(e, t, r = "") {
  const i = [], n = [`第 ${e.page} 页`, e.section ? `「${e.section}」` : ""].filter(Boolean).join("，");
  return i.push(`我在读${r ? `《${r}》` : "一本书"}，${n}（${e.pane === "source" ? "原文" : "译文"}栏）。`), e.selection && i.push("", "我选中的这段：", z(e.selection)), e.sourceText && i.push("", L(e, "原文"), z(e.sourceText)), e.translatedText && i.push("", L(e, "译文"), z(e.translatedText)), !e.selection && !e.sourceText && !e.translatedText && i.push("", "这一处没有认出文字（可能是扫描页、图或公式），可以去看这一页。"), i.push("", `（RetainPDF 任务 ${t}${ae(e)}，第 ${e.page} 页）`), i.push(le), i.join(`
`);
}
function Oe(e, t, r, i = "") {
  return {
    page: e,
    label: `第 ${e} 页`,
    preamble: [
      `我在读${i ? `《${i}》` : "一本书"}，现在停在第 ${e} 页（${t === "source" ? "原文" : "译文"}栏），没有选具体哪一段；问题要看这一页就去读它，问的是整本书（评价、总结）就先看目录再挑几页读。`,
      "",
      `（RetainPDF 任务 ${r}，第 ${e} 页）`,
      le
    ].join(`
`)
  };
}
function Re(e) {
  return e.map((t, r) => {
    const i = [`另外一处（${r + 2}）：第 ${t.page} 页${t.section ? `，「${t.section}」` : ""}（${t.pane === "source" ? "原文" : "译文"}栏）。`];
    return t.selection ? i.push("选中的这段：", z(t.selection)) : (t.sourceText || t.translatedText) && (t.sourceText && i.push(L(t, "原文"), z(t.sourceText)), t.translatedText && i.push(L(t, "译文"), z(t.translatedText))), t.itemId && i.push(`（${ae(t).slice(1)}）`), i.join(`
`);
  }).join(`

`);
}
function se(e, t, r = "", i, n = []) {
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
    preamble: ze(e, t, r),
    ...i ? { meta: { retainpdf: { selection: i } } } : {},
    ...n.length ? { extra: Re(n) } : {}
  };
}
function De(e, t, r) {
  const i = e.conversations;
  return {
    listAgents: () => e.listAgents(),
    openSession: (n, l) => e.openSession({ ...n, jobId: t, ...r ? { conversationId: r.id } : {} }, l),
    ...e.installAgent ? { installAgent: e.installAgent } : {},
    ...r && i ? { conversationPreamble: () => i.contextText(r.id, r.documentId) } : {}
  };
}
const re = { top: 0, bottom: 0 };
function oe(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function Be(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${oe(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Pe(e, t) {
  const [r, i] = m(null), [n, l] = m("");
  return R(() => {
    if (!t || !e.persistent) return;
    let f = !1;
    return l(""), e.listArchived().then(
      (o) => !f && i(o),
      (o) => !f && l(o instanceof Error ? o.message : String(o))
    ), () => {
      f = !0;
    };
  }, [t, e.persistent, e.view.key]), { list: r, error: n };
}
function Le({ ask: e, canList: t }) {
  const { list: r, error: i } = Pe(e, t), n = e.view.conversation, l = Be(n), f = !!(n && (n.kind === "side" || n.status === "archived")), o = t && (!!(r != null && r.length) || !!i);
  if (!e.persistent || !o && !f)
    return /* @__PURE__ */ s("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: l });
  const c = n == null ? void 0 : n.conversation_id;
  return /* @__PURE__ */ s(
    pe,
    {
      className: "reader-ask-conversations",
      title: `${l}：看以前的对话`,
      label: /* @__PURE__ */ h(O, { children: [
        /* @__PURE__ */ s("span", { className: "reader-ask-crumb", children: l }),
        /* @__PURE__ */ s(ve, { size: 12, "aria-hidden": !0 })
      ] }),
      children: (v) => /* @__PURE__ */ h(O, { children: [
        f ? /* @__PURE__ */ s(
          ee,
          {
            icon: /* @__PURE__ */ s(ge, { size: 14, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (n == null ? void 0 : n.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              v(), e.backToMain();
            }
          }
        ) : null,
        o ? /* @__PURE__ */ s("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: i ? /* @__PURE__ */ s("p", { className: "reader-ask-history-note", children: i }) : (r || []).map((p) => /* @__PURE__ */ s(
          ee,
          {
            label: oe(p),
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
const ke = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, Fe = /\s*[：:]\s*/, Ue = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function q(e) {
  return e.replace(Ue, "").trim();
}
function ce(e) {
  const t = `${e || ""}`.trim(), r = t.split(ke), [i, ...n] = r.length > 1 ? r : t.split(Fe);
  if (!n.length) return { source: q(t), target: "" };
  const l = n.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: q(i ?? ""), target: q(l) };
}
function je(e) {
  return e.category === "term" || e.scope === "book" && !!ce(e.text).target;
}
const K = "阅读时定的术语", P = "__new__";
function Ge({ memory: e, port: t, onDone: r }) {
  const i = ce(e.text), [n, l] = m(i.source), [f, o] = m(i.target), [c, v] = m(null), [p, N] = m(P), [$, C] = m(!1), [_, g] = m("");
  R(() => {
    let d = !1;
    return t.list().then(
      (b) => {
        var T;
        d || (v(b), N(((T = b.find((A) => A.name === K)) == null ? void 0 : T.id) || P));
      },
      () => !d && v([])
    ), () => {
      d = !0;
    };
  }, [t]);
  const x = async (d) => {
    if (d.preventDefault(), !(!n.trim() || !f.trim())) {
      C(!0), g("");
      try {
        const b = await t.addEntry(p === P ? { name: K } : { id: p }, { source: n.trim(), target: f.trim(), note: "阅读页提问时定的" });
        r(`${b.replaced ? "换掉了" : "加进了"}「${b.name}」。以后翻译时选这张表才用得上。`);
      } catch (b) {
        g(b instanceof Error ? b.message : String(b));
      } finally {
        C(!1);
      }
    }
  };
  return /* @__PURE__ */ h("form", { className: "reader-memory-glossary", onSubmit: (d) => void x(d), children: [
    /* @__PURE__ */ h("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ s(D, { size: "sm", value: n, onChange: (d) => l(d.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ s(D, { size: "sm", value: f, onChange: (d) => o(d.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ h(Se, { size: "sm", value: p, onChange: (d) => N(d.target.value), "aria-label": "加进哪张术语表", disabled: c === null, children: [
        /* @__PURE__ */ h("option", { value: P, children: [
          "新建一张「",
          K,
          "」"
        ] }),
        (c || []).map((d) => /* @__PURE__ */ h("option", { value: d.id, children: [
          d.name,
          "（",
          d.entryCount,
          " 条）"
        ] }, d.id))
      ] }),
      /* @__PURE__ */ s(E, { type: "submit", variant: "secondary", size: "sm", disabled: $ || !n.trim() || !f.trim() || c === null, children: "加进去" }),
      /* @__PURE__ */ s(E, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => r(""), children: /* @__PURE__ */ s(ie, { size: 13, "aria-hidden": !0 }) })
    ] }),
    _ ? /* @__PURE__ */ s("p", { className: "reader-memory-note", "data-tone": "error", children: _ }) : null
  ] });
}
const We = {
  preference: "偏好",
  background: "背景",
  style: "回答风格",
  progress: "读到哪",
  term: "术语",
  conclusion: "结论",
  other: "其他"
};
function qe({ memory: e, port: t, glossaries: r, onChanged: i }) {
  const [n, l] = m(!1), [f, o] = m(!1), [c, v] = m(""), [p, N] = m(e.text), [$, C] = m(!1), _ = async (g) => {
    C(!0);
    try {
      await g(), i();
    } finally {
      C(!1);
    }
  };
  return /* @__PURE__ */ s("li", { className: "reader-memory-row", "data-origin": e.origin, children: n ? /* @__PURE__ */ h(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (g) => {
        g.preventDefault(), p.trim() && _(() => t.update(e.memory_id, { text: p.trim() })).then(() => l(!1));
      },
      children: [
        /* @__PURE__ */ s(D, { size: "sm", value: p, maxLength: 500, onChange: (g) => N(g.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ s(E, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: $ || !p.trim(), children: /* @__PURE__ */ s(be, { size: 13, "aria-hidden": !0 }) }),
        /* @__PURE__ */ s(E, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          N(e.text), l(!1);
        }, children: /* @__PURE__ */ s(ie, { size: 13, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ h(O, { children: [
    /* @__PURE__ */ s("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ h("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ s("span", { children: We[e.category] || e.category }),
      /* @__PURE__ */ s("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ s("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ h("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ s("span", { className: "reader-memory-gap" }),
      r && je(e) ? /* @__PURE__ */ s(E, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        v(""), o((g) => !g);
      }, children: /* @__PURE__ */ s(ye, { size: 12, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ s(E, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => l(!0), children: /* @__PURE__ */ s($e, { size: 12, "aria-hidden": !0 }) }),
      /* @__PURE__ */ s(E, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: $, onClick: () => void _(() => t.remove(e.memory_id)), children: /* @__PURE__ */ s(xe, { size: 12, "aria-hidden": !0 }) })
    ] }),
    f && r ? /* @__PURE__ */ s(Ge, { memory: e, port: r, onDone: (g) => {
      o(!1), v(g);
    } }) : null,
    c ? /* @__PURE__ */ s("p", { className: "reader-memory-note", "data-tone": "ok", children: c }) : null
  ] }) });
}
function Ke({ port: e, glossaries: t, documentId: r, open: i, onOpenChange: n }) {
  const [l, f] = m("user"), [o, c] = m(""), [v, p] = m(null), [N, $] = m(null), [C, _] = m(null), [g, x] = m(""), [d, b] = m(""), T = l === "book" && r, A = fe(async () => {
    if (l === "book" && !r) return p([]);
    try {
      const a = await e.list({ scope: l, ...T ? { document_id: r } : {}, ...o.trim() ? { q: o.trim() } : {}, limit: 200 });
      p(a), b("");
    } catch (a) {
      b(a instanceof Error ? a.message : String(a));
    }
  }, [e, l, T, r, o]);
  R(() => {
    if (!i) return;
    const a = setTimeout(() => void A(), o ? 250 : 0);
    return () => clearTimeout(a);
  }, [i, A, o]), R(() => {
    i && e.settings().then((a) => {
      $(a.memory_enabled), _(typeof a.confirm_agent_edits == "boolean" ? a.confirm_agent_edits : null);
    }, () => $(null));
  }, [i, e]);
  const k = async () => {
    const a = g.trim();
    if (a)
      try {
        await e.create({ scope: l, text: a, ...T ? { document_id: r } : {} }), x(""), await A();
      } catch (u) {
        b(u instanceof Error ? u.message : String(u));
      }
  };
  return /* @__PURE__ */ s(Ne, { open: i, onOpenChange: n, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ h("div", { className: "reader-memory", children: [
    /* @__PURE__ */ s(
      te,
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
    N === !1 ? /* @__PURE__ */ s("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && C !== null ? /* @__PURE__ */ h(O, { children: [
      /* @__PURE__ */ s(
        te,
        {
          label: "改译文前问我",
          checked: C,
          onChange: (a) => {
            var S;
            const u = a.target.checked;
            _(u), (S = e.setConfirmEdits) == null || S.call(e, u).then((B) => _(B.confirm_agent_edits ?? u), () => _(!u));
          }
        }
      ),
      C === !1 ? /* @__PURE__ */ s("p", { className: "reader-memory-note", children: "关着：AI 改译文直接改，不再弹卡片问你。改过的照样记在修订历史里，能撤回。" }) : null
    ] }) : null,
    /* @__PURE__ */ s(
      _e,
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
    /* @__PURE__ */ s(D, { size: "sm", type: "search", placeholder: "搜记忆", value: o, onChange: (a) => c(a.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ h("form", { className: "reader-memory-add", onSubmit: (a) => {
      a.preventDefault(), k();
    }, children: [
      /* @__PURE__ */ s(D, { size: "sm", placeholder: l === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: g, maxLength: 500, onChange: (a) => x(a.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ s(E, { type: "submit", variant: "secondary", size: "sm", disabled: !g.trim(), children: "记下" })
    ] }),
    d ? /* @__PURE__ */ s("p", { className: "reader-memory-note", "data-tone": "error", children: d }) : null,
    v === null ? null : v.length ? /* @__PURE__ */ s("ul", { className: "reader-memory-list", children: v.map((a) => /* @__PURE__ */ s(qe, { memory: a, port: e, glossaries: t, onChanged: () => void A() }, `${a.memory_id}:${a.updated_at}`)) }) : /* @__PURE__ */ s("p", { className: "reader-memory-note", children: o ? "没搜到。" : l === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
function Qe({ ask: e }) {
  const t = e.view.conversation;
  return (t == null ? void 0 : t.kind) !== "side" ? null : t.status !== "open" ? /* @__PURE__ */ s("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ h("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ s("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ h(E, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ s(he, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function et({ port: e, jobId: t, bookTitle: r, book: i, ask: n, onShowSelection: l, onJumpToPage: f, pageCount: o, legacy: c, onLayout: v, dockTaken: p, dockHost: N, onEditBlock: $, canEditBlock: C, attachTools: _, attachRequest: g, reading: x = null, contextOffer: d = null, focusMessage: b = null, extraAnswerActions: T, citations: A }) {
  var V;
  const [k, a] = m(!1), u = n.view.conversation, S = c ? null : u ? { id: u.conversation_id, documentId: i.documentId } : null, B = W(() => De(e, t, S), [e, t, S == null ? void 0 : S.id, S == null ? void 0 : S.documentId]), M = c ? null : n.pending, Q = n.extras, [F, H] = m(0);
  R(() => {
    F && (x == null ? void 0 : x.page) !== F && H(0);
  }, [x == null ? void 0 : x.page]);
  const w = !c && x && x.page !== F ? x : null, de = W(() => M ? se(M, t, r, Te(M, i), Q) : w ? Oe(w.page, w.pane, t, r) : null, [M, t, r, i, Q, w == null ? void 0 : w.page, w == null ? void 0 : w.pane]), ue = l ? (I) => {
    const y = Ee(I);
    !y || y.document_id && i.documentId && y.document_id !== i.documentId || l({ page: y.page, pane: y.pane === "source" ? "source" : "translated" });
  } : void 0, U = i.documentId, j = W(() => $ ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (I) => {
      const y = ne(I, U);
      return !!(y && (!C || C(y)));
    },
    run: (I, y) => {
      const Z = ne(I, U);
      Z && $(Z, we(y));
    }
  } : void 0, [$, C, U]), Y = Ie() || void 0;
  if (c)
    return /* @__PURE__ */ s(
      J,
      {
        port: B,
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
        citations: A,
        pageCount: o,
        katexStylesheetUrl: Y,
        onLayout: v,
        dockTaken: p,
        dockInsets: re,
        dockHost: N
      },
      `legacy:${c.anchor.page}:${c.messages.length}`
    );
  const X = (u == null ? void 0 : u.kind) === "main" && u.status !== "archived", me = (u == null ? void 0 : u.kind) === "main" && u.status === "archived", G = e.memories ?? null;
  return /* @__PURE__ */ h(O, { children: [
    /* @__PURE__ */ s(
      J,
      {
        port: B,
        context: de,
        onContextUsed: () => {
          M && n.setPending(null);
        },
        onContextClear: () => {
          M ? n.setPending(null) : w && H(w.page);
        },
        onClose: n.close,
        readOnly: me,
        title: /* @__PURE__ */ s(Le, { ask: n, canList: !!((V = e.conversations) != null && V.archived) }),
        onNewConversation: X && n.persistent ? n.archiveMain : void 0,
        headerMenu: G ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ s(Ce, { size: 14, "aria-hidden": !0 }),
          onSelect: () => a(!0)
        }] : void 0,
        footer: /* @__PURE__ */ h(O, { children: [
          n.error ? /* @__PURE__ */ s("p", { className: "reader-ask-error", children: n.error }) : null,
          /* @__PURE__ */ s(Qe, { ask: n })
        ] }),
        onShowContext: ue,
        initialMessages: n.view.initial,
        earlier: n.view.hasMore ? { loading: n.loading, load: () => void n.loadEarlier() } : null,
        onTurn: n.persistent ? n.onTurn : void 0,
        onFork: X && n.persistent ? (I) => void n.fork(I) : void 0,
        onOpenSide: n.persistent ? (I) => void n.openSide(I) : void 0,
        onForgetMemory: n.forgetMemory,
        onRewrite: n.persistent ? async (I) => {
          const y = await n.rewrite(I);
          return y ? se(Ae(y), t, r, { ...y, item_ids: y.item_ids || [] }) : null;
        } : void 0,
        memories: n.notices,
        onJumpToPage: f,
        citations: A,
        pageCount: o,
        katexStylesheetUrl: Y,
        onLayout: v,
        dockTaken: p,
        dockInsets: re,
        dockHost: N,
        answerAction: T != null && T.length ? [...j ? [j] : [], ...T] : j,
        attachTools: _,
        attachRequest: g,
        contextOffer: d,
        focusMessage: b,
        renewSession: n.compacted
      },
      n.view.key
    ),
    G ? /* @__PURE__ */ s(Ke, { port: G, glossaries: e.glossaries, documentId: i.documentId, open: k, onOpenChange: a }) : null
  ] });
}
export {
  et as default
};
//# sourceMappingURL=ReaderAskPanel-Biwfe8tc.js.map

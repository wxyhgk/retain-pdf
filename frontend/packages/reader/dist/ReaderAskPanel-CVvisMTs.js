import { jsx as t, jsxs as h, Fragment as D } from "react/jsx-runtime";
import { useState as d, useEffect as B, useCallback as fe, useMemo as Q } from "react";
import ne, { AskHeadMenu as pe, AskHeadMenuItem as re, AskSpinner as ge } from "@retainpdf/ask/window";
import { BackIcon as ve, ITEM_ICON as $, CaretIcon as ye, CARET_ICON as be, DoneIcon as Ce, CloseIcon as se, GlossaryIcon as Ne, EditIcon as Se, DeleteIcon as _e, SettingsIcon as xe } from "@retainpdf/icons";
import { Sheet as we, Checkbox as ae, SegmentedControl as Ee, Input as k, Button as A, Select as Ie } from "@retainpdf/ui";
import { h as Me, t as ie, i as Ae, j as Oe, k as le, l as $e, m as Te, n as Re, o as De } from "./ReaderApp-BVAwr_07.js";
function oe(e) {
  return `${e.title && e.title !== "主对话" ? `${e.title} · ` : ""}${e.updated_at.slice(0, 10)}`;
}
function ze(e) {
  return (e == null ? void 0 : e.kind) === "main" && e.status === "archived" ? `以前的对话 · ${oe(e)}` : (e == null ? void 0 : e.kind) === "side" ? `副对话 · ${e.title || "未命名"}` : "主对话";
}
function Be(e, a) {
  const [l, s] = d(null), [n, o] = d("");
  return B(() => {
    if (!a || !e.persistent) return;
    let f = !1;
    return o(""), e.listArchived().then(
      (c) => !f && s(c),
      (c) => !f && o(c instanceof Error ? c.message : String(c))
    ), () => {
      f = !0;
    };
  }, [a, e.persistent, e.view.key]), { list: l, error: n };
}
function ke({ ask: e, canList: a }) {
  const { list: l, error: s } = Be(e, a), n = e.view.conversation, o = ze(n), f = !!(n && (n.kind === "side" || n.status === "archived")), c = a && (!!(l != null && l.length) || !!s);
  if (!e.persistent || !c && !f)
    return /* @__PURE__ */ t("span", { className: "reader-ask-crumb", title: "一直延续的主对话：换书、换 agent 都接着聊", children: o });
  const u = n == null ? void 0 : n.conversation_id;
  return /* @__PURE__ */ t(
    pe,
    {
      className: "reader-ask-conversations",
      title: `${o}：看以前的对话`,
      label: /* @__PURE__ */ h(D, { children: [
        /* @__PURE__ */ t("span", { className: "reader-ask-crumb", children: o }),
        /* @__PURE__ */ t(ye, { ...be, "aria-hidden": !0 })
      ] }),
      children: (v) => /* @__PURE__ */ h(D, { children: [
        f ? /* @__PURE__ */ t(
          re,
          {
            icon: /* @__PURE__ */ t(ve, { ...$, "aria-hidden": !0 }),
            label: "回主对话",
            hint: (n == null ? void 0 : n.kind) === "side" ? "这个副对话留着，之后能回来" : "回到这本书现在的这段",
            onClick: () => {
              v(), e.backToMain();
            }
          }
        ) : null,
        c ? /* @__PURE__ */ t("section", { className: "reader-ask-history", "aria-label": "以前的对话", children: s ? /* @__PURE__ */ t("p", { className: "reader-ask-history-note", children: s }) : (l || []).map((m) => /* @__PURE__ */ t(
          re,
          {
            label: oe(m),
            trailing: `${m.message_count} 条`,
            current: m.conversation_id === u,
            onClick: () => {
              v(), e.viewArchived(m);
            }
          },
          m.conversation_id
        )) }) : null
      ] })
    }
  );
}
const Ge = /\s*(?:定译为|定译成|统一译为|统一译成|译为|译成|译作|翻译为|翻译成|→|->|=>|=)\s*/, Le = /\s*[：:]\s*/, Pe = /^[「『“"'《〈（(\s]+|[」』”"'》〉）)\s。．.，,；;！!]+$/g;
function Y(e) {
  return e.replace(Pe, "").trim();
}
function ce(e) {
  const a = `${e || ""}`.trim(), l = a.split(Ge), [s, ...n] = l.length > 1 ? l : a.split(Le);
  if (!n.length) return { source: Y(a), target: "" };
  const o = n.join(" ").split(/[，,；;（(]/)[0] ?? "";
  return { source: Y(s ?? ""), target: Y(o) };
}
function Fe(e) {
  return e.category === "term" || e.scope === "book" && !!ce(e.text).target;
}
const H = "阅读时定的术语", F = "__new__";
function Ue({ memory: e, port: a, onDone: l }) {
  const s = ce(e.text), [n, o] = d(s.source), [f, c] = d(s.target), [u, v] = d(null), [m, y] = d(F), [w, x] = d(!1), [S, p] = d("");
  B(() => {
    let i = !1;
    return a.list().then(
      (b) => {
        var O;
        i || (v(b), y(((O = b.find((E) => E.name === H)) == null ? void 0 : O.id) || F));
      },
      () => !i && v([])
    ), () => {
      i = !0;
    };
  }, [a]);
  const T = async (i) => {
    if (i.preventDefault(), !(!n.trim() || !f.trim())) {
      x(!0), p("");
      try {
        const b = await a.addEntry(m === F ? { name: H } : { id: m }, { source: n.trim(), target: f.trim(), note: "阅读页提问时定的" });
        l(`${b.replaced ? "换掉了" : "加进了"}「${b.name}」。以后翻译时选这张表才用得上。`);
      } catch (b) {
        p(b instanceof Error ? b.message : String(b));
      } finally {
        x(!1);
      }
    }
  };
  return /* @__PURE__ */ h("form", { className: "reader-memory-glossary", onSubmit: (i) => void T(i), children: [
    /* @__PURE__ */ h("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ t(k, { size: "sm", value: n, onChange: (i) => o(i.target.value), "aria-label": "原文", placeholder: "原文", autoFocus: !0 }),
      /* @__PURE__ */ t(k, { size: "sm", value: f, onChange: (i) => c(i.target.value), "aria-label": "译法", placeholder: "译法" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-memory-glossary-pair", children: [
      /* @__PURE__ */ h(Ie, { size: "sm", value: m, onChange: (i) => y(i.target.value), "aria-label": "加进哪张术语表", disabled: u === null, children: [
        /* @__PURE__ */ h("option", { value: F, children: [
          "新建一张「",
          H,
          "」"
        ] }),
        (u || []).map((i) => /* @__PURE__ */ h("option", { value: i.id, children: [
          i.name,
          "（",
          i.entryCount,
          " 条）"
        ] }, i.id))
      ] }),
      /* @__PURE__ */ t(A, { type: "submit", variant: "secondary", size: "sm", disabled: w || !n.trim() || !f.trim() || u === null, children: "加进去" }),
      /* @__PURE__ */ t(A, { className: "reader-memory-icon", type: "button", "aria-label": "不加了", title: "不加了", onClick: () => l(""), children: /* @__PURE__ */ t(se, { ...$, "aria-hidden": !0 }) })
    ] }),
    S ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: S }) : null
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
function qe({ memory: e, port: a, glossaries: l, onChanged: s }) {
  const [n, o] = d(!1), [f, c] = d(!1), [u, v] = d(""), [m, y] = d(e.text), [w, x] = d(!1), S = async (p) => {
    x(!0);
    try {
      await p(), s();
    } finally {
      x(!1);
    }
  };
  return /* @__PURE__ */ t("li", { className: "reader-memory-row", "data-origin": e.origin, children: n ? /* @__PURE__ */ h(
    "form",
    {
      className: "reader-memory-edit",
      onSubmit: (p) => {
        p.preventDefault(), m.trim() && S(() => a.update(e.memory_id, { text: m.trim() })).then(() => o(!1));
      },
      children: [
        /* @__PURE__ */ t(k, { size: "sm", value: m, maxLength: 500, onChange: (p) => y(p.target.value), "aria-label": "改这条记忆", autoFocus: !0 }),
        /* @__PURE__ */ t(A, { className: "reader-memory-icon", type: "submit", "aria-label": "存", title: "存", disabled: w || !m.trim(), children: /* @__PURE__ */ t(Ce, { ...$, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(A, { className: "reader-memory-icon", type: "button", "aria-label": "不改了", title: "不改了", onClick: () => {
          y(e.text), o(!1);
        }, children: /* @__PURE__ */ t(se, { ...$, "aria-hidden": !0 }) })
      ]
    }
  ) : /* @__PURE__ */ h(D, { children: [
    /* @__PURE__ */ t("p", { className: "reader-memory-text", children: e.text }),
    /* @__PURE__ */ h("div", { className: "reader-memory-meta", children: [
      /* @__PURE__ */ t("span", { children: We[e.category] || e.category }),
      /* @__PURE__ */ t("span", { children: e.origin === "agent" ? "AI 记的" : "你加的" }),
      /* @__PURE__ */ t("span", { children: e.updated_at.slice(0, 10) }),
      e.source_page ? /* @__PURE__ */ h("span", { children: [
        "第 ",
        e.source_page,
        " 页"
      ] }) : null,
      /* @__PURE__ */ t("span", { className: "reader-memory-gap" }),
      l && Fe(e) ? /* @__PURE__ */ t(A, { className: "reader-memory-icon", "aria-label": "加进术语表", title: "加进术语表：以后翻译选这张表，就按这个译法译", onClick: () => {
        v(""), c((p) => !p);
      }, children: /* @__PURE__ */ t(Ne, { ...$, "aria-hidden": !0 }) }) : null,
      /* @__PURE__ */ t(A, { className: "reader-memory-icon", "aria-label": "改", title: "改", onClick: () => o(!0), children: /* @__PURE__ */ t(Se, { ...$, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(A, { className: "reader-memory-icon", "aria-label": "删", title: "删（它替代的旧条会恢复）", disabled: w, onClick: () => void S(() => a.remove(e.memory_id)), children: /* @__PURE__ */ t(_e, { ...$, "aria-hidden": !0 }) })
    ] }),
    f && l ? /* @__PURE__ */ t(Ue, { memory: e, port: l, onDone: (p) => {
      c(!1), v(p);
    } }) : null,
    u ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "ok", children: u }) : null
  ] }) });
}
function Ke({ port: e, glossaries: a, documentId: l, open: s, onOpenChange: n }) {
  const [o, f] = d("user"), [c, u] = d(""), [v, m] = d(null), [y, w] = d(null), [x, S] = d(null), [p, T] = d(""), [i, b] = d(""), O = o === "book" && l, E = fe(async () => {
    if (o === "book" && !l) return m([]);
    try {
      const r = await e.list({ scope: o, ...O ? { document_id: l } : {}, ...c.trim() ? { q: c.trim() } : {}, limit: 200 });
      m(r), b("");
    } catch (r) {
      b(r instanceof Error ? r.message : String(r));
    }
  }, [e, o, O, l, c]);
  B(() => {
    if (!s) return;
    const r = setTimeout(() => void E(), c ? 250 : 0);
    return () => clearTimeout(r);
  }, [s, E, c]), B(() => {
    s && e.settings().then((r) => {
      w(r.memory_enabled), S(typeof r.confirm_agent_edits == "boolean" ? r.confirm_agent_edits : null);
    }, () => w(null));
  }, [s, e]);
  const G = async () => {
    const r = p.trim();
    if (r)
      try {
        await e.create({ scope: o, text: r, ...O ? { document_id: l } : {} }), T(""), await E();
      } catch (C) {
        b(C instanceof Error ? C.message : String(C));
      }
  };
  return /* @__PURE__ */ t(we, { open: s, onOpenChange: n, title: "记忆和设置", description: "AI 回答时参考这些；是参考不是指令，和你当下说的冲突时以你说的为准。", className: "reader-memory-sheet", children: /* @__PURE__ */ h("div", { className: "reader-memory", children: [
    /* @__PURE__ */ t(
      ae,
      {
        label: "让 AI 使用记忆",
        checked: y ?? !0,
        disabled: y === null,
        onChange: (r) => {
          const C = r.target.checked;
          w(C), e.setEnabled(C).then((g) => w(g.memory_enabled), () => w(!C));
        }
      }
    ),
    y === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 现在用不到这些记忆，也不会记新的。已经记下的照样能看、改、删。" }) : null,
    e.setConfirmEdits && x !== null ? /* @__PURE__ */ h(D, { children: [
      /* @__PURE__ */ t(
        ae,
        {
          label: "改译文前问我",
          checked: x,
          onChange: (r) => {
            var g;
            const C = r.target.checked;
            S(C), (g = e.setConfirmEdits) == null || g.call(e, C).then((M) => S(M.confirm_agent_edits ?? C), () => S(!C));
          }
        }
      ),
      x === !1 ? /* @__PURE__ */ t("p", { className: "reader-memory-note", children: "关着：AI 改译文直接改，不再弹卡片问你。改过的照样记在修订历史里，能撤回。" }) : null
    ] }) : null,
    /* @__PURE__ */ t(
      Ee,
      {
        label: "哪一层",
        size: "sm",
        value: o,
        onChange: (r) => f(r),
        options: [
          { value: "user", label: "关于你" },
          { value: "book", label: "这本书", disabled: !l }
        ]
      }
    ),
    /* @__PURE__ */ t(k, { size: "sm", type: "search", placeholder: "搜记忆", value: c, onChange: (r) => u(r.target.value), "aria-label": "搜记忆" }),
    /* @__PURE__ */ h("form", { className: "reader-memory-add", onSubmit: (r) => {
      r.preventDefault(), G();
    }, children: [
      /* @__PURE__ */ t(k, { size: "sm", placeholder: o === "user" ? "加一条关于你的，比如「先给结论」" : "加一条这本书的，比如术语怎么译", value: p, maxLength: 500, onChange: (r) => T(r.target.value), "aria-label": "加一条记忆" }),
      /* @__PURE__ */ t(A, { type: "submit", variant: "secondary", size: "sm", disabled: !p.trim(), children: "记下" })
    ] }),
    i ? /* @__PURE__ */ t("p", { className: "reader-memory-note", "data-tone": "error", children: i }) : null,
    v === null ? null : v.length ? /* @__PURE__ */ t("ul", { className: "reader-memory-list", children: v.map((r) => /* @__PURE__ */ t(qe, { memory: r, port: e, glossaries: a, onChanged: () => void E() }, `${r.memory_id}:${r.updated_at}`)) }) : /* @__PURE__ */ t("p", { className: "reader-memory-note", children: c ? "没搜到。" : o === "user" ? "还没有关于你的记忆。AI 在对话里记下的、你自己加的都在这里。" : "这本书还没有记忆。" })
  ] }) });
}
const Qe = [];
function Ye({ ask: e }) {
  const a = e.view.conversation;
  return (a == null ? void 0 : a.kind) !== "side" ? null : a.status !== "open" ? /* @__PURE__ */ t("p", { className: "reader-ask-side-bar", "data-state": "closed", children: "这个副对话已经结束，结论在主对话里；接着问会重新打开它。" }) : /* @__PURE__ */ h("div", { className: "reader-ask-side-bar", "data-state": e.closingSide, children: [
    /* @__PURE__ */ t("span", { children: e.closingSide === "busy" ? "正在把这段来回总结成结论……" : e.closingSide === "failed" ? "结论没写成（模型出错或没配模型）。" : "聊完了？结论会带回主对话。" }),
    /* @__PURE__ */ h(A, { className: "reader-ask-side-close", onClick: () => void e.closeSide(), disabled: e.closingSide === "busy", children: [
      e.closingSide === "busy" ? /* @__PURE__ */ t(ge, {}) : null,
      e.closingSide === "failed" ? "再试一次" : "结束，带回结论"
    ] })
  ] });
}
function et({ port: e, jobId: a, bookTitle: l, book: s, ask: n, onShowSelection: o, onJumpToPage: f, pageCount: c, legacy: u, onLayout: v, dockHost: m, place: y, starters: w, onEditBlock: x, canEditBlock: S, attachTools: p, attachRequest: T, reading: i = null, contextOffer: b = null, focusMessage: O = null, extraAnswerActions: E, citations: G }) {
  var ee;
  const [r, C] = d(!1), g = n.view.conversation, M = u ? null : g ? { id: g.conversation_id, documentId: s.documentId } : null, X = Q(() => Me(e, a, M), [e, a, M == null ? void 0 : M.id, M == null ? void 0 : M.documentId]), { live: L, mark: de, margin: z } = y, P = z ? L : null, R = u ? null : z ? (L == null ? void 0 : L.anchor) ?? null : n.pending, V = z ? Qe : n.extras, [U, Z] = d(0);
  B(() => {
    U && (i == null ? void 0 : i.page) !== U && Z(0);
  }, [i == null ? void 0 : i.page]);
  const I = !u && i && i.page !== U ? i : null, ue = Q(() => R ? ie(R, a, l, Ae(R, s), V, P ? de ?? void 0 : void 0) : I ? Oe(I.page, I.pane, a, l) : null, [R, a, l, s, V, P == null ? void 0 : P.serial, I == null ? void 0 : I.page, I == null ? void 0 : I.pane]), me = o ? (_) => {
    const N = De(_);
    !N || N.document_id && s.documentId && N.document_id !== s.documentId || o({ page: N.page, pane: N.pane === "source" ? "source" : "translated" });
  } : void 0, W = s.documentId, q = Q(() => x ? {
    label: "改这段译文",
    title: "改问的这段译文：回答里选着一段字就先填进去（不然填回答里的 ```译文 代码块），存之前还能改",
    available: (_) => {
      const N = le(_, W);
      return !!(N && (!S || S(N)));
    },
    run: (_, N) => {
      const te = le(_, W);
      te && x(te, $e(N));
    }
  } : void 0, [x, S, W]), j = Te() || void 0;
  if (u)
    return /* @__PURE__ */ t(
      ne,
      {
        port: X,
        context: null,
        title: /* @__PURE__ */ h("span", { className: "reader-ask-crumb", title: "2026-11-26 以前按书存的提问，只能看；新的问题都在主对话里", children: [
          "以前的提问 · 第 ",
          u.anchor.page,
          " 页"
        ] }),
        initialMessages: u.messages,
        readOnly: !0,
        onClose: u.onClose,
        onDelete: u.onDelete,
        onJumpToPage: f,
        citations: G,
        pageCount: c,
        katexStylesheetUrl: j,
        onLayout: v,
        dockHost: m
      },
      `legacy:${u.anchor.page}:${u.messages.length}`
    );
  const J = (g == null ? void 0 : g.kind) === "main" && g.status !== "archived", he = (g == null ? void 0 : g.kind) === "main" && g.status === "archived", K = e.memories ?? null;
  return /* @__PURE__ */ h(D, { children: [
    /* @__PURE__ */ t(
      ne,
      {
        draftKey: g == null ? void 0 : g.conversation_id,
        port: X,
        context: ue,
        onContextUsed: (_) => {
          _.key ? y.onAsked(_) : R && n.setPending(null);
        },
        onContextClear: () => {
          R ? n.setPending(null) : I && Z(I.page);
        },
        onClose: z ? y.collapse : y.closeDock,
        readOnly: he,
        title: /* @__PURE__ */ t(ke, { ask: n, canList: !!((ee = e.conversations) != null && ee.archived) }),
        onNewConversation: J && n.persistent ? n.archiveMain : void 0,
        headerMenu: K ? [{
          key: "memory",
          label: "记忆和设置",
          hint: "AI 记住的关于你和这本书的事，能改、删、关掉；改译文前问不问你",
          icon: /* @__PURE__ */ t(xe, { ...$, "aria-hidden": !0 }),
          onSelect: () => C(!0)
        }] : void 0,
        footer: /* @__PURE__ */ h(D, { children: [
          n.error ? /* @__PURE__ */ t("p", { className: "reader-ask-error", children: n.error }) : null,
          /* @__PURE__ */ t(Ye, { ask: n })
        ] }),
        onShowContext: me,
        initialMessages: n.view.initial,
        earlier: n.view.hasMore ? { loading: n.loading, load: () => void n.loadEarlier() } : null,
        onTurn: n.persistent && !n.live ? n.onTurn : void 0,
        ...n.live ?? {},
        onFork: J && n.persistent ? (_) => void n.fork(_) : void 0,
        onOpenSide: n.persistent ? (_) => void n.openSide(_) : void 0,
        onForgetMemory: n.forgetMemory,
        onRewrite: n.persistent ? async (_) => {
          const N = await n.rewrite(_);
          return N ? ie(Re(N), a, l, { ...N, item_ids: N.item_ids || [] }) : null;
        } : void 0,
        memories: n.notices,
        onJumpToPage: f,
        citations: G,
        pageCount: c,
        katexStylesheetUrl: j,
        onLayout: v,
        dockHost: m,
        margin: z,
        onProgress: y.setProgress,
        starters: w,
        answerAction: E != null && E.length ? [...q ? [q] : [], ...E] : q,
        attachTools: p,
        attachRequest: T,
        contextOffer: b,
        focusMessage: O,
        renewSession: n.compacted
      },
      n.view.key
    ),
    K ? /* @__PURE__ */ t(Ke, { port: K, glossaries: e.glossaries, documentId: s.documentId, open: r, onOpenChange: C }) : null
  ] });
}
export {
  et as default
};
//# sourceMappingURL=ReaderAskPanel-CVvisMTs.js.map

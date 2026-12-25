var Oe = Object.defineProperty;
var Re = (r, n, i) => n in r ? Oe(r, n, { enumerable: !0, configurable: !0, writable: !0, value: i }) : r[n] = i;
var he = (r, n, i) => Re(r, typeof n != "symbol" ? n + "" : n, i);
import { jsxs as p, Fragment as R, jsx as d } from "react/jsx-runtime";
import { useRef as H, useState as S, useCallback as pe, useEffect as U, useLayoutEffect as Se } from "react";
import { generateQuestions as Me, newRound as ge, newId as we, MAX_ROUNDS as _e, selfJudged as be, hasReference as te, hasHint as Te, submitAnswer as ke, attemptOf as Le, showAnswer as ve, tryAgain as qe, judgeSelf as ye, giveHint as Ce } from "@retainpdf/quiz";
import { DeleteIcon as je, ITEM_ICON as Ie, CloseIcon as De, LoadingIcon as Pe, SMALL_ICON as He } from "@retainpdf/icons";
import { Button as O } from "@retainpdf/ui";
import { currentAnswerer as Ue, applyDesiredConfig as Qe } from "@retainpdf/ask";
import { u as Be, d as Fe, f as ze, r as Ke, g as We, p as Je } from "./ReaderApp-DBj7X9Xt.js";
import { c as Ee, b as Ve } from "./markdown-math-B8jhIfTG.js";
import { a as Xe } from "./QuizQuestion-Vm4P2f9a.js";
const Ge = 18e4;
class y extends Error {
  constructor(i, u) {
    super(u);
    he(this, "kind");
    this.name = "AskOnceError", this.kind = i;
  }
}
function Ye(r) {
  const n = r.options.find((i) => i.kind === "reject_once") ?? r.options.find((i) => i.kind === "reject_always");
  return { outcome: n ? { outcome: "selected", optionId: n.optionId } : { outcome: "cancelled" } };
}
function ne(r) {
  return (r instanceof Error ? r.message : `${r ?? ""}`).trim() || "没说原因";
}
function Ze(r) {
  var u;
  const n = r == null ? void 0 : r.find((f) => f.category === "model"), i = `${(n == null ? void 0 : n.currentValue) ?? ""}`;
  return ((u = n == null ? void 0 : n.options.find((f) => f.value === i)) == null ? void 0 : u.name) || i;
}
async function et({ port: r, jobId: n, prompt: i, signal: u, timeoutMs: f = Ge }) {
  let k = null, v = null, T = () => {
  };
  const L = new Promise((q, g) => {
    T = (w) => {
      v || (v = w, k == null || k.cancel(), g(w));
    };
  });
  L.catch(() => {
  });
  const Q = () => T(new y("cancelled", "已取消"));
  u != null && u.aborted ? Q() : u == null || u.addEventListener("abort", Q, { once: !0 });
  const ae = Math.max(1, Math.round(f / 6e4)), V = setTimeout(() => T(new y("timeout", `等了 ${ae} 分钟还没答完，先停了；可以再试一次，或在提问窗里换个模型`)), f), z = (async () => {
    var j;
    if (v) throw v;
    const q = await r.listAgents().catch((a) => {
      throw new y("unavailable", `连不上 AI：${ne(a)}`);
    });
    if (v) throw v;
    const g = Ue(q);
    if (!g) {
      const a = (j = q.find((D) => D.reason)) == null ? void 0 : j.reason;
      throw new y("unavailable", `还没有能用的 AI${a ? `（${a}）` : ""}，打开提问窗选一个`);
    }
    let w = "", C = !1;
    const s = await r.openSession({ agentId: g.agent.id, jobId: n, config: g.config }, {
      onUpdate: (a) => {
        a.sessionUpdate === "agent_message_chunk" && a.content.type === "text" ? (w += `${C && w ? `

` : ""}${a.content.text}`, C = !1) : a.sessionUpdate === "tool_call" && (C = !0);
      },
      onPermission: async (a) => Ye(a)
    }).catch((a) => {
      throw new y("unavailable", `连不上 ${g.agent.name}：${ne(a)}`);
    });
    if (v)
      throw s.close(), v;
    k = s;
    const B = await Qe(s, g.config);
    if (v) throw v;
    const E = await s.prompt([{ type: "text", text: i }]).catch((a) => {
      throw new y("failed", `${g.agent.name} 出错了：${ne(a)}`);
    });
    if (E.stopReason === "cancelled") throw new y("cancelled", "已取消");
    if (E.stopReason === "refusal") throw new y("failed", `${g.agent.name} 不肯答这个`);
    if (E.stopReason !== "end_turn") throw new y("failed", "没答完就断了（太长），换一小段再试");
    if (!w.trim()) throw new y("failed", `${g.agent.name} 什么也没说，再试一次`);
    return { text: w.trim(), agentId: g.agent.id, model: Ze(B) };
  })();
  z.catch(() => {
  });
  try {
    return await Promise.race([z, L]);
  } finally {
    clearTimeout(V), u == null || u.removeEventListener("abort", Q), k == null || k.close();
  }
}
async function tt(r, n) {
  if (await Ee(r, n) !== null) return "";
  const i = Ve.lastReason;
  return await Ee("x", !1) === null ? "" : i || "有认不出的写法";
}
function nt({ port: r, jobId: n, signal: i, ...u }) {
  return Me({ ...u, mathError: tt, ask: (f) => et({ port: r, jobId: n, prompt: f, signal: i }) });
}
const re = 296, rt = 640;
function ht({ session: r, book: n, port: i, source: u, onClose: f }) {
  var me;
  const k = Be(), { regions: v, metadata: T, visibleMode: L, documentId: Q, jobId: ae, activePanel: V } = k, { material: M } = r, z = H(null), [q, g] = S(r.ids), [w, C] = S(0), [s, B] = S(ge), [E, j] = S([]), [a, D] = S(r.ids.length ? 0 : 1), [F, X] = S(""), G = H({ id: we("a"), at: /* @__PURE__ */ new Date() }), se = H(null), x = H({ api: k, book: n });
  x.current = { api: k, book: n };
  const $ = q.filter((t) => n.questions.some((o) => o.id === t)), $e = $[w] ?? (a || F ? void 0 : $[$.length - 1]), e = n.questions.find(({ id: t }) => t === $e) ?? null, Y = pe(async () => {
    if (!M || !i) return;
    const t = new AbortController();
    se.current = t, D(1), X("");
    const o = new Set(M.focus);
    let c = 0;
    try {
      const { questions: l, problems: m } = await nt({
        port: i,
        jobId: x.current.api.jobId,
        documentId: x.current.api.documentId,
        material: M,
        signal: t.signal,
        known: x.current.book.questions.filter((b) => b.focus.some((_) => o.has(_))),
        onRound: (b) => {
          t.signal.aborted || D(b);
        },
        onAccepted: (b) => {
          x.current.book.add(b), c += b.length, t.signal.aborted || g((_) => [..._, ...b.map(({ id: A }) => A)]);
        }
      });
      !t.signal.aborted && !l.length && X(`出了 ${_e} 次都没过检查，没有出成。${m[0] ? `最后一次的毛病：${m[0]}。` : ""}换一段，或在提问窗里换个模型再试。`);
    } catch (l) {
      !t.signal.aborted && !c && X(l instanceof y || l instanceof Error ? l.message : String(l));
    } finally {
      t.signal.aborted || D(0);
    }
  }, [M, i]);
  U(() => (r.ids.length || Y(), () => {
    var t;
    return (t = se.current) == null ? void 0 : t.abort();
  }), []);
  const N = (t) => {
    if (!e || t === s) return;
    B(t);
    const o = Le(e, t, G.current.id, G.current.at);
    o && n.record(o);
  }, Z = (t) => {
    C(t), B(ge()), j([]), G.current = { id: we("a"), at: /* @__PURE__ */ new Date() };
  }, oe = () => {
    var t;
    e && (e.kind === "fill" ? E.filter((o) => o.trim()).length === e.blanks.length : be(e)) && N(ke(e, s, e.kind === "fill" ? E : ((t = E[0]) == null ? void 0 : t.trim()) || null));
  }, xe = () => {
    if (!e) return;
    const t = $.length === 1;
    n.remove([e.id]), t && !a ? f() : Z(Math.min(w, Math.max(0, $.length - 2)));
  }, ie = !!(e != null && e.sources.some(({ quote: t }) => t)) && (s.phase !== "asking" || s.misses > 0), { show: ce, clear: K } = u;
  U(() => {
    e && ie ? ce(e, () => z.current) : K();
  }, [e == null ? void 0 : e.id, ie, ce, K, L]), U(() => K, [K]);
  const [W, le] = S(null), h = e != null && e.sources[0] ? Fe(e.sources[0], { regions: v, metadata: T, visibleMode: L }) : r.spot, de = H(h);
  de.current = h;
  const P = pe((t) => {
    const o = ze(x.current.api), c = z.current;
    if (!o || !c) return;
    if (o.getBoundingClientRect().width < rt) {
      le("sheet");
      return;
    }
    const m = Ke(o), b = m.bottom - m.top, _ = Math.min(c.offsetHeight, b), A = We(x.current.api, de.current);
    le((I) => {
      const ee = t && I && I !== "sheet" ? { left: I.left, top: Math.min(I.top, Math.max(m.top, m.bottom - _)) } : Je({ room: m, page: (A == null ? void 0 : A.page) ?? null, source: (A == null ? void 0 : A.source) ?? null, width: re, height: _ });
      return I && I !== "sheet" && I.left === ee.left && I.top === ee.top && I.maxHeight === b ? I : { ...ee, maxHeight: b };
    });
  }, []), Ne = h ? `${h.pane}:${h.page}` : "";
  Se(() => P(!1), [P, Ne, V]), U(() => {
    const t = z.current, o = ze(x.current.api);
    if (!t || !o || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => P(!0)), l = new ResizeObserver(() => P(!1));
    return c.observe(t), l.observe(o), () => {
      c.disconnect(), l.disconnect();
    };
  }, [P]), U(() => {
    var o;
    (o = z.current) == null || o.focus({ preventScroll: !0 });
    const t = (c) => {
      var m;
      const l = c.target instanceof Element ? c.target : null;
      c.key !== "Escape" || c.defaultPrevented || l && l !== document.body && !((m = z.current) != null && m.contains(l)) || (c.stopPropagation(), f());
    };
    return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
  }, [f]);
  const ue = w + 1 < $.length, J = ((me = e == null ? void 0 : e.sources[0]) == null ? void 0 : me.page) ?? (h == null ? void 0 : h.page) ?? 0, fe = (() => {
    if (!e) return null;
    const t = be(e), o = (l, m) => /* @__PURE__ */ d(O, { className: "reader-quiz-link", onClick: m, children: l }), c = (l, m, b = !1) => /* @__PURE__ */ d(O, { variant: "primary", size: "sm", className: "reader-quiz-go", disabled: b, onClick: m, children: l });
    return s.phase === "missed" ? /* @__PURE__ */ p(R, { children: [
      o("直接看答案", () => N(ve(s))),
      c(e.kind === "fill" ? "再填一次" : "再选一次", () => N(qe(s)))
    ] }) : s.phase === "judging" || t && s.phase === "asking" && !te(e) ? /* @__PURE__ */ p(R, { children: [
      o(te(e) ? "没答对" : "没做出来", () => N(ye(s, !1))),
      c(te(e) ? "答对了" : "做出来了", () => N(ye(s, !0)))
    ] }) : s.phase === "asking" ? /* @__PURE__ */ p(R, { children: [
      Te(e, s) ? o(s.hintLevel ? "再提示一点" : "提示", () => N(Ce(e, s))) : /* @__PURE__ */ d("span", {}),
      o("不知道", () => N(ve(s))),
      t || e.kind === "fill" ? c("对答案", oe, e.kind === "fill" && E.filter((l) => l.trim()).length < e.blanks.length) : null
    ] }) : ue ? /* @__PURE__ */ p(R, { children: [
      /* @__PURE__ */ d("span", {}),
      c("下一题", () => Z(w + 1))
    ] }) : /* @__PURE__ */ p(R, { children: [
      M && !a ? o("再出几题", () => {
        Z($.length), Y();
      }) : /* @__PURE__ */ d("span", {}),
      a ? null : c("好了", f)
    ] });
  })(), Ae = a > 0 && (!e || s.phase === "done" && !ue);
  return !e && !a && !F ? null : /* @__PURE__ */ p(
    "div",
    {
      ref: z,
      className: "reader-quiz-card reader-floating-surface",
      role: "dialog",
      "aria-label": r.kind === "ask" ? "考考我" : "复习",
      tabIndex: -1,
      "data-sheet": W === "sheet" ? "true" : void 0,
      style: W === "sheet" ? void 0 : W ? { ...W, width: re } : { visibility: "hidden", left: 0, top: 0, width: re },
      children: [
        /* @__PURE__ */ p("div", { className: "reader-quiz-head", children: [
          /* @__PURE__ */ d("strong", { children: r.kind === "ask" ? "考考我" : "复习" }),
          $.length > 1 && e ? /* @__PURE__ */ p("span", { children: [
            w + 1,
            " / ",
            $.length
          ] }) : null,
          /* @__PURE__ */ d("span", { className: "reader-note-spacer" }),
          J ? /* @__PURE__ */ p(O, { className: "reader-quiz-page", title: `翻到第 ${J} 页`, onClick: () => k.goToPage((h == null ? void 0 : h.page) ?? J, h == null ? void 0 : h.pane, "复习"), children: [
            "第 ",
            J,
            " 页"
          ] }) : null,
          e ? /* @__PURE__ */ d(O, { className: "reader-note-icon", "aria-label": "删掉这道题", title: "删掉这道题", onClick: xe, children: /* @__PURE__ */ d(je, { ...Ie, "aria-hidden": !0 }) }) : null,
          /* @__PURE__ */ d(O, { className: "reader-note-icon", "aria-label": "收起", title: "收起（Esc）", onClick: f, children: /* @__PURE__ */ d(De, { ...Ie, "aria-hidden": !0 }) })
        ] }),
        /* @__PURE__ */ p("div", { className: "reader-quiz-main", children: [
          e ? /* @__PURE__ */ d(Xe, { question: e, round: s, draft: E, onDraft: j, onAnswer: (t) => N(ke(e, s, t)), onSubmit: oe }, e.id) : null,
          Ae ? /* @__PURE__ */ p("p", { className: "reader-quiz-status", role: "status", children: [
            /* @__PURE__ */ d(Pe, { ...He, className: "reader-quiz-spin", "aria-hidden": !0 }),
            a > 1 ? `有的题没过检查，正在重出（第 ${a} 次）` : "正在出题…"
          ] }) : null,
          F && !e ? /* @__PURE__ */ d("p", { className: "reader-quiz-status", role: "alert", children: F }) : null,
          n.problem ? /* @__PURE__ */ p("p", { className: "reader-quiz-status", role: "alert", children: [
            n.problem,
            /* @__PURE__ */ d(O, { className: "reader-quiz-link", onClick: n.retry, children: "再试一次" })
          ] }) : null
        ] }),
        fe || !e ? /* @__PURE__ */ d("div", { className: "reader-quiz-foot", children: fe ?? (a ? /* @__PURE__ */ p(R, { children: [
          /* @__PURE__ */ d("span", {}),
          /* @__PURE__ */ d(O, { className: "reader-quiz-link", onClick: f, children: "取消" })
        ] }) : /* @__PURE__ */ p(R, { children: [
          /* @__PURE__ */ d("span", {}),
          /* @__PURE__ */ d(O, { variant: "primary", size: "sm", className: "reader-quiz-go", onClick: () => void Y(), children: "再试一次" })
        ] })) }) : null
      ]
    }
  );
}
export {
  ht as default
};
//# sourceMappingURL=QuizCard-w5s_X0uD.js.map

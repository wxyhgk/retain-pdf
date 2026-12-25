import { jsxs as i, Fragment as S, jsx as r } from "react/jsx-runtime";
import { useMemo as Ae, useRef as H, useState as A, useCallback as me, useEffect as Q, useLayoutEffect as xe } from "react";
import { generateQuestions as Me, BLANK as $e, selfJudged as ee, hasReference as W, blankResults as je, newRound as he, newId as pe, MAX_ROUNDS as Le, hasHint as Te, submitAnswer as fe, attemptOf as De, showAnswer as ge, tryAgain as He, judgeSelf as be, giveHint as Qe } from "@retainpdf/quiz";
import { DoneIcon as ze, SMALL_ICON as J, CloseIcon as Ne, DeleteIcon as Be, ITEM_ICON as ke, LoadingIcon as Pe } from "@retainpdf/icons";
import { Textarea as _e, Button as N, Input as Ke } from "@retainpdf/ui";
import { a as Fe, A as We } from "./ask-once-DnzRL3ZZ.js";
import { Q as x, u as Je, d as Ue, f as ve, r as Xe, g as Ge, p as Ve } from "./ReaderApp-CRZ_3FRz.js";
import { c as we, b as Ye } from "./markdown-math-B8jhIfTG.js";
async function Ze(n, a) {
  if (await we(n, a) !== null) return "";
  const s = Ye.lastReason;
  return await we("x", !1) === null ? "" : s || "有认不出的写法";
}
function qe({ port: n, jobId: a, signal: s, ...f }) {
  return Me({ ...f, mathError: Ze, ask: (h) => Fe({ port: n, jobId: a, prompt: h, signal: s }) });
}
function en(n) {
  return n.kind === "judge" ? [!0, !1].map((a) => ({ key: `${a}`, letter: a ? /* @__PURE__ */ r(ze, { ...J, "aria-hidden": !0 }) : /* @__PURE__ */ r(Ne, { ...J, "aria-hidden": !0 }), text: a ? "对" : "错", answer: a, correct: n.answer === a })) : n.options.map((a, s) => ({ key: `${s}`, letter: String.fromCharCode(65 + s), text: a.text, answer: s, correct: a.correct }));
}
function nn({ question: n, round: a, onAnswer: s }) {
  const f = a.phase === "done";
  return /* @__PURE__ */ r("div", { className: "reader-quiz-options", role: "group", "aria-label": "选一个", children: en(n).map(({ key: h, letter: v, text: b, answer: k, correct: u }) => {
    const y = !u && (a.tried.includes(k) || f && a.result === "wrong" && a.answer === k), w = f && u;
    return /* @__PURE__ */ i(
      N,
      {
        className: "reader-quiz-option",
        "data-state": w ? "right" : y ? "wrong" : void 0,
        disabled: y || a.phase !== "asking",
        onClick: () => s(k),
        children: [
          /* @__PURE__ */ r("span", { className: "reader-quiz-letter", "aria-hidden": "true", children: w ? /* @__PURE__ */ r(ze, { ...J }) : v }),
          /* @__PURE__ */ r(x, { inline: !0, body: b }),
          w || y ? /* @__PURE__ */ r("span", { className: "sr-only", children: w ? "（正确答案）" : "（不对）" }) : null
        ]
      },
      h
    );
  }) });
}
function an({ question: n, round: a, draft: s, onDraft: f, onSubmit: h }) {
  const v = a.phase === "done", b = a.phase === "asking" ? null : je(n, a.answer);
  return /* @__PURE__ */ i("form", { className: "reader-quiz-blanks", onSubmit: (k) => {
    k.preventDefault(), h();
  }, children: [
    n.blanks.map((k, u) => /* @__PURE__ */ i("label", { className: "reader-quiz-blank-row", "data-wrong": b && !b[u] ? "true" : void 0, children: [
      n.blanks.length > 1 ? /* @__PURE__ */ i("span", { children: [
        "第 ",
        u + 1,
        " 空"
      ] }) : null,
      /* @__PURE__ */ r(
        Ke,
        {
          size: "sm",
          value: s[u] ?? "",
          disabled: a.phase !== "asking",
          autoComplete: "off",
          "aria-label": `第 ${u + 1} 空`,
          "aria-invalid": b && !b[u] ? !0 : void 0,
          onChange: (y) => f(n.blanks.map((w, B) => B === u ? y.target.value : s[B] ?? ""))
        }
      ),
      v && b && !b[u] ? /* @__PURE__ */ r(x, { inline: !0, body: k.accept[0], className: "reader-quiz-accept" }) : null
    ] }, u)),
    /* @__PURE__ */ r(N, { type: "submit", hidden: !0 })
  ] });
}
function rn({ question: n }) {
  const a = n.kind === "derive" ? n.steps : n.rubric;
  return /* @__PURE__ */ i("div", { className: "reader-quiz-reference", children: [
    typeof n.answer == "string" && n.answer ? /* @__PURE__ */ r(x, { body: n.answer }) : null,
    a.length ? /* @__PURE__ */ r("ol", { children: a.map((s, f) => /* @__PURE__ */ r("li", { children: /* @__PURE__ */ r(x, { inline: !0, body: s }) }, f)) }) : null
  ] });
}
function tn({ question: n, round: a, draft: s, onDraft: f, onAnswer: h, onSubmit: v }) {
  var y;
  const b = Ae(() => {
    let w = 0;
    return n.kind === "fill" ? n.stem.replace($e, () => `<span class="reader-quiz-blank">${n.blanks.length > 1 ? w += 1 : "&nbsp;"}</span>`) : n.stem;
  }, [n]), k = ee(n), u = a.phase === "judging" || a.phase === "done";
  return /* @__PURE__ */ i(S, { children: [
    /* @__PURE__ */ r(x, { body: b, className: "reader-quiz-stem" }),
    n.kind === "choice" || n.kind === "judge" ? /* @__PURE__ */ r(nn, { question: n, round: a, onAnswer: h }) : null,
    n.kind === "fill" ? /* @__PURE__ */ r(an, { question: n, round: a, draft: s, onDraft: f, onSubmit: v }) : null,
    k ? u && !((y = s[0]) != null && y.trim()) ? null : /* @__PURE__ */ r(_e, { rows: 3, value: s[0] ?? "", disabled: u, "aria-label": "你的答案", placeholder: "写在这里，或者写在纸上", onChange: (w) => f([w.target.value]) }) : null,
    /* @__PURE__ */ i("div", { "aria-live": "polite", children: [
      k && u && W(n) ? /* @__PURE__ */ r(rn, { question: n }) : null,
      a.tip ? /* @__PURE__ */ r(x, { body: a.tip, className: "reader-quiz-note" }, "tip") : null,
      a.phase === "done" && n.explain ? /* @__PURE__ */ r(x, { body: n.explain, className: "reader-quiz-note" }, "explain") : null
    ] })
  ] });
}
const q = 296, ln = 640;
function fn({ session: n, book: a, port: s, source: f, onClose: h }) {
  var ue;
  const v = Je(), { regions: b, metadata: k, visibleMode: u, documentId: y, jobId: w, activePanel: B } = v, { material: j } = n, M = H(null), [ye, Ie] = A(n.ids), [L, Ce] = A(0), [d, ne] = A(he), [T, ae] = A([]), [I, U] = A(n.ids.length ? 0 : 1), [P, X] = A(""), G = H({ id: pe("a"), at: /* @__PURE__ */ new Date() }), re = H(null), O = H({ api: v, book: a });
  O.current = { api: v, book: a };
  const C = ye.filter((t) => a.questions.some((l) => l.id === t)), Oe = C[L] ?? (I || P ? void 0 : C[C.length - 1]), e = a.questions.find(({ id: t }) => t === Oe) ?? null, V = me(async () => {
    if (!j || !s) return;
    const t = new AbortController();
    re.current = t, U(1), X("");
    const l = new Set(j.focus);
    let c = 0;
    try {
      const { questions: o, problems: m } = await qe({
        port: s,
        jobId: O.current.api.jobId,
        documentId: O.current.api.documentId,
        material: j,
        signal: t.signal,
        known: O.current.book.questions.filter((g) => g.focus.some(($) => l.has($))),
        onRound: (g) => {
          t.signal.aborted || U(g);
        },
        onAccepted: (g) => {
          O.current.book.add(g), c += g.length, t.signal.aborted || Ie(($) => [...$, ...g.map(({ id: E }) => E)]);
        }
      });
      !t.signal.aborted && !o.length && X(`出了 ${Le} 次都没过检查，没有出成。${m[0] ? `最后一次的毛病：${m[0]}。` : ""}换一段，或在提问窗里换个模型再试。`);
    } catch (o) {
      !t.signal.aborted && !c && X(o instanceof We || o instanceof Error ? o.message : String(o));
    } finally {
      t.signal.aborted || U(0);
    }
  }, [j, s]);
  Q(() => (n.ids.length || V(), () => {
    var t;
    return (t = re.current) == null ? void 0 : t.abort();
  }), []);
  const R = (t) => {
    if (!e || t === d) return;
    ne(t);
    const l = De(e, t, G.current.id, G.current.at);
    l && a.record(l);
  }, Y = (t) => {
    Ce(t), ne(he()), ae([]), G.current = { id: pe("a"), at: /* @__PURE__ */ new Date() };
  }, te = () => {
    var t;
    e && (e.kind === "fill" ? T.filter((l) => l.trim()).length === e.blanks.length : ee(e)) && R(fe(e, d, e.kind === "fill" ? T : ((t = T[0]) == null ? void 0 : t.trim()) || null));
  }, Re = () => {
    if (!e) return;
    const t = C.length === 1;
    a.remove([e.id]), t && !I ? h() : Y(Math.min(L, Math.max(0, C.length - 2)));
  }, le = !!(e != null && e.sources.some(({ quote: t }) => t)) && (d.phase !== "asking" || d.misses > 0), { show: se, clear: _ } = f;
  Q(() => {
    e && le ? se(e, () => M.current) : _();
  }, [e == null ? void 0 : e.id, le, se, _, u]), Q(() => _, [_]);
  const [K, ie] = A(null), p = e != null && e.sources[0] ? Ue(e.sources[0], { regions: b, metadata: k, visibleMode: u }) : n.spot, ce = H(p);
  ce.current = p;
  const D = me((t) => {
    const l = ve(O.current.api), c = M.current;
    if (!l || !c) return;
    if (l.getBoundingClientRect().width < ln) {
      ie("sheet");
      return;
    }
    const m = Xe(l), g = m.bottom - m.top, $ = Math.min(c.offsetHeight, g), E = Ge(O.current.api, ce.current);
    ie((z) => {
      const Z = t && z && z !== "sheet" ? { left: z.left, top: Math.min(z.top, Math.max(m.top, m.bottom - $)) } : Ve({ room: m, page: (E == null ? void 0 : E.page) ?? null, source: (E == null ? void 0 : E.source) ?? null, width: q, height: $ });
      return z && z !== "sheet" && z.left === Z.left && z.top === Z.top && z.maxHeight === g ? z : { ...Z, maxHeight: g };
    });
  }, []), Ee = p ? `${p.pane}:${p.page}` : "";
  xe(() => D(!1), [D, Ee, B]), Q(() => {
    const t = M.current, l = ve(O.current.api);
    if (!t || !l || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => D(!0)), o = new ResizeObserver(() => D(!1));
    return c.observe(t), o.observe(l), () => {
      c.disconnect(), o.disconnect();
    };
  }, [D]), Q(() => {
    var l;
    (l = M.current) == null || l.focus({ preventScroll: !0 });
    const t = (c) => {
      var m;
      const o = c.target instanceof Element ? c.target : null;
      c.key !== "Escape" || c.defaultPrevented || o && o !== document.body && !((m = M.current) != null && m.contains(o)) || (c.stopPropagation(), h());
    };
    return document.addEventListener("keydown", t), () => document.removeEventListener("keydown", t);
  }, [h]);
  const oe = L + 1 < C.length, F = ((ue = e == null ? void 0 : e.sources[0]) == null ? void 0 : ue.page) ?? (p == null ? void 0 : p.page) ?? 0, de = (() => {
    if (!e) return null;
    const t = ee(e), l = (o, m) => /* @__PURE__ */ r(N, { className: "reader-quiz-link", onClick: m, children: o }), c = (o, m, g = !1) => /* @__PURE__ */ r(N, { variant: "primary", size: "sm", className: "reader-quiz-go", disabled: g, onClick: m, children: o });
    return d.phase === "missed" ? /* @__PURE__ */ i(S, { children: [
      l("直接看答案", () => R(ge(d))),
      c(e.kind === "fill" ? "再填一次" : "再选一次", () => R(He(d)))
    ] }) : d.phase === "judging" || t && d.phase === "asking" && !W(e) ? /* @__PURE__ */ i(S, { children: [
      l(W(e) ? "没答对" : "没做出来", () => R(be(d, !1))),
      c(W(e) ? "答对了" : "做出来了", () => R(be(d, !0)))
    ] }) : d.phase === "asking" ? /* @__PURE__ */ i(S, { children: [
      Te(e, d) ? l(d.hintLevel ? "再提示一点" : "提示", () => R(Qe(e, d))) : /* @__PURE__ */ r("span", {}),
      l("不知道", () => R(ge(d))),
      t || e.kind === "fill" ? c("对答案", te, e.kind === "fill" && T.filter((o) => o.trim()).length < e.blanks.length) : null
    ] }) : oe ? /* @__PURE__ */ i(S, { children: [
      /* @__PURE__ */ r("span", {}),
      c("下一题", () => Y(L + 1))
    ] }) : /* @__PURE__ */ i(S, { children: [
      j && !I ? l("再出几题", () => {
        Y(C.length), V();
      }) : /* @__PURE__ */ r("span", {}),
      I ? null : c("好了", h)
    ] });
  })(), Se = I > 0 && (!e || d.phase === "done" && !oe);
  return !e && !I && !P ? null : /* @__PURE__ */ i(
    "div",
    {
      ref: M,
      className: "reader-quiz-card reader-floating-surface",
      role: "dialog",
      "aria-label": n.kind === "ask" ? "考考我" : "复习",
      tabIndex: -1,
      "data-sheet": K === "sheet" ? "true" : void 0,
      style: K === "sheet" ? void 0 : K ? { ...K, width: q } : { visibility: "hidden", left: 0, top: 0, width: q },
      children: [
        /* @__PURE__ */ i("div", { className: "reader-quiz-head", children: [
          /* @__PURE__ */ r("strong", { children: n.kind === "ask" ? "考考我" : "复习" }),
          C.length > 1 && e ? /* @__PURE__ */ i("span", { children: [
            L + 1,
            " / ",
            C.length
          ] }) : null,
          /* @__PURE__ */ r("span", { className: "reader-note-spacer" }),
          F ? /* @__PURE__ */ i(N, { className: "reader-quiz-page", title: `翻到第 ${F} 页`, onClick: () => v.goToPage((p == null ? void 0 : p.page) ?? F, p == null ? void 0 : p.pane, "复习"), children: [
            "第 ",
            F,
            " 页"
          ] }) : null,
          e ? /* @__PURE__ */ r(N, { className: "reader-note-icon", "aria-label": "删掉这道题", title: "删掉这道题", onClick: Re, children: /* @__PURE__ */ r(Be, { ...ke, "aria-hidden": !0 }) }) : null,
          /* @__PURE__ */ r(N, { className: "reader-note-icon", "aria-label": "收起", title: "收起（Esc）", onClick: h, children: /* @__PURE__ */ r(Ne, { ...ke, "aria-hidden": !0 }) })
        ] }),
        /* @__PURE__ */ i("div", { className: "reader-quiz-main", children: [
          e ? /* @__PURE__ */ r(tn, { question: e, round: d, draft: T, onDraft: ae, onAnswer: (t) => R(fe(e, d, t)), onSubmit: te }, e.id) : null,
          Se ? /* @__PURE__ */ i("p", { className: "reader-quiz-status", role: "status", children: [
            /* @__PURE__ */ r(Pe, { ...J, className: "reader-quiz-spin", "aria-hidden": !0 }),
            I > 1 ? `有的题没过检查，正在重出（第 ${I} 次）` : "正在出题…"
          ] }) : null,
          P && !e ? /* @__PURE__ */ r("p", { className: "reader-quiz-status", role: "alert", children: P }) : null,
          a.problem ? /* @__PURE__ */ i("p", { className: "reader-quiz-status", role: "alert", children: [
            a.problem,
            /* @__PURE__ */ r(N, { className: "reader-quiz-link", onClick: a.retry, children: "再试一次" })
          ] }) : null
        ] }),
        de || !e ? /* @__PURE__ */ r("div", { className: "reader-quiz-foot", children: de ?? (I ? /* @__PURE__ */ i(S, { children: [
          /* @__PURE__ */ r("span", {}),
          /* @__PURE__ */ r(N, { className: "reader-quiz-link", onClick: h, children: "取消" })
        ] }) : /* @__PURE__ */ i(S, { children: [
          /* @__PURE__ */ r("span", {}),
          /* @__PURE__ */ r(N, { variant: "primary", size: "sm", className: "reader-quiz-go", onClick: () => void V(), children: "再试一次" })
        ] })) }) : null
      ]
    }
  );
}
export {
  fn as default
};
//# sourceMappingURL=QuizCard-7MpxD-ps.js.map

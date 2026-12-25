import { jsxs as c, Fragment as N, jsx as s } from "react/jsx-runtime";
import { useRef as q, useState as y, useCallback as ae, useEffect as A, useLayoutEffect as Ie } from "react";
import { generateQuestions as Ee, newRound as se, newId as ie, MAX_ROUNDS as Oe, selfJudged as le, hasReference as F, hasHint as Re, submitAnswer as oe, attemptOf as xe, showAnswer as ce, tryAgain as Se, judgeSelf as de, giveHint as qe } from "@retainpdf/quiz";
import { DeleteIcon as Ae, ITEM_ICON as ue, CloseIcon as Me, LoadingIcon as Ce, SMALL_ICON as Le } from "@retainpdf/icons";
import { Button as w } from "@retainpdf/ui";
import { a as je, A as De } from "./ask-once-DnzRL3ZZ.js";
import { u as He, d as Te, f as me, r as $e, g as Pe, p as Qe } from "./ReaderApp-D-Z4ykJQ.js";
import { c as fe, b as Be } from "./markdown-math-B8jhIfTG.js";
import { a as _e } from "./QuizQuestion-B9xgtpbW.js";
async function Fe(m, d) {
  if (await fe(m, d) !== null) return "";
  const z = Be.lastReason;
  return await fe("x", !1) === null ? "" : z || "有认不出的写法";
}
function Ke({ port: m, jobId: d, signal: z, ...H }) {
  return Ee({ ...H, mathError: Fe, ask: (p) => je({ port: m, jobId: d, prompt: p, signal: z }) });
}
const K = 296, We = 640;
function an({ session: m, book: d, port: z, source: H, onClose: p }) {
  var re;
  const M = He(), { regions: he, metadata: ge, visibleMode: W, documentId: Je, jobId: Ue, activePanel: pe } = M, { material: O } = m, I = q(null), [ve, be] = y(m.ids), [R, ke] = y(0), [i, J] = y(se), [x, U] = y([]), [h, T] = y(m.ids.length ? 0 : 1), [C, $] = y(""), P = q({ id: ie("a"), at: /* @__PURE__ */ new Date() }), X = q(null), v = q({ api: M, book: d });
  v.current = { api: M, book: d };
  const g = ve.filter((n) => d.questions.some((t) => t.id === n)), we = g[R] ?? (h || C ? void 0 : g[g.length - 1]), e = d.questions.find(({ id: n }) => n === we) ?? null, Q = ae(async () => {
    if (!O || !z) return;
    const n = new AbortController();
    X.current = n, T(1), $("");
    const t = new Set(O.focus);
    let r = 0;
    try {
      const { questions: a, problems: l } = await Ke({
        port: z,
        jobId: v.current.api.jobId,
        documentId: v.current.api.documentId,
        material: O,
        signal: n.signal,
        known: v.current.book.questions.filter((u) => u.focus.some((E) => t.has(E))),
        onRound: (u) => {
          n.signal.aborted || T(u);
        },
        onAccepted: (u) => {
          v.current.book.add(u), r += u.length, n.signal.aborted || be((E) => [...E, ...u.map(({ id: k }) => k)]);
        }
      });
      !n.signal.aborted && !a.length && $(`出了 ${Oe} 次都没过检查，没有出成。${l[0] ? `最后一次的毛病：${l[0]}。` : ""}换一段，或在提问窗里换个模型再试。`);
    } catch (a) {
      !n.signal.aborted && !r && $(a instanceof De || a instanceof Error ? a.message : String(a));
    } finally {
      n.signal.aborted || T(0);
    }
  }, [O, z]);
  A(() => (m.ids.length || Q(), () => {
    var n;
    return (n = X.current) == null ? void 0 : n.abort();
  }), []);
  const b = (n) => {
    if (!e || n === i) return;
    J(n);
    const t = xe(e, n, P.current.id, P.current.at);
    t && d.record(t);
  }, B = (n) => {
    ke(n), J(se()), U([]), P.current = { id: ie("a"), at: /* @__PURE__ */ new Date() };
  }, G = () => {
    var n;
    e && (e.kind === "fill" ? x.filter((t) => t.trim()).length === e.blanks.length : le(e)) && b(oe(e, i, e.kind === "fill" ? x : ((n = x[0]) == null ? void 0 : n.trim()) || null));
  }, ze = () => {
    if (!e) return;
    const n = g.length === 1;
    d.remove([e.id]), n && !h ? p() : B(Math.min(R, Math.max(0, g.length - 2)));
  }, V = !!(e != null && e.sources.some(({ quote: n }) => n)) && (i.phase !== "asking" || i.misses > 0), { show: Y, clear: L } = H;
  A(() => {
    e && V ? Y(e, () => I.current) : L();
  }, [e == null ? void 0 : e.id, V, Y, L, W]), A(() => L, [L]);
  const [j, Z] = y(null), o = e != null && e.sources[0] ? Te(e.sources[0], { regions: he, metadata: ge, visibleMode: W }) : m.spot, ee = q(o);
  ee.current = o;
  const S = ae((n) => {
    const t = me(v.current.api), r = I.current;
    if (!t || !r) return;
    if (t.getBoundingClientRect().width < We) {
      Z("sheet");
      return;
    }
    const l = $e(t), u = l.bottom - l.top, E = Math.min(r.offsetHeight, u), k = Pe(v.current.api, ee.current);
    Z((f) => {
      const _ = n && f && f !== "sheet" ? { left: f.left, top: Math.min(f.top, Math.max(l.top, l.bottom - E)) } : Qe({ room: l, page: (k == null ? void 0 : k.page) ?? null, source: (k == null ? void 0 : k.source) ?? null, width: K, height: E });
      return f && f !== "sheet" && f.left === _.left && f.top === _.top && f.maxHeight === u ? f : { ..._, maxHeight: u };
    });
  }, []), Ne = o ? `${o.pane}:${o.page}` : "";
  Ie(() => S(!1), [S, Ne, pe]), A(() => {
    const n = I.current, t = me(v.current.api);
    if (!n || !t || typeof ResizeObserver > "u") return;
    const r = new ResizeObserver(() => S(!0)), a = new ResizeObserver(() => S(!1));
    return r.observe(n), a.observe(t), () => {
      r.disconnect(), a.disconnect();
    };
  }, [S]), A(() => {
    var t;
    (t = I.current) == null || t.focus({ preventScroll: !0 });
    const n = (r) => {
      var l;
      const a = r.target instanceof Element ? r.target : null;
      r.key !== "Escape" || r.defaultPrevented || a && a !== document.body && !((l = I.current) != null && l.contains(a)) || (r.stopPropagation(), p());
    };
    return document.addEventListener("keydown", n), () => document.removeEventListener("keydown", n);
  }, [p]);
  const ne = R + 1 < g.length, D = ((re = e == null ? void 0 : e.sources[0]) == null ? void 0 : re.page) ?? (o == null ? void 0 : o.page) ?? 0, te = (() => {
    if (!e) return null;
    const n = le(e), t = (a, l) => /* @__PURE__ */ s(w, { className: "reader-quiz-link", onClick: l, children: a }), r = (a, l, u = !1) => /* @__PURE__ */ s(w, { variant: "primary", size: "sm", className: "reader-quiz-go", disabled: u, onClick: l, children: a });
    return i.phase === "missed" ? /* @__PURE__ */ c(N, { children: [
      t("直接看答案", () => b(ce(i))),
      r(e.kind === "fill" ? "再填一次" : "再选一次", () => b(Se(i)))
    ] }) : i.phase === "judging" || n && i.phase === "asking" && !F(e) ? /* @__PURE__ */ c(N, { children: [
      t(F(e) ? "没答对" : "没做出来", () => b(de(i, !1))),
      r(F(e) ? "答对了" : "做出来了", () => b(de(i, !0)))
    ] }) : i.phase === "asking" ? /* @__PURE__ */ c(N, { children: [
      Re(e, i) ? t(i.hintLevel ? "再提示一点" : "提示", () => b(qe(e, i))) : /* @__PURE__ */ s("span", {}),
      t("不知道", () => b(ce(i))),
      n || e.kind === "fill" ? r("对答案", G, e.kind === "fill" && x.filter((a) => a.trim()).length < e.blanks.length) : null
    ] }) : ne ? /* @__PURE__ */ c(N, { children: [
      /* @__PURE__ */ s("span", {}),
      r("下一题", () => B(R + 1))
    ] }) : /* @__PURE__ */ c(N, { children: [
      O && !h ? t("再出几题", () => {
        B(g.length), Q();
      }) : /* @__PURE__ */ s("span", {}),
      h ? null : r("好了", p)
    ] });
  })(), ye = h > 0 && (!e || i.phase === "done" && !ne);
  return !e && !h && !C ? null : /* @__PURE__ */ c(
    "div",
    {
      ref: I,
      className: "reader-quiz-card reader-floating-surface",
      role: "dialog",
      "aria-label": m.kind === "ask" ? "考考我" : "复习",
      tabIndex: -1,
      "data-sheet": j === "sheet" ? "true" : void 0,
      style: j === "sheet" ? void 0 : j ? { ...j, width: K } : { visibility: "hidden", left: 0, top: 0, width: K },
      children: [
        /* @__PURE__ */ c("div", { className: "reader-quiz-head", children: [
          /* @__PURE__ */ s("strong", { children: m.kind === "ask" ? "考考我" : "复习" }),
          g.length > 1 && e ? /* @__PURE__ */ c("span", { children: [
            R + 1,
            " / ",
            g.length
          ] }) : null,
          /* @__PURE__ */ s("span", { className: "reader-note-spacer" }),
          D ? /* @__PURE__ */ c(w, { className: "reader-quiz-page", title: `翻到第 ${D} 页`, onClick: () => M.goToPage((o == null ? void 0 : o.page) ?? D, o == null ? void 0 : o.pane, "复习"), children: [
            "第 ",
            D,
            " 页"
          ] }) : null,
          e ? /* @__PURE__ */ s(w, { className: "reader-note-icon", "aria-label": "删掉这道题", title: "删掉这道题", onClick: ze, children: /* @__PURE__ */ s(Ae, { ...ue, "aria-hidden": !0 }) }) : null,
          /* @__PURE__ */ s(w, { className: "reader-note-icon", "aria-label": "收起", title: "收起（Esc）", onClick: p, children: /* @__PURE__ */ s(Me, { ...ue, "aria-hidden": !0 }) })
        ] }),
        /* @__PURE__ */ c("div", { className: "reader-quiz-main", children: [
          e ? /* @__PURE__ */ s(_e, { question: e, round: i, draft: x, onDraft: U, onAnswer: (n) => b(oe(e, i, n)), onSubmit: G }, e.id) : null,
          ye ? /* @__PURE__ */ c("p", { className: "reader-quiz-status", role: "status", children: [
            /* @__PURE__ */ s(Ce, { ...Le, className: "reader-quiz-spin", "aria-hidden": !0 }),
            h > 1 ? `有的题没过检查，正在重出（第 ${h} 次）` : "正在出题…"
          ] }) : null,
          C && !e ? /* @__PURE__ */ s("p", { className: "reader-quiz-status", role: "alert", children: C }) : null,
          d.problem ? /* @__PURE__ */ c("p", { className: "reader-quiz-status", role: "alert", children: [
            d.problem,
            /* @__PURE__ */ s(w, { className: "reader-quiz-link", onClick: d.retry, children: "再试一次" })
          ] }) : null
        ] }),
        te || !e ? /* @__PURE__ */ s("div", { className: "reader-quiz-foot", children: te ?? (h ? /* @__PURE__ */ c(N, { children: [
          /* @__PURE__ */ s("span", {}),
          /* @__PURE__ */ s(w, { className: "reader-quiz-link", onClick: p, children: "取消" })
        ] }) : /* @__PURE__ */ c(N, { children: [
          /* @__PURE__ */ s("span", {}),
          /* @__PURE__ */ s(w, { variant: "primary", size: "sm", className: "reader-quiz-go", onClick: () => void Q(), children: "再试一次" })
        ] })) }) : null
      ]
    }
  );
}
export {
  an as default
};
//# sourceMappingURL=QuizCard-qBhE7-mu.js.map

import { jsxs as s, Fragment as y, jsx as i } from "react/jsx-runtime";
import { useState as C, useEffect as D, useMemo as q } from "react";
import { findExercises as P, exercisesNear as Q, exerciseQuestion as S } from "@retainpdf/quiz";
import { reviewPlan as _, dueLabel as B } from "@retainpdf/quiz/schedule";
import { DeleteIcon as $, ITEM_ICON as j } from "@retainpdf/icons";
import { Button as f } from "@retainpdf/ui";
import { u as M, e as H, s as W, b } from "./ReaderApp-CDQohrio.js";
import { Q as F } from "./QuizQuestion-xTlQDXGf.js";
const K = 5, U = 3, Y = 6e4, G = (e) => e.stem.split(/\n\s*\n/)[0].replace(/_{3,}/g, "＿＿");
function J({ question: e, misses: r, days: c }, a) {
  var l;
  return a ? r ? `错过 ${r} 次` : e.origin === "book" ? "习题" : e.kind === "short" || e.kind === "derive" ? "自己写" : `第 ${((l = e.sources[0]) == null ? void 0 : l.page) ?? 0} 页` : B(c);
}
function k({ items: e, shown: r, today: c, onOpen: a, onRemove: l }) {
  const [d, p] = C(!1), g = e.length - r;
  return /* @__PURE__ */ s(y, { children: [
    /* @__PURE__ */ i("ul", { className: "reader-quiz-rows", children: (d ? e : e.slice(0, r)).map((m) => /* @__PURE__ */ s("li", { className: "reader-quiz-row", children: [
      /* @__PURE__ */ s(f, { className: "reader-quiz-row-open", onClick: () => a(m.question.id), children: [
        /* @__PURE__ */ i(F, { inline: !0, body: G(m.question) }),
        /* @__PURE__ */ i("span", { className: "reader-quiz-row-note", children: J(m, c) })
      ] }),
      /* @__PURE__ */ i(f, { className: "reader-note-icon reader-quiz-row-remove", "aria-label": "删掉这道题", title: "删掉这道题", onClick: () => l(m.question.id), children: /* @__PURE__ */ i($, { ...j, "aria-hidden": !0 }) })
    ] }, m.question.id)) }),
    g > 0 ? /* @__PURE__ */ i(f, { className: "reader-quiz-link reader-quiz-more", onClick: () => p(!d), children: d ? "收起" : `还有 ${g} 题` }) : null
  ] });
}
function V() {
  const { currentPage: e, shellEl: r, resetKey: c } = M(), [a, l] = C(e);
  return D(() => {
    l(e());
    let d = 0;
    const p = () => {
      clearTimeout(d), d = window.setTimeout(() => l(e()), 400);
    };
    return r == null || r.addEventListener("scroll", p, { passive: !0 }), () => {
      clearTimeout(d), r == null || r.removeEventListener("scroll", p);
    };
  }, [e, r, c]), a;
}
function ae({ book: e, onStart: r, onTaken: c }) {
  const { regions: a, bookmarks: l, documentId: d, visibleMode: p } = M(), g = V(), [m, E] = C(() => /* @__PURE__ */ new Date());
  D(() => {
    const n = setInterval(() => E((u) => (/* @__PURE__ */ new Date()).getDate() === u.getDate() ? u : /* @__PURE__ */ new Date()), Y);
    return () => clearInterval(n);
  }, []);
  const { today: v, later: N } = q(() => _(e.questions, e.attempts, m), [e.questions, e.attempts, m]), R = q(() => P(H(a)), [a]), h = q(() => Q(R, W(l, a, g), g), [R, l, a, g]), o = q(() => {
    if (!h) return null;
    const n = new Set(h.exercises.map((t) => t.refs[0])), u = e.questions.filter((t) => t.origin === "book" && n.has(t.focus[0])), O = new Set(u.map((t) => t.focus[0]));
    return { title: h.title, total: h.exercises.length, added: u, missing: h.exercises.filter((t) => !O.has(t.refs[0])) };
  }, [h, e.questions]), A = () => {
    if (!o) return;
    const n = new Map(a.map((t) => [t.itemId, t])), u = p === "source" ? "source" : "translated", O = Date.now();
    e.add(o.missing.flatMap((t, L) => S(t, {
      documentId: d,
      pane: u,
      now: new Date(O + L),
      textOf: (I) => {
        const w = n.get(I);
        return w ? b(w, u) : "";
      },
      pageOf: (I) => {
        const w = n.get(I);
        return w ? (u === "translated" ? w.translated : w.source).page : t.page;
      }
    }) ?? []));
  }, z = !!(e.questions.length || o);
  if (D(() => (c(z), () => c(!1)), [z, c]), !z) return null;
  const x = v.map(({ question: n }) => n.id), T = (n) => e.remove([n]);
  return /* @__PURE__ */ s("section", { className: "reader-quiz-review", "aria-label": "复习", children: [
    v.length ? /* @__PURE__ */ s(y, { children: [
      /* @__PURE__ */ s("div", { className: "reader-quiz-review-head", children: [
        /* @__PURE__ */ i("strong", { children: "今天复习" }),
        /* @__PURE__ */ s("span", { children: [
          v.length,
          " 题"
        ] }),
        /* @__PURE__ */ i(f, { variant: "primary", size: "sm", className: "reader-quiz-go", onClick: () => r(x), children: "开始" })
      ] }),
      /* @__PURE__ */ i(k, { today: !0, items: v, shown: K, onOpen: (n) => r(x.slice(x.indexOf(n))), onRemove: T })
    ] }) : null,
    N.length ? /* @__PURE__ */ s(y, { children: [
      /* @__PURE__ */ s("div", { className: "reader-quiz-review-head", children: [
        /* @__PURE__ */ i("strong", { children: "以后再看" }),
        /* @__PURE__ */ s("span", { children: [
          N.length,
          " 题"
        ] })
      ] }),
      /* @__PURE__ */ i(k, { today: !1, items: N, shown: U, onOpen: (n) => r([n]), onRemove: T })
    ] }) : null,
    o ? /* @__PURE__ */ s("div", { className: "reader-quiz-offer", children: [
      /* @__PURE__ */ i("span", { title: o.title, children: o.title }),
      o.missing.length ? /* @__PURE__ */ s(f, { className: "reader-quiz-link", onClick: A, children: [
        "加上这里的 ",
        o.missing.length,
        " 道习题"
      ] }) : /* @__PURE__ */ s(f, { className: "reader-quiz-link", title: "连同做过的记录一起拿掉，能撤销", onClick: () => e.remove(o.added.map(({ id: n }) => n)), children: [
        "拿掉这里的 ",
        o.added.length,
        " 道习题"
      ] })
    ] }) : null,
    e.problem ? /* @__PURE__ */ s("p", { className: "reader-quiz-status", role: "alert", children: [
      e.problem,
      /* @__PURE__ */ i(f, { className: "reader-quiz-link", onClick: e.retry, children: "再试一次" })
    ] }) : null
  ] });
}
export {
  ae as default
};
//# sourceMappingURL=QuizReview-DR_nY_U0.js.map

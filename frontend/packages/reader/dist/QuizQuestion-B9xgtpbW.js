import { jsxs as o, Fragment as k, jsx as r } from "react/jsx-runtime";
import { useMemo as w, useRef as z } from "react";
import { BLANK as N, selfJudged as y, hasReference as v, blankResults as C } from "@retainpdf/quiz";
import { DoneIcon as f, SMALL_ICON as u, CloseIcon as j } from "@retainpdf/icons";
import { Textarea as $, Button as g, Input as B } from "@retainpdf/ui";
import { c as I } from "./ReaderApp-D-Z4ykJQ.js";
function p({ body: e, inline: a = !1, className: l = "" }) {
  const s = z(null);
  return I(s, e, { inline: a }), /* @__PURE__ */ r("div", { ref: s, className: `reader-quiz-text ${l}`.trim() });
}
function Q(e) {
  return e.kind === "judge" ? [!0, !1].map((a) => ({ key: `${a}`, letter: a ? /* @__PURE__ */ r(f, { ...u, "aria-hidden": !0 }) : /* @__PURE__ */ r(j, { ...u, "aria-hidden": !0 }), text: a ? "对" : "错", answer: a, correct: e.answer === a })) : e.options.map((a, l) => ({ key: `${l}`, letter: String.fromCharCode(65 + l), text: a.text, answer: l, correct: a.correct }));
}
function R({ question: e, round: a, onAnswer: l }) {
  const s = a.phase === "done";
  return /* @__PURE__ */ r("div", { className: "reader-quiz-options", role: "group", "aria-label": "选一个", children: Q(e).map(({ key: m, letter: h, text: t, answer: i, correct: n }) => {
    const d = !n && (a.tried.includes(i) || s && a.result === "wrong" && a.answer === i), c = s && n;
    return /* @__PURE__ */ o(
      g,
      {
        className: "reader-quiz-option",
        "data-state": c ? "right" : d ? "wrong" : void 0,
        disabled: d || a.phase !== "asking",
        onClick: () => l(i),
        children: [
          /* @__PURE__ */ r("span", { className: "reader-quiz-letter", "aria-hidden": "true", children: c ? /* @__PURE__ */ r(f, { ...u }) : h }),
          /* @__PURE__ */ r(p, { inline: !0, body: t }),
          c || d ? /* @__PURE__ */ r("span", { className: "sr-only", children: c ? "（正确答案）" : "（不对）" }) : null
        ]
      },
      m
    );
  }) });
}
function x({ question: e, round: a, draft: l, onDraft: s, onSubmit: m }) {
  const h = a.phase === "done", t = a.phase === "asking" ? null : C(e, a.answer);
  return /* @__PURE__ */ o("form", { className: "reader-quiz-blanks", onSubmit: (i) => {
    i.preventDefault(), m();
  }, children: [
    e.blanks.map((i, n) => /* @__PURE__ */ o("label", { className: "reader-quiz-blank-row", "data-wrong": t && !t[n] ? "true" : void 0, children: [
      e.blanks.length > 1 ? /* @__PURE__ */ o("span", { children: [
        "第 ",
        n + 1,
        " 空"
      ] }) : null,
      /* @__PURE__ */ r(
        B,
        {
          size: "sm",
          value: l[n] ?? "",
          disabled: a.phase !== "asking",
          autoComplete: "off",
          "aria-label": `第 ${n + 1} 空`,
          "aria-invalid": t && !t[n] ? !0 : void 0,
          onChange: (d) => s(e.blanks.map((c, b) => b === n ? d.target.value : l[b] ?? ""))
        }
      ),
      h && t && !t[n] ? /* @__PURE__ */ r(p, { inline: !0, body: i.accept[0], className: "reader-quiz-accept" }) : null
    ] }, n)),
    /* @__PURE__ */ r(g, { type: "submit", hidden: !0 })
  ] });
}
function L({ question: e }) {
  const a = e.kind === "derive" ? e.steps : e.rubric;
  return /* @__PURE__ */ o("div", { className: "reader-quiz-reference", children: [
    typeof e.answer == "string" && e.answer ? /* @__PURE__ */ r(p, { body: e.answer }) : null,
    a.length ? /* @__PURE__ */ r("ol", { children: a.map((l, s) => /* @__PURE__ */ r("li", { children: /* @__PURE__ */ r(p, { inline: !0, body: l }) }, s)) }) : null
  ] });
}
function D({ question: e, round: a, draft: l, onDraft: s, onAnswer: m, onSubmit: h }) {
  var d;
  const t = w(() => {
    let c = 0;
    return e.kind === "fill" ? e.stem.replace(N, () => `<span class="reader-quiz-blank">${e.blanks.length > 1 ? c += 1 : "&nbsp;"}</span>`) : e.stem;
  }, [e]), i = y(e), n = a.phase === "judging" || a.phase === "done";
  return /* @__PURE__ */ o(k, { children: [
    /* @__PURE__ */ r(p, { body: t, className: "reader-quiz-stem" }),
    e.kind === "choice" || e.kind === "judge" ? /* @__PURE__ */ r(R, { question: e, round: a, onAnswer: m }) : null,
    e.kind === "fill" ? /* @__PURE__ */ r(x, { question: e, round: a, draft: l, onDraft: s, onSubmit: h }) : null,
    i ? n && !((d = l[0]) != null && d.trim()) ? null : /* @__PURE__ */ r($, { rows: 3, value: l[0] ?? "", disabled: n, "aria-label": "你的答案", placeholder: "写在这里，或者写在纸上", onChange: (c) => s([c.target.value]) }) : null,
    /* @__PURE__ */ o("div", { "aria-live": "polite", children: [
      i && n && v(e) ? /* @__PURE__ */ r(L, { question: e }) : null,
      a.tip ? /* @__PURE__ */ r(p, { body: a.tip, className: "reader-quiz-note" }, "tip") : null,
      a.phase === "done" && e.explain ? /* @__PURE__ */ r(p, { body: e.explain, className: "reader-quiz-note" }, "explain") : null
    ] })
  ] });
}
export {
  p as Q,
  D as a
};
//# sourceMappingURL=QuizQuestion-B9xgtpbW.js.map

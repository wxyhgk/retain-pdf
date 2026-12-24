import { jsxs as k, jsx as a } from "react/jsx-runtime";
import { useState as N, useRef as R, useEffect as B, memo as ne, useMemo as U, useCallback as z } from "react";
import { Textarea as Q, Button as w, Input as oe } from "@retainpdf/ui";
import { R as re } from "./ReaderPanelShell-BtjqCMQJ.js";
import { i as G, f as ie, N as se, g as le, u as J, h as ce, j as de, k as V } from "./ReaderApp-C999hyMv.js";
import { MessageSquareText as ue, PenLine as me, Copy as _, Trash2 as he, TextQuote as pe, Check as fe, Download as ge } from "lucide-react";
async function H(o) {
  var i, r;
  try {
    if ((r = (i = globalThis.navigator) == null ? void 0 : i.clipboard) != null && r.writeText)
      return await globalThis.navigator.clipboard.writeText(o), !0;
  } catch {
  }
  const e = document.createElement("textarea");
  e.value = o, e.style.cssText = "position:fixed;top:0;left:-9999px", document.body.append(e), e.select();
  try {
    return document.execCommand("copy");
  } catch {
    return !1;
  } finally {
    e.remove();
  }
}
function ke({ text: o, onText: e, currentPage: i, onSave: r }) {
  const [d, u] = N(0), [m, l] = N(!1), [h, s] = N(""), c = d > 0, t = async () => {
    if (!(!o.trim() || m)) {
      l(!0), s("");
      try {
        await r(d || i() || 1, o.trim()), e(""), u(0);
      } catch (n) {
        s(n instanceof Error ? n.message : String(n));
      } finally {
        l(!1);
      }
    }
  };
  return /* @__PURE__ */ k("form", { className: "reader-annotation-composer", "data-open": c ? "true" : void 0, onSubmit: (n) => {
    n.preventDefault(), t();
  }, children: [
    /* @__PURE__ */ a(
      Q,
      {
        rows: c ? 3 : 1,
        value: o,
        placeholder: "给这一页记一笔…",
        "aria-label": "给这一页记一笔",
        onFocus: () => u((n) => n || i() || 1),
        onBlur: () => {
          o.trim() || u(0);
        },
        onChange: (n) => e(n.target.value),
        onKeyDown: (n) => {
          G(n.nativeEvent) || (n.key === "Enter" && (n.metaKey || n.ctrlKey) ? (n.preventDefault(), t()) : n.key === "Escape" && (n.stopPropagation(), n.currentTarget.blur()));
        }
      }
    ),
    c ? /* @__PURE__ */ k("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ a("span", { children: h ? `没存成：${h}` : `第 ${d} 页` }),
      /* @__PURE__ */ a(w, { type: "submit", variant: "primary", size: "sm", pending: m, disabled: !o.trim(), children: "记下" })
    ] }) : null
  ] });
}
function be({ entry: o, onSave: e, onDone: i }) {
  const [r, d] = N(o.body), [u, m] = N(""), l = R({ text: r, entry: o, onSave: e });
  l.current = { text: r, entry: o, onSave: e };
  const h = R(!1), s = R(!1), c = async (t) => {
    if (!h.current) {
      h.current = !0, m("");
      try {
        await l.current.onSave(l.current.entry, l.current.text), t && (s.current = !0, i(o.key));
      } catch (n) {
        m(n instanceof Error ? n.message : String(n));
      } finally {
        h.current = !1;
      }
    }
  };
  return B(() => () => {
    !s.current && !h.current && l.current.onSave(l.current.entry, l.current.text).catch(() => {
    });
  }, []), /* @__PURE__ */ k("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ a(
      Q,
      {
        autoFocus: !0,
        onFocus: (t) => t.currentTarget.setSelectionRange(r.length, r.length),
        rows: 3,
        value: r,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": o.highlight ? "批注" : "笔记",
        onChange: (t) => d(t.target.value),
        onBlur: () => void c(document.hasFocus()),
        onKeyDown: (t) => {
          G(t.nativeEvent) || (t.key === "Escape" || t.key === "Enter" && (t.metaKey || t.ctrlKey)) && (t.preventDefault(), t.stopPropagation(), c(!0));
        }
      }
    ),
    u ? /* @__PURE__ */ k("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      u
    ] }) : null
  ] });
}
const D = { size: 14, strokeWidth: 1.75 };
function ve({ body: o, onCite: e }) {
  const i = R(null), [r, d] = N(() => typeof IntersectionObserver > "u");
  return B(() => {
    if (r || !i.current) return;
    const u = new IntersectionObserver((m) => {
      m.some((l) => l.isIntersecting) && d(!0);
    }, { rootMargin: "200px" });
    return u.observe(i.current), () => u.disconnect();
  }, [r]), /* @__PURE__ */ a("div", { ref: i, children: r ? /* @__PURE__ */ a(se, { body: o, onCite: e }) : /* @__PURE__ */ a("div", { className: "reader-note-body", children: o }) });
}
const ye = ne(function({ entry: e, versionId: i, active: r, editing: d, canWrite: u, setEditing: m, onSave: l, onRemove: h, onJump: s, bridge: c }) {
  var A, M, E;
  const [t, n] = N(!1);
  B(() => {
    if (!t) return;
    const b = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(b);
  }, [t]);
  const p = ((A = e.highlight) == null ? void 0 : A.versionId) ?? ((M = e.note) == null ? void 0 : M.anchor.translationVersion) ?? null, C = [e.pane === "translated" ? p && i && p !== i ? "另一版译文" : "译文" : "", e.favorite ? "收藏" : ""].filter(Boolean).join(" · "), T = u && !e.favorite, I = () => {
    T && m(e.key);
  }, $ = (E = e.note) != null && E.source && c.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ k("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": r ? "true" : void 0, children: [
    e.quote ? /* @__PURE__ */ a(w, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => s(e), children: /* @__PURE__ */ a("span", { children: e.quote }) }) : null,
    d ? /* @__PURE__ */ a(be, { entry: e, onSave: l, onDone: (b) => m((g) => g === b ? null : g) }) : e.body ? /* @__PURE__ */ a(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (b) => {
          var g, x;
          b.target.closest("a, sup.reader-note-cite") || !((x = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) != null && x.isCollapsed) || I();
        },
        children: /* @__PURE__ */ a(ve, { body: e.body, onCite: (b) => {
          var g, x;
          return (x = (g = c.current).openCitation) == null ? void 0 : x.call(g, b);
        } })
      }
    ) : null,
    d ? null : /* @__PURE__ */ k("div", { className: "reader-annotation-foot", children: [
      C ? /* @__PURE__ */ a("span", { className: "reader-annotation-pane", children: C }) : null,
      /* @__PURE__ */ k("span", { className: "reader-annotation-actions", children: [
        $ ? /* @__PURE__ */ a(w, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var b, g;
          return (g = (b = c.current).backToConversation) == null ? void 0 : g.call(b, $);
        }, children: /* @__PURE__ */ a(ue, { ...D, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ a(w, { className: "reader-note-icon", disabled: !T, "aria-label": e.body ? "改" : "写批注", title: T ? e.body ? "改" : "写批注" : "这里只能看，写不了批注", onClick: I, children: /* @__PURE__ */ a(me, { ...D, "aria-hidden": !0 }) }),
        /* @__PURE__ */ a(w, { className: "reader-note-icon", "aria-label": "复制", title: t ? "已复制" : "复制", onClick: () => void H(ie(e)).then(n), children: /* @__PURE__ */ a(_, { ...D, "aria-hidden": !0 }) }),
        /* @__PURE__ */ a(w, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => h(e), children: /* @__PURE__ */ a(he, { ...D, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function we({ annotations: o, focus: e, editing: i, currentPage: r, onJumpPage: d, ...u }) {
  const m = R(null), l = U(() => le(o), [o]), h = R(l);
  B(() => {
    var p, v, C;
    const t = r(), n = h.current.find((T) => T.page >= t);
    n && n !== h.current[0] && ((C = (v = (p = m.current) == null ? void 0 : p.querySelector(`[data-annotation-page="${n.page}"]`)) == null ? void 0 : v.scrollIntoView) == null || C.call(v, { block: "start" }));
  }, []);
  const s = (e == null ? void 0 : e.from) === "page" ? e : null, c = !!(s && o.some((t) => t.key === s.key));
  return B(() => {
    var t, n, p;
    !s || !c || (p = (n = [...((t = m.current) == null ? void 0 : t.querySelectorAll("[data-annotation]")) ?? []].find((v) => v.getAttribute("data-annotation") === s.key)) == null ? void 0 : n.scrollIntoView) == null || p.call(n, { block: "nearest" });
  }, [s == null ? void 0 : s.serial, c]), /* @__PURE__ */ a("ol", { className: "reader-annotation-list", ref: m, children: l.map(({ page: t, items: n }) => /* @__PURE__ */ k("li", { "data-annotation-page": t, children: [
    /* @__PURE__ */ k(w, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${t} 页`, onClick: () => d(t), children: [
      "第 ",
      t,
      " 页"
    ] }),
    /* @__PURE__ */ a("ul", { children: n.map((p) => /* @__PURE__ */ a(ye, { entry: p, active: (e == null ? void 0 : e.key) === p.key, editing: i === p.key, ...u }, p.key)) })
  ] }, t)) });
}
const X = 10;
function Ne({ total: o, query: e, onQuery: i, filter: r, onFilter: d, copied: u, onCopy: m, onDownload: l }) {
  const h = o > X, s = o ? "" : "：还没有批注";
  return /* @__PURE__ */ k("div", { className: "reader-annotation-toolbar", children: [
    h ? /* @__PURE__ */ a(oe, { type: "search", size: "sm", value: e, placeholder: `在 ${o} 条里找`, "aria-label": "搜批注", onChange: (c) => i(c.target.value) }) : /* @__PURE__ */ a("span", { className: "reader-annotation-total", children: o ? `${o} 条` : "" }),
    h ? /* @__PURE__ */ a(w, { className: "reader-note-icon", "aria-label": "只看写了字的", title: r === "written" ? "全部都看" : "只看写了字的", "aria-pressed": r === "written", onClick: () => d(r === "written" ? "all" : "written"), children: /* @__PURE__ */ a(pe, { size: 15, strokeWidth: 1.75, "aria-hidden": !0 }) }) : null,
    /* @__PURE__ */ a(w, { className: "reader-note-icon", disabled: !o, "aria-label": "复制全部", title: u ? "已复制" : `复制全部（Markdown）${s}`, onClick: m, children: u ? /* @__PURE__ */ a(fe, { size: 15, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ a(_, { size: 15, strokeWidth: 1.75, "aria-hidden": !0 }) }),
    /* @__PURE__ */ a(w, { className: "reader-note-icon", disabled: !o, "aria-label": "下载", title: `下载成 Markdown 文件${s}`, onClick: l, children: /* @__PURE__ */ a(ge, { size: 15, strokeWidth: 1.75, "aria-hidden": !0 }) })
  ] });
}
const Ce = "(max-width: 899px)";
function Te(o, e) {
  const i = URL.createObjectURL(new Blob([o], { type: "text/markdown;charset=utf-8" })), r = document.createElement("a");
  r.href = i, r.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`, r.click(), setTimeout(() => URL.revokeObjectURL(i), 1e3);
}
function $e(o) {
  const { documentId: e } = J();
  return /* @__PURE__ */ a(xe, { ...o }, e);
}
function xe({ open: o, onClose: e }) {
  const { title: i, versionId: r, visibleMode: d, setWorkspace: u, goToPage: m, currentPage: l } = J(), { canWrite: h, highlights: s, notes: c, annotations: t, focus: n, point: p, editing: v, setEditing: C, saveBody: T, remove: I, bridge: $ } = ce(), [A, M] = N(""), [E, b] = N("all"), [g, x] = N(""), [F, O] = N(!1);
  B(() => {
    if (!F) return;
    const f = setTimeout(() => O(!1), 1200);
    return () => clearTimeout(f);
  }, [F]);
  const q = t.length > X, P = U(() => {
    if (!q) return t;
    const f = new Set(de(t, E, A));
    return t.filter((y) => f.has(y) || y.key === v);
  }, [t, q, E, A, v]), j = z((f, y) => {
    var S;
    y && d !== "compare" && d !== y && u(y), m(f, y, "批注"), (S = globalThis.matchMedia) != null && S.call(globalThis, Ce).matches && e();
  }, [d, u, m, e]), Y = z((f) => {
    j(f.page, f.pane), p(f.key, "list");
  }, [j, p]), Z = z((f) => void I(f).catch(() => {
  }), [I]), { create: K } = c, ee = z(async (f, y) => {
    const S = d === "translated" ? "translated" : "source", ae = await K({ page: f, pane: S, ...S === "translated" && r ? { translationVersion: r } : {}, itemId: null, point: null, selectedText: "" }, y);
    p(`note:${ae.id}`, "page");
  }, [K, d, r, p]), L = [
    ...s.load.status === "failed" ? [{ what: "高亮", message: s.load.message, retry: s.reload }] : [],
    ...c.load.status === "failed" ? [{ what: "笔记", message: c.load.message, retry: c.reload }] : []
  ], te = s.load.status === "loading" || c.load.status === "loading", W = L.length ? null : c.error || s.error;
  return /* @__PURE__ */ k(
    re,
    {
      id: "reader-annotations-panel",
      open: o,
      ariaLabel: "批注",
      className: "reader-annotations",
      onClose: e,
      toolbar: /* @__PURE__ */ a(
        Ne,
        {
          total: t.length,
          query: A,
          onQuery: M,
          filter: E,
          onFilter: b,
          copied: F,
          onCopy: () => void H(V(P, i)).then(O),
          onDownload: () => Te(V(P, i), i)
        }
      ),
      children: [
        /* @__PURE__ */ k("div", { className: "reader-annotations-scroll", children: [
          L.map(({ what: f, message: y, retry: S }) => /* @__PURE__ */ k("p", { className: "reader-annotation-failure", role: "alert", children: [
            f,
            "没读出来：",
            y,
            /* @__PURE__ */ a(w, { variant: "ghost", size: "sm", onClick: S, children: "重试" })
          ] }, f)),
          W ? /* @__PURE__ */ a("p", { className: "reader-annotation-failure", role: "alert", children: W }) : null,
          P.length ? /* @__PURE__ */ a(
            we,
            {
              annotations: P,
              focus: n,
              editing: v,
              currentPage: l,
              onJumpPage: j,
              versionId: r,
              canWrite: h,
              setEditing: C,
              onSave: T,
              onRemove: Z,
              onJump: Y,
              bridge: $
            }
          ) : L.length ? null : /* @__PURE__ */ a("p", { className: "reader-annotations-empty", children: t.length ? "没有对得上的。" : te ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。" })
        ] }),
        h ? /* @__PURE__ */ a(ke, { text: g, onText: x, currentPage: l, onSave: ee }) : null
      ]
    }
  );
}
export {
  $e as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-CLtZg-cR.js.map

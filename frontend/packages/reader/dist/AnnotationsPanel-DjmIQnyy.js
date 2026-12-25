import { jsxs as w, jsx as a } from "react/jsx-runtime";
import { useState as A, useRef as I, useEffect as $, memo as ae, useMemo as V, useCallback as D } from "react";
import { Textarea as U, Button as T, Input as ne } from "@retainpdf/ui";
import { R as oe } from "./ReaderPanelShell-BtjqCMQJ.js";
import { P as F, i as G, f as re, N as ie, g as se, u as Q, h as le, j as ce, k as W } from "./ReaderApp-DbYk8vbn.js";
import { MessageSquareText as de, PenLine as ue, Copy as _, Trash2 as me, TextQuote as he, Check as pe, Download as fe } from "lucide-react";
async function J(t) {
  var c, r;
  try {
    if ((r = (c = globalThis.navigator) == null ? void 0 : c.clipboard) != null && r.writeText)
      return await globalThis.navigator.clipboard.writeText(t), !0;
  } catch {
  }
  const e = document.createElement("textarea");
  e.value = t, e.style.cssText = "position:fixed;top:0;left:-9999px", document.body.append(e), e.select();
  try {
    return document.execCommand("copy");
  } catch {
    return !1;
  } finally {
    e.remove();
  }
}
function ge({ drafts: t, currentPage: e, onSave: c }) {
  const [r, u] = A(() => {
    var o;
    return ((o = t.get(F)) == null ? void 0 : o.text) ?? "";
  }), [d, m] = A(() => {
    var o;
    return Number((o = t.get(F)) == null ? void 0 : o.base) || 0;
  }), [h, k] = A(!1), [s, p] = A(""), i = I(null), n = I(!0);
  $(() => (n.current = !0, () => {
    n.current = !1;
  }), []);
  const l = d > 0, f = (o, C) => {
    u(o), t.set(F, o.trim() ? { text: o, base: String(C) } : null);
  }, S = async () => {
    var C;
    if (!r.trim() || h) return;
    const o = d || e() || 1;
    k(!0), p("");
    try {
      await c(o, r.trim());
      const v = ((C = t.get(F)) == null ? void 0 : C.text) ?? "", R = v === r ? "" : v.startsWith(r) ? v.slice(r.length).trimStart() : v, M = n.current && i.current !== null && document.activeElement === i.current, E = R || M ? e() || 1 : 0;
      f(R, E), m(E);
    } catch (v) {
      p(v instanceof Error ? v.message : String(v));
    } finally {
      k(!1);
    }
  };
  return /* @__PURE__ */ w("form", { className: "reader-annotation-composer", "data-open": l ? "true" : void 0, onSubmit: (o) => {
    o.preventDefault(), S();
  }, children: [
    /* @__PURE__ */ a(
      U,
      {
        ref: i,
        rows: l ? 3 : 1,
        value: r,
        placeholder: "给这一页记一笔…",
        "aria-label": "给这一页记一笔",
        onFocus: () => m((o) => o || e() || 1),
        onBlur: () => {
          r.trim() || m(0);
        },
        onChange: (o) => f(o.target.value, d || e() || 1),
        onKeyDown: (o) => {
          G(o.nativeEvent) || (o.key === "Enter" && (o.metaKey || o.ctrlKey) ? (o.preventDefault(), S()) : o.key === "Escape" && (o.stopPropagation(), o.currentTarget.blur()));
        }
      }
    ),
    l ? /* @__PURE__ */ w("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ a("span", { children: s ? `没存成：${s}` : `第 ${d} 页` }),
      /* @__PURE__ */ a(T, { type: "submit", variant: "primary", size: "sm", pending: h, disabled: !r.trim(), children: "记下" })
    ] }) : null
  ] });
}
function ke({ entry: t, saver: e, focused: c, onDone: r }) {
  const { drafts: u, flush: d } = e, m = e.failures[t.key], [h, k] = A(() => {
    var n;
    return ((n = u.get(t.key)) == null ? void 0 : n.text) ?? t.body;
  }), s = I({ entry: t, flush: d });
  s.current = { entry: t, flush: d };
  const p = I(!1), i = async (n) => {
    try {
      await d(t), n && !u.get(t.key) && r(t.key);
    } catch {
    }
  };
  return $(() => () => {
    s.current.flush(s.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ w("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ a(
      U,
      {
        autoFocus: c,
        onFocus: (n) => {
          p.current || n.currentTarget.setSelectionRange(h.length, h.length), p.current = !0;
        },
        rows: 3,
        value: h,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": t.highlight ? "批注" : "笔记",
        onChange: (n) => {
          var l;
          k(n.target.value), u.set(t.key, { text: n.target.value, base: ((l = u.get(t.key)) == null ? void 0 : l.base) ?? t.body });
        },
        onBlur: () => void i(document.hasFocus()),
        onKeyDown: (n) => {
          G(n.nativeEvent) || (n.key === "Escape" || n.key === "Enter" && (n.metaKey || n.ctrlKey)) && (n.preventDefault(), n.stopPropagation(), i(!0));
        }
      }
    ),
    m ? /* @__PURE__ */ w("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      m
    ] }) : null
  ] });
}
const j = { size: 14, strokeWidth: 1.75 };
function be({ body: t, onCite: e }) {
  const c = I(null), [r, u] = A(() => typeof IntersectionObserver > "u");
  return $(() => {
    if (r || !c.current) return;
    const d = new IntersectionObserver((m) => {
      m.some((h) => h.isIntersecting) && u(!0);
    }, { rootMargin: "200px" });
    return d.observe(c.current), () => d.disconnect();
  }, [r]), /* @__PURE__ */ a("div", { ref: c, children: r ? /* @__PURE__ */ a(ie, { body: t, onCite: e }) : /* @__PURE__ */ a("div", { className: "reader-note-body", children: t }) });
}
const ve = ae(function({ entry: e, versionId: c, active: r, editing: u, canWrite: d, setEditing: m, saver: h, notesReady: k, onRemove: s, onJump: p, bridge: i }) {
  var E, z, P;
  const [n, l] = A(!1);
  $(() => {
    if (!n) return;
    const y = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(y);
  }, [n]);
  const f = ((E = e.highlight) == null ? void 0 : E.versionId) ?? ((z = e.note) == null ? void 0 : z.anchor.translationVersion) ?? null, o = [e.pane === "translated" ? f && c && f !== c ? "另一版译文" : "译文" : "", e.favorite ? "收藏" : ""].filter(Boolean).join(" · "), C = d && k && !e.favorite, v = u || !!h.failures[e.key], R = () => {
    C && m(e.key);
  }, M = (P = e.note) != null && P.source && i.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ w("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": r ? "true" : void 0, children: [
    e.quote ? /* @__PURE__ */ a(T, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => p(e), children: /* @__PURE__ */ a("span", { children: e.quote }) }) : null,
    v ? /* @__PURE__ */ a(ke, { entry: e, saver: h, focused: u, onDone: (y) => m((b) => b === y ? null : b) }, h.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ a(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (y) => {
          var b, x;
          y.target.closest("a, sup.reader-note-cite") || !((x = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) != null && x.isCollapsed) || R();
        },
        children: /* @__PURE__ */ a(be, { body: e.body, onCite: (y) => {
          var b, x;
          return (x = (b = i.current).openCitation) == null ? void 0 : x.call(b, y);
        } })
      }
    ) : null,
    v ? null : /* @__PURE__ */ w("div", { className: "reader-annotation-foot", children: [
      o ? /* @__PURE__ */ a("span", { className: "reader-annotation-pane", children: o }) : null,
      /* @__PURE__ */ w("span", { className: "reader-annotation-actions", children: [
        M ? /* @__PURE__ */ a(T, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var y, b;
          return (b = (y = i.current).backToConversation) == null ? void 0 : b.call(y, M);
        }, children: /* @__PURE__ */ a(de, { ...j, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ a(T, { className: "reader-note-icon", disabled: !C, "aria-label": e.body ? "改" : "写批注", title: C ? e.body ? "改" : "写批注" : d ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: R, children: /* @__PURE__ */ a(ue, { ...j, "aria-hidden": !0 }) }),
        /* @__PURE__ */ a(T, { className: "reader-note-icon", "aria-label": "复制", title: n ? "已复制" : "复制", onClick: () => void J(re(e)).then(l), children: /* @__PURE__ */ a(_, { ...j, "aria-hidden": !0 }) }),
        /* @__PURE__ */ a(T, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => s(e), children: /* @__PURE__ */ a(me, { ...j, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function ye({ annotations: t, focus: e, editing: c, currentPage: r, onJumpPage: u, ...d }) {
  const m = I(null), h = V(() => se(t), [t]), k = I(h);
  $(() => {
    var l, f, S;
    const i = r(), n = k.current.find((o) => o.page >= i);
    n && n !== k.current[0] && ((S = (f = (l = m.current) == null ? void 0 : l.querySelector(`[data-annotation-page="${n.page}"]`)) == null ? void 0 : f.scrollIntoView) == null || S.call(f, { block: "start" }));
  }, []);
  const s = (e == null ? void 0 : e.from) === "page" ? e : null, p = !!(s && t.some((i) => i.key === s.key));
  return $(() => {
    var i, n, l;
    !s || !p || (l = (n = [...((i = m.current) == null ? void 0 : i.querySelectorAll("[data-annotation]")) ?? []].find((f) => f.getAttribute("data-annotation") === s.key)) == null ? void 0 : n.scrollIntoView) == null || l.call(n, { block: "nearest" });
  }, [s == null ? void 0 : s.serial, p]), /* @__PURE__ */ a("ol", { className: "reader-annotation-list", ref: m, children: h.map(({ page: i, items: n }) => /* @__PURE__ */ w("li", { "data-annotation-page": i, children: [
    /* @__PURE__ */ w(T, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${i} 页`, onClick: () => u(i), children: [
      "第 ",
      i,
      " 页"
    ] }),
    /* @__PURE__ */ a("ul", { children: n.map((l) => /* @__PURE__ */ a(ve, { entry: l, active: (e == null ? void 0 : e.key) === l.key, editing: c === l.key, ...d }, l.key)) })
  ] }, i)) });
}
const H = 10;
function we({ total: t, query: e, onQuery: c, filter: r, onFilter: u, copied: d, onCopy: m, onDownload: h }) {
  const k = t > H, s = t ? "" : "：还没有批注";
  return /* @__PURE__ */ w("div", { className: "reader-annotation-toolbar", children: [
    k ? /* @__PURE__ */ a(ne, { type: "search", size: "sm", value: e, placeholder: `在 ${t} 条里找`, "aria-label": "搜批注", onChange: (p) => c(p.target.value) }) : /* @__PURE__ */ a("span", { className: "reader-annotation-total", children: t ? `${t} 条` : "" }),
    k ? /* @__PURE__ */ a(T, { className: "reader-note-icon", "aria-label": "只看写了字的", title: r === "written" ? "全部都看" : "只看写了字的", "aria-pressed": r === "written", onClick: () => u(r === "written" ? "all" : "written"), children: /* @__PURE__ */ a(he, { size: 15, strokeWidth: 1.75, "aria-hidden": !0 }) }) : null,
    /* @__PURE__ */ a(T, { className: "reader-note-icon", disabled: !t, "aria-label": "复制全部", title: d ? "已复制" : `复制全部（Markdown）${s}`, onClick: m, children: d ? /* @__PURE__ */ a(pe, { size: 15, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ a(_, { size: 15, strokeWidth: 1.75, "aria-hidden": !0 }) }),
    /* @__PURE__ */ a(T, { className: "reader-note-icon", disabled: !t, "aria-label": "下载", title: `下载成 Markdown 文件${s}`, onClick: h, children: /* @__PURE__ */ a(fe, { size: 15, strokeWidth: 1.75, "aria-hidden": !0 }) })
  ] });
}
const Ne = "(max-width: 899px)";
function Ce(t, e) {
  const c = URL.createObjectURL(new Blob([t], { type: "text/markdown;charset=utf-8" })), r = document.createElement("a");
  r.href = c, r.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`, r.click(), setTimeout(() => URL.revokeObjectURL(c), 1e3);
}
function Ie(t) {
  const { documentId: e } = Q();
  return /* @__PURE__ */ a(Te, { ...t }, e);
}
function Te({ open: t, onClose: e }) {
  const { title: c, versionId: r, visibleMode: u, setWorkspace: d, goToPage: m, currentPage: h } = Q(), { canWrite: k, highlights: s, notes: p, annotations: i, focus: n, point: l, editing: f, setEditing: S, saver: o, remove: C, bridge: v } = le(), [R, M] = A(""), [E, z] = A("all"), [P, y] = A(!1);
  $(() => {
    if (!P) return;
    const g = setTimeout(() => y(!1), 1200);
    return () => clearTimeout(g);
  }, [P]);
  const b = i.length > H, x = V(() => {
    if (!b) return i;
    const g = new Set(ce(i, E, R));
    return i.filter((N) => g.has(N) || N.key === f || o.failures[N.key]);
  }, [i, b, E, R, f, o.failures]), L = D((g, N) => {
    var B;
    N && u !== "compare" && u !== N && d(N), m(g, N, "批注"), (B = globalThis.matchMedia) != null && B.call(globalThis, Ne).matches && e();
  }, [u, d, m, e]), X = D((g) => {
    L(g.page, g.pane), l(g.key, "list");
  }, [L, l]), Y = D((g) => void C(g).catch(() => {
  }), [C]), { create: q } = p, Z = D(async (g, N) => {
    const B = u === "translated" ? "translated" : "source", te = await q({ page: g, pane: B, ...B === "translated" && r ? { translationVersion: r } : {}, itemId: null, point: null, selectedText: "" }, N);
    l(`note:${te.id}`, "page");
  }, [q, u, r, l]), O = [
    ...s.load.status === "failed" ? [{ what: "高亮", message: s.load.message, retry: s.reload }] : [],
    ...p.load.status === "failed" ? [{ what: "笔记", message: p.load.message, retry: p.reload }] : []
  ], ee = s.load.status === "loading" || p.load.status === "loading", K = O.length ? null : p.error || s.error;
  return /* @__PURE__ */ w(
    oe,
    {
      id: "reader-annotations-panel",
      open: t,
      ariaLabel: "批注",
      className: "reader-annotations",
      onClose: e,
      toolbar: /* @__PURE__ */ a(
        we,
        {
          total: i.length,
          query: R,
          onQuery: M,
          filter: E,
          onFilter: z,
          copied: P,
          onCopy: () => void J(W(x, c)).then(y),
          onDownload: () => Ce(W(x, c), c)
        }
      ),
      children: [
        /* @__PURE__ */ w("div", { className: "reader-annotations-scroll", children: [
          O.map(({ what: g, message: N, retry: B }) => /* @__PURE__ */ w("p", { className: "reader-annotation-failure", role: "alert", children: [
            g,
            "没读出来：",
            N,
            /* @__PURE__ */ a(T, { variant: "ghost", size: "sm", onClick: B, children: "重试" })
          ] }, g)),
          K ? /* @__PURE__ */ a("p", { className: "reader-annotation-failure", role: "alert", children: K }) : null,
          x.length ? /* @__PURE__ */ a(
            ye,
            {
              annotations: x,
              focus: n,
              editing: f,
              currentPage: h,
              onJumpPage: L,
              versionId: r,
              canWrite: k,
              setEditing: S,
              saver: o,
              notesReady: p.load.status === "ready",
              onRemove: Y,
              onJump: X,
              bridge: v
            }
          ) : O.length ? null : /* @__PURE__ */ a("p", { className: "reader-annotations-empty", children: i.length ? "没有对得上的。" : ee ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。" })
        ] }),
        k ? /* @__PURE__ */ a(ge, { drafts: o.drafts, currentPage: h, onSave: Z }) : null
      ]
    }
  );
}
export {
  Ie as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-DjmIQnyy.js.map

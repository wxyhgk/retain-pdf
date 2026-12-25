import { jsxs as C, jsx as n } from "react/jsx-runtime";
import { useState as A, useRef as S, useEffect as B, memo as ne, useMemo as U, useCallback as D } from "react";
import { Textarea as _, Button as x, Input as oe } from "@retainpdf/ui";
import { R as re } from "./ReaderPanelShell-BtjqCMQJ.js";
import { P as M, n as G, o as ie, N as le, q as se, u as W, t as ce, v as de, w as z } from "./ReaderApp-DBj7X9Xt.js";
import { AskIcon as ue, ITEM_ICON as E, EditIcon as me, CopyIcon as H, DeleteIcon as he, FilterIcon as pe, DoneIcon as fe, DownloadIcon as ge } from "@retainpdf/icons";
async function J(t) {
  var l, o;
  try {
    if ((o = (l = globalThis.navigator) == null ? void 0 : l.clipboard) != null && o.writeText)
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
function ke({ drafts: t, currentPage: e, onSave: l }) {
  const [o, c] = A(() => {
    var a;
    return ((a = t.get(M)) == null ? void 0 : a.text) ?? "";
  }), [d, f] = A(() => {
    var a;
    return Number((a = t.get(M)) == null ? void 0 : a.base) || 0;
  }), [g, N] = A(!1), [p, h] = A(""), i = S(null), r = S(!0);
  B(() => (r.current = !0, () => {
    r.current = !1;
  }), []);
  const s = d > 0, u = (a, m) => {
    c(a), t.set(M, a.trim() ? { text: a, base: String(m) } : null);
  }, k = async () => {
    var m;
    if (!o.trim() || g) return;
    const a = d || e() || 1;
    N(!0), h("");
    try {
      await l(a, o.trim());
      const b = ((m = t.get(M)) == null ? void 0 : m.text) ?? "", v = b === o ? "" : b.startsWith(o) ? b.slice(o.length).trimStart() : b, y = r.current && i.current !== null && document.activeElement === i.current, I = v || y ? e() || 1 : 0;
      u(v, I), f(I);
    } catch (b) {
      h(b instanceof Error ? b.message : String(b));
    } finally {
      N(!1);
    }
  };
  return /* @__PURE__ */ C("form", { className: "reader-annotation-composer", "data-open": s ? "true" : void 0, onSubmit: (a) => {
    a.preventDefault(), k();
  }, children: [
    /* @__PURE__ */ n(
      _,
      {
        ref: i,
        rows: s ? 3 : 1,
        value: o,
        placeholder: "给这一页记一笔…",
        "aria-label": "给这一页记一笔",
        onFocus: () => f((a) => a || e() || 1),
        onBlur: () => {
          o.trim() || f(0);
        },
        onChange: (a) => u(a.target.value, d || e() || 1),
        onKeyDown: (a) => {
          G(a.nativeEvent) || (a.key === "Enter" && (a.metaKey || a.ctrlKey) ? (a.preventDefault(), k()) : a.key === "Escape" && (a.stopPropagation(), a.currentTarget.blur()));
        }
      }
    ),
    s ? /* @__PURE__ */ C("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ n("span", { children: p ? `没存成：${p}` : `第 ${d} 页` }),
      /* @__PURE__ */ n(x, { type: "submit", variant: "primary", size: "sm", pending: g, disabled: !o.trim(), children: "记下" })
    ] }) : null
  ] });
}
function be({ entry: t, saver: e, focused: l, onDone: o }) {
  const { drafts: c, flush: d } = e, f = e.failures[t.key], [g, N] = A(() => {
    var r;
    return ((r = c.get(t.key)) == null ? void 0 : r.text) ?? t.body;
  }), p = S({ entry: t, flush: d });
  p.current = { entry: t, flush: d };
  const h = S(!1), i = async (r) => {
    try {
      await d(t), r && !c.get(t.key) && o(t.key);
    } catch {
    }
  };
  return B(() => () => {
    p.current.flush(p.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ C("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ n(
      _,
      {
        autoFocus: l,
        onFocus: (r) => {
          h.current || r.currentTarget.setSelectionRange(g.length, g.length), h.current = !0;
        },
        rows: 3,
        value: g,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": t.highlight ? "批注" : "笔记",
        onChange: (r) => {
          var s;
          N(r.target.value), c.set(t.key, { text: r.target.value, base: ((s = c.get(t.key)) == null ? void 0 : s.base) ?? t.body });
        },
        onBlur: () => void i(document.hasFocus()),
        onKeyDown: (r) => {
          G(r.nativeEvent) || (r.key === "Escape" || r.key === "Enter" && (r.metaKey || r.ctrlKey)) && (r.preventDefault(), r.stopPropagation(), i(!0));
        }
      }
    ),
    f ? /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      f
    ] }) : null
  ] });
}
function ve({ body: t, onCite: e }) {
  const l = S(null), [o, c] = A(() => typeof IntersectionObserver > "u");
  return B(() => {
    if (o || !l.current) return;
    const d = new IntersectionObserver((f) => {
      f.some((g) => g.isIntersecting) && c(!0);
    }, { rootMargin: "200px" });
    return d.observe(l.current), () => d.disconnect();
  }, [o]), /* @__PURE__ */ n("div", { ref: l, children: o ? /* @__PURE__ */ n(le, { body: t, onCite: e }) : /* @__PURE__ */ n("div", { className: "reader-note-body", children: t }) });
}
function ye(t, e) {
  var c, d;
  const l = ((c = t.highlight) == null ? void 0 : c.versionId) ?? ((d = t.note) == null ? void 0 : d.anchor.translationVersion) ?? null;
  return [t.pane === "translated" ? l && e && l !== e ? "另一版译文" : "译文" : "", t.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const we = ne(function({ entry: e, where: l, active: o, editing: c, canWrite: d, setEditing: f, saver: g, notesReady: N, onRemove: p, onJump: h, bridge: i }) {
  var b;
  const [r, s] = A(!1);
  B(() => {
    if (!r) return;
    const v = setTimeout(() => s(!1), 1200);
    return () => clearTimeout(v);
  }, [r]);
  const u = d && N && !e.favorite, k = c || !!g.failures[e.key], a = () => {
    u && f(e.key);
  }, m = (b = e.note) != null && b.source && i.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ C("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": o ? "true" : void 0, children: [
    e.quote ? /* @__PURE__ */ n(x, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => h(e), children: /* @__PURE__ */ n("span", { children: e.quote }) }) : null,
    k ? /* @__PURE__ */ n(be, { entry: e, saver: g, focused: c, onDone: (v) => f((y) => y === v ? null : y) }, g.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ n(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (v) => {
          var y, I;
          v.target.closest("a, sup.reader-note-cite") || !((I = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) != null && I.isCollapsed) || a();
        },
        children: /* @__PURE__ */ n(ve, { body: e.body, onCite: (v) => {
          var y, I;
          return (I = (y = i.current).openCitation) == null ? void 0 : I.call(y, v);
        } })
      }
    ) : null,
    k ? null : /* @__PURE__ */ C("div", { className: "reader-annotation-foot", children: [
      l ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: l }) : null,
      /* @__PURE__ */ C("span", { className: "reader-annotation-actions", children: [
        m ? /* @__PURE__ */ n(x, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var v, y;
          return (y = (v = i.current).backToConversation) == null ? void 0 : y.call(v, m);
        }, children: /* @__PURE__ */ n(ue, { ...E, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ n(x, { className: "reader-note-icon", disabled: !u, "aria-label": e.body ? "改" : "写批注", title: u ? e.body ? "改" : "写批注" : d ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: a, children: /* @__PURE__ */ n(me, { ...E, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(x, { className: "reader-note-icon", "aria-label": "复制", title: r ? "已复制" : "复制", onClick: () => void J(ie(e)).then(s), children: /* @__PURE__ */ n(H, { ...E, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(x, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => p(e), children: /* @__PURE__ */ n(he, { ...E, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function Ne({ annotations: t, focus: e, editing: l, currentPage: o, startAtPage: c = !0, onJumpPage: d, versionId: f, ...g }) {
  const N = S(null), p = U(() => se(t), [t]), h = S(p);
  B(() => {
    var k, a, m;
    if (!c) return;
    const s = o(), u = h.current.find((b) => b.page >= s);
    u && u !== h.current[0] && ((m = (a = (k = N.current) == null ? void 0 : k.querySelector(`[data-annotation-page="${u.page}"]`)) == null ? void 0 : a.scrollIntoView) == null || m.call(a, { block: "start" }));
  }, []);
  const i = (e == null ? void 0 : e.from) === "page" ? e : null, r = !!(i && t.some((s) => s.key === i.key));
  return B(() => {
    var s, u, k;
    !i || !r || (k = (u = [...((s = N.current) == null ? void 0 : s.querySelectorAll("[data-annotation]")) ?? []].find((a) => a.getAttribute("data-annotation") === i.key)) == null ? void 0 : u.scrollIntoView) == null || k.call(u, { block: "nearest" });
  }, [i == null ? void 0 : i.serial, r]), /* @__PURE__ */ n("ol", { className: "reader-annotation-list", ref: N, children: p.map(({ page: s, items: u }) => {
    const k = u.map((m) => ye(m, f)), a = k.every((m) => m === k[0]) ? k[0] : "";
    return /* @__PURE__ */ C("li", { "data-annotation-page": s, children: [
      /* @__PURE__ */ C(x, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${s} 页`, onClick: () => d(s), children: [
        "第 ",
        s,
        " 页",
        a ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: a }) : null
      ] }),
      /* @__PURE__ */ n("ul", { children: u.map((m, b) => /* @__PURE__ */ n(we, { entry: m, where: a ? "" : k[b], active: (e == null ? void 0 : e.key) === m.key, editing: l === m.key, ...g }, m.key)) })
    ] }, s);
  }) });
}
const Q = 10;
function Ce({ total: t, titled: e = !1, query: l, onQuery: o, filter: c, onFilter: d, copied: f, onCopy: g, onDownload: N }) {
  const p = t > Q, h = t ? "" : "：还没有批注";
  return /* @__PURE__ */ C("div", { className: "reader-annotation-toolbar", children: [
    p ? /* @__PURE__ */ n(oe, { type: "search", size: "sm", value: l, placeholder: `在 ${t} 条里找`, "aria-label": "搜批注", onChange: (i) => o(i.target.value) }) : /* @__PURE__ */ C("span", { className: "reader-annotation-total", children: [
      e ? /* @__PURE__ */ n("strong", { children: "批注" }) : null,
      t ? `${t} 条` : ""
    ] }),
    p ? /* @__PURE__ */ n(x, { className: "reader-note-icon", "aria-label": "只看写了字的", title: c === "written" ? "全部都看" : "只看写了字的", "aria-pressed": c === "written", onClick: () => d(c === "written" ? "all" : "written"), children: /* @__PURE__ */ n(pe, { ...E, "aria-hidden": !0 }) }) : null,
    /* @__PURE__ */ n(x, { className: "reader-note-icon", disabled: !t, "aria-label": "复制全部", title: f ? "已复制" : `复制全部（Markdown）${h}`, onClick: g, children: f ? /* @__PURE__ */ n(fe, { ...E, "aria-hidden": !0 }) : /* @__PURE__ */ n(H, { ...E, "aria-hidden": !0 }) }),
    /* @__PURE__ */ n(x, { className: "reader-note-icon", disabled: !t, "aria-label": "下载", title: `下载成 Markdown 文件${h}`, onClick: N, children: /* @__PURE__ */ n(ge, { ...E, "aria-hidden": !0 }) })
  ] });
}
const Te = "(max-width: 899px)";
function xe(t, e) {
  const l = URL.createObjectURL(new Blob([t], { type: "text/markdown;charset=utf-8" })), o = document.createElement("a");
  o.href = l, o.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`, o.click(), setTimeout(() => URL.revokeObjectURL(l), 1e3);
}
function De(t) {
  const { documentId: e } = W();
  return /* @__PURE__ */ n(Ie, { ...t }, e);
}
function Ie({ open: t, onClose: e }) {
  const { title: l, versionId: o, visibleMode: c, setWorkspace: d, goToPage: f, currentPage: g } = W(), { canWrite: N, highlights: p, notes: h, annotations: i, focus: r, point: s, editing: u, setEditing: k, saver: a, remove: m, bridge: b, top: v } = ce(), [y, I] = A(""), [F, X] = A("all"), [P, q] = A(!1);
  B(() => {
    if (!P) return;
    const w = setTimeout(() => q(!1), 1200);
    return () => clearTimeout(w);
  }, [P]);
  const K = i.length > Q, $ = U(() => {
    if (!K) return i;
    const w = new Set(de(i, F, y));
    return i.filter((T) => w.has(T) || T.key === u || a.failures[T.key]);
  }, [i, K, F, y, u, a.failures]), O = D((w, T) => {
    var R;
    T && c !== "compare" && c !== T && d(T), f(w, T, "批注"), (R = globalThis.matchMedia) != null && R.call(globalThis, Te).matches && e();
  }, [c, d, f, e]), Y = D((w) => {
    O(w.page, w.pane), s(w.key, "list");
  }, [O, s]), Z = D((w) => void m(w).catch(() => {
  }), [m]), { create: L } = h, ee = D(async (w, T) => {
    const R = c === "translated" ? "translated" : "source", ae = await L({ page: w, pane: R, ...R === "translated" && o ? { translationVersion: o } : {}, itemId: null, point: null, selectedText: "" }, T);
    s(`note:${ae.id}`, "page");
  }, [L, c, o, s]), j = [
    ...p.load.status === "failed" ? [{ what: "高亮", message: p.load.message, retry: p.reload }] : [],
    ...h.load.status === "failed" ? [{ what: "笔记", message: h.load.message, retry: h.reload }] : []
  ], te = p.load.status === "loading" || h.load.status === "loading", V = j.length ? null : h.error || p.error;
  return /* @__PURE__ */ C(
    re,
    {
      id: "reader-annotations-panel",
      open: t,
      ariaLabel: "批注",
      className: "reader-annotations",
      onClose: e,
      children: [
        /* @__PURE__ */ C("div", { className: "reader-annotations-scroll", children: [
          /* @__PURE__ */ n("div", { ref: v.setHost }),
          /* @__PURE__ */ n(
            Ce,
            {
              total: i.length,
              titled: v.taken,
              query: y,
              onQuery: I,
              filter: F,
              onFilter: X,
              copied: P,
              onCopy: () => void J(z($, l)).then(q),
              onDownload: () => xe(z($, l), l)
            }
          ),
          j.map(({ what: w, message: T, retry: R }) => /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
            w,
            "没读出来：",
            T,
            /* @__PURE__ */ n(x, { variant: "ghost", size: "sm", onClick: R, children: "重试" })
          ] }, w)),
          V ? /* @__PURE__ */ n("p", { className: "reader-annotation-failure", role: "alert", children: V }) : null,
          $.length ? /* @__PURE__ */ n(
            Ne,
            {
              annotations: $,
              focus: r,
              editing: u,
              currentPage: g,
              startAtPage: !v.taken,
              onJumpPage: O,
              versionId: o,
              canWrite: N,
              setEditing: k,
              saver: a,
              notesReady: h.load.status === "ready",
              onRemove: Z,
              onJump: Y,
              bridge: b
            }
          ) : j.length ? null : /* @__PURE__ */ n("p", { className: "reader-annotations-empty", children: i.length ? "没有对得上的。" : te ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。" })
        ] }),
        N ? /* @__PURE__ */ n(ke, { drafts: a.drafts, currentPage: g, onSave: ee }) : null
      ]
    }
  );
}
export {
  De as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-Cwj3Oewl.js.map

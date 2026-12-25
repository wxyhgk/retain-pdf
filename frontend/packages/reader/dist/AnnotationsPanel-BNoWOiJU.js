import { jsxs as C, jsx as n } from "react/jsx-runtime";
import { useState as A, useRef as S, useEffect as B, memo as ae, useMemo as z, useCallback as D } from "react";
import { Textarea as U, Button as I, Input as ne } from "@retainpdf/ui";
import { R as oe } from "./ReaderPanelShell-BtjqCMQJ.js";
import { P as M, i as _, f as re, N as ie, g as le, u as G, h as se, j as ce, k as V } from "./ReaderApp-C3n-XJSK.js";
import { AskIcon as de, ITEM_ICON as E, EditIcon as ue, CopyIcon as W, DeleteIcon as me, FilterIcon as he, DoneIcon as pe, DownloadIcon as fe } from "@retainpdf/icons";
async function J(t) {
  var i, r;
  try {
    if ((r = (i = globalThis.navigator) == null ? void 0 : i.clipboard) != null && r.writeText)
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
function ge({ drafts: t, currentPage: e, onSave: i }) {
  const [r, d] = A(() => {
    var a;
    return ((a = t.get(M)) == null ? void 0 : a.text) ?? "";
  }), [s, f] = A(() => {
    var a;
    return Number((a = t.get(M)) == null ? void 0 : a.base) || 0;
  }), [u, v] = A(!1), [p, c] = A(""), m = S(null), o = S(!0);
  B(() => (o.current = !0, () => {
    o.current = !1;
  }), []);
  const l = s > 0, h = (a, w) => {
    d(a), t.set(M, a.trim() ? { text: a, base: String(w) } : null);
  }, g = async () => {
    var w;
    if (!r.trim() || u) return;
    const a = s || e() || 1;
    v(!0), c("");
    try {
      await i(a, r.trim());
      const N = ((w = t.get(M)) == null ? void 0 : w.text) ?? "", b = N === r ? "" : N.startsWith(r) ? N.slice(r.length).trimStart() : N, y = o.current && m.current !== null && document.activeElement === m.current, T = b || y ? e() || 1 : 0;
      h(b, T), f(T);
    } catch (N) {
      c(N instanceof Error ? N.message : String(N));
    } finally {
      v(!1);
    }
  };
  return /* @__PURE__ */ C("form", { className: "reader-annotation-composer", "data-open": l ? "true" : void 0, onSubmit: (a) => {
    a.preventDefault(), g();
  }, children: [
    /* @__PURE__ */ n(
      U,
      {
        ref: m,
        rows: l ? 3 : 1,
        value: r,
        placeholder: "给这一页记一笔…",
        "aria-label": "给这一页记一笔",
        onFocus: () => f((a) => a || e() || 1),
        onBlur: () => {
          r.trim() || f(0);
        },
        onChange: (a) => h(a.target.value, s || e() || 1),
        onKeyDown: (a) => {
          _(a.nativeEvent) || (a.key === "Enter" && (a.metaKey || a.ctrlKey) ? (a.preventDefault(), g()) : a.key === "Escape" && (a.stopPropagation(), a.currentTarget.blur()));
        }
      }
    ),
    l ? /* @__PURE__ */ C("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ n("span", { children: p ? `没存成：${p}` : `第 ${s} 页` }),
      /* @__PURE__ */ n(I, { type: "submit", variant: "primary", size: "sm", pending: u, disabled: !r.trim(), children: "记下" })
    ] }) : null
  ] });
}
function be({ entry: t, saver: e, focused: i, onDone: r }) {
  const { drafts: d, flush: s } = e, f = e.failures[t.key], [u, v] = A(() => {
    var o;
    return ((o = d.get(t.key)) == null ? void 0 : o.text) ?? t.body;
  }), p = S({ entry: t, flush: s });
  p.current = { entry: t, flush: s };
  const c = S(!1), m = async (o) => {
    try {
      await s(t), o && !d.get(t.key) && r(t.key);
    } catch {
    }
  };
  return B(() => () => {
    p.current.flush(p.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ C("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ n(
      U,
      {
        autoFocus: i,
        onFocus: (o) => {
          c.current || o.currentTarget.setSelectionRange(u.length, u.length), c.current = !0;
        },
        rows: 3,
        value: u,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": t.highlight ? "批注" : "笔记",
        onChange: (o) => {
          var l;
          v(o.target.value), d.set(t.key, { text: o.target.value, base: ((l = d.get(t.key)) == null ? void 0 : l.base) ?? t.body });
        },
        onBlur: () => void m(document.hasFocus()),
        onKeyDown: (o) => {
          _(o.nativeEvent) || (o.key === "Escape" || o.key === "Enter" && (o.metaKey || o.ctrlKey)) && (o.preventDefault(), o.stopPropagation(), m(!0));
        }
      }
    ),
    f ? /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      f
    ] }) : null
  ] });
}
function ke({ body: t, onCite: e }) {
  const i = S(null), [r, d] = A(() => typeof IntersectionObserver > "u");
  return B(() => {
    if (r || !i.current) return;
    const s = new IntersectionObserver((f) => {
      f.some((u) => u.isIntersecting) && d(!0);
    }, { rootMargin: "200px" });
    return s.observe(i.current), () => s.disconnect();
  }, [r]), /* @__PURE__ */ n("div", { ref: i, children: r ? /* @__PURE__ */ n(ie, { body: t, onCite: e }) : /* @__PURE__ */ n("div", { className: "reader-note-body", children: t }) });
}
function ve(t, e) {
  var d, s;
  const i = ((d = t.highlight) == null ? void 0 : d.versionId) ?? ((s = t.note) == null ? void 0 : s.anchor.translationVersion) ?? null;
  return [t.pane === "translated" ? i && e && i !== e ? "另一版译文" : "译文" : "", t.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const ye = ae(function({ entry: e, where: i, active: r, editing: d, canWrite: s, setEditing: f, saver: u, notesReady: v, onRemove: p, onJump: c, bridge: m }) {
  var N;
  const [o, l] = A(!1);
  B(() => {
    if (!o) return;
    const b = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(b);
  }, [o]);
  const h = s && v && !e.favorite, g = d || !!u.failures[e.key], a = () => {
    h && f(e.key);
  }, w = (N = e.note) != null && N.source && m.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ C("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": r ? "true" : void 0, children: [
    e.quote ? /* @__PURE__ */ n(I, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => c(e), children: /* @__PURE__ */ n("span", { children: e.quote }) }) : null,
    g ? /* @__PURE__ */ n(be, { entry: e, saver: u, focused: d, onDone: (b) => f((y) => y === b ? null : y) }, u.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ n(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (b) => {
          var y, T;
          b.target.closest("a, sup.reader-note-cite") || !((T = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) != null && T.isCollapsed) || a();
        },
        children: /* @__PURE__ */ n(ke, { body: e.body, onCite: (b) => {
          var y, T;
          return (T = (y = m.current).openCitation) == null ? void 0 : T.call(y, b);
        } })
      }
    ) : null,
    g ? null : /* @__PURE__ */ C("div", { className: "reader-annotation-foot", children: [
      i ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: i }) : null,
      /* @__PURE__ */ C("span", { className: "reader-annotation-actions", children: [
        w ? /* @__PURE__ */ n(I, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var b, y;
          return (y = (b = m.current).backToConversation) == null ? void 0 : y.call(b, w);
        }, children: /* @__PURE__ */ n(de, { ...E, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ n(I, { className: "reader-note-icon", disabled: !h, "aria-label": e.body ? "改" : "写批注", title: h ? e.body ? "改" : "写批注" : s ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: a, children: /* @__PURE__ */ n(ue, { ...E, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(I, { className: "reader-note-icon", "aria-label": "复制", title: o ? "已复制" : "复制", onClick: () => void J(re(e)).then(l), children: /* @__PURE__ */ n(W, { ...E, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(I, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => p(e), children: /* @__PURE__ */ n(me, { ...E, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function we({ annotations: t, focus: e, editing: i, currentPage: r, onJumpPage: d, versionId: s, ...f }) {
  const u = S(null), v = z(() => le(t), [t]), p = S(v);
  B(() => {
    var h, g, a;
    const o = r(), l = p.current.find((w) => w.page >= o);
    l && l !== p.current[0] && ((a = (g = (h = u.current) == null ? void 0 : h.querySelector(`[data-annotation-page="${l.page}"]`)) == null ? void 0 : g.scrollIntoView) == null || a.call(g, { block: "start" }));
  }, []);
  const c = (e == null ? void 0 : e.from) === "page" ? e : null, m = !!(c && t.some((o) => o.key === c.key));
  return B(() => {
    var o, l, h;
    !c || !m || (h = (l = [...((o = u.current) == null ? void 0 : o.querySelectorAll("[data-annotation]")) ?? []].find((g) => g.getAttribute("data-annotation") === c.key)) == null ? void 0 : l.scrollIntoView) == null || h.call(l, { block: "nearest" });
  }, [c == null ? void 0 : c.serial, m]), /* @__PURE__ */ n("ol", { className: "reader-annotation-list", ref: u, children: v.map(({ page: o, items: l }) => {
    const h = l.map((a) => ve(a, s)), g = h.every((a) => a === h[0]) ? h[0] : "";
    return /* @__PURE__ */ C("li", { "data-annotation-page": o, children: [
      /* @__PURE__ */ C(I, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${o} 页`, onClick: () => d(o), children: [
        "第 ",
        o,
        " 页",
        g ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: g }) : null
      ] }),
      /* @__PURE__ */ n("ul", { children: l.map((a, w) => /* @__PURE__ */ n(ye, { entry: a, where: g ? "" : h[w], active: (e == null ? void 0 : e.key) === a.key, editing: i === a.key, ...f }, a.key)) })
    ] }, o);
  }) });
}
const Q = 10;
function Ne({ total: t, query: e, onQuery: i, filter: r, onFilter: d, copied: s, onCopy: f, onDownload: u }) {
  const v = t > Q, p = t ? "" : "：还没有批注";
  return /* @__PURE__ */ C("div", { className: "reader-annotation-toolbar", children: [
    v ? /* @__PURE__ */ n(ne, { type: "search", size: "sm", value: e, placeholder: `在 ${t} 条里找`, "aria-label": "搜批注", onChange: (c) => i(c.target.value) }) : /* @__PURE__ */ n("span", { className: "reader-annotation-total", children: t ? `${t} 条` : "" }),
    v ? /* @__PURE__ */ n(I, { className: "reader-note-icon", "aria-label": "只看写了字的", title: r === "written" ? "全部都看" : "只看写了字的", "aria-pressed": r === "written", onClick: () => d(r === "written" ? "all" : "written"), children: /* @__PURE__ */ n(he, { ...E, "aria-hidden": !0 }) }) : null,
    /* @__PURE__ */ n(I, { className: "reader-note-icon", disabled: !t, "aria-label": "复制全部", title: s ? "已复制" : `复制全部（Markdown）${p}`, onClick: f, children: s ? /* @__PURE__ */ n(pe, { ...E, "aria-hidden": !0 }) : /* @__PURE__ */ n(W, { ...E, "aria-hidden": !0 }) }),
    /* @__PURE__ */ n(I, { className: "reader-note-icon", disabled: !t, "aria-label": "下载", title: `下载成 Markdown 文件${p}`, onClick: u, children: /* @__PURE__ */ n(fe, { ...E, "aria-hidden": !0 }) })
  ] });
}
const Ce = "(max-width: 899px)";
function Te(t, e) {
  const i = URL.createObjectURL(new Blob([t], { type: "text/markdown;charset=utf-8" })), r = document.createElement("a");
  r.href = i, r.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`, r.click(), setTimeout(() => URL.revokeObjectURL(i), 1e3);
}
function $e(t) {
  const { documentId: e } = G();
  return /* @__PURE__ */ n(xe, { ...t }, e);
}
function xe({ open: t, onClose: e }) {
  const { title: i, versionId: r, visibleMode: d, setWorkspace: s, goToPage: f, currentPage: u } = G(), { canWrite: v, highlights: p, notes: c, annotations: m, focus: o, point: l, editing: h, setEditing: g, saver: a, remove: w, bridge: N } = se(), [b, y] = A(""), [T, H] = A("all"), [F, O] = A(!1);
  B(() => {
    if (!F) return;
    const k = setTimeout(() => O(!1), 1200);
    return () => clearTimeout(k);
  }, [F]);
  const K = m.length > Q, $ = z(() => {
    if (!K) return m;
    const k = new Set(ce(m, T, b));
    return m.filter((x) => k.has(x) || x.key === h || a.failures[x.key]);
  }, [m, K, T, b, h, a.failures]), P = D((k, x) => {
    var R;
    x && d !== "compare" && d !== x && s(x), f(k, x, "批注"), (R = globalThis.matchMedia) != null && R.call(globalThis, Ce).matches && e();
  }, [d, s, f, e]), X = D((k) => {
    P(k.page, k.pane), l(k.key, "list");
  }, [P, l]), Y = D((k) => void w(k).catch(() => {
  }), [w]), { create: L } = c, Z = D(async (k, x) => {
    const R = d === "translated" ? "translated" : "source", te = await L({ page: k, pane: R, ...R === "translated" && r ? { translationVersion: r } : {}, itemId: null, point: null, selectedText: "" }, x);
    l(`note:${te.id}`, "page");
  }, [L, d, r, l]), j = [
    ...p.load.status === "failed" ? [{ what: "高亮", message: p.load.message, retry: p.reload }] : [],
    ...c.load.status === "failed" ? [{ what: "笔记", message: c.load.message, retry: c.reload }] : []
  ], ee = p.load.status === "loading" || c.load.status === "loading", q = j.length ? null : c.error || p.error;
  return /* @__PURE__ */ C(
    oe,
    {
      id: "reader-annotations-panel",
      open: t,
      ariaLabel: "批注",
      className: "reader-annotations",
      onClose: e,
      toolbar: /* @__PURE__ */ n(
        Ne,
        {
          total: m.length,
          query: b,
          onQuery: y,
          filter: T,
          onFilter: H,
          copied: F,
          onCopy: () => void J(V($, i)).then(O),
          onDownload: () => Te(V($, i), i)
        }
      ),
      children: [
        /* @__PURE__ */ C("div", { className: "reader-annotations-scroll", children: [
          j.map(({ what: k, message: x, retry: R }) => /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
            k,
            "没读出来：",
            x,
            /* @__PURE__ */ n(I, { variant: "ghost", size: "sm", onClick: R, children: "重试" })
          ] }, k)),
          q ? /* @__PURE__ */ n("p", { className: "reader-annotation-failure", role: "alert", children: q }) : null,
          $.length ? /* @__PURE__ */ n(
            we,
            {
              annotations: $,
              focus: o,
              editing: h,
              currentPage: u,
              onJumpPage: P,
              versionId: r,
              canWrite: v,
              setEditing: g,
              saver: a,
              notesReady: c.load.status === "ready",
              onRemove: Y,
              onJump: X,
              bridge: N
            }
          ) : j.length ? null : /* @__PURE__ */ n("p", { className: "reader-annotations-empty", children: m.length ? "没有对得上的。" : ee ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。" })
        ] }),
        v ? /* @__PURE__ */ n(ge, { drafts: a.drafts, currentPage: u, onSave: Z }) : null
      ]
    }
  );
}
export {
  $e as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-BNoWOiJU.js.map

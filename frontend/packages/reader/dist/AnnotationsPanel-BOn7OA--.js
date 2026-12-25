import { jsxs as A, jsx as t } from "react/jsx-runtime";
import { useState as R, useRef as E, useEffect as S, memo as ee, useMemo as U, useCallback as j } from "react";
import { Textarea as ne, Button as I, Input as te } from "@retainpdf/ui";
import { P as D, i as ae, A as oe, h as V, j as re, N as ie, k as se, u as J, l as le, m as ce, n as de, o as ue, q as K } from "./ReaderApp-plQI4-hE.js";
import { R as me } from "./ReaderPanelShell-BtjqCMQJ.js";
import { AskIcon as pe, ITEM_ICON as x, EditIcon as he, CopyIcon as _, DeleteIcon as fe, FilterIcon as ge, DoneIcon as ke, DownloadIcon as be } from "@retainpdf/icons";
function ve({ drafts: a, currentPage: e, onSave: i }) {
  const [o, p] = R(() => {
    var n;
    return ((n = a.get(D)) == null ? void 0 : n.text) ?? "";
  }), [c, k] = R(() => {
    var n;
    return Number((n = a.get(D)) == null ? void 0 : n.base) || 0;
  }), [N, b] = R(!1), [h, f] = R(""), u = E(null), y = E(!0);
  S(() => (y.current = !0, () => {
    y.current = !1;
  }), []);
  const r = c > 0, d = (n, l) => {
    p(n), a.set(D, n.trim() ? { text: n, base: String(l) } : null);
  }, s = async () => {
    var l;
    if (!o.trim() || N) return;
    const n = c || e() || 1;
    b(!0), f("");
    try {
      await i(n, o.trim());
      const m = ((l = a.get(D)) == null ? void 0 : l.text) ?? "", g = m === o ? "" : m.startsWith(o) ? m.slice(o.length).trimStart() : m, w = y.current && u.current !== null && document.activeElement === u.current, C = g || w ? e() || 1 : 0;
      d(g, C), k(C);
    } catch (m) {
      f(m instanceof Error ? m.message : String(m));
    } finally {
      b(!1);
    }
  };
  return /* @__PURE__ */ A("form", { className: "reader-annotation-composer", "data-open": r ? "true" : void 0, onSubmit: (n) => {
    n.preventDefault(), s();
  }, children: [
    /* @__PURE__ */ t(
      ne,
      {
        ref: u,
        rows: r ? 3 : 1,
        value: o,
        placeholder: "给这一页记一笔…",
        "aria-label": "给这一页记一笔",
        onFocus: () => k((n) => n || e() || 1),
        onBlur: () => {
          o.trim() || k(0);
        },
        onChange: (n) => d(n.target.value, c || e() || 1),
        onKeyDown: (n) => {
          ae(n.nativeEvent) || (n.key === "Enter" && (n.metaKey || n.ctrlKey) ? (n.preventDefault(), s()) : n.key === "Escape" && (n.stopPropagation(), n.currentTarget.blur()));
        }
      }
    ),
    r ? /* @__PURE__ */ A("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ t("span", { children: h ? `没存成：${h}` : `第 ${c} 页` }),
      /* @__PURE__ */ t(I, { type: "submit", variant: "primary", size: "sm", pending: N, disabled: !o.trim(), children: "记下" })
    ] }) : null
  ] });
}
function Ne({ body: a, onCite: e }) {
  const i = E(null), [o, p] = R(() => typeof IntersectionObserver > "u");
  return S(() => {
    if (o || !i.current) return;
    const c = new IntersectionObserver((k) => {
      k.some((N) => N.isIntersecting) && p(!0);
    }, { rootMargin: "200px" });
    return c.observe(i.current), () => c.disconnect();
  }, [o]), /* @__PURE__ */ t("div", { ref: i, children: o ? /* @__PURE__ */ t(ie, { body: a, onCite: e }) : /* @__PURE__ */ t("div", { className: "reader-note-body", children: a }) });
}
function ye(a, e) {
  var p, c;
  const i = ((p = a.highlight) == null ? void 0 : p.versionId) ?? ((c = a.note) == null ? void 0 : c.anchor.translationVersion) ?? null;
  return [a.pane === "translated" ? i && e && i !== e ? "另一版译文" : "译文" : "", a.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const we = ee(function({ entry: e, where: i, active: o, editing: p, canWrite: c, setEditing: k, saver: N, notesReady: b, onRemove: h, onJump: f, bridge: u }) {
  var m;
  const [y, r] = R(!1);
  S(() => {
    if (!y) return;
    const g = setTimeout(() => r(!1), 1200);
    return () => clearTimeout(g);
  }, [y]);
  const d = c && b && !e.favorite, s = p || !!N.failures[e.key], n = () => {
    d && k(e.key);
  }, l = (m = e.note) != null && m.source && u.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ A("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": o ? "true" : void 0, children: [
    e.quote ? /* @__PURE__ */ t(I, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => f(e), children: /* @__PURE__ */ t("span", { children: e.quote }) }) : null,
    s ? /* @__PURE__ */ t(oe, { entry: e, saver: N, focused: p, onDone: (g) => k((w) => w === g ? null : w) }, N.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ t(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (g) => {
          var w, C;
          g.target.closest("a, sup.reader-note-cite") || !((C = (w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) != null && C.isCollapsed) || n();
        },
        children: /* @__PURE__ */ t(Ne, { body: e.body, onCite: (g) => {
          var w, C;
          return (C = (w = u.current).openCitation) == null ? void 0 : C.call(w, g);
        } })
      }
    ) : null,
    s ? null : /* @__PURE__ */ A("div", { className: "reader-annotation-foot", children: [
      i ? /* @__PURE__ */ t("span", { className: "reader-annotation-pane", children: i }) : null,
      /* @__PURE__ */ A("span", { className: "reader-annotation-actions", children: [
        l ? /* @__PURE__ */ t(I, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var g, w;
          return (w = (g = u.current).backToConversation) == null ? void 0 : w.call(g, l);
        }, children: /* @__PURE__ */ t(pe, { ...x, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ t(I, { className: "reader-note-icon", disabled: !d, "aria-label": e.body ? "改" : "写批注", title: d ? e.body ? "改" : "写批注" : c ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: n, children: /* @__PURE__ */ t(he, { ...x, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(I, { className: "reader-note-icon", "aria-label": "复制", title: y ? "已复制" : "复制", onClick: () => void V(re(e)).then(r), children: /* @__PURE__ */ t(_, { ...x, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(I, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => h(e), children: /* @__PURE__ */ t(fe, { ...x, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function Ce({ annotations: a, focus: e, editing: i, currentPage: o, startAtPage: p = !0, onJumpPage: c, versionId: k, ...N }) {
  const b = E(null), h = U(() => se(a), [a]), f = E(h);
  S(() => {
    var s, n, l;
    if (!p) return;
    const r = o(), d = f.current.find((m) => m.page >= r);
    d && d !== f.current[0] && ((l = (n = (s = b.current) == null ? void 0 : s.querySelector(`[data-annotation-page="${d.page}"]`)) == null ? void 0 : n.scrollIntoView) == null || l.call(n, { block: "start" }));
  }, []);
  const u = (e == null ? void 0 : e.from) === "page" ? e : null, y = !!(u && a.some((r) => r.key === u.key));
  return S(() => {
    var r, d, s;
    !u || !y || (s = (d = [...((r = b.current) == null ? void 0 : r.querySelectorAll("[data-annotation]")) ?? []].find((n) => n.getAttribute("data-annotation") === u.key)) == null ? void 0 : d.scrollIntoView) == null || s.call(d, { block: "nearest" });
  }, [u == null ? void 0 : u.serial, y]), /* @__PURE__ */ t("ol", { className: "reader-annotation-list", ref: b, children: h.map(({ page: r, items: d }) => {
    const s = d.map((l) => ye(l, k)), n = s.every((l) => l === s[0]) ? s[0] : "";
    return /* @__PURE__ */ A("li", { "data-annotation-page": r, children: [
      /* @__PURE__ */ A(I, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${r} 页`, onClick: () => c(r), children: [
        "第 ",
        r,
        " 页",
        n ? /* @__PURE__ */ t("span", { className: "reader-annotation-pane", children: n }) : null
      ] }),
      /* @__PURE__ */ t("ul", { children: d.map((l, m) => /* @__PURE__ */ t(we, { entry: l, where: n ? "" : s[m], active: (e == null ? void 0 : e.key) === l.key, editing: i === l.key, ...N }, l.key)) })
    ] }, r);
  }) });
}
const G = 10;
function Ae({ total: a, titled: e = !1, query: i, onQuery: o, filter: p, onFilter: c, copied: k, onCopy: N, onDownload: b }) {
  const h = a > G, f = a ? "" : "：还没有批注";
  return /* @__PURE__ */ A("div", { className: "reader-annotation-toolbar", children: [
    h ? /* @__PURE__ */ t(te, { type: "search", size: "sm", value: i, placeholder: `在 ${a} 条里找`, "aria-label": "搜批注", onChange: (u) => o(u.target.value) }) : /* @__PURE__ */ A("span", { className: "reader-annotation-total", children: [
      e ? /* @__PURE__ */ t("strong", { children: "批注" }) : null,
      a ? `${a} 条` : ""
    ] }),
    h ? /* @__PURE__ */ t(I, { className: "reader-note-icon", "aria-label": "只看写了字的", title: p === "written" ? "全部都看" : "只看写了字的", "aria-pressed": p === "written", onClick: () => c(p === "written" ? "all" : "written"), children: /* @__PURE__ */ t(ge, { ...x, "aria-hidden": !0 }) }) : null,
    /* @__PURE__ */ t(I, { className: "reader-note-icon", disabled: !a, "aria-label": "复制全部", title: k ? "已复制" : `复制全部（Markdown）${f}`, onClick: N, children: k ? /* @__PURE__ */ t(ke, { ...x, "aria-hidden": !0 }) : /* @__PURE__ */ t(_, { ...x, "aria-hidden": !0 }) }),
    /* @__PURE__ */ t(I, { className: "reader-note-icon", disabled: !a, "aria-label": "下载", title: `下载成 Markdown 文件${f}`, onClick: b, children: /* @__PURE__ */ t(be, { ...x, "aria-hidden": !0 }) })
  ] });
}
function Ie(a, e) {
  const i = URL.createObjectURL(new Blob([a], { type: "text/markdown;charset=utf-8" })), o = document.createElement("a");
  o.href = i, o.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`, o.click(), setTimeout(() => URL.revokeObjectURL(i), 1e3);
}
function je(a) {
  const { documentId: e } = J();
  return /* @__PURE__ */ t(Te, { ...a }, e);
}
function Te({ open: a, onClose: e }) {
  const { title: i, versionId: o, visibleMode: p, currentPage: c } = J(), k = le(), { canWrite: N, highlights: b, notes: h, annotations: f, focus: u, point: y, editing: r, setEditing: d, saver: s, remove: n, bridge: l, top: m } = ce(), [g, w] = R(""), [C, H] = R("all"), [M, F] = R(!1);
  S(() => {
    if (!M) return;
    const v = setTimeout(() => F(!1), 1200);
    return () => clearTimeout(v);
  }, [M]);
  const L = f.length > G, B = U(() => {
    if (!L) return f;
    const v = new Set(de(f, C, g));
    return f.filter((T) => v.has(T) || T.key === r || s.failures[T.key]);
  }, [f, L, C, g, r, s.failures]), P = j((v, T) => {
    k(v, T), ue() && e();
  }, [k, e]), Q = j((v) => {
    P(v.page, v.pane), y(v.key, "list");
  }, [P, y]), W = j((v) => void n(v).catch(() => {
  }), [n]), { create: O } = h, X = j(async (v, T) => {
    const $ = p === "translated" ? "translated" : "source", Z = await O({ page: v, pane: $, ...$ === "translated" && o ? { translationVersion: o } : {}, itemId: null, point: null, selectedText: "" }, T);
    y(`note:${Z.id}`, "page");
  }, [O, p, o, y]), q = [
    ...b.load.status === "failed" ? [{ what: "高亮", message: b.load.message, retry: b.reload }] : [],
    ...h.load.status === "failed" ? [{ what: "笔记", message: h.load.message, retry: h.reload }] : []
  ], Y = b.load.status === "loading" || h.load.status === "loading", z = q.length ? null : h.error || b.error;
  return /* @__PURE__ */ A(
    me,
    {
      id: "reader-annotations-panel",
      open: a,
      ariaLabel: "批注",
      className: "reader-annotations",
      onClose: e,
      children: [
        /* @__PURE__ */ A("div", { className: "reader-annotations-scroll", children: [
          /* @__PURE__ */ t("div", { ref: m.setHost }),
          /* @__PURE__ */ t(
            Ae,
            {
              total: f.length,
              titled: m.taken,
              query: g,
              onQuery: w,
              filter: C,
              onFilter: H,
              copied: M,
              onCopy: () => void V(K(B, i)).then(F),
              onDownload: () => Ie(K(B, i), i)
            }
          ),
          q.map(({ what: v, message: T, retry: $ }) => /* @__PURE__ */ A("p", { className: "reader-annotation-failure", role: "alert", children: [
            v,
            "没读出来：",
            T,
            /* @__PURE__ */ t(I, { variant: "ghost", size: "sm", onClick: $, children: "重试" })
          ] }, v)),
          z ? /* @__PURE__ */ t("p", { className: "reader-annotation-failure", role: "alert", children: z }) : null,
          B.length ? /* @__PURE__ */ t(
            Ce,
            {
              annotations: B,
              focus: u,
              editing: r,
              currentPage: c,
              startAtPage: !m.taken,
              onJumpPage: P,
              versionId: o,
              canWrite: N,
              setEditing: d,
              saver: s,
              notesReady: h.load.status === "ready",
              onRemove: W,
              onJump: Q,
              bridge: l
            }
          ) : q.length ? null : /* @__PURE__ */ t("p", { className: "reader-annotations-empty", children: f.length ? "没有对得上的。" : Y ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。" })
        ] }),
        N ? /* @__PURE__ */ t(ve, { drafts: s.drafts, currentPage: c, onSave: X }) : null
      ]
    }
  );
}
export {
  je as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-BOn7OA--.js.map

import { jsxs as I, jsx as n } from "react/jsx-runtime";
import { useState as x, useRef as M, useEffect as E, memo as ae, useMemo as _, useCallback as B } from "react";
import { Textarea as oe, Button as y, Input as re } from "@retainpdf/ui";
import { P as D, i as ie, A as se, h as J, j as le, N as ce, k as de, u as G, l as ue, m as me, n as pe, o as he, q as U } from "./ReaderApp-Cc_9ANpF.js";
import { R as fe } from "./ReaderPanelShell-BtjqCMQJ.js";
import { ImportantOnIcon as V, SMALL_ICON as ge, AskIcon as ke, ITEM_ICON as A, EditIcon as be, ImportantIcon as ve, CopyIcon as H, DeleteIcon as Ne, FilterIcon as Ce, DoneIcon as we, DownloadIcon as Ie } from "@retainpdf/icons";
function ye({ drafts: a, currentPage: e, onSave: i }) {
  const [o, m] = x(() => {
    var t;
    return ((t = a.get(D)) == null ? void 0 : t.text) ?? "";
  }), [c, k] = x(() => {
    var t;
    return Number((t = a.get(D)) == null ? void 0 : t.base) || 0;
  }), [C, b] = x(!1), [p, h] = x(""), f = M(null), w = M(!0);
  E(() => (w.current = !0, () => {
    w.current = !1;
  }), []);
  const r = c > 0, d = (t, l) => {
    m(t), a.set(D, t.trim() ? { text: t, base: String(l) } : null);
  }, s = async () => {
    var l;
    if (!o.trim() || C) return;
    const t = c || e() || 1;
    b(!0), h("");
    try {
      await i(t, o.trim());
      const g = ((l = a.get(D)) == null ? void 0 : l.text) ?? "", T = g === o ? "" : g.startsWith(o) ? g.slice(o.length).trimStart() : g, v = w.current && f.current !== null && document.activeElement === f.current, N = T || v ? e() || 1 : 0;
      d(T, N), k(N);
    } catch (g) {
      h(g instanceof Error ? g.message : String(g));
    } finally {
      b(!1);
    }
  };
  return /* @__PURE__ */ I("form", { className: "reader-annotation-composer", "data-open": r ? "true" : void 0, onSubmit: (t) => {
    t.preventDefault(), s();
  }, children: [
    /* @__PURE__ */ n(
      oe,
      {
        ref: f,
        rows: r ? 3 : 1,
        value: o,
        placeholder: "给这一页记一笔…",
        "aria-label": "给这一页记一笔",
        onFocus: () => k((t) => t || e() || 1),
        onBlur: () => {
          o.trim() || k(0);
        },
        onChange: (t) => d(t.target.value, c || e() || 1),
        onKeyDown: (t) => {
          ie(t.nativeEvent) || (t.key === "Enter" && (t.metaKey || t.ctrlKey) ? (t.preventDefault(), s()) : t.key === "Escape" && (t.stopPropagation(), t.currentTarget.blur()));
        }
      }
    ),
    r ? /* @__PURE__ */ I("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ n("span", { children: p ? `没存成：${p}` : `第 ${c} 页` }),
      /* @__PURE__ */ n(y, { type: "submit", variant: "primary", size: "sm", pending: C, disabled: !o.trim(), children: "记下" })
    ] }) : null
  ] });
}
function Ae({ body: a, onCite: e }) {
  const i = M(null), [o, m] = x(() => typeof IntersectionObserver > "u");
  return E(() => {
    if (o || !i.current) return;
    const c = new IntersectionObserver((k) => {
      k.some((C) => C.isIntersecting) && m(!0);
    }, { rootMargin: "200px" });
    return c.observe(i.current), () => c.disconnect();
  }, [o]), /* @__PURE__ */ n("div", { ref: i, children: o ? /* @__PURE__ */ n(ce, { body: a, onCite: e }) : /* @__PURE__ */ n("div", { className: "reader-note-body", children: a }) });
}
function Te(a, e) {
  var m, c;
  const i = ((m = a.highlight) == null ? void 0 : m.versionId) ?? ((c = a.note) == null ? void 0 : c.anchor.translationVersion) ?? null;
  return [a.pane === "translated" ? i && e && i !== e ? "另一版译文" : "译文" : "", a.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const Re = ae(function({ entry: e, where: i, active: o, editing: m, canWrite: c, setEditing: k, saver: C, notesReady: b, onImportant: p, onRemove: h, onJump: f, bridge: w }) {
  var T;
  const [r, d] = x(!1);
  E(() => {
    if (!r) return;
    const v = setTimeout(() => d(!1), 1200);
    return () => clearTimeout(v);
  }, [r]);
  const s = c && b && !e.favorite, t = m || !!C.failures[e.key], l = () => {
    s && k(e.key);
  }, g = (T = e.note) != null && T.source && w.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ I("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": o ? "true" : void 0, children: [
    e.quote ? /* @__PURE__ */ n(y, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => f(e), children: /* @__PURE__ */ n("span", { children: e.quote }) }) : null,
    t ? /* @__PURE__ */ n(se, { entry: e, saver: C, focused: m, onDone: (v) => k((N) => N === v ? null : N) }, C.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ n(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (v) => {
          var N, R;
          v.target.closest("a, sup.reader-note-cite") || !((R = (N = globalThis.getSelection) == null ? void 0 : N.call(globalThis)) != null && R.isCollapsed) || l();
        },
        children: /* @__PURE__ */ n(Ae, { body: e.body, onCite: (v) => {
          var N, R;
          return (R = (N = w.current).openCitation) == null ? void 0 : R.call(N, v);
        } })
      }
    ) : null,
    t ? null : /* @__PURE__ */ I("div", { className: "reader-annotation-foot", children: [
      e.important ? /* @__PURE__ */ I("span", { className: "reader-annotation-important", children: [
        /* @__PURE__ */ n(V, { ...ge, "aria-hidden": !0 }),
        "重点"
      ] }) : null,
      i ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: i }) : null,
      /* @__PURE__ */ I("span", { className: "reader-annotation-actions", children: [
        g ? /* @__PURE__ */ n(y, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var v, N;
          return (N = (v = w.current).backToConversation) == null ? void 0 : N.call(v, g);
        }, children: /* @__PURE__ */ n(ke, { ...A, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ n(y, { className: "reader-note-icon", disabled: !s, "aria-label": e.body ? "改" : "写批注", title: s ? e.body ? "改" : "写批注" : c ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: l, children: /* @__PURE__ */ n(be, { ...A, "aria-hidden": !0 }) }),
        e.favorite ? null : /* @__PURE__ */ n(y, { className: "reader-note-icon", "aria-pressed": e.important, "aria-label": e.important ? "取消重点" : "标为重点", title: e.important ? "取消重点" : "标为重点", onClick: () => p(e), children: e.important ? /* @__PURE__ */ n(V, { ...A, "aria-hidden": !0 }) : /* @__PURE__ */ n(ve, { ...A, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(y, { className: "reader-note-icon", "aria-label": "复制", title: r ? "已复制" : "复制", onClick: () => void J(le(e)).then(d), children: /* @__PURE__ */ n(H, { ...A, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(y, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => h(e), children: /* @__PURE__ */ n(Ne, { ...A, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function Se({ annotations: a, focus: e, editing: i, currentPage: o, startAtPage: m = !0, onJumpPage: c, versionId: k, ...C }) {
  const b = M(null), p = _(() => de(a), [a]), h = M(p);
  E(() => {
    var s, t, l;
    if (!m) return;
    const r = o(), d = h.current.find((g) => g.page >= r);
    d && d !== h.current[0] && ((l = (t = (s = b.current) == null ? void 0 : s.querySelector(`[data-annotation-page="${d.page}"]`)) == null ? void 0 : t.scrollIntoView) == null || l.call(t, { block: "start" }));
  }, []);
  const f = (e == null ? void 0 : e.from) === "page" ? e : null, w = !!(f && a.some((r) => r.key === f.key));
  return E(() => {
    var r, d, s;
    !f || !w || (s = (d = [...((r = b.current) == null ? void 0 : r.querySelectorAll("[data-annotation]")) ?? []].find((t) => t.getAttribute("data-annotation") === f.key)) == null ? void 0 : d.scrollIntoView) == null || s.call(d, { block: "nearest" });
  }, [f == null ? void 0 : f.serial, w]), /* @__PURE__ */ n("ol", { className: "reader-annotation-list", ref: b, children: p.map(({ page: r, items: d }) => {
    const s = d.map((l) => Te(l, k)), t = s.every((l) => l === s[0]) ? s[0] : "";
    return /* @__PURE__ */ I("li", { "data-annotation-page": r, children: [
      /* @__PURE__ */ I(y, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${r} 页`, onClick: () => c(r), children: [
        "第 ",
        r,
        " 页",
        t ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: t }) : null
      ] }),
      /* @__PURE__ */ n("ul", { children: d.map((l, g) => /* @__PURE__ */ n(Re, { entry: l, where: t ? "" : s[g], active: (e == null ? void 0 : e.key) === l.key, editing: i === l.key, ...C }, l.key)) })
    ] }, r);
  }) });
}
const Q = 10;
function xe({ total: a, titled: e = !1, query: i, onQuery: o, filter: m, onFilter: c, copied: k, onCopy: C, onDownload: b }) {
  const p = a > Q, h = a ? "" : "：还没有批注";
  return /* @__PURE__ */ I("div", { className: "reader-annotation-toolbar", children: [
    p ? /* @__PURE__ */ n(re, { type: "search", size: "sm", value: i, placeholder: `在 ${a} 条里找`, "aria-label": "搜批注", onChange: (f) => o(f.target.value) }) : /* @__PURE__ */ I("span", { className: "reader-annotation-total", children: [
      e ? /* @__PURE__ */ n("strong", { children: "批注" }) : null,
      a ? `${a} 条` : ""
    ] }),
    p ? /* @__PURE__ */ n(y, { className: "reader-note-icon", "aria-label": "只看写了字的", title: m === "written" ? "全部都看" : "只看写了字的", "aria-pressed": m === "written", onClick: () => c(m === "written" ? "all" : "written"), children: /* @__PURE__ */ n(Ce, { ...A, "aria-hidden": !0 }) }) : null,
    /* @__PURE__ */ n(y, { className: "reader-note-icon", disabled: !a, "aria-label": "复制全部", title: k ? "已复制" : `复制全部（Markdown）${h}`, onClick: C, children: k ? /* @__PURE__ */ n(we, { ...A, "aria-hidden": !0 }) : /* @__PURE__ */ n(H, { ...A, "aria-hidden": !0 }) }),
    /* @__PURE__ */ n(y, { className: "reader-note-icon", disabled: !a, "aria-label": "下载", title: `下载成 Markdown 文件${h}`, onClick: b, children: /* @__PURE__ */ n(Ie, { ...A, "aria-hidden": !0 }) })
  ] });
}
function Ee(a, e) {
  const i = URL.createObjectURL(new Blob([a], { type: "text/markdown;charset=utf-8" })), o = document.createElement("a");
  o.href = i, o.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`, o.click(), setTimeout(() => URL.revokeObjectURL(i), 1e3);
}
function Pe(a) {
  const { documentId: e } = G();
  return /* @__PURE__ */ n(Be, { ...a }, e);
}
function Be({ open: a, onClose: e }) {
  const { title: i, versionId: o, visibleMode: m, currentPage: c } = G(), k = ue(), { canWrite: C, highlights: b, notes: p, annotations: h, focus: f, point: w, editing: r, setEditing: d, saver: s, setImportant: t, remove: l, bridge: g, top: T } = me(), [v, N] = x(""), [R, W] = x("all"), [L, q] = x(!1);
  E(() => {
    if (!L) return;
    const u = setTimeout(() => q(!1), 1200);
    return () => clearTimeout(u);
  }, [L]);
  const F = h.length > Q, $ = _(() => {
    if (!F) return h;
    const u = new Set(pe(h, R, v));
    return h.filter((S) => u.has(S) || S.key === r || s.failures[S.key]);
  }, [h, F, R, v, r, s.failures]), O = B((u, S) => {
    k(u, S), he() && e();
  }, [k, e]), X = B((u) => {
    O(u.page, u.pane), w(u.key, "list");
  }, [O, w]), Y = B((u) => void l(u).catch(() => {
  }), [l]), Z = B((u) => void t(u, !u.important), [t]), { create: z } = p, ee = B(async (u, S) => {
    const j = m === "translated" ? "translated" : "source", te = await z({ page: u, pane: j, ...j === "translated" && o ? { translationVersion: o } : {}, itemId: null, point: null, selectedText: "" }, S);
    w(`note:${te.id}`, "page");
  }, [z, m, o, w]), P = [
    ...b.load.status === "failed" ? [{ what: "高亮", message: b.load.message, retry: b.reload }] : [],
    ...p.load.status === "failed" ? [{ what: "笔记", message: p.load.message, retry: p.reload }] : []
  ], ne = b.load.status === "loading" || p.load.status === "loading", K = P.length ? null : p.error || b.error;
  return /* @__PURE__ */ I(
    fe,
    {
      id: "reader-annotations-panel",
      open: a,
      ariaLabel: "批注",
      className: "reader-annotations",
      onClose: e,
      children: [
        /* @__PURE__ */ I("div", { className: "reader-annotations-scroll", children: [
          /* @__PURE__ */ n("div", { ref: T.setHost }),
          /* @__PURE__ */ n(
            xe,
            {
              total: h.length,
              titled: T.taken,
              query: v,
              onQuery: N,
              filter: R,
              onFilter: W,
              copied: L,
              onCopy: () => void J(U($, i)).then(q),
              onDownload: () => Ee(U($, i), i)
            }
          ),
          P.map(({ what: u, message: S, retry: j }) => /* @__PURE__ */ I("p", { className: "reader-annotation-failure", role: "alert", children: [
            u,
            "没读出来：",
            S,
            /* @__PURE__ */ n(y, { variant: "ghost", size: "sm", onClick: j, children: "重试" })
          ] }, u)),
          K ? /* @__PURE__ */ n("p", { className: "reader-annotation-failure", role: "alert", children: K }) : null,
          $.length ? /* @__PURE__ */ n(
            Se,
            {
              annotations: $,
              focus: f,
              editing: r,
              currentPage: c,
              startAtPage: !T.taken,
              onJumpPage: O,
              versionId: o,
              canWrite: C,
              setEditing: d,
              saver: s,
              notesReady: p.load.status === "ready",
              onImportant: Z,
              onRemove: Y,
              onJump: X,
              bridge: g
            }
          ) : P.length ? null : /* @__PURE__ */ n("p", { className: "reader-annotations-empty", children: h.length ? "没有对得上的。" : ne ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。" })
        ] }),
        C ? /* @__PURE__ */ n(ye, { drafts: s.drafts, currentPage: c, onSave: ee }) : null
      ]
    }
  );
}
export {
  Pe as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-BvnWH2lY.js.map

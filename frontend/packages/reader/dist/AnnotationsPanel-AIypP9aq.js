import { jsxs as N, jsx as n, Fragment as ne } from "react/jsx-runtime";
import { useState as I, useRef as B, useEffect as S, memo as ae, useMemo as U, useCallback as $ } from "react";
import { Textarea as oe, Button as A, Input as re } from "@retainpdf/ui";
import { R as ie } from "./ReaderPanelShell-BtjqCMQJ.js";
import { P as D, i as le, A as se, h as ce, N as de, j as ue, u as _, k as me, l as pe, m as K } from "./ReaderApp-DItHSzpg.js";
import { AskIcon as he, ITEM_ICON as R, EditIcon as fe, CopyIcon as G, DeleteIcon as ge, FilterIcon as be, DoneIcon as ke, DownloadIcon as ve } from "@retainpdf/icons";
async function W(a) {
  var r, o;
  try {
    if ((o = (r = globalThis.navigator) == null ? void 0 : r.clipboard) != null && o.writeText)
      return await globalThis.navigator.clipboard.writeText(a), !0;
  } catch {
  }
  const e = document.createElement("textarea");
  e.value = a, e.style.cssText = "position:fixed;top:0;left:-9999px", document.body.append(e), e.select();
  try {
    return document.execCommand("copy");
  } catch {
    return !1;
  } finally {
    e.remove();
  }
}
function ye({ drafts: a, currentPage: e, onSave: r }) {
  const [o, d] = I(() => {
    var t;
    return ((t = a.get(D)) == null ? void 0 : t.text) ?? "";
  }), [u, b] = I(() => {
    var t;
    return Number((t = a.get(D)) == null ? void 0 : t.base) || 0;
  }), [y, w] = I(!1), [k, p] = I(""), i = B(null), C = B(!0);
  S(() => (C.current = !0, () => {
    C.current = !1;
  }), []);
  const l = u > 0, s = (t, c) => {
    d(t), a.set(D, t.trim() ? { text: t, base: String(c) } : null);
  }, h = async () => {
    var c;
    if (!o.trim() || y) return;
    const t = u || e() || 1;
    w(!0), p("");
    try {
      await r(t, o.trim());
      const g = ((c = a.get(D)) == null ? void 0 : c.text) ?? "", f = g === o ? "" : g.startsWith(o) ? g.slice(o.length).trimStart() : g, m = C.current && i.current !== null && document.activeElement === i.current, T = f || m ? e() || 1 : 0;
      s(f, T), b(T);
    } catch (g) {
      p(g instanceof Error ? g.message : String(g));
    } finally {
      w(!1);
    }
  };
  return /* @__PURE__ */ N("form", { className: "reader-annotation-composer", "data-open": l ? "true" : void 0, onSubmit: (t) => {
    t.preventDefault(), h();
  }, children: [
    /* @__PURE__ */ n(
      oe,
      {
        ref: i,
        rows: l ? 3 : 1,
        value: o,
        placeholder: "给这一页记一笔…",
        "aria-label": "给这一页记一笔",
        onFocus: () => b((t) => t || e() || 1),
        onBlur: () => {
          o.trim() || b(0);
        },
        onChange: (t) => s(t.target.value, u || e() || 1),
        onKeyDown: (t) => {
          le(t.nativeEvent) || (t.key === "Enter" && (t.metaKey || t.ctrlKey) ? (t.preventDefault(), h()) : t.key === "Escape" && (t.stopPropagation(), t.currentTarget.blur()));
        }
      }
    ),
    l ? /* @__PURE__ */ N("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ n("span", { children: k ? `没存成：${k}` : `第 ${u} 页` }),
      /* @__PURE__ */ n(A, { type: "submit", variant: "primary", size: "sm", pending: y, disabled: !o.trim(), children: "记下" })
    ] }) : null
  ] });
}
function we({ body: a, onCite: e }) {
  const r = B(null), [o, d] = I(() => typeof IntersectionObserver > "u");
  return S(() => {
    if (o || !r.current) return;
    const u = new IntersectionObserver((b) => {
      b.some((y) => y.isIntersecting) && d(!0);
    }, { rootMargin: "200px" });
    return u.observe(r.current), () => u.disconnect();
  }, [o]), /* @__PURE__ */ n("div", { ref: r, children: o ? /* @__PURE__ */ n(de, { body: a, onCite: e }) : /* @__PURE__ */ n("div", { className: "reader-note-body", children: a }) });
}
function Ne(a, e) {
  var d, u;
  const r = ((d = a.highlight) == null ? void 0 : d.versionId) ?? ((u = a.note) == null ? void 0 : u.anchor.translationVersion) ?? null;
  return [a.pane === "translated" ? r && e && r !== e ? "另一版译文" : "译文" : "", a.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const Ce = ae(function({ entry: e, where: r, active: o, editing: d, canWrite: u, setEditing: b, saver: y, notesReady: w, onRemove: k, onJump: p, bridge: i }) {
  var g;
  const [C, l] = I(!1);
  S(() => {
    if (!C) return;
    const f = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(f);
  }, [C]);
  const s = u && w && !e.favorite, h = d || !!y.failures[e.key], t = () => {
    s && b(e.key);
  }, c = (g = e.note) != null && g.source && i.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ N("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": o ? "true" : void 0, children: [
    e.quote ? /* @__PURE__ */ n(A, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => p(e), children: /* @__PURE__ */ n("span", { children: e.quote }) }) : null,
    h ? /* @__PURE__ */ n(se, { entry: e, saver: y, focused: d, onDone: (f) => b((m) => m === f ? null : m) }, y.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ n(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (f) => {
          var m, T;
          f.target.closest("a, sup.reader-note-cite") || !((T = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) != null && T.isCollapsed) || t();
        },
        children: /* @__PURE__ */ n(we, { body: e.body, onCite: (f) => {
          var m, T;
          return (T = (m = i.current).openCitation) == null ? void 0 : T.call(m, f);
        } })
      }
    ) : null,
    h ? null : /* @__PURE__ */ N("div", { className: "reader-annotation-foot", children: [
      r ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: r }) : null,
      /* @__PURE__ */ N("span", { className: "reader-annotation-actions", children: [
        c ? /* @__PURE__ */ n(A, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var f, m;
          return (m = (f = i.current).backToConversation) == null ? void 0 : m.call(f, c);
        }, children: /* @__PURE__ */ n(he, { ...R, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ n(A, { className: "reader-note-icon", disabled: !s, "aria-label": e.body ? "改" : "写批注", title: s ? e.body ? "改" : "写批注" : u ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: t, children: /* @__PURE__ */ n(fe, { ...R, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(A, { className: "reader-note-icon", "aria-label": "复制", title: C ? "已复制" : "复制", onClick: () => void W(ce(e)).then(l), children: /* @__PURE__ */ n(G, { ...R, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(A, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => k(e), children: /* @__PURE__ */ n(ge, { ...R, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function Te({ annotations: a, focus: e, editing: r, currentPage: o, startAtPage: d = !0, onJumpPage: u, versionId: b, ...y }) {
  const w = B(null), k = U(() => ue(a), [a]), p = B(k);
  S(() => {
    var h, t, c;
    if (!d) return;
    const l = o(), s = p.current.find((g) => g.page >= l);
    s && s !== p.current[0] && ((c = (t = (h = w.current) == null ? void 0 : h.querySelector(`[data-annotation-page="${s.page}"]`)) == null ? void 0 : t.scrollIntoView) == null || c.call(t, { block: "start" }));
  }, []);
  const i = (e == null ? void 0 : e.from) === "page" ? e : null, C = !!(i && a.some((l) => l.key === i.key));
  return S(() => {
    var l, s, h;
    !i || !C || (h = (s = [...((l = w.current) == null ? void 0 : l.querySelectorAll("[data-annotation]")) ?? []].find((t) => t.getAttribute("data-annotation") === i.key)) == null ? void 0 : s.scrollIntoView) == null || h.call(s, { block: "nearest" });
  }, [i == null ? void 0 : i.serial, C]), /* @__PURE__ */ n("ol", { className: "reader-annotation-list", ref: w, children: k.map(({ page: l, items: s }) => {
    const h = s.map((c) => Ne(c, b)), t = h.every((c) => c === h[0]) ? h[0] : "";
    return /* @__PURE__ */ N("li", { "data-annotation-page": l, children: [
      /* @__PURE__ */ N(A, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${l} 页`, onClick: () => u(l), children: [
        "第 ",
        l,
        " 页",
        t ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: t }) : null
      ] }),
      /* @__PURE__ */ n("ul", { children: s.map((c, g) => /* @__PURE__ */ n(Ce, { entry: c, where: t ? "" : h[g], active: (e == null ? void 0 : e.key) === c.key, editing: r === c.key, ...y }, c.key)) })
    ] }, l);
  }) });
}
const H = 10;
function xe({ total: a, titled: e = !1, query: r, onQuery: o, filter: d, onFilter: u, copied: b, onCopy: y, onDownload: w }) {
  const k = a > H, p = a ? "" : "：还没有批注";
  return /* @__PURE__ */ N("div", { className: "reader-annotation-toolbar", children: [
    k ? /* @__PURE__ */ n(re, { type: "search", size: "sm", value: r, placeholder: `在 ${a} 条里找`, "aria-label": "搜批注", onChange: (i) => o(i.target.value) }) : /* @__PURE__ */ N("span", { className: "reader-annotation-total", children: [
      e ? /* @__PURE__ */ n("strong", { children: "批注" }) : null,
      a ? `${a} 条` : ""
    ] }),
    k ? /* @__PURE__ */ n(A, { className: "reader-note-icon", "aria-label": "只看写了字的", title: d === "written" ? "全部都看" : "只看写了字的", "aria-pressed": d === "written", onClick: () => u(d === "written" ? "all" : "written"), children: /* @__PURE__ */ n(be, { ...R, "aria-hidden": !0 }) }) : null,
    /* @__PURE__ */ n(A, { className: "reader-note-icon", disabled: !a, "aria-label": "复制全部", title: b ? "已复制" : `复制全部（Markdown）${p}`, onClick: y, children: b ? /* @__PURE__ */ n(ke, { ...R, "aria-hidden": !0 }) : /* @__PURE__ */ n(G, { ...R, "aria-hidden": !0 }) }),
    /* @__PURE__ */ n(A, { className: "reader-note-icon", disabled: !a, "aria-label": "下载", title: `下载成 Markdown 文件${p}`, onClick: w, children: /* @__PURE__ */ n(ve, { ...R, "aria-hidden": !0 }) })
  ] });
}
const Ae = "(max-width: 899px)";
function Ie(a, e) {
  const r = URL.createObjectURL(new Blob([a], { type: "text/markdown;charset=utf-8" })), o = document.createElement("a");
  o.href = r, o.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`, o.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
}
function Pe(a) {
  const { documentId: e } = _();
  return /* @__PURE__ */ n(Re, { ...a }, e);
}
function Re({ open: a, onClose: e }) {
  const { title: r, versionId: o, visibleMode: d, setWorkspace: u, goToPage: b, currentPage: y } = _(), { canWrite: w, highlights: k, notes: p, annotations: i, focus: C, point: l, editing: s, setEditing: h, saver: t, remove: c, bridge: g, top: f, view: m } = me(), [T, J] = I(""), [P, Q] = I("all"), [j, O] = I(!1);
  S(() => {
    if (!j) return;
    const v = setTimeout(() => O(!1), 1200);
    return () => clearTimeout(v);
  }, [j]);
  const L = i.length > H, M = U(() => {
    if (!L) return i;
    const v = new Set(pe(i, P, T));
    return i.filter((x) => v.has(x) || x.key === s || t.failures[x.key]);
  }, [i, L, P, T, s, t.failures]), q = $((v, x) => {
    var E;
    x && d !== "compare" && d !== x && u(x), b(v, x, "批注"), (E = globalThis.matchMedia) != null && E.call(globalThis, Ae).matches && e();
  }, [d, u, b, e]), X = $((v) => {
    q(v.page, v.pane), l(v.key, "list");
  }, [q, l]), Y = $((v) => void c(v).catch(() => {
  }), [c]), { create: z } = p, Z = $(async (v, x) => {
    const E = d === "translated" ? "translated" : "source", te = await z({ page: v, pane: E, ...E === "translated" && o ? { translationVersion: o } : {}, itemId: null, point: null, selectedText: "" }, x);
    l(`note:${te.id}`, "page");
  }, [z, d, o, l]), F = [
    ...k.load.status === "failed" ? [{ what: "高亮", message: k.load.message, retry: k.reload }] : [],
    ...p.load.status === "failed" ? [{ what: "笔记", message: p.load.message, retry: p.reload }] : []
  ], ee = k.load.status === "loading" || p.load.status === "loading", V = F.length ? null : p.error || k.error;
  return /* @__PURE__ */ N(
    ie,
    {
      id: "reader-annotations-panel",
      open: a,
      ariaLabel: "批注",
      className: "reader-annotations",
      onClose: e,
      children: [
        /* @__PURE__ */ N("div", { className: "reader-annotations-scroll", "data-view": m, children: [
          /* @__PURE__ */ n("div", { ref: f.setHost, className: "reader-annotations-top" }),
          m === "quiz" ? f.taken ? null : /* @__PURE__ */ n("p", { className: "reader-annotations-empty", children: "还没有考题。在书页上选一段字，点「考考我」。" }) : /* @__PURE__ */ N(ne, { children: [
            /* @__PURE__ */ n(
              xe,
              {
                total: i.length,
                titled: f.taken && m === "all",
                query: T,
                onQuery: J,
                filter: P,
                onFilter: Q,
                copied: j,
                onCopy: () => void W(K(M, r)).then(O),
                onDownload: () => Ie(K(M, r), r)
              }
            ),
            F.map(({ what: v, message: x, retry: E }) => /* @__PURE__ */ N("p", { className: "reader-annotation-failure", role: "alert", children: [
              v,
              "没读出来：",
              x,
              /* @__PURE__ */ n(A, { variant: "ghost", size: "sm", onClick: E, children: "重试" })
            ] }, v)),
            V ? /* @__PURE__ */ n("p", { className: "reader-annotation-failure", role: "alert", children: V }) : null,
            M.length ? /* @__PURE__ */ n(
              Te,
              {
                annotations: M,
                focus: C,
                editing: s,
                currentPage: y,
                startAtPage: !f.taken || m === "notes",
                onJumpPage: q,
                versionId: o,
                canWrite: w,
                setEditing: h,
                saver: t,
                notesReady: p.load.status === "ready",
                onRemove: Y,
                onJump: X,
                bridge: g
              }
            ) : F.length ? null : /* @__PURE__ */ n("p", { className: "reader-annotations-empty", children: i.length ? "没有对得上的。" : ee ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。" })
          ] })
        ] }),
        w && m !== "quiz" ? /* @__PURE__ */ n(ye, { drafts: t.drafts, currentPage: y, onSave: Z }) : null
      ]
    }
  );
}
export {
  Pe as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-AIypP9aq.js.map

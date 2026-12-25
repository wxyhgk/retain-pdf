import { jsxs as T, jsx as n } from "react/jsx-runtime";
import { useState as I, useRef as B, useEffect as S, memo as te, useMemo as U, useCallback as $ } from "react";
import { Textarea as ne, Button as x, Input as ae } from "@retainpdf/ui";
import { R as oe } from "./ReaderPanelShell-BtjqCMQJ.js";
import { P as D, i as re, A as ie, h as le, N as se, j as ce, u as _, k as de, l as ue, m as K } from "./ReaderApp-Bq3fZibj.js";
import { AskIcon as me, ITEM_ICON as R, EditIcon as pe, CopyIcon as G, DeleteIcon as he, FilterIcon as fe, DoneIcon as ge, DownloadIcon as be } from "@retainpdf/icons";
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
function ke({ drafts: a, currentPage: e, onSave: r }) {
  const [o, d] = I(() => {
    var t;
    return ((t = a.get(D)) == null ? void 0 : t.text) ?? "";
  }), [u, b] = I(() => {
    var t;
    return Number((t = a.get(D)) == null ? void 0 : t.base) || 0;
  }), [y, w] = I(!1), [k, m] = I(""), i = B(null), N = B(!0);
  S(() => (N.current = !0, () => {
    N.current = !1;
  }), []);
  const l = u > 0, s = (t, c) => {
    d(t), a.set(D, t.trim() ? { text: t, base: String(c) } : null);
  }, p = async () => {
    var c;
    if (!o.trim() || y) return;
    const t = u || e() || 1;
    w(!0), m("");
    try {
      await r(t, o.trim());
      const h = ((c = a.get(D)) == null ? void 0 : c.text) ?? "", f = h === o ? "" : h.startsWith(o) ? h.slice(o.length).trimStart() : h, g = N.current && i.current !== null && document.activeElement === i.current, A = f || g ? e() || 1 : 0;
      s(f, A), b(A);
    } catch (h) {
      m(h instanceof Error ? h.message : String(h));
    } finally {
      w(!1);
    }
  };
  return /* @__PURE__ */ T("form", { className: "reader-annotation-composer", "data-open": l ? "true" : void 0, onSubmit: (t) => {
    t.preventDefault(), p();
  }, children: [
    /* @__PURE__ */ n(
      ne,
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
          re(t.nativeEvent) || (t.key === "Enter" && (t.metaKey || t.ctrlKey) ? (t.preventDefault(), p()) : t.key === "Escape" && (t.stopPropagation(), t.currentTarget.blur()));
        }
      }
    ),
    l ? /* @__PURE__ */ T("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ n("span", { children: k ? `没存成：${k}` : `第 ${u} 页` }),
      /* @__PURE__ */ n(x, { type: "submit", variant: "primary", size: "sm", pending: y, disabled: !o.trim(), children: "记下" })
    ] }) : null
  ] });
}
function ve({ body: a, onCite: e }) {
  const r = B(null), [o, d] = I(() => typeof IntersectionObserver > "u");
  return S(() => {
    if (o || !r.current) return;
    const u = new IntersectionObserver((b) => {
      b.some((y) => y.isIntersecting) && d(!0);
    }, { rootMargin: "200px" });
    return u.observe(r.current), () => u.disconnect();
  }, [o]), /* @__PURE__ */ n("div", { ref: r, children: o ? /* @__PURE__ */ n(se, { body: a, onCite: e }) : /* @__PURE__ */ n("div", { className: "reader-note-body", children: a }) });
}
function ye(a, e) {
  var d, u;
  const r = ((d = a.highlight) == null ? void 0 : d.versionId) ?? ((u = a.note) == null ? void 0 : u.anchor.translationVersion) ?? null;
  return [a.pane === "translated" ? r && e && r !== e ? "另一版译文" : "译文" : "", a.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const we = te(function({ entry: e, where: r, active: o, editing: d, canWrite: u, setEditing: b, saver: y, notesReady: w, onRemove: k, onJump: m, bridge: i }) {
  var h;
  const [N, l] = I(!1);
  S(() => {
    if (!N) return;
    const f = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(f);
  }, [N]);
  const s = u && w && !e.favorite, p = d || !!y.failures[e.key], t = () => {
    s && b(e.key);
  }, c = (h = e.note) != null && h.source && i.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ T("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": o ? "true" : void 0, children: [
    e.quote ? /* @__PURE__ */ n(x, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => m(e), children: /* @__PURE__ */ n("span", { children: e.quote }) }) : null,
    p ? /* @__PURE__ */ n(ie, { entry: e, saver: y, focused: d, onDone: (f) => b((g) => g === f ? null : g) }, y.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ n(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (f) => {
          var g, A;
          f.target.closest("a, sup.reader-note-cite") || !((A = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) != null && A.isCollapsed) || t();
        },
        children: /* @__PURE__ */ n(ve, { body: e.body, onCite: (f) => {
          var g, A;
          return (A = (g = i.current).openCitation) == null ? void 0 : A.call(g, f);
        } })
      }
    ) : null,
    p ? null : /* @__PURE__ */ T("div", { className: "reader-annotation-foot", children: [
      r ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: r }) : null,
      /* @__PURE__ */ T("span", { className: "reader-annotation-actions", children: [
        c ? /* @__PURE__ */ n(x, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var f, g;
          return (g = (f = i.current).backToConversation) == null ? void 0 : g.call(f, c);
        }, children: /* @__PURE__ */ n(me, { ...R, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ n(x, { className: "reader-note-icon", disabled: !s, "aria-label": e.body ? "改" : "写批注", title: s ? e.body ? "改" : "写批注" : u ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: t, children: /* @__PURE__ */ n(pe, { ...R, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(x, { className: "reader-note-icon", "aria-label": "复制", title: N ? "已复制" : "复制", onClick: () => void W(le(e)).then(l), children: /* @__PURE__ */ n(G, { ...R, "aria-hidden": !0 }) }),
        /* @__PURE__ */ n(x, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => k(e), children: /* @__PURE__ */ n(he, { ...R, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function Ne({ annotations: a, focus: e, editing: r, currentPage: o, startAtPage: d = !0, onJumpPage: u, versionId: b, ...y }) {
  const w = B(null), k = U(() => ce(a), [a]), m = B(k);
  S(() => {
    var p, t, c;
    if (!d) return;
    const l = o(), s = m.current.find((h) => h.page >= l);
    s && s !== m.current[0] && ((c = (t = (p = w.current) == null ? void 0 : p.querySelector(`[data-annotation-page="${s.page}"]`)) == null ? void 0 : t.scrollIntoView) == null || c.call(t, { block: "start" }));
  }, []);
  const i = (e == null ? void 0 : e.from) === "page" ? e : null, N = !!(i && a.some((l) => l.key === i.key));
  return S(() => {
    var l, s, p;
    !i || !N || (p = (s = [...((l = w.current) == null ? void 0 : l.querySelectorAll("[data-annotation]")) ?? []].find((t) => t.getAttribute("data-annotation") === i.key)) == null ? void 0 : s.scrollIntoView) == null || p.call(s, { block: "nearest" });
  }, [i == null ? void 0 : i.serial, N]), /* @__PURE__ */ n("ol", { className: "reader-annotation-list", ref: w, children: k.map(({ page: l, items: s }) => {
    const p = s.map((c) => ye(c, b)), t = p.every((c) => c === p[0]) ? p[0] : "";
    return /* @__PURE__ */ T("li", { "data-annotation-page": l, children: [
      /* @__PURE__ */ T(x, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${l} 页`, onClick: () => u(l), children: [
        "第 ",
        l,
        " 页",
        t ? /* @__PURE__ */ n("span", { className: "reader-annotation-pane", children: t }) : null
      ] }),
      /* @__PURE__ */ n("ul", { children: s.map((c, h) => /* @__PURE__ */ n(we, { entry: c, where: t ? "" : p[h], active: (e == null ? void 0 : e.key) === c.key, editing: r === c.key, ...y }, c.key)) })
    ] }, l);
  }) });
}
const H = 10;
function Ce({ total: a, titled: e = !1, query: r, onQuery: o, filter: d, onFilter: u, copied: b, onCopy: y, onDownload: w }) {
  const k = a > H, m = a ? "" : "：还没有批注";
  return /* @__PURE__ */ T("div", { className: "reader-annotation-toolbar", children: [
    k ? /* @__PURE__ */ n(ae, { type: "search", size: "sm", value: r, placeholder: `在 ${a} 条里找`, "aria-label": "搜批注", onChange: (i) => o(i.target.value) }) : /* @__PURE__ */ T("span", { className: "reader-annotation-total", children: [
      e ? /* @__PURE__ */ n("strong", { children: "批注" }) : null,
      a ? `${a} 条` : ""
    ] }),
    k ? /* @__PURE__ */ n(x, { className: "reader-note-icon", "aria-label": "只看写了字的", title: d === "written" ? "全部都看" : "只看写了字的", "aria-pressed": d === "written", onClick: () => u(d === "written" ? "all" : "written"), children: /* @__PURE__ */ n(fe, { ...R, "aria-hidden": !0 }) }) : null,
    /* @__PURE__ */ n(x, { className: "reader-note-icon", disabled: !a, "aria-label": "复制全部", title: b ? "已复制" : `复制全部（Markdown）${m}`, onClick: y, children: b ? /* @__PURE__ */ n(ge, { ...R, "aria-hidden": !0 }) : /* @__PURE__ */ n(G, { ...R, "aria-hidden": !0 }) }),
    /* @__PURE__ */ n(x, { className: "reader-note-icon", disabled: !a, "aria-label": "下载", title: `下载成 Markdown 文件${m}`, onClick: w, children: /* @__PURE__ */ n(be, { ...R, "aria-hidden": !0 }) })
  ] });
}
const Te = "(max-width: 899px)";
function xe(a, e) {
  const r = URL.createObjectURL(new Blob([a], { type: "text/markdown;charset=utf-8" })), o = document.createElement("a");
  o.href = r, o.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 批注.md`, o.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
}
function $e(a) {
  const { documentId: e } = _();
  return /* @__PURE__ */ n(Ae, { ...a }, e);
}
function Ae({ open: a, onClose: e }) {
  const { title: r, versionId: o, visibleMode: d, setWorkspace: u, goToPage: b, currentPage: y } = _(), { canWrite: w, highlights: k, notes: m, annotations: i, focus: N, point: l, editing: s, setEditing: p, saver: t, remove: c, bridge: h, top: f } = de(), [g, A] = I(""), [P, J] = I("all"), [j, L] = I(!1);
  S(() => {
    if (!j) return;
    const v = setTimeout(() => L(!1), 1200);
    return () => clearTimeout(v);
  }, [j]);
  const q = i.length > H, M = U(() => {
    if (!q) return i;
    const v = new Set(ue(i, P, g));
    return i.filter((C) => v.has(C) || C.key === s || t.failures[C.key]);
  }, [i, q, P, g, s, t.failures]), O = $((v, C) => {
    var E;
    C && d !== "compare" && d !== C && u(C), b(v, C, "批注"), (E = globalThis.matchMedia) != null && E.call(globalThis, Te).matches && e();
  }, [d, u, b, e]), Q = $((v) => {
    O(v.page, v.pane), l(v.key, "list");
  }, [O, l]), X = $((v) => void c(v).catch(() => {
  }), [c]), { create: V } = m, Y = $(async (v, C) => {
    const E = d === "translated" ? "translated" : "source", ee = await V({ page: v, pane: E, ...E === "translated" && o ? { translationVersion: o } : {}, itemId: null, point: null, selectedText: "" }, C);
    l(`note:${ee.id}`, "page");
  }, [V, d, o, l]), F = [
    ...k.load.status === "failed" ? [{ what: "高亮", message: k.load.message, retry: k.reload }] : [],
    ...m.load.status === "failed" ? [{ what: "笔记", message: m.load.message, retry: m.reload }] : []
  ], Z = k.load.status === "loading" || m.load.status === "loading", z = F.length ? null : m.error || k.error;
  return /* @__PURE__ */ T(
    oe,
    {
      id: "reader-annotations-panel",
      open: a,
      ariaLabel: "批注",
      className: "reader-annotations",
      onClose: e,
      children: [
        /* @__PURE__ */ T("div", { className: "reader-annotations-scroll", children: [
          /* @__PURE__ */ n("div", { ref: f.setHost }),
          /* @__PURE__ */ n(
            Ce,
            {
              total: i.length,
              titled: f.taken,
              query: g,
              onQuery: A,
              filter: P,
              onFilter: J,
              copied: j,
              onCopy: () => void W(K(M, r)).then(L),
              onDownload: () => xe(K(M, r), r)
            }
          ),
          F.map(({ what: v, message: C, retry: E }) => /* @__PURE__ */ T("p", { className: "reader-annotation-failure", role: "alert", children: [
            v,
            "没读出来：",
            C,
            /* @__PURE__ */ n(x, { variant: "ghost", size: "sm", onClick: E, children: "重试" })
          ] }, v)),
          z ? /* @__PURE__ */ n("p", { className: "reader-annotation-failure", role: "alert", children: z }) : null,
          M.length ? /* @__PURE__ */ n(
            Ne,
            {
              annotations: M,
              focus: N,
              editing: s,
              currentPage: y,
              startAtPage: !f.taken,
              onJumpPage: O,
              versionId: o,
              canWrite: w,
              setEditing: p,
              saver: t,
              notesReady: m.load.status === "ready",
              onRemove: X,
              onJump: Q,
              bridge: h
            }
          ) : F.length ? null : /* @__PURE__ */ n("p", { className: "reader-annotations-empty", children: i.length ? "没有对得上的。" : Z ? "正在读…" : "在书页上选一段字，点「高亮」或「批注」。" })
        ] }),
        w ? /* @__PURE__ */ n(ke, { drafts: t.drafts, currentPage: y, onSave: Y }) : null
      ]
    }
  );
}
export {
  $e as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-DgJ5Xu1X.js.map

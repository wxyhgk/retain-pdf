import { jsxs as N, jsx as t } from "react/jsx-runtime";
import { useState as B, useRef as j, useEffect as O, memo as fe, useMemo as _, useCallback as M } from "react";
import { Textarea as ge, Button as b, Input as ke } from "@retainpdf/ui";
import { R as ve } from "./ReaderPanelShell-BtjqCMQJ.js";
import { P as V, q as be, v as Ne, A as Ce, w as we, x as Ie, N as ye, y as Te, z as xe, B as Ae, u as oe, C as Re, D as Ee, E as Se, F as De, G as Le, H as Be, I as ae, J as Me } from "./ReaderApp-CD05UneY.js";
import { ImportantOnIcon as ne, SMALL_ICON as Oe, AskIcon as qe, ITEM_ICON as E, EditIcon as $e, ImportantIcon as je, CopyIcon as Q, DeleteIcon as ze, DoneIcon as re, DownloadIcon as Fe, PinnedIcon as Ke, PinIcon as Je } from "@retainpdf/icons";
async function X(a) {
  var n, r;
  try {
    if ((r = (n = globalThis.navigator) == null ? void 0 : n.clipboard) != null && r.writeText)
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
function Ue({ drafts: a, currentPage: e, onSave: n }) {
  const [r, u] = B(() => {
    var o;
    return ((o = a.get(V)) == null ? void 0 : o.text) ?? "";
  }), [m, y] = B(() => {
    var o;
    return Number((o = a.get(V)) == null ? void 0 : o.base) || 0;
  }), [i, T] = B(!1), [x, k] = B(""), f = j(null), A = j(!0);
  O(() => (A.current = !0, () => {
    A.current = !1;
  }), []);
  const h = m > 0, R = (o, C) => {
    u(o), a.set(V, o.trim() ? { text: o, base: String(C) } : null);
  }, v = async () => {
    var C;
    if (!r.trim() || i) return;
    const o = m || e() || 1;
    T(!0), k("");
    try {
      await n(o, r.trim());
      const w = ((C = a.get(V)) == null ? void 0 : C.text) ?? "", c = w === r ? "" : w.startsWith(r) ? w.slice(r.length).trimStart() : w, p = A.current && f.current !== null && document.activeElement === f.current, l = c || p ? e() || 1 : 0;
      R(c, l), y(l);
    } catch (w) {
      k(w instanceof Error ? w.message : String(w));
    } finally {
      T(!1);
    }
  };
  return /* @__PURE__ */ N("form", { className: "reader-annotation-composer", "data-open": h ? "true" : void 0, onSubmit: (o) => {
    o.preventDefault(), v();
  }, children: [
    /* @__PURE__ */ t(
      ge,
      {
        ref: f,
        rows: h ? 3 : 1,
        value: r,
        placeholder: "给这一页记一笔…",
        "aria-label": "给这一页记一笔",
        onFocus: () => y((o) => o || e() || 1),
        onBlur: () => {
          r.trim() || y(0);
        },
        onChange: (o) => R(o.target.value, m || e() || 1),
        onKeyDown: (o) => {
          be(o.nativeEvent) || (o.key === "Enter" && (o.metaKey || o.ctrlKey) ? (o.preventDefault(), v()) : o.key === "Escape" && (o.stopPropagation(), o.currentTarget.blur()));
        }
      }
    ),
    h ? /* @__PURE__ */ N("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ t("span", { children: x ? `没存成：${x}` : `第 ${m} 页` }),
      /* @__PURE__ */ t(b, { type: "submit", variant: "primary", size: "sm", pending: i, disabled: !r.trim(), children: "记下" })
    ] }) : null
  ] });
}
function Ve({ entry: a, margin: e, number: n, active: r, onOpen: u }) {
  const m = e.open && !e.stays;
  return /* @__PURE__ */ N("li", { className: "reader-annotation", "data-kind": a.kind, "data-annotation": a.key, "data-active": r ? "true" : void 0, "data-open": m ? "true" : void 0, children: [
    n ? /* @__PURE__ */ t("span", { className: "reader-annotation-number", "aria-hidden": !0, children: n }) : null,
    m ? /* @__PURE__ */ t("div", { className: "reader-annotation-answer", children: e.body(!1) }) : /* @__PURE__ */ t(b, { className: "reader-annotation-asked", title: "翻到这一处", onClick: () => u(a), children: a.title }),
    /* @__PURE__ */ N("div", { className: "reader-annotation-foot", children: [
      /* @__PURE__ */ N("span", { className: "reader-annotation-pane", children: [
        a.kind === "ask" ? "问过" : "做题",
        e.meta ? ` · ${e.meta}` : ""
      ] }),
      /* @__PURE__ */ t(ie, { at: a.at }),
      m ? /* @__PURE__ */ t(b, { className: "reader-annotation-fold", onClick: () => e.toggle(!1), children: "收起" }) : null
    ] })
  ] });
}
function ie({ at: a }) {
  const e = Ne(a);
  return e ? /* @__PURE__ */ t("time", { className: "reader-annotation-date", dateTime: a, title: new Date(a).toLocaleString("zh-CN"), children: e }) : null;
}
function _e({ body: a, onCite: e }) {
  const n = j(null), [r, u] = B(() => typeof IntersectionObserver > "u");
  return O(() => {
    if (r || !n.current) return;
    const m = new IntersectionObserver((y) => {
      y.some((i) => i.isIntersecting) && u(!0);
    }, { rootMargin: "200px" });
    return m.observe(n.current), () => m.disconnect();
  }, [r]), /* @__PURE__ */ t("div", { ref: n, children: r ? /* @__PURE__ */ t(ye, { body: a, onCite: e }) : /* @__PURE__ */ t("div", { className: "reader-note-body", children: a }) });
}
function Ge(a, e) {
  var u, m;
  const n = ((u = a.highlight) == null ? void 0 : u.versionId) ?? ((m = a.note) == null ? void 0 : m.anchor.translationVersion) ?? null;
  return [a.pane === "translated" ? n && e && n !== e ? "另一版译文" : "译文" : "", a.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const He = fe(function({ entry: e, where: n, number: r, active: u, editing: m, canWrite: y, setEditing: i, saver: T, notesReady: x, onImportant: k, onRemove: f, onJump: A, bridge: h }) {
  var p;
  const [R, v] = B(!1);
  O(() => {
    if (!R) return;
    const l = setTimeout(() => v(!1), 1200);
    return () => clearTimeout(l);
  }, [R]);
  const o = y && x && !e.favorite, C = m || !!T.failures[e.key], w = () => {
    o && i(e.key);
  }, c = (p = e.note) != null && p.source && h.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ N("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": u ? "true" : void 0, children: [
    r ? /* @__PURE__ */ t("span", { className: "reader-annotation-number", "aria-hidden": !0, children: r }) : null,
    e.quote ? /* @__PURE__ */ t(b, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => A(e), children: /* @__PURE__ */ t("span", { children: e.quote }) }) : null,
    C ? /* @__PURE__ */ t(Ce, { entry: e, saver: T, focused: m, onDone: (l) => i((d) => d === l ? null : d) }, T.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ t(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (l) => {
          var d, I;
          l.target.closest("a, sup.reader-note-cite") || !((I = (d = globalThis.getSelection) == null ? void 0 : d.call(globalThis)) != null && I.isCollapsed) || w();
        },
        children: /* @__PURE__ */ t(_e, { body: e.body, onCite: (l) => {
          var d, I;
          return (I = (d = h.current).openCitation) == null ? void 0 : I.call(d, l);
        } })
      }
    ) : null,
    C ? null : /* @__PURE__ */ N("div", { className: "reader-annotation-foot", children: [
      e.important ? /* @__PURE__ */ N("span", { className: "reader-annotation-important", children: [
        /* @__PURE__ */ t(ne, { ...Oe, "aria-hidden": !0 }),
        "重点"
      ] }) : null,
      n ? /* @__PURE__ */ t("span", { className: "reader-annotation-pane", children: n }) : null,
      /* @__PURE__ */ t(ie, { at: we(e) }),
      /* @__PURE__ */ N("span", { className: "reader-annotation-actions", children: [
        c ? /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var l, d;
          return (d = (l = h.current).backToConversation) == null ? void 0 : d.call(l, c);
        }, children: /* @__PURE__ */ t(qe, { ...E, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ t(b, { className: "reader-note-icon", disabled: !o, "aria-label": e.body ? "改" : "写批注", title: o ? e.body ? "改" : "写批注" : y ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: w, children: /* @__PURE__ */ t($e, { ...E, "aria-hidden": !0 }) }),
        e.favorite ? null : /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-pressed": e.important, "aria-label": e.important ? "取消重点" : "标为重点", title: e.important ? "取消重点" : "标为重点", onClick: () => k(e), children: e.important ? /* @__PURE__ */ t(ne, { ...E, "aria-hidden": !0 }) : /* @__PURE__ */ t(je, { ...E, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-label": "复制", title: R ? "已复制" : "复制", onClick: () => void X(Ie(e)).then(v), children: /* @__PURE__ */ t(Q, { ...E, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => f(e), children: /* @__PURE__ */ t(ze, { ...E, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function We({ entries: a, chapters: e, margin: n, numbers: r, focus: u, editing: m, currentPage: y, startAtPage: i = !0, onJumpPage: T, onOpen: x, versionId: k, ...f }) {
  const A = j(null), h = _(() => Te(a, e).flatMap(({ title: c, entries: p }) => xe(p).map((l, d) => ({ ...l, chapter: d ? "" : c }))), [a, e]), R = j(h), v = (u == null ? void 0 : u.from) === "page" ? u : null;
  O(() => {
    var l, d, I;
    if (!i || v) return;
    const c = y(), p = R.current.find((g) => g.page >= c);
    p && p !== R.current[0] && ((I = (d = (l = A.current) == null ? void 0 : l.querySelector(`[data-annotation-page="${p.page}"]`)) == null ? void 0 : d.scrollIntoView) == null || I.call(d, { block: "start" }));
  }, []);
  const o = !!(v && a.some((c) => c.key === v.key));
  O(() => {
    var c, p, l;
    !v || !o || (l = (p = [...((c = A.current) == null ? void 0 : c.querySelectorAll("[data-annotation]")) ?? []].find((d) => d.getAttribute("data-annotation") === v.key)) == null ? void 0 : p.scrollIntoView) == null || l.call(p, { block: "nearest" });
  }, [v == null ? void 0 : v.serial, o]);
  const C = j({ entries: a, onOpen: x });
  C.current = { entries: a, onOpen: x };
  const w = M(({ key: c }) => {
    const p = C.current.entries.find((l) => l.key === c);
    p && C.current.onOpen(p);
  }, []);
  return /* @__PURE__ */ t("ol", { className: "reader-annotation-list", ref: A, children: h.map(({ page: c, items: p, chapter: l }) => {
    const d = p.map(({ annotation: g }) => g ? Ge(g, k) : ""), I = d.every((g) => g === d[0]) ? d[0] : "";
    return /* @__PURE__ */ N("li", { "data-annotation-page": c, children: [
      l ? /* @__PURE__ */ t("h3", { className: "reader-annotation-chapter", children: l }) : null,
      /* @__PURE__ */ N(b, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${c} 页`, onClick: () => T(c), children: [
        "第 ",
        c,
        " 页",
        I ? /* @__PURE__ */ t("span", { className: "reader-annotation-pane", children: I }) : null
      ] }),
      /* @__PURE__ */ t("ul", { children: p.map((g, G) => {
        const { key: L, annotation: z } = g, F = n.get(L), q = { number: r.get(L), active: (u == null ? void 0 : u.key) === L };
        return z ? /* @__PURE__ */ t(He, { entry: z, where: I ? "" : d[G], editing: m === L, onJump: w, ...q, ...f }, L) : F ? /* @__PURE__ */ t(Ve, { entry: g, margin: F, onOpen: x, ...q }, L) : null;
      }) })
    ] }, c);
  }) });
}
const Pe = { all: "全部", important: "重点", note: "批注", highlight: "高亮", ask: "问过", quiz: "做题", copied: "复制过" };
function Qe({ total: a, empty: e, filters: n, query: r, onQuery: u, filter: m, onFilter: y, copied: i, onCopy: T, onDownload: x, pinned: k = !1, onPin: f }) {
  const A = k ? "取消固定" : "固定在右边：一直写在书页旁边";
  return /* @__PURE__ */ N("div", { className: "reader-annotation-toolbar", children: [
    /* @__PURE__ */ N("div", { className: "reader-annotation-tools", children: [
      /* @__PURE__ */ t(ke, { type: "search", size: "sm", value: r, placeholder: m === "copied" ? "在复制过的里找" : `在 ${a} 条里找`, "aria-label": "找笔记", onChange: (h) => u(h.target.value) }),
      /* @__PURE__ */ t(b, { className: "reader-note-icon", disabled: e, "aria-label": "复制全部", title: i ? "已复制" : "复制全部（Markdown）", onClick: T, children: i ? /* @__PURE__ */ t(re, { ...E, "aria-hidden": !0 }) : /* @__PURE__ */ t(Q, { ...E, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(b, { className: "reader-note-icon", disabled: e, "aria-label": "下载", title: "下载成 Markdown 文件", onClick: x, children: /* @__PURE__ */ t(Fe, { ...E, "aria-hidden": !0 }) }),
      f ? /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-label": k ? "取消固定" : "固定在右边", title: A, "aria-pressed": k, onClick: f, children: k ? /* @__PURE__ */ t(Ke, { ...E, "aria-hidden": !0 }) : /* @__PURE__ */ t(Je, { ...E, "aria-hidden": !0 }) }) : null
    ] }),
    n.length > 2 ? /* @__PURE__ */ t("div", { className: "reader-annotation-filters", role: "group", "aria-label": "看哪一种", children: n.map((h) => /* @__PURE__ */ t(b, { className: "reader-annotation-filter", "aria-pressed": m === h, onClick: () => y(h), children: Pe[h] }, h)) }) : null
  ] });
}
function Xe({ text: a }) {
  const [e, n] = B(!1);
  return O(() => {
    if (!e) return;
    const r = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(r);
  }, [e]), /* @__PURE__ */ t(b, { className: "reader-ruler-copy", "aria-label": e ? "已复制" : "再复制一次", title: e ? "已复制" : "再复制一次", onClick: () => void X(a).then(n), children: e ? /* @__PURE__ */ t(re, { ...E, "aria-hidden": !0 }) : /* @__PURE__ */ t(Q, { ...E, "aria-hidden": !0 }) });
}
function Ye(a, e) {
  const n = e.toLowerCase().split(/\s+/).filter(Boolean);
  return a.filter(({ text: r }) => n.every((u) => r.toLowerCase().includes(u)));
}
function Ze({ copies: a, onOpen: e }) {
  return /* @__PURE__ */ t("div", { className: "reader-annotation-copies", children: a.map((n) => /* @__PURE__ */ t(Ae, { title: n.text.replace(/\s+/g, " "), page: n.page, onOpen: () => e(n), children: /* @__PURE__ */ t(Xe, { text: n.text }) }, `${n.page}:${n.text}`)) });
}
function et(a, e) {
  const n = URL.createObjectURL(new Blob([a], { type: "text/markdown;charset=utf-8" })), r = document.createElement("a");
  r.href = n, r.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 笔记.md`, r.click(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
}
const tt = ["important", "note", "highlight", "ask", "quiz"];
function ct(a) {
  const { documentId: e } = oe();
  return /* @__PURE__ */ t(at, { ...a }, e);
}
function at({ open: a, onClose: e }) {
  const { title: n, versionId: r, visibleMode: u, currentPage: m, bookmarks: y, notesPin: i } = oe(), T = Re(), { canWrite: x, highlights: k, notes: f, focus: A, point: h, find: R, setFind: v, copies: o, editing: C, setEditing: w, saver: c, setImportant: p, remove: l, bridge: d, top: I } = Ee(), { entries: g, margin: G, numbers: L } = Se(), z = De(), F = Le(y), [q, Y] = B(!1);
  O(() => {
    if (!q) return;
    const s = setTimeout(() => Y(!1), 1200);
    return () => clearTimeout(s);
  }, [q]);
  const H = _(() => [
    "all",
    ...tt.filter((s) => g.some((S) => s === "important" ? S.important : S.kind === s)),
    ...o.length ? ["copied"] : []
  ], [g, o]), { query: $ } = R, D = H.includes(R.filter) ? R.filter : "all", K = _(() => {
    if (D === "copied") return [];
    const s = new Set(Be(g, D, $));
    return g.filter((S) => s.has(S) || S.key === C || c.failures[S.key]);
  }, [g, D, $, C, c.failures]), J = _(() => D === "copied" ? Ye(o, $) : [], [D, o, $]), W = M((s, S) => {
    T(s, S), ae() && e();
  }, [T, e]), le = M((s) => {
    z(s), ae() && e();
  }, [z, e]), se = M((s) => W(s.page, s.pane), [W]), ce = M((s) => void l(s).catch(() => {
  }), [l]), de = M((s) => void p(s, !s.important), [p]), { create: Z } = f, ue = M(async (s, S) => {
    const U = u === "translated" ? "translated" : "source", he = await Z({ page: s, pane: U, ...U === "translated" && r ? { translationVersion: r } : {}, itemId: null, point: null, selectedText: "" }, S);
    h(`note:${he.id}`, "page");
  }, [Z, u, r, h]), ee = () => D === "copied" ? J.map(({ text: s }) => s).join(`

`) : Me(K, n), me = () => {
    i == null || i.set(!i.kept), i != null && i.kept || e();
  }, P = [
    ...k.load.status === "failed" ? [{ what: "高亮", message: k.load.message, retry: k.reload }] : [],
    ...f.load.status === "failed" ? [{ what: "笔记", message: f.load.message, retry: f.reload }] : []
  ], pe = k.load.status === "loading" || f.load.status === "loading", te = P.length ? null : f.error || k.error;
  return /* @__PURE__ */ N(
    ve,
    {
      id: "reader-annotations-panel",
      open: a,
      ariaLabel: "笔记",
      className: "reader-annotations",
      onClose: e,
      children: [
        /* @__PURE__ */ N("div", { className: "reader-annotations-scroll", "data-filters": H.length > 2 ? "true" : void 0, children: [
          /* @__PURE__ */ t("div", { ref: I.setHost }),
          g.length || o.length ? /* @__PURE__ */ t(
            Qe,
            {
              total: g.length,
              empty: !K.length && !J.length,
              filters: H,
              query: $,
              onQuery: (s) => v({ query: s, filter: D }),
              filter: D,
              onFilter: (s) => v({ query: $, filter: s }),
              copied: q,
              onCopy: () => void X(ee()).then(Y),
              onDownload: () => et(ee(), n),
              pinned: i == null ? void 0 : i.kept,
              onPin: i != null && i.fits || i != null && i.kept ? me : void 0
            }
          ) : null,
          P.map(({ what: s, message: S, retry: U }) => /* @__PURE__ */ N("p", { className: "reader-annotation-failure", role: "alert", children: [
            s,
            "没读出来：",
            S,
            /* @__PURE__ */ t(b, { variant: "ghost", size: "sm", onClick: U, children: "重试" })
          ] }, s)),
          te ? /* @__PURE__ */ t("p", { className: "reader-annotation-failure", role: "alert", children: te }) : null,
          J.length ? /* @__PURE__ */ t(Ze, { copies: J, onOpen: se }) : K.length ? /* @__PURE__ */ t(
            We,
            {
              entries: K,
              chapters: F,
              margin: G,
              numbers: L,
              focus: A,
              editing: C,
              currentPage: m,
              startAtPage: !I.taken,
              onJumpPage: W,
              onOpen: le,
              versionId: r,
              canWrite: x,
              setEditing: w,
              saver: c,
              notesReady: f.load.status === "ready",
              onImportant: de,
              onRemove: ce,
              bridge: d
            }
          ) : P.length ? null : /* @__PURE__ */ t("p", { className: "reader-annotations-empty", children: g.length || D === "copied" ? "没有对得上的。" : pe ? "正在读…" : "在书页上选一段字，点「高亮」「批注」或「提问」。" })
        ] }),
        x ? /* @__PURE__ */ t(Ue, { drafts: c.drafts, currentPage: m, onSave: ue }) : null
      ]
    }
  );
}
export {
  ct as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-BVZ1zloc.js.map

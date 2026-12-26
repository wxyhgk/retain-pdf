import { jsxs as C, jsx as t } from "react/jsx-runtime";
import { useState as D, useRef as M, useEffect as O, memo as fe, useMemo as G, useCallback as q } from "react";
import { Button as b, Input as ge } from "@retainpdf/ui";
import { preloadNoteEditor as ke } from "@retainpdf/notes";
import { R as ve } from "./ReaderPanelShell-BtjqCMQJ.js";
import { P as V, N as Ne, q as be, A as Ce, v as we, w as Ie, x as Te, y as xe, z as Ae, B as ye, C as Ee, u as oe, D as Le, E as Re, F as Se, G as Be, H as De, I as Me, J as ne, K as Oe } from "./ReaderApp-BWaSJt7X.js";
import { ImportantOnIcon as ae, SMALL_ICON as qe, AskIcon as $e, ITEM_ICON as y, EditIcon as je, ImportantIcon as ze, CopyIcon as X, DeleteIcon as Fe, DoneIcon as re, DownloadIcon as _e, PinnedIcon as Je, PinIcon as Ue } from "@retainpdf/icons";
async function Y(n) {
  var a, o;
  try {
    if ((o = (a = globalThis.navigator) == null ? void 0 : a.clipboard) != null && o.writeText)
      return await globalThis.navigator.clipboard.writeText(n), !0;
  } catch {
  }
  const e = document.createElement("textarea");
  e.value = n, e.style.cssText = "position:fixed;top:0;left:-9999px", document.body.append(e), e.select();
  try {
    return document.execCommand("copy");
  } catch {
    return !1;
  } finally {
    e.remove();
  }
}
function Ve({ drafts: n, currentPage: e, onSave: a }) {
  const [o, d] = D(() => {
    var c;
    return ((c = n.get(V)) == null ? void 0 : c.text) ?? "";
  }), [u, T] = D(() => {
    var c;
    return Number((c = n.get(V)) == null ? void 0 : c.base) || 0;
  }), [l, A] = D(!1), [w, v] = D(""), k = M(null), E = M(o);
  E.current = o;
  const f = M(!0);
  O(() => (f.current = !0, () => {
    f.current = !1;
  }), []);
  const x = u > 0, N = (c, L) => {
    d(c), n.set(V, c.trim() ? { text: c, base: String(L) } : null);
  }, I = async () => {
    var L;
    if (!o.trim() || l) return;
    const c = u || e() || 1;
    A(!0), v("");
    try {
      await a(c, o.trim());
      const r = ((L = n.get(V)) == null ? void 0 : L.text) ?? "", m = r === o ? "" : r.startsWith(o) ? r.slice(o.length).trimStart() : r, g = f.current && k.current !== null && k.current.contains(document.activeElement), i = m || g ? e() || 1 : 0;
      N(m, i), T(i);
    } catch (r) {
      v(r instanceof Error ? r.message : String(r));
    } finally {
      A(!1);
    }
  };
  return /* @__PURE__ */ C("form", { className: "reader-annotation-composer", "data-open": x ? "true" : void 0, onSubmit: (c) => {
    c.preventDefault(), I();
  }, children: [
    /* @__PURE__ */ t(
      Ne,
      {
        ref: k,
        load: "focus",
        rows: x ? 3 : 1,
        value: o,
        placeholder: "给这一页记一笔…",
        label: "给这一页记一笔",
        onFocus: () => T((c) => c || e() || 1),
        onBlur: () => {
          E.current.trim() || T(0);
        },
        onChange: (c) => N(c, u || e() || 1),
        onSubmit: () => void I(),
        onEscape: () => {
          document.activeElement instanceof HTMLElement && document.activeElement.blur();
        }
      }
    ),
    x ? /* @__PURE__ */ C("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ t("span", { children: w ? `没存成：${w}` : `第 ${u} 页` }),
      /* @__PURE__ */ t(b, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !o.trim(), children: "记下" })
    ] }) : null
  ] });
}
function Ge({ entry: n, margin: e, number: a, active: o, onOpen: d }) {
  const u = e.open && !e.stays;
  return /* @__PURE__ */ C("li", { className: "reader-annotation", "data-kind": n.kind, "data-annotation": n.key, "data-active": o ? "true" : void 0, "data-open": u ? "true" : void 0, children: [
    a ? /* @__PURE__ */ t("span", { className: "reader-annotation-number", "aria-hidden": !0, children: a }) : null,
    u ? /* @__PURE__ */ t("div", { className: "reader-annotation-answer", children: e.body(!1) }) : /* @__PURE__ */ t(b, { className: "reader-annotation-asked", title: "翻到这一处", onClick: () => d(n), children: n.title }),
    /* @__PURE__ */ C("div", { className: "reader-annotation-foot", children: [
      /* @__PURE__ */ C("span", { className: "reader-annotation-pane", children: [
        n.kind === "ask" ? "问过" : "做题",
        e.meta ? ` · ${e.meta}` : ""
      ] }),
      /* @__PURE__ */ t(ie, { at: n.at }),
      u ? /* @__PURE__ */ t(b, { className: "reader-annotation-fold", onClick: () => e.toggle(!1), children: "收起" }) : null
    ] })
  ] });
}
function ie({ at: n }) {
  const e = be(n);
  return e ? /* @__PURE__ */ t("time", { className: "reader-annotation-date", dateTime: n, title: new Date(n).toLocaleString("zh-CN"), children: e }) : null;
}
function He({ body: n, onCite: e }) {
  const a = M(null), [o, d] = D(() => typeof IntersectionObserver > "u");
  return O(() => {
    if (o || !a.current) return;
    const u = new IntersectionObserver((T) => {
      T.some((l) => l.isIntersecting) && d(!0);
    }, { rootMargin: "200px" });
    return u.observe(a.current), () => u.disconnect();
  }, [o]), /* @__PURE__ */ t("div", { ref: a, children: o ? /* @__PURE__ */ t(xe, { body: n, onCite: e }) : /* @__PURE__ */ t("div", { className: "reader-note-body", children: n }) });
}
function Ke(n, e) {
  var d, u;
  const a = ((d = n.highlight) == null ? void 0 : d.versionId) ?? ((u = n.note) == null ? void 0 : u.anchor.translationVersion) ?? null;
  return [n.pane === "translated" ? a && e && a !== e ? "另一版译文" : "译文" : "", n.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const We = fe(function({ entry: e, where: a, number: o, active: d, editing: u, canWrite: T, setEditing: l, saver: A, notesReady: w, onImportant: v, onRemove: k, onJump: E, bridge: f }) {
  var g;
  const [x, N] = D(!1);
  O(() => {
    if (!x) return;
    const i = setTimeout(() => N(!1), 1200);
    return () => clearTimeout(i);
  }, [x]);
  const I = T && w && !e.favorite, c = u || !!A.failures[e.key], L = M(null), r = () => {
    I && l(e.key);
  }, m = (g = e.note) != null && g.source && f.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ C("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": d ? "true" : void 0, children: [
    o ? /* @__PURE__ */ t("span", { className: "reader-annotation-number", "aria-hidden": !0, children: o }) : null,
    e.quote ? /* @__PURE__ */ t(b, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => E(e), children: /* @__PURE__ */ t("span", { children: e.quote }) }) : null,
    c ? /* @__PURE__ */ t(Ce, { entry: e, saver: A, focused: u, at: L.current, onDone: (i) => {
      L.current = null, l((h) => h === i ? null : h);
    } }, A.merges[e.key] ?? 0) : e.body ? /* @__PURE__ */ t(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (i) => {
          var h, p;
          i.target.closest(we) || !((p = (h = globalThis.getSelection) == null ? void 0 : h.call(globalThis)) != null && p.isCollapsed) || (L.current = { x: i.clientX, y: i.clientY }, r());
        },
        children: /* @__PURE__ */ t(He, { body: e.body, onCite: (i) => {
          var h, p;
          return (p = (h = f.current).openCitation) == null ? void 0 : p.call(h, i);
        } })
      }
    ) : null,
    c ? null : /* @__PURE__ */ C("div", { className: "reader-annotation-foot", children: [
      e.important ? /* @__PURE__ */ C("span", { className: "reader-annotation-important", children: [
        /* @__PURE__ */ t(ae, { ...qe, "aria-hidden": !0 }),
        "重点"
      ] }) : null,
      a ? /* @__PURE__ */ t("span", { className: "reader-annotation-pane", children: a }) : null,
      /* @__PURE__ */ t(ie, { at: Ie(e) }),
      /* @__PURE__ */ C("span", { className: "reader-annotation-actions", children: [
        m ? /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var i, h;
          return (h = (i = f.current).backToConversation) == null ? void 0 : h.call(i, m);
        }, children: /* @__PURE__ */ t($e, { ...y, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ t(b, { className: "reader-note-icon", disabled: !I, "aria-label": e.body ? "改" : "写批注", title: I ? e.body ? "改" : "写批注" : T ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: r, children: /* @__PURE__ */ t(je, { ...y, "aria-hidden": !0 }) }),
        e.favorite ? null : /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-pressed": e.important, "aria-label": e.important ? "取消重点" : "标为重点", title: e.important ? "取消重点" : "标为重点", onClick: () => v(e), children: e.important ? /* @__PURE__ */ t(ae, { ...y, "aria-hidden": !0 }) : /* @__PURE__ */ t(ze, { ...y, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-label": "复制", title: x ? "已复制" : "复制", onClick: () => void Y(Te(e)).then(N), children: /* @__PURE__ */ t(X, { ...y, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => k(e), children: /* @__PURE__ */ t(Fe, { ...y, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function Qe({ entries: n, chapters: e, margin: a, numbers: o, focus: d, editing: u, currentPage: T, startAtPage: l = !0, onJumpPage: A, onOpen: w, versionId: v, ...k }) {
  const E = M(null), f = G(() => Ae(n, e).flatMap(({ title: r, entries: m }) => ye(m).map((g, i) => ({ ...g, chapter: i ? "" : r }))), [n, e]), x = M(f), N = (d == null ? void 0 : d.from) === "page" ? d : null;
  O(() => {
    var g, i, h;
    if (!l || N) return;
    const r = T(), m = x.current.find((p) => p.page >= r);
    m && m !== x.current[0] && ((h = (i = (g = E.current) == null ? void 0 : g.querySelector(`[data-annotation-page="${m.page}"]`)) == null ? void 0 : i.scrollIntoView) == null || h.call(i, { block: "start" }));
  }, []);
  const I = !!(N && n.some((r) => r.key === N.key));
  O(() => {
    var r, m, g;
    !N || !I || (g = (m = [...((r = E.current) == null ? void 0 : r.querySelectorAll("[data-annotation]")) ?? []].find((i) => i.getAttribute("data-annotation") === N.key)) == null ? void 0 : m.scrollIntoView) == null || g.call(m, { block: "nearest" });
  }, [N == null ? void 0 : N.serial, I]);
  const c = M({ entries: n, onOpen: w });
  c.current = { entries: n, onOpen: w };
  const L = q(({ key: r }) => {
    const m = c.current.entries.find((g) => g.key === r);
    m && c.current.onOpen(m);
  }, []);
  return /* @__PURE__ */ t("ol", { className: "reader-annotation-list", ref: E, children: f.map(({ page: r, items: m, chapter: g }) => {
    const i = m.map(({ annotation: p }) => p ? Ke(p, v) : ""), h = i.every((p) => p === i[0]) ? i[0] : "";
    return /* @__PURE__ */ C("li", { "data-annotation-page": r, children: [
      g ? /* @__PURE__ */ t("h3", { className: "reader-annotation-chapter", children: g }) : null,
      /* @__PURE__ */ C(b, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${r} 页`, onClick: () => A(r), children: [
        "第 ",
        r,
        " 页",
        h ? /* @__PURE__ */ t("span", { className: "reader-annotation-pane", children: h }) : null
      ] }),
      /* @__PURE__ */ t("ul", { children: m.map((p, H) => {
        const { key: B, annotation: z } = p, F = a.get(B), $ = { number: o.get(B), active: (d == null ? void 0 : d.key) === B };
        return z ? /* @__PURE__ */ t(We, { entry: z, where: h ? "" : i[H], editing: u === B, onJump: L, ...$, ...k }, B) : F ? /* @__PURE__ */ t(Ge, { entry: p, margin: F, onOpen: w, ...$ }, B) : null;
      }) })
    ] }, r);
  }) });
}
const Xe = { all: "全部", important: "重点", note: "批注", highlight: "高亮", ask: "问过", quiz: "做题", copied: "复制过" };
function Ye({ total: n, empty: e, filters: a, query: o, onQuery: d, filter: u, onFilter: T, copied: l, onCopy: A, onDownload: w, pinned: v = !1, onPin: k }) {
  const E = v ? "取消固定" : "固定在右边：一直写在书页旁边";
  return /* @__PURE__ */ C("div", { className: "reader-annotation-toolbar", children: [
    /* @__PURE__ */ C("div", { className: "reader-annotation-tools", children: [
      /* @__PURE__ */ t(ge, { type: "search", size: "sm", value: o, placeholder: u === "copied" ? "在复制过的里找" : `在 ${n} 条里找`, "aria-label": "找笔记", onChange: (f) => d(f.target.value) }),
      /* @__PURE__ */ t(b, { className: "reader-note-icon", disabled: e, "aria-label": "复制全部", title: l ? "已复制" : "复制全部（Markdown）", onClick: A, children: l ? /* @__PURE__ */ t(re, { ...y, "aria-hidden": !0 }) : /* @__PURE__ */ t(X, { ...y, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(b, { className: "reader-note-icon", disabled: e, "aria-label": "下载", title: "下载成 Markdown 文件", onClick: w, children: /* @__PURE__ */ t(_e, { ...y, "aria-hidden": !0 }) }),
      k ? /* @__PURE__ */ t(b, { className: "reader-note-icon", "aria-label": v ? "取消固定" : "固定在右边", title: E, "aria-pressed": v, onClick: k, children: v ? /* @__PURE__ */ t(Je, { ...y, "aria-hidden": !0 }) : /* @__PURE__ */ t(Ue, { ...y, "aria-hidden": !0 }) }) : null
    ] }),
    a.length > 2 ? /* @__PURE__ */ t("div", { className: "reader-annotation-filters", role: "group", "aria-label": "看哪一种", children: a.map((f) => /* @__PURE__ */ t(b, { className: "reader-annotation-filter", "aria-pressed": u === f, onClick: () => T(f), children: Xe[f] }, f)) }) : null
  ] });
}
function Pe({ text: n }) {
  const [e, a] = D(!1);
  return O(() => {
    if (!e) return;
    const o = setTimeout(() => a(!1), 1200);
    return () => clearTimeout(o);
  }, [e]), /* @__PURE__ */ t(b, { className: "reader-ruler-copy", "aria-label": e ? "已复制" : "再复制一次", title: e ? "已复制" : "再复制一次", onClick: () => void Y(n).then(a), children: e ? /* @__PURE__ */ t(re, { ...y, "aria-hidden": !0 }) : /* @__PURE__ */ t(X, { ...y, "aria-hidden": !0 }) });
}
function Ze(n, e) {
  const a = e.toLowerCase().split(/\s+/).filter(Boolean);
  return n.filter(({ text: o }) => a.every((d) => o.toLowerCase().includes(d)));
}
function et({ copies: n, onOpen: e }) {
  return /* @__PURE__ */ t("div", { className: "reader-annotation-copies", children: n.map((a) => /* @__PURE__ */ t(Ee, { title: a.text.replace(/\s+/g, " "), page: a.page, onOpen: () => e(a), children: /* @__PURE__ */ t(Pe, { text: a.text }) }, `${a.page}:${a.text}`)) });
}
function tt(n, e) {
  const a = URL.createObjectURL(new Blob([n], { type: "text/markdown;charset=utf-8" })), o = document.createElement("a");
  o.href = a, o.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 笔记.md`, o.click(), setTimeout(() => URL.revokeObjectURL(a), 1e3);
}
const nt = ["important", "note", "highlight", "ask", "quiz"];
function ut(n) {
  const { documentId: e } = oe();
  return /* @__PURE__ */ t(at, { ...n }, e);
}
function at({ open: n, onClose: e }) {
  const { title: a, versionId: o, visibleMode: d, currentPage: u, bookmarks: T, notesPin: l } = oe(), A = Le(), { canWrite: w, highlights: v, notes: k, focus: E, point: f, find: x, setFind: N, copies: I, editing: c, setEditing: L, saver: r, setImportant: m, remove: g, bridge: i, top: h } = Re();
  O(() => {
    n && w && ke();
  }, [n, w]);
  const { entries: p, margin: H, numbers: B } = Se(), z = Be(), F = De(T), [$, P] = D(!1);
  O(() => {
    if (!$) return;
    const s = setTimeout(() => P(!1), 1200);
    return () => clearTimeout(s);
  }, [$]);
  const K = G(() => [
    "all",
    ...nt.filter((s) => p.some((R) => s === "important" ? R.important : R.kind === s)),
    ...I.length ? ["copied"] : []
  ], [p, I]), { query: j } = x, S = K.includes(x.filter) ? x.filter : "all", _ = G(() => {
    if (S === "copied") return [];
    const s = new Set(Me(p, S, j));
    return p.filter((R) => s.has(R) || R.key === c || r.failures[R.key]);
  }, [p, S, j, c, r.failures]), J = G(() => S === "copied" ? Ze(I, j) : [], [S, I, j]), W = q((s, R) => {
    A(s, R), ne() && e();
  }, [A, e]), le = q((s) => {
    z(s), ne() && e();
  }, [z, e]), se = q((s) => W(s.page, s.pane), [W]), ce = q((s) => void g(s).catch(() => {
  }), [g]), de = q((s) => void m(s, !s.important), [m]), { create: Z } = k, ue = q(async (s, R) => {
    const U = d === "translated" ? "translated" : "source", he = await Z({ page: s, pane: U, ...U === "translated" && o ? { translationVersion: o } : {}, itemId: null, point: null, selectedText: "" }, R);
    f(`note:${he.id}`, "page");
  }, [Z, d, o, f]), ee = () => S === "copied" ? J.map(({ text: s }) => s).join(`

`) : Oe(_, a), me = () => {
    l == null || l.set(!l.kept), l != null && l.kept || e();
  }, Q = [
    ...v.load.status === "failed" ? [{ what: "高亮", message: v.load.message, retry: v.reload }] : [],
    ...k.load.status === "failed" ? [{ what: "笔记", message: k.load.message, retry: k.reload }] : []
  ], pe = v.load.status === "loading" || k.load.status === "loading", te = Q.length ? null : k.error || v.error;
  return /* @__PURE__ */ C(
    ve,
    {
      id: "reader-annotations-panel",
      open: n,
      ariaLabel: "笔记",
      className: "reader-annotations",
      onClose: e,
      children: [
        /* @__PURE__ */ C("div", { className: "reader-annotations-scroll", "data-filters": K.length > 2 ? "true" : void 0, children: [
          /* @__PURE__ */ t("div", { ref: h.setHost }),
          p.length || I.length ? /* @__PURE__ */ t(
            Ye,
            {
              total: p.length,
              empty: !_.length && !J.length,
              filters: K,
              query: j,
              onQuery: (s) => N({ query: s, filter: S }),
              filter: S,
              onFilter: (s) => N({ query: j, filter: s }),
              copied: $,
              onCopy: () => void Y(ee()).then(P),
              onDownload: () => tt(ee(), a),
              pinned: l == null ? void 0 : l.kept,
              onPin: l != null && l.fits || l != null && l.kept ? me : void 0
            }
          ) : null,
          Q.map(({ what: s, message: R, retry: U }) => /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
            s,
            "没读出来：",
            R,
            /* @__PURE__ */ t(b, { variant: "ghost", size: "sm", onClick: U, children: "重试" })
          ] }, s)),
          te ? /* @__PURE__ */ t("p", { className: "reader-annotation-failure", role: "alert", children: te }) : null,
          J.length ? /* @__PURE__ */ t(et, { copies: J, onOpen: se }) : _.length ? /* @__PURE__ */ t(
            Qe,
            {
              entries: _,
              chapters: F,
              margin: H,
              numbers: B,
              focus: E,
              editing: c,
              currentPage: u,
              startAtPage: !h.taken,
              onJumpPage: W,
              onOpen: le,
              versionId: o,
              canWrite: w,
              setEditing: L,
              saver: r,
              notesReady: k.load.status === "ready",
              onImportant: de,
              onRemove: ce,
              bridge: i
            }
          ) : Q.length ? null : /* @__PURE__ */ t("p", { className: "reader-annotations-empty", children: p.length || S === "copied" ? "没有对得上的。" : pe ? "正在读…" : "在书页上选一段字，点「高亮」「批注」或「提问」。" })
        ] }),
        w ? /* @__PURE__ */ t(Ve, { drafts: r.drafts, currentPage: u, onSave: ue }) : null
      ]
    }
  );
}
export {
  ut as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-CfU2Byu9.js.map

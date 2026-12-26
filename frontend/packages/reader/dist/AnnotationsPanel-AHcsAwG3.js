import { jsxs as w, jsx as t } from "react/jsx-runtime";
import { useState as O, useRef as q, useEffect as $, memo as fe, useMemo as H, useCallback as j } from "react";
import { Button as C, Input as ge } from "@retainpdf/ui";
import { preloadNoteEditor as ke } from "@retainpdf/notes";
import { R as Ne } from "./ReaderPanelShell-BtjqCMQJ.js";
import { P as G, N as ve, q as be, v as Ce, A as we, w as Ie, x as xe, y as Te, z as Ae, B as Ee, C as Le, D as ye, E as Re, F as Se, G as Be, u as oe, H as Me, I as De, J as Oe, K as qe, L as $e, M as je, O as ne, S as ze } from "./ReaderApp-iDTwKKdd.js";
import { ImportantOnIcon as ae, SMALL_ICON as Fe, AskIcon as Ve, ITEM_ICON as y, EditIcon as _e, ImportantIcon as Je, CopyIcon as X, DeleteIcon as Ue, DoneIcon as re, DownloadIcon as Ge, PinnedIcon as He, PinIcon as Ke } from "@retainpdf/icons";
async function Y(n) {
  var o, r;
  try {
    if ((r = (o = globalThis.navigator) == null ? void 0 : o.clipboard) != null && r.writeText)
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
function We({ drafts: n, currentPage: e, onSave: o }) {
  const [r, c] = O(() => {
    var i;
    return ((i = n.get(G)) == null ? void 0 : i.text) ?? "";
  }), [d, x] = O(() => {
    var i;
    return Number((i = n.get(G)) == null ? void 0 : i.base) || 0;
  }), [l, A] = O(!1), [I, v] = O(""), k = q(null), R = q(r);
  R.current = r;
  const f = q(!0);
  $(() => (f.current = !0, () => {
    f.current = !1;
  }), []);
  const E = d > 0, N = (i, L) => {
    c(i), n.set(G, i.trim() ? { text: i, base: String(L) } : null);
  }, T = async () => {
    var L;
    if (!r.trim() || l) return;
    const i = d || e() || 1;
    A(!0), v("");
    try {
      await o(i, r.trim());
      const a = ((L = n.get(G)) == null ? void 0 : L.text) ?? "", u = a === r ? "" : a.startsWith(r) ? a.slice(r.length).trimStart() : a, m = f.current && k.current !== null && k.current.contains(document.activeElement), p = u || m ? e() || 1 : 0;
      N(u, p), x(p);
    } catch (a) {
      v(a instanceof Error ? a.message : String(a));
    } finally {
      A(!1);
    }
  };
  return /* @__PURE__ */ w("form", { className: "reader-annotation-composer", "data-open": E ? "true" : void 0, onSubmit: (i) => {
    i.preventDefault(), T();
  }, children: [
    /* @__PURE__ */ t(
      ve,
      {
        ref: k,
        load: "focus",
        rows: E ? 3 : 1,
        value: r,
        placeholder: "给这一页记一笔…",
        label: "给这一页记一笔",
        onFocus: () => x((i) => i || e() || 1),
        onBlur: () => {
          R.current.trim() || x(0);
        },
        onChange: (i) => N(i, d || e() || 1),
        onSubmit: () => void T(),
        onEscape: () => {
          document.activeElement instanceof HTMLElement && document.activeElement.blur();
        }
      }
    ),
    E ? /* @__PURE__ */ w("div", { className: "reader-annotation-composer-foot", children: [
      /* @__PURE__ */ t("span", { children: I ? `没存成：${I}` : `第 ${d} 页` }),
      /* @__PURE__ */ t(C, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !r.trim(), children: "记下" })
    ] }) : null
  ] });
}
function Qe({ entry: n, margin: e, number: o, active: r, onOpen: c }) {
  const d = e.open && !e.stays;
  return /* @__PURE__ */ w("li", { className: "reader-annotation", "data-kind": n.kind, "data-annotation": n.key, "data-active": r ? "true" : void 0, "data-open": d ? "true" : void 0, children: [
    o ? /* @__PURE__ */ t("span", { className: "reader-annotation-number", "aria-hidden": !0, children: o }) : null,
    d ? /* @__PURE__ */ t("div", { className: "reader-annotation-answer", children: e.body(!1) }) : /* @__PURE__ */ t(C, { className: "reader-annotation-asked", title: "翻到这一处", onClick: () => c(n), children: n.title }),
    /* @__PURE__ */ w("div", { className: "reader-annotation-foot", children: [
      /* @__PURE__ */ w("span", { className: "reader-annotation-pane", children: [
        n.kind === "ask" ? "问过" : "做题",
        e.meta ? ` · ${e.meta}` : ""
      ] }),
      /* @__PURE__ */ t(ie, { at: n.at }),
      d ? /* @__PURE__ */ t(C, { className: "reader-annotation-fold", onClick: () => e.toggle(!1), children: "收起" }) : null
    ] })
  ] });
}
function ie({ at: n }) {
  const e = be(n);
  return e ? /* @__PURE__ */ t("time", { className: "reader-annotation-date", dateTime: n, title: new Date(n).toLocaleString("zh-CN"), children: e }) : null;
}
function Xe({ body: n, onCite: e }) {
  const o = q(null), [r, c] = O(() => typeof IntersectionObserver > "u");
  return $(() => {
    if (r || !o.current) return;
    const d = new IntersectionObserver((x) => {
      x.some((l) => l.isIntersecting) && c(!0);
    }, { rootMargin: "200px" });
    return d.observe(o.current), () => d.disconnect();
  }, [r]), /* @__PURE__ */ t("div", { ref: o, children: r ? /* @__PURE__ */ t(ye, { body: n, onCite: e }) : /* @__PURE__ */ t("div", { className: "reader-note-body", children: n }) });
}
function Ye(n, e) {
  var c, d;
  const o = ((c = n.highlight) == null ? void 0 : c.versionId) ?? ((d = n.note) == null ? void 0 : d.anchor.translationVersion) ?? null;
  return [n.pane === "translated" ? o && e && o !== e ? "另一版译文" : "译文" : "", n.favorite ? "收藏" : ""].filter(Boolean).join(" · ");
}
const Pe = fe(function({ entry: e, where: o, number: r, active: c, editing: d, canWrite: x, setEditing: l, saver: A, notesReady: I, onImportant: v, onRemove: k, onJump: R, bridge: f, history: E }) {
  var h;
  const [N, T] = O(!1);
  $(() => {
    if (!N) return;
    const b = setTimeout(() => T(!1), 1200);
    return () => clearTimeout(b);
  }, [N]);
  const i = x && I && !e.favorite, L = d || !!A.failures[e.key], a = Ce(e.note ?? null, E, { writing: L }), u = (b) => {
    var g, M;
    return (M = (g = f.current).openCitation) == null ? void 0 : M.call(g, b);
  }, m = q(null), p = () => {
    i && l(e.key);
  }, S = (h = e.note) != null && h.source && f.current.backToConversation ? e.note : null;
  return /* @__PURE__ */ w("li", { className: "reader-annotation", "data-kind": e.kind, "data-annotation": e.key, "data-active": c ? "true" : void 0, ...a == null ? void 0 : a.warm, children: [
    r ? /* @__PURE__ */ t("span", { className: "reader-annotation-number", "aria-hidden": !0, children: r }) : null,
    e.quote ? /* @__PURE__ */ t(C, { className: "reader-annotation-quote", "data-reader-peek": "", title: "跳到书页上这一处", onClick: () => R(e), children: /* @__PURE__ */ t("span", { children: e.quote }) }) : null,
    L ? /* @__PURE__ */ t(we, { entry: e, saver: A, focused: d, at: m.current, onDone: (b) => {
      m.current = null, l((g) => g === b ? null : g);
    } }, A.merges[e.key] ?? 0) : a != null && a.open && e.note ? /* @__PURE__ */ t(Ie, { note: e.note, versions: a, canWrite: i, onCite: u }) : e.body ? /* @__PURE__ */ t(
      "div",
      {
        className: "reader-annotation-body",
        onClick: (b) => {
          var g, M;
          b.target.closest(xe) || !((M = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) != null && M.isCollapsed) || (m.current = { x: b.clientX, y: b.clientY }, p());
        },
        children: /* @__PURE__ */ t(Xe, { body: e.body, onCite: u })
      }
    ) : null,
    e.note && !L ? /* @__PURE__ */ t(Te, { mix: E.mixed[e.note.id], versions: a }) : null,
    L ? null : /* @__PURE__ */ w("div", { className: "reader-annotation-foot", children: [
      e.important ? /* @__PURE__ */ w("span", { className: "reader-annotation-important", children: [
        /* @__PURE__ */ t(ae, { ...Fe, "aria-hidden": !0 }),
        "重点"
      ] }) : null,
      o ? /* @__PURE__ */ t("span", { className: "reader-annotation-pane", children: o }) : null,
      /* @__PURE__ */ t(ie, { at: Ae(e) }),
      /* @__PURE__ */ w("span", { className: "reader-annotation-actions", children: [
        S ? /* @__PURE__ */ t(C, { className: "reader-note-icon", "aria-label": "回到对话", title: "回到对话：滚到存这条笔记的那一问", onClick: () => {
          var b, g;
          return (g = (b = f.current).backToConversation) == null ? void 0 : g.call(b, S);
        }, children: /* @__PURE__ */ t(Ve, { ...y, "aria-hidden": !0 }) }) : null,
        e.favorite ? null : /* @__PURE__ */ t(C, { className: "reader-note-icon", disabled: !i, "aria-label": e.body ? "改" : "写批注", title: i ? e.body ? "改" : "写批注" : x ? "笔记没读出来，写不了" : "这里只能看，写不了批注", onClick: p, children: /* @__PURE__ */ t(_e, { ...y, "aria-hidden": !0 }) }),
        e.favorite ? null : /* @__PURE__ */ t(C, { className: "reader-note-icon", "aria-pressed": e.important, "aria-label": e.important ? "取消重点" : "标为重点", title: e.important ? "取消重点" : "标为重点", onClick: () => v(e), children: e.important ? /* @__PURE__ */ t(ae, { ...y, "aria-hidden": !0 }) : /* @__PURE__ */ t(Je, { ...y, "aria-hidden": !0 }) }),
        a ? /* @__PURE__ */ t(Ee, { versions: a }) : null,
        /* @__PURE__ */ t(C, { className: "reader-note-icon", "aria-label": "复制", title: N ? "已复制" : "复制", onClick: () => void Y(Le(e)).then(T), children: /* @__PURE__ */ t(X, { ...y, "aria-hidden": !0 }) }),
        /* @__PURE__ */ t(C, { className: "reader-note-icon", "aria-label": "删除", title: "删除", onClick: () => k(e), children: /* @__PURE__ */ t(Ue, { ...y, "aria-hidden": !0 }) })
      ] })
    ] })
  ] });
});
function Ze({ entries: n, chapters: e, margin: o, numbers: r, focus: c, editing: d, currentPage: x, startAtPage: l = !0, onJumpPage: A, onOpen: I, versionId: v, ...k }) {
  const R = q(null), f = H(() => Re(n, e).flatMap(({ title: a, entries: u }) => Se(u).map((m, p) => ({ ...m, chapter: p ? "" : a }))), [n, e]), E = q(f), N = (c == null ? void 0 : c.from) === "page" ? c : null;
  $(() => {
    var m, p, S;
    if (!l || N) return;
    const a = x(), u = E.current.find((h) => h.page >= a);
    u && u !== E.current[0] && ((S = (p = (m = R.current) == null ? void 0 : m.querySelector(`[data-annotation-page="${u.page}"]`)) == null ? void 0 : p.scrollIntoView) == null || S.call(p, { block: "start" }));
  }, []);
  const T = !!(N && n.some((a) => a.key === N.key));
  $(() => {
    var a, u, m;
    !N || !T || (m = (u = [...((a = R.current) == null ? void 0 : a.querySelectorAll("[data-annotation]")) ?? []].find((p) => p.getAttribute("data-annotation") === N.key)) == null ? void 0 : u.scrollIntoView) == null || m.call(u, { block: "nearest" });
  }, [N == null ? void 0 : N.serial, T]);
  const i = q({ entries: n, onOpen: I });
  i.current = { entries: n, onOpen: I };
  const L = j(({ key: a }) => {
    const u = i.current.entries.find((m) => m.key === a);
    u && i.current.onOpen(u);
  }, []);
  return /* @__PURE__ */ t("ol", { className: "reader-annotation-list", ref: R, children: f.map(({ page: a, items: u, chapter: m }) => {
    const p = u.map(({ annotation: h }) => h ? Ye(h, v) : ""), S = p.every((h) => h === p[0]) ? p[0] : "";
    return /* @__PURE__ */ w("li", { "data-annotation-page": a, children: [
      m ? /* @__PURE__ */ t("h3", { className: "reader-annotation-chapter", children: m }) : null,
      /* @__PURE__ */ w(C, { className: "reader-annotation-page", "data-reader-peek": "", title: `翻到第 ${a} 页`, onClick: () => A(a), children: [
        "第 ",
        a,
        " 页",
        S ? /* @__PURE__ */ t("span", { className: "reader-annotation-pane", children: S }) : null
      ] }),
      /* @__PURE__ */ t("ul", { children: u.map((h, b) => {
        const { key: g, annotation: M } = h, V = o.get(g), z = { number: r.get(g), active: (c == null ? void 0 : c.key) === g };
        return M ? /* @__PURE__ */ t(Pe, { entry: M, where: S ? "" : p[b], editing: d === g, onJump: L, ...z, ...k }, g) : V ? /* @__PURE__ */ t(Qe, { entry: h, margin: V, onOpen: I, ...z }, g) : null;
      }) })
    ] }, a);
  }) });
}
const et = { all: "全部", important: "重点", note: "批注", highlight: "高亮", ask: "问过", quiz: "做题", copied: "复制过" };
function tt({ total: n, empty: e, filters: o, query: r, onQuery: c, filter: d, onFilter: x, copied: l, onCopy: A, onDownload: I, pinned: v = !1, onPin: k }) {
  const R = v ? "取消固定" : "固定在右边：一直写在书页旁边";
  return /* @__PURE__ */ w("div", { className: "reader-annotation-toolbar", children: [
    /* @__PURE__ */ w("div", { className: "reader-annotation-tools", children: [
      /* @__PURE__ */ t(ge, { type: "search", size: "sm", value: r, placeholder: d === "copied" ? "在复制过的里找" : `在 ${n} 条里找`, "aria-label": "找笔记", onChange: (f) => c(f.target.value) }),
      /* @__PURE__ */ t(C, { className: "reader-note-icon", disabled: e, "aria-label": "复制全部", title: l ? "已复制" : "复制全部（Markdown）", onClick: A, children: l ? /* @__PURE__ */ t(re, { ...y, "aria-hidden": !0 }) : /* @__PURE__ */ t(X, { ...y, "aria-hidden": !0 }) }),
      /* @__PURE__ */ t(C, { className: "reader-note-icon", disabled: e, "aria-label": "下载", title: "下载成 Markdown 文件", onClick: I, children: /* @__PURE__ */ t(Ge, { ...y, "aria-hidden": !0 }) }),
      k ? /* @__PURE__ */ t(C, { className: "reader-note-icon", "aria-label": v ? "取消固定" : "固定在右边", title: R, "aria-pressed": v, onClick: k, children: v ? /* @__PURE__ */ t(He, { ...y, "aria-hidden": !0 }) : /* @__PURE__ */ t(Ke, { ...y, "aria-hidden": !0 }) }) : null
    ] }),
    o.length > 2 ? /* @__PURE__ */ t("div", { className: "reader-annotation-filters", role: "group", "aria-label": "看哪一种", children: o.map((f) => /* @__PURE__ */ t(C, { className: "reader-annotation-filter", "aria-pressed": d === f, onClick: () => x(f), children: et[f] }, f)) }) : null
  ] });
}
function nt({ text: n }) {
  const [e, o] = O(!1);
  return $(() => {
    if (!e) return;
    const r = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(r);
  }, [e]), /* @__PURE__ */ t(C, { className: "reader-ruler-copy", "aria-label": e ? "已复制" : "再复制一次", title: e ? "已复制" : "再复制一次", onClick: () => void Y(n).then(o), children: e ? /* @__PURE__ */ t(re, { ...y, "aria-hidden": !0 }) : /* @__PURE__ */ t(X, { ...y, "aria-hidden": !0 }) });
}
function at(n, e) {
  const o = e.toLowerCase().split(/\s+/).filter(Boolean);
  return n.filter(({ text: r }) => o.every((c) => r.toLowerCase().includes(c)));
}
function ot({ copies: n, onOpen: e }) {
  return /* @__PURE__ */ t("div", { className: "reader-annotation-copies", children: n.map((o) => /* @__PURE__ */ t(Be, { title: o.text.replace(/\s+/g, " "), page: o.page, onOpen: () => e(o), children: /* @__PURE__ */ t(nt, { text: o.text }) }, `${o.page}:${o.text}`)) });
}
function rt(n, e) {
  const o = URL.createObjectURL(new Blob([n], { type: "text/markdown;charset=utf-8" })), r = document.createElement("a");
  r.href = o, r.download = `${e.replace(/[\\/:*?"<>|\s]+/g, " ").trim().slice(0, 80) || "这本书"} 笔记.md`, r.click(), setTimeout(() => URL.revokeObjectURL(o), 1e3);
}
const it = ["important", "note", "highlight", "ask", "quiz"];
function ft(n) {
  const { documentId: e } = oe();
  return /* @__PURE__ */ t(lt, { ...n }, e);
}
function lt({ open: n, onClose: e }) {
  const { title: o, versionId: r, visibleMode: c, currentPage: d, bookmarks: x, notesPin: l } = oe(), A = Me(), { canWrite: I, highlights: v, notes: k, focus: R, point: f, find: E, setFind: N, copies: T, editing: i, setEditing: L, saver: a, setImportant: u, remove: m, bridge: p, top: S } = De();
  $(() => {
    n && I && ke();
  }, [n, I]);
  const { entries: h, margin: b, numbers: g } = Oe(), M = qe(), V = $e(x), [z, P] = O(!1);
  $(() => {
    if (!z) return;
    const s = setTimeout(() => P(!1), 1200);
    return () => clearTimeout(s);
  }, [z]);
  const K = H(() => [
    "all",
    ...it.filter((s) => h.some((B) => s === "important" ? B.important : B.kind === s)),
    ...T.length ? ["copied"] : []
  ], [h, T]), { query: F } = E, D = K.includes(E.filter) ? E.filter : "all", _ = H(() => {
    if (D === "copied") return [];
    const s = new Set(je(h, D, F));
    return h.filter((B) => s.has(B) || B.key === i || a.failures[B.key]);
  }, [h, D, F, i, a.failures]), J = H(() => D === "copied" ? at(T, F) : [], [D, T, F]), W = j((s, B) => {
    A(s, B), ne() && e();
  }, [A, e]), le = j((s) => {
    M(s), ne() && e();
  }, [M, e]), se = j((s) => W(s.page, s.pane), [W]), ce = j((s) => void m(s).catch(() => {
  }), [m]), de = j((s) => void u(s, !s.important), [u]), { create: Z } = k, ue = j(async (s, B) => {
    const U = c === "translated" ? "translated" : "source", he = await Z({ page: s, pane: U, ...U === "translated" && r ? { translationVersion: r } : {}, itemId: null, point: null, selectedText: "" }, B);
    f(`note:${he.id}`, "page");
  }, [Z, c, r, f]), ee = () => D === "copied" ? J.map(({ text: s }) => s).join(`

`) : ze(_, o), me = () => {
    l == null || l.set(!l.kept), l != null && l.kept || e();
  }, Q = [
    ...v.load.status === "failed" ? [{ what: "高亮", message: v.load.message, retry: v.reload }] : [],
    ...k.load.status === "failed" ? [{ what: "笔记", message: k.load.message, retry: k.reload }] : []
  ], pe = v.load.status === "loading" || k.load.status === "loading", te = Q.length ? null : k.error || v.error;
  return /* @__PURE__ */ w(
    Ne,
    {
      id: "reader-annotations-panel",
      open: n,
      ariaLabel: "笔记",
      className: "reader-annotations",
      onClose: e,
      children: [
        /* @__PURE__ */ w("div", { className: "reader-annotations-scroll", "data-filters": K.length > 2 ? "true" : void 0, children: [
          /* @__PURE__ */ t("div", { ref: S.setHost }),
          h.length || T.length ? /* @__PURE__ */ t(
            tt,
            {
              total: h.length,
              empty: !_.length && !J.length,
              filters: K,
              query: F,
              onQuery: (s) => N({ query: s, filter: D }),
              filter: D,
              onFilter: (s) => N({ query: F, filter: s }),
              copied: z,
              onCopy: () => void Y(ee()).then(P),
              onDownload: () => rt(ee(), o),
              pinned: l == null ? void 0 : l.kept,
              onPin: l != null && l.fits || l != null && l.kept ? me : void 0
            }
          ) : null,
          Q.map(({ what: s, message: B, retry: U }) => /* @__PURE__ */ w("p", { className: "reader-annotation-failure", role: "alert", children: [
            s,
            "没读出来：",
            B,
            /* @__PURE__ */ t(C, { variant: "ghost", size: "sm", onClick: U, children: "重试" })
          ] }, s)),
          te ? /* @__PURE__ */ t("p", { className: "reader-annotation-failure", role: "alert", children: te }) : null,
          J.length ? /* @__PURE__ */ t(ot, { copies: J, onOpen: se }) : _.length ? /* @__PURE__ */ t(
            Ze,
            {
              entries: _,
              chapters: V,
              margin: b,
              numbers: g,
              focus: R,
              editing: i,
              currentPage: d,
              startAtPage: !S.taken,
              onJumpPage: W,
              onOpen: le,
              versionId: r,
              canWrite: I,
              setEditing: L,
              saver: a,
              notesReady: k.load.status === "ready",
              onImportant: de,
              onRemove: ce,
              bridge: p,
              history: k.history
            }
          ) : Q.length ? null : /* @__PURE__ */ t("p", { className: "reader-annotations-empty", children: h.length || D === "copied" ? "没有对得上的。" : pe ? "正在读…" : "在书页上选一段字，点「高亮」「批注」或「提问」。" })
        ] }),
        I ? /* @__PURE__ */ t(We, { drafts: a.drafts, currentPage: d, onSave: ue }) : null
      ]
    }
  );
}
export {
  ft as ReaderAnnotationsPanel
};
//# sourceMappingURL=AnnotationsPanel-AHcsAwG3.js.map

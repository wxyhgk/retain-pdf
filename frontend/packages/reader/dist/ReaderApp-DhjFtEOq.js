var hl = Object.defineProperty;
var vo = (e) => {
  throw TypeError(e);
};
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
var pl = (e, t, n) => t in e ? hl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var wo = (e, t, n) => pl(e, typeof t != "symbol" ? t + "" : t, n), So = (e, t, n) => t.has(e) || vo("Cannot " + n);
var Jt = (e, t, n) => (So(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ko = (e, t, n) => t.has(e) ? vo("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), To = (e, t, n, r) => (So(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as R, jsx as m, Fragment as we } from "react/jsx-runtime";
import { useState as x, useEffect as $, useMemo as K, useCallback as N, useRef as _, useLayoutEffect as Ce, memo as gn, createContext as yn, useContext as Tt, Fragment as Wn, forwardRef as gl, useImperativeHandle as $r, useSyncExternalStore as xt, Component as yl, Suspense as as, lazy as ss, useId as is } from "react";
import { pdfjs as Cn, Page as bl, Document as vl } from "react-pdf";
import { getReaderAdapters as qe, requireAdapter as Vt } from "./adapters.js";
import { resolveReaderDownloadName as wl, resolveReaderDownloadUrls as Sl, READER_PROGRESS_COPY as st, trimString as $n, READER_DOWNLOAD_ACTIONS as kl, disabledReason as Tl } from "./runtime/state.js";
import { r as El, b as Pl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as cr, isFinishedJobStatus as un } from "@retainpdf/domain/job";
import { n as ls, d as Il, f as Jn, k as Eo, b as Ml, c as Rl, j as We, p as mt, g as xl, l as dt, i as cs } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Nl } from "@retainpdf/api/documents";
import { isReaderTransportError as _l, createReaderTransportError as Al } from "./contracts.js";
import { toast as ur, Toaster as Ll } from "sonner";
import { ChevronLeft as us, PenLine as Dn, ZoomIn as Cl, Check as Dr, X as ot, Copy as ds, ChevronUp as $l, ChevronDown as On, History as Dl, LoaderCircle as Ol, Pin as fs, LogOut as Fl, FileText as ms, Columns2 as hs, Languages as ps, Radio as zl, ArrowDownToLine as Bl, CheckCircle2 as Hl, NotebookPen as Or, StickyNote as gs, MessageSquareText as Ul, Trash2 as ys, Pencil as jl, FileImage as Wl, MessageCircle as bs, Scan as Kl, GitCompareArrows as Vl, CodeXml as ql, Highlighter as Jl, Eraser as Xl, Undo2 as Gl, BookText as Yl, ChevronRight as vs, Minus as ws, Plus as Ss, ArrowLeft as Zl, Play as Ql, Activity as ec, CircleHelp as tc, Download as nc, Bookmark as rc, Star as ks, Contrast as oc, Search as Ts, PinOff as ac } from "lucide-react";
import { Button as V, Textarea as Es, IconButton as kt, Input as Fr } from "@retainpdf/ui";
import { e as Ps, m as sc, a as Is, c as ic } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Ms } from "react-dom";
const lc = (...e) => {
========
var cl = (e, t, n) => t in e ? ll(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var yo = (e, t, n) => cl(e, typeof t != "symbol" ? t + "" : t, n), bo = (e, t, n) => t.has(e) || go("Cannot " + n);
var qt = (e, t, n) => (bo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), vo = (e, t, n) => t.has(e) ? go("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), wo = (e, t, n, r) => (bo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as M, jsx as m, Fragment as Se } from "react/jsx-runtime";
import { useState as x, useEffect as $, useMemo as K, useCallback as N, useRef as _, useLayoutEffect as Ae, memo as pn, createContext as gn, useContext as kt, Fragment as Un, forwardRef as ul, useImperativeHandle as Ar, useSyncExternalStore as Mt, Component as dl, Suspense as Za, lazy as Qa, useId as es } from "react";
import { pdfjs as An, Page as fl, Document as ml } from "react-pdf";
import { getReaderAdapters as Ke, requireAdapter as Wt } from "./adapters.js";
import { resolveReaderDownloadName as hl, resolveReaderDownloadUrls as pl, READER_PROGRESS_COPY as ot, trimString as Ln, READER_DOWNLOAD_ACTIONS as gl, disabledReason as yl } from "./runtime/state.js";
import { r as bl, b as vl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as ir, isFinishedJobStatus as cn } from "@retainpdf/domain/job";
import { n as ts, d as wl, f as Vn, k as So, b as Sl, c as kl, j as He, p as bt, g as Tl, l as gt, i as El } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Pl } from "@retainpdf/api/documents";
import { isReaderTransportError as Il, createReaderTransportError as Rl } from "./contracts.js";
import { toast as lr, Toaster as Ml } from "sonner";
import { ChevronLeft as ns, PenLine as Cn, ZoomIn as xl, Check as Lr, X as nt, Copy as rs, ChevronUp as Nl, ChevronDown as $n, History as _l, LoaderCircle as Al, Pin as os, LogOut as Ll, FileText as as, Columns2 as ss, Languages as is, Radio as Cl, ArrowDownToLine as $l, CheckCircle2 as Dl, NotebookPen as Cr, StickyNote as ls, MessageSquareText as Ol, Trash2 as cs, Pencil as zl, FileImage as Fl, MessageCircle as us, Scan as Bl, GitCompareArrows as Hl, CodeXml as Ul, Highlighter as jl, Eraser as Wl, Undo2 as Kl, BookText as Vl, ChevronRight as ds, Minus as fs, Plus as ms, ArrowLeft as ql, Play as Jl, Activity as Xl, CircleHelp as Gl, Download as Yl, Bookmark as Zl, Star as hs, Contrast as Ql, Search as ps, PinOff as ec } from "lucide-react";
import { Button as q, Textarea as gs, IconButton as St, Input as $r } from "@retainpdf/ui";
import { e as ys, m as tc, a as bs, c as nc } from "./markdown-math-B8jhIfTG.js";
import { createPortal as vs } from "react-dom";
const rc = (...e) => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, cc = "", uc = Object.freeze({
  progress: "retainpdf-reader-progress"
}), zr = (e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, t0 = (...e) => {
  var n;
  return (((n = qe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, n0 = () => {
  var e, t;
  return ((t = (e = qe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, it = () => Vt("defaultReaderDataPort"), Po = () => Vt("defaultReaderPageConfigPort"), Io = {
  get apiPrefix() {
    return it().apiPrefix;
  },
  fetchProtected: (...e) => it().fetchProtected(...e),
  loadMarkdownPayload: (e) => it().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => it().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => it().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => it().loadJobPayload(e),
  loadReaderPayload: (e, t) => it().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => it().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return it().liveTranslation;
  }
}, Rs = {
  messageTargetOrigin: () => Po().messageTargetOrigin(),
  readerJobId: () => Po().readerJobId()
}, xs = () => {
  var e;
  return ((e = qe()) == null ? void 0 : e.liveTranslation) ?? null;
}, Wt = () => {
  var t;
  const e = qe();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, at = () => {
  const e = qe();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => Vt("fetchDocumentByJobId")(...n),
    fetchProtected: t.fetchProtected,
    resolveResourceUrl: e.resolveResourceUrl ?? ((n) => n),
    resolveReaderSourcePdf: (n) => {
      var r;
      return ((r = e.resolveReaderSourcePdf) == null ? void 0 : r.call(e, n)) ?? null;
    },
    resolveReaderTranslatedPdfUrl: (n, r) => {
      var o;
      return ((o = e.resolveReaderTranslatedPdfUrl) == null ? void 0 : o.call(e, n, r)) ?? "";
    },
    resolveReaderArtifactUrl: (n) => {
      var r;
      return ((r = e.resolveReaderArtifactUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, dc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, fc = () => {
  var e, t;
  return ((t = (e = qe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, mc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, hc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? wl(...e);
}, pc = (...e) => {
  var t, n;
  return ((n = (t = qe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Sl(...e);
}, gc = (...e) => Vt("downloadProtectedResource")(...e), yc = (...e) => Vt("failDownloadToast")(...e), r0 = (e, t) => Vt("resolveMarkdownAssetUrl")(e, t), Mo = "/api/v1", Ns = 2 * 1024 * 1024;
function _s(e) {
  const t = new Cn.PDFDataRangeTransport(e.length, null);
  return t.requestDataRange = (n, r) => {
    e.fetchRange(n, r).then(
      (o) => t.onDataRange(n, o),
      () => {
        t.abort();
      }
    );
  }, t;
}
let Ro = !1;
function As() {
  if (Ro)
    return;
  const e = Wt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Cn.GlobalWorkerOptions.workerSrc = e, Ro = !0);
}
const bc = 48 * 1024 * 1024;
function vc(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const wc = 2, Ve = /* @__PURE__ */ new Map();
function dr(e, t) {
  Ve.delete(e), Ve.set(e, t);
}
function xo(e) {
  if (Ve.size < wc) return;
  const t = Ve.keys().next().value;
  t && Ve.delete(t);
}
async function Sc(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Br(e, t = Wt().fetchProtected, n = {}) {
  var u, d, f, g, y, p, h, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ve.has(r)) {
    const v = Ve.get(r);
    return dr(r, v), v;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (y = (g = n.signal) == null ? void 0 : g.removeEventListener) == null || y.call(g, "abort", a);
  }
  if (!s.ok) {
    const v = new Error(`读取 PDF 失败 (${s.status})`);
    v.status = s.status;
    const S = await Sc(s);
    throw S && (v.reason = S), v;
  }
  const i = kc(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return xo(), Ve.set(r, v), v;
  }
  (h = (p = n.signal) == null ? void 0 : p.addEventListener) == null || h.call(p, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Ve.has(r) ? dr(r, c) : (xo(), Ve.set(r, c)), c;
}
function kc(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < bc ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Tc = { file: null, loading: !1, error: "" }, Ec = { file: null, loading: !0, error: "" };
function Pc(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = x(null);
  if ($(() => {
    if (t || !n) return;
    const s = Ve.get(n);
    if (s) {
      dr(n, s);
      return;
    }
    const i = new AbortController();
    return Br(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Tc;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ve.get(n);
  return a ? { file: a, loading: !1, error: "" } : Ec;
}
async function Ls(e, t) {
  As();
  const n = await Br(zr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Wt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Ns,
    disableAutoFetch: !0
  };
  return await ("ranged" in n ? Cn.getDocument({ ...o, range: _s(n.ranged) }) : Cn.getDocument({ ...o, data: n.data })).promise;
}
function Ic() {
  const e = () => {
    var r;
    return El(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = x(e);
  return $(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), a = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...g) {
          const y = f.apply(this, g);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), y;
        };
        globalThis.history.pushState = d(o), globalThis.history.replaceState = d(a), s = !0;
      } catch {
      }
    return window.addEventListener("popstate", r), window.addEventListener("hashchange", r), window.addEventListener("pushstate", r), window.addEventListener("replacestate", r), window.addEventListener("locationchange", r), () => {
      if (window.removeEventListener("popstate", r), window.removeEventListener("hashchange", r), window.removeEventListener("pushstate", r), window.removeEventListener("replacestate", r), window.removeEventListener("locationchange", r), s && o && a)
        try {
          globalThis.history.pushState = o, globalThis.history.replaceState = a;
        } catch {
        }
    };
  }, []), t;
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Mc() {
  const e = Ic(), t = K(() => mc(Rs), [e]), n = K(() => fc(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
========
function kc() {
  const e = Sc(), t = K(() => lc(ws), [e]), n = K(() => ic(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Rc(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [l, c] = x({
    documentId: "",
    jobId: ""
  }), [u, d] = x({
    documentId: "",
    jobId: ""
  }), f = l.documentId === t ? l.jobId : "", g = u.documentId === t ? u.jobId : "", y = n || f, [p, h] = x({
    jobId: "",
    documentId: ""
  }), b = p.jobId === y ? p.documentId : "", w = t || b, v = !!t && !y, [S, k] = x(null), P = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, I = v || !!P, L = N((O) => {
    const E = `${O.documentId || ""}`.trim();
    if (!E || a.current && a.current !== E) return;
    if (!a.current && s.current)
      h({
        jobId: s.current,
        documentId: E
      });
    else if (!a.current)
      return;
    const T = `${O.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: E,
      revision: T,
      sessionIdentity: o.current
    }), i();
  }, []);
  $(() => {
    k((O) => O && O.sessionIdentity !== r ? null : O);
  }, [r]);
  const A = N((O) => {
    switch (O.type) {
      case "resolved-document-job":
        c({ documentId: O.documentId, jobId: O.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: O.documentId, jobId: O.jobId });
        break;
      case "resolved-job-document":
        h((E) => E.jobId === O.jobId && E.documentId === O.documentId ? E : { jobId: O.jobId, documentId: O.documentId });
        break;
      case "committed-source":
        k({
          documentId: O.documentId,
          revision: O.revision,
          sessionIdentity: O.sessionIdentity
        });
        break;
    }
  }, []);
  return {
    resolvedDocumentJob: l,
    setResolvedDocumentJob: c,
    missingDocumentJob: u,
    setMissingDocumentJob: d,
    documentJobId: f,
    rejectedDocumentJobId: g,
    sessionJobId: y,
    resolvedJobDocument: p,
    setResolvedJobDocument: h,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: P,
    sourceViewOnly: I,
    refreshCommittedDocument: L,
    applyIdentityEvent: A
  };
}
function No(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function xc(e) {
  var r, o, a, s;
  if (!e || typeof e != "object") return "";
  const t = e, n = [
    t.document_id,
    t.documentId,
    (r = t.document) == null ? void 0 : r.document_id,
    (o = t.book_summary) == null ? void 0 : o.document_id,
    (s = (a = t.request_payload) == null ? void 0 : a.source) == null ? void 0 : s.document_id
  ];
  for (const i of n) {
    const l = `${i || ""}`.trim();
    if (l) return l;
  }
  return "";
}
function _o(e, t) {
  return zr(cr(e, t));
}
function Nc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function _c(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Nc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function fr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: uc.progress,
        stage: n,
        percent: e,
        text: t
      },
      Rs.messageTargetOrigin()
    );
  } catch {
  }
}
function Fn(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), fr({ percent: t, text: n, stage: r });
}
function Ac(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = x(null), [c, u] = x(null), [d, f] = x(""), [g, y] = x(0), p = d === n ? i : null, h = d === n ? c : null, b = No(p), w = un(b), v = N(() => {
    y((A) => A + 1);
  }, []), S = N((A) => {
    l(A.jobPayload), u(A.manifestPayload), f(A.sessionIdentity);
  }, []), k = N((A) => {
    l(null), u(null), f(A);
  }, []), P = _(""), I = _(""), L = N(async () => {
    const A = o.current;
    if (!A || P.current === A) return;
    const O = at().loadJobPayload;
    if (typeof O != "function") return;
    const E = a.current.value;
    P.current = A;
    try {
      const T = await O(A);
      if (s.current || a.current.value !== E || o.current !== A || !T || typeof T != "object")
        return;
      const M = No(T);
      l(T), f(r.current), !un(M) && I.current === A && (I.current = ""), M === "succeeded" && I.current !== A && (I.current = A, y((D) => D + 1));
    } catch {
    } finally {
      P.current === A && (P.current = "");
    }
  }, []);
  return $(() => {
    I.current = "";
  }, [n]), $(() => {
    if (!t || w || !p) return;
    const A = window.setInterval(() => {
      document.visibilityState !== "hidden" && L();
    }, 1e3);
    return () => window.clearInterval(A);
  }, [w, L, p, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: p,
    scopedManifestPayload: h,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: g,
    refreshJobArtifacts: v,
    refreshJobStatus: L,
    publishPayload: S,
    clearPayload: k
  };
}
function mr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Lc(e, t) {
  e(t), mr(t);
}
function Cc(e) {
  const [t, n] = x(e ? "source" : "compare"), r = N((a) => {
    e && a !== "source" || (n(a), mr(a));
  }, [e]), o = N((a) => {
    Lc(n, a);
  }, []);
  return $(() => (e && document.documentElement.classList.add("reader-source-only"), mr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ao(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function $c(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ao(n.active_job_id),
    activeVersionId: Ao(n.active_version_id)
  };
}
function Dc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Oc(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Fc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const zc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Bc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = zc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Hc(e) {
  const { sessionEpochRef: t, closingRef: n, abort: r, sessionEpoch: o } = e;
  let a = !1;
  const s = () => r.signal.aborted || n.current || t.current.value !== o;
  return {
    signal: r.signal,
    isClosedOrStale: s,
    isInactive: () => a || s(),
    markFailed: () => {
      a = !0;
    }
  };
}
async function hr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Fn(s, r, n, "download");
  const i = await Br(t, Wt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Fn(s, o, n, "download"), i);
}
async function Uc(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Fn(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    hr({
      url: t,
      label: "正在下载原文 PDF…",
      percentStart: 30,
      percentEnd: 55,
      fence: n,
      setBoot: r
    }).then((u) => {
      a = u;
    })
  );
  for (const u of o) u.catch(() => {
  });
  const i = await e.translatedFinal;
  return i && o.push(
    hr({
      url: i,
      label: "正在下载译文 PDF…",
      percentStart: 55,
      percentEnd: 85,
      fence: n,
      setBoot: r
    }).then((u) => {
      s = u;
    })
  ), await Promise.all(o), n.isInactive() ? { status: "inactive" } : !!t && !a || !!i && !s ? { status: "incomplete" } : { status: "downloaded", sourceBytes: a, translatedBytes: s };
}
function jc(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Wc({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Nl,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(jc(o.href, t, a)), !0);
}
const Te = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Hr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Te(t[0]), Te(t[1]), Te(t[2])];
};
function Xt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Cs(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Te(t.index));
  if (n < 0 || !(Te(t.width) > 0) || !(Te(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Te) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Hr(l.fill) }] : [];
  }), o = Lo(t.blocks), a = Xn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: Xn([l.cover])[0] ?? null, rules: Xn(l.rules), blocks: Lo(l.blocks) }] : [];
  });
  return { index: n, width: Te(t.width), height: Te(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Xn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Te) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Hr(n.fill) }] : [];
  });
}
function Lo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Te(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Te(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Te(c.w),
          h: Te(c.h),
          d: Te(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Te(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Te(s.x), baseline: Te(s.baseline), width: Te(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Hr(n.color), lines: o }];
  });
}
function Kc(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Cs(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Vc(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Te(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Kc(a, o);
}
const qc = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Jc = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Xc(e) {
  const t = `${e || ""}`.trim();
  return qc.has(t) ? t : "not_kept";
}
const Co = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Gc = (e) => `RPR ${e}`;
async function pr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Co(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Xc(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(a.pages) ? a.pages : []) {
    const w = b, v = Math.floor(Te(w.index));
    v >= 0 && l.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Gc(`${w.family}`), weight: Te(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((b) => `${b}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Te(b))) : [], g = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), h = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: g,
    loadPage(b) {
      const w = l.get(b);
      if (!w) return Promise.resolve(null);
      let v = y.get(b);
      return v || (v = n(w).then(async (S) => S.ok ? Cs(Co(await S.json())) : null).catch(() => null), y.set(b, v)), v;
    },
    loadMath(b) {
      let w = p.get(b);
      return w || (w = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), p.set(b, w)), w;
    },
    async loadFont(b) {
      const w = await n(b.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: h };
}
function Yc(e, t = fetch) {
  return {
    schema: e.schema,
    features: /* @__PURE__ */ new Set(),
    pages: new Set(e.pages.keys()),
    fonts: e.fonts,
    background: null,
    loadPage: (n) => Promise.resolve(e.pages.get(n) ?? null),
    loadMath: () => Promise.resolve(null),
    async loadFont(n) {
      const r = await t(n.url);
      if (!r.ok) throw new Error(`字体 HTTP ${r.status}`);
      return r.arrayBuffer();
    }
  };
}
function $s(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const $o = /* @__PURE__ */ new Set();
async function Zc(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if ($o.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), $o.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Ds(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Zc(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Qc() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const eu = 5e3, tu = 360;
function Os() {
  try {
    const e = Io.fetchProtected;
    return {
      apiPrefix: Io.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? zr(t) : t, n))
    };
  } catch {
    return null;
  }
}
function nu(e, t) {
  const [n, r] = x({ status: "idle" }), [o, a] = x(0), s = _(Qc()).current, i = _(Os()).current;
  $(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await Vc(s);
        d = y ? Yc(y) : null;
      } else {
        const y = await pr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const p = Jc.has(y.reason || "");
            r((h) => h.status === "generating" || p ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, g = await Ds(f.fonts, (y) => f.loadFont(y));
      if (u) {
        if (!g) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: $s(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const l = n.status === "unavailable" ? n.generate : null, c = N(() => {
    !l || !i || (r({ status: "generating" }), i.fetchProtected(l.url, {
      method: l.method || "POST",
      headers: { "Content-Type": "application/json" },
      body: l.body == null ? void 0 : JSON.stringify(l.body)
    }).then((u) => {
      if (!u.ok) throw new Error(`补排 HTTP ${u.status}`);
    }).catch((u) => {
      console.warn("[render-layout] 补排没发出去：", u), r({ status: "unavailable", reason: "failed", generate: l });
    }));
  }, [l, i]);
  return $(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > tu) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      pr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((g) => g + 1));
      }).catch(() => {
      });
    }, eu);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const ru = 3e3, ou = ["erase", "tables"];
function au(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function su(e) {
  return !!(e && e.fonts.length && ou.every((t) => e.features.has(t)));
}
async function iu(e, { signal: t, waitMs: n = ru } = {}) {
  const r = Os();
  if (!e || !r || au()) return null;
  const o = (async () => {
    const l = (await pr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !su(l) || t != null && t.aborted ? null : await Ds(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: $s(l.fonts) } : null;
  })().catch((i) => (console.warn("[translated-layout] 版面没要到，译文栏照旧用译文 PDF：", i), null));
  let a;
  const s = new Promise((i) => {
    a = setTimeout(() => i(null), n);
  });
  try {
    return await Promise.race([o, s]);
  } finally {
    clearTimeout(a);
  }
}
const kn = {
  regions: null,
  metadata: null
};
function lu(e) {
  const {
    sessionJobId: t,
    jobId: n,
    routeDocumentId: r,
    documentJobId: o,
    rejectedDocumentJobId: a,
    sourceOnly: s,
    locationKey: i,
    sessionIdentity: l,
    committedSource: c,
    applyIdentityEvent: u,
    publishPayload: d,
    clearPayload: f,
    switchSessionMode: g,
    jobRefreshRevision: y,
    sessionEpochRef: p,
    closingRef: h,
    activeLoadAbortRef: b
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  } = e, [w, v] = x(""), [S, k] = x(""), [P, I] = x(null), [L, A] = x(null), [O, E] = x(null), [T, M] = x(!1), [D, z] = x(""), [j, W] = x([]), [te, se] = x(!1), [re, le] = x(() => ({
    source: null,
    translated: null
  })), [oe, ke] = x(
    kn
  ), [fe, de] = x({
========
  } = e, [w, v] = x(""), [S, k] = x(""), [P, I] = x(null), [L, A] = x(null), [O, E] = x(null), [T, R] = x(!1), [D, z] = x(""), [W, V] = x([]), [te, ae] = x(!1), [ne, ge] = x(() => ({
    source: null,
    translated: null
  })), [re, we] = x(
    wn
  ), [he, ye] = x({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    loading: !0,
    percent: 4,
    text: st.boot,
    stage: "progress",
    failed: !1
  });
  return $(() => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    const me = new AbortController(), _e = p.current.value, ie = Hc({
      sessionEpochRef: p,
      closingRef: h,
      abort: me,
      sessionEpoch: _e
    });
    b.current = me;
    const F = at();
    if (h.current)
      return me.abort(), () => {
        b.current === me && (b.current = null);
      };
    let X = !1;
    function q(Q, ye) {
      ie.markFailed(), se(!0), de({
        loading: !1,
        percent: 100,
        text: Q,
        stage: "failed",
        failed: !0
      }), fr({ percent: 100, text: ye, stage: "failed" });
    }
    function he() {
      M(!0), X || se(!0), de({
========
    const pe = new AbortController(), Me = p.current.value, ce = Dc({
      sessionEpochRef: p,
      closingRef: h,
      abort: pe,
      sessionEpoch: Me
    });
    b.current = pe;
    const ue = rt();
    if (h.current)
      return pe.abort(), () => {
        b.current === pe && (b.current = null);
      };
    let Pe = !1;
    function F(ee, be) {
      ce.markFailed(), ae(!0), ye({
        loading: !1,
        percent: 100,
        text: ee,
        stage: "failed",
        failed: !0
      }), ur({ percent: 100, text: be, stage: "failed" });
    }
    function J() {
      R(!0), Pe || ae(!0), ye({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        loading: !1,
        percent: 100,
        text: st.ready,
        stage: "ready",
        failed: !1
      }), fr({ percent: 100, text: st.ready, stage: "ready" });
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    function ae() {
      return c != null && c.documentId ? _o(
        c.documentId,
        c.revision
      ) : lc() ? cc : F.resolveResourceUrl(cr(r));
    }
    async function Y() {
      var ne;
      let Q = { activeJobId: "", activeVersionId: "" };
      try {
        const ce = await ((ne = F.fetchDocument) == null ? void 0 : ne.call(F, r));
        ce && (Q = $c(ce));
      } catch {
      }
      const ye = Dc({
        link: Q,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (ye.kind === "follow-active-job") {
        if (ie.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ye.jobId
        }), ye.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: ye.activeVersionId,
========
    function G() {
      return c != null && c.documentId ? Mo(
        c.documentId,
        c.revision
      ) : rc() ? oc : ue.resolveResourceUrl(ir(r));
    }
    async function se() {
      var Q;
      let ee = { activeJobId: "", activeVersionId: "" };
      try {
        const me = await ((Q = ue.fetchDocument) == null ? void 0 : Q.call(ue, r));
        me && (ee = Nc(me));
      } catch {
      }
      const be = _c({
        link: ee,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (be.kind === "follow-active-job") {
        if (ce.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: be.jobId
        }), be.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: be.activeVersionId,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          sessionIdentity: l
        }), g("source")) : g("compare");
        return;
      }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      if (ye.kind === "open-committed-source") {
        if (ie.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ye.revision,
========
      if (be.kind === "open-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: be.revision,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          sessionIdentity: l
        }), g("source");
        return;
      }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      const ve = ae();
      if (ie.isInactive()) return;
      v(ve), k(""), z(""), f(l);
      const U = await hr({
        url: ve,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ie,
        setBoot: de
      });
      if (!ie.isInactive()) {
        if (!U) {
          q("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        I(U), he();
      }
    }
    async function Se() {
      var G;
      const Q = !c, ye = !!(Q && F.loadSessionSnapshot && F.loadReaderOptionalArtifacts), ve = ye ? F.loadReaderOptionalArtifacts(t) : null, U = await ((G = F.loadSessionSnapshot) == null ? void 0 : G.call(F, {
========
      const le = G();
      if (ce.isInactive()) return;
      v(le), k(""), z(""), f(l);
      const B = await fr({
        url: le,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ce,
        setBoot: ye
      });
      if (!ce.isInactive()) {
        if (!B) {
          F("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        I(B), J();
      }
    }
    async function de() {
      var Z;
      const ee = !c, be = !!(ee && ue.loadSessionSnapshot && ue.loadReaderOptionalArtifacts), le = be ? ue.loadReaderOptionalArtifacts(t) : null, B = await ((Z = ue.loadSessionSnapshot) == null ? void 0 : Z.call(ue, {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        includeOptionalArtifacts: Q && !ye
      })), ne = U ? {
        jobPayload: U.sourcePayload,
        manifestPayload: U.manifestPayload,
        readerMetadata: U.readerMetadata,
        regionsPayload: U.regions,
        readerErrors: U.readerErrors
      } : await F.loadReaderPayload(t, {
        includeOptionalArtifacts: Q
      });
      if (ie.isInactive()) return;
      let ce = null;
      if (n && !r)
        if (U && U.linkedDocument !== void 0)
          ce = U.linkedDocument;
        else {
          try {
            ce = await F.fetchDocumentByJobId(Mo, t);
========
        includeOptionalArtifacts: ee && !be
      })), Q = B ? {
        jobPayload: B.sourcePayload,
        manifestPayload: B.manifestPayload,
        readerMetadata: B.readerMetadata,
        regionsPayload: B.regions,
        readerErrors: B.readerErrors
      } : await ue.loadReaderPayload(t, {
        includeOptionalArtifacts: ee
      });
      if (ce.isInactive()) return;
      let me = null;
      if (n && !r)
        if (B && B.linkedDocument !== void 0)
          me = B.linkedDocument;
        else {
          try {
            me = await ue.fetchDocumentByJobId(Eo, t);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          } catch {
          }
          if (ce.isInactive()) return;
        }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      const Re = xc(ne.jobPayload) || `${(ce == null ? void 0 : ce.document_id) || ""}`.trim();
========
      const Re = Ec(Q.jobPayload) || `${(me == null ? void 0 : me.document_id) || ""}`.trim();
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      Re && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Re
      });
      const Ae = Oc({
        payloadDocumentId: Re,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        linkedActiveJobId: `${(ce == null ? void 0 : ce.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ce == null ? void 0 : ce.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Ae.kind === "restore-committed-source") {
        if (ie.isInactive()) return;
========
        linkedActiveJobId: `${(me == null ? void 0 : me.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(me == null ? void 0 : me.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Ne.kind === "restore-committed-source") {
        if (ce.isInactive()) return;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        u({
          type: "committed-source",
          documentId: Ae.documentId,
          revision: Ae.revision,
          sessionIdentity: l
        }), g("source");
        return;
      }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      const $e = F.resolveReaderSourcePdf(ne.manifestPayload), Ye = F.resolveReaderTranslatedPdfUrl(ne.jobPayload, ne.manifestPayload), Be = typeof $e == "string" ? $e : F.resolveReaderArtifactUrl($e), De = r || Re, Ke = c != null && c.documentId ? _o(
        c.documentId,
        c.revision
      ) : Be || (De ? F.resolveResourceUrl(cr(De)) : ""), Fe = c ? "" : Ye || "";
      v(Ke || ""), k(Fe), z(_c(ne.jobPayload, t)), d({
        jobPayload: ne.jobPayload || null,
        manifestPayload: ne.manifestPayload || null,
        sessionIdentity: l
      });
      let Ze = null;
      const He = () => (Ze = Fe ? iu(t, { signal: ie.signal }) : Promise.resolve(null), Uc({
        sourceFinal: Ke || "",
        translatedFinal: Ze.then((ee) => ee ? "" : Fe),
        fence: ie,
        setBoot: de
      })), Ue = !!(Ke || Fe), je = ve && Ue ? He() : null;
      je == null || je.catch(() => {
      });
      const H = (ee) => {
        ie.isInactive() || (W(c ? [] : ls(ee.regionsPayload)), le(c ? { source: null, translated: null } : Il(ee.readerMetadata)), ke(c ? kn : ee.readerErrors ?? kn), se(!0));
      };
      if (ve ? (X = !0, ve.then(H)) : H(ne), !Ue) {
        q(st.failed, st.failed);
        return;
      }
      const Z = await (je ?? He());
      if (Z.status !== "inactive") {
        if (Z.status === "incomplete") {
          q("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        I(Z.sourceBytes), A(Z.translatedBytes), E(await Ze ?? null), he();
      }
    }
    async function xe() {
      M(!1), I(null), A(null), E(null), W([]), se(!1), le({ source: null, translated: null }), ke(kn), Fn(de, 8, st.metadata, "metadata");
      try {
        if (s) {
          await Y();
          return;
        }
        if (!t) {
          q(st.failed, st.failed);
          return;
        }
        await Se();
      } catch (Q) {
        if (ie.isClosedOrStale() || (Q == null ? void 0 : Q.name) === "AbortError") return;
        ie.markFailed();
        const ye = Number(Q == null ? void 0 : Q.status), ve = `${(Q == null ? void 0 : Q.reason) || ""}`, U = Bc({ status: ye, reason: ve, sessionJobId: t });
        if (U && (await Wc({
          apiPrefix: Mo,
          documentId: U,
========
      const Le = ue.resolveReaderSourcePdf(Q.manifestPayload), Xe = ue.resolveReaderTranslatedPdfUrl(Q.jobPayload, Q.manifestPayload), ze = typeof Le == "string" ? Le : ue.resolveReaderArtifactUrl(Le), Ce = r || Re, Fe = c != null && c.documentId ? Mo(
        c.documentId,
        c.revision
      ) : ze || (Ce ? ue.resolveResourceUrl(ir(Ce)) : ""), $e = c ? "" : Xe || "";
      v(Fe || ""), k($e), z(Ic(Q.jobPayload, t)), d({
        jobPayload: Q.jobPayload || null,
        manifestPayload: Q.manifestPayload || null,
        sessionIdentity: l
      });
      let Ge = null;
      const Ue = () => (Ge = $e ? nu(t, { signal: ce.signal }) : Promise.resolve(null), Oc({
        sourceFinal: Fe || "",
        translatedFinal: Ge.then((C) => C ? "" : $e),
        fence: ce,
        setBoot: ye
      })), je = !!(Fe || $e), Be = le && je ? Ue() : null;
      Be == null || Be.catch(() => {
      });
      const H = (C) => {
        ce.isInactive() || (V(c ? [] : ts(C.regionsPayload)), ge(c ? { source: null, translated: null } : wl(C.readerMetadata)), we(c ? wn : C.readerErrors ?? wn), ae(!0));
      };
      if (le ? (Pe = !0, le.then(H)) : H(Q), !je) {
        F(ot.failed, ot.failed);
        return;
      }
      const Y = await (Be ?? Ue());
      if (Y.status !== "inactive") {
        if (Y.status === "incomplete") {
          F("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        I(Y.sourceBytes), A(Y.translatedBytes), E(await Ge ?? null), J();
      }
    }
    async function ie() {
      R(!1), I(null), A(null), E(null), V([]), ae(!1), ge({ source: null, translated: null }), we(wn), Dn(ye, 8, ot.metadata, "metadata");
      try {
        if (s) {
          await se();
          return;
        }
        if (!t) {
          F(ot.failed, ot.failed);
          return;
        }
        await de();
      } catch (ee) {
        if (ce.isClosedOrStale() || (ee == null ? void 0 : ee.name) === "AbortError") return;
        ce.markFailed();
        const be = Number(ee == null ? void 0 : ee.status), le = `${(ee == null ? void 0 : ee.reason) || ""}`, B = $c({ status: be, reason: le, sessionJobId: t });
        if (B && (await Fc({
          apiPrefix: Eo,
          documentId: B,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          expiredJobId: t
        }) || ce.isClosedOrStale()))
          return;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        if (Fc({
          status: ye,
          reason: ve,
========
        if (Lc({
          status: be,
          reason: le,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), g("source");
          return;
        }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        const ne = Q instanceof Error ? Q.message : st.failed;
        q(ne, ne);
      }
    }
    return xe(), () => {
      me.abort(), b.current === me && (b.current = null);
========
        const Q = ee instanceof Error ? ee.message : ot.failed;
        F(Q, Q);
      }
    }
    return ie(), () => {
      pe.abort(), b.current === pe && (b.current = null);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    };
  }, [t, r, o, a, s, i, c, y, n, l, u, d, f, g]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: P,
    translatedFile: L,
    translatedLayout: O,
    assetsReady: T,
    title: D,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    regions: j,
    regionsSettled: te,
    readerMetadata: re,
    readerErrors: oe,
    boot: fe
========
    regions: W,
    regionsSettled: te,
    readerMetadata: ne,
    readerErrors: re,
    boot: he
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  };
}
function cu() {
  const e = _(!1), t = _(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Mc(), s = _({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = _(a), l = _(""), c = _(""), u = _(() => {
  }), d = N(() => u.current(), []), f = Rc({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: g,
    documentId: y,
    sourceOnly: p,
    sourceViewOnly: h
  } = f, { mode: b, setMode: w, switchSessionMode: v } = Cc(h);
  u.current = () => {
    v("source");
  }, i.current = a, l.current = y, c.current = g;
  const S = Ac({
    sessionJobId: g,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: P,
    jobStatus: I,
    jobTerminal: L,
    jobRefreshRevision: A,
    refreshJobArtifacts: O,
    refreshJobStatus: E
  } = S, T = lu({
    sessionJobId: g,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: p,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: S.publishPayload,
    clearPayload: S.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: A,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }), M = N(() => {
========
  }), R = N(() => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    var z;
    e.current = !0, (z = t.current) == null || z.abort();
  }, []), D = K(
    () => ({
      fetchProtected: at().fetchProtected,
      jobId: g,
      jobPayload: k,
      manifestPayload: P,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: h
    }),
    [g, k, P, T.sourceUrl, T.translatedUrl, h]
  );
  return {
    jobId: g,
    jobStatus: I,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: L,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: p,
    mode: b,
    setMode: w,
    sourceUrl: T.sourceUrl,
    translatedUrl: T.translatedUrl,
    sourceFile: T.sourceFile,
    translatedFile: T.translatedFile,
    translatedLayout: T.translatedLayout,
    assetsReady: T.assetsReady,
    boot: T.boot,
    title: T.title,
    regions: T.regions,
    regionsSettled: T.regionsSettled,
    readerMetadata: T.readerMetadata,
    readerErrors: T.readerErrors,
    download: D,
    refreshJobArtifacts: O,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: M
  };
}
const uu = 160, du = 8, fu = 0;
function mu() {
  const e = _(null), [t, n] = x(null), [r, o] = x(fu), a = N((s) => {
    e.current = s, n(s);
  }, []);
  return $(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < uu || o((u) => Math.abs(u - c) < du ? u : c);
    }, l = new ResizeObserver((c) => {
      var u, d;
      i(((d = (u = c[0]) == null ? void 0 : u.contentRect) == null ? void 0 : d.width) ?? s.clientWidth);
    });
    return l.observe(s), i(s.clientWidth), () => l.disconnect();
  }, [t]), {
    shellRef: e,
    shellEl: t,
    shellWidth: r,
    bindShell: a
  };
}
function hu(e) {
  const { mode: t, sourceOnly: n, assetsReady: r, hasSource: o, hasTranslated: a } = e, s = r && o, i = r && a && !n, l = t === "source" || t === "compare", c = !n && (t === "translated" || t === "compare");
  return {
    mountSource: s,
    mountTranslated: i,
    showSource: l,
    showTranslated: c,
    compareMode: t === "compare" && l && c && s && i,
    primaryPane: t === "translated" ? "translated" : "source"
  };
}
const Gn = { source: 0, translated: 0 };
function pu(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = _(c);
  u.current = c;
  const [d, f] = x(() => ({
    identity: c,
    pages: Gn
  })), [g, y] = x(() => ({ identity: c, tick: 0 })), p = d.identity === c ? d.pages : Gn, h = g.identity === c ? g.tick : 0, b = hu({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = b, v = N((E, T) => {
    u.current === c && f((M) => {
      const D = M.identity === c ? M.pages : Gn;
      return D[T] === E && M.identity === c ? M : {
        identity: c,
        pages: { ...D, [T]: E }
      };
    });
  }, [c]), S = _(null), k = N(() => {
    S.current && clearTimeout(S.current);
    const E = c;
    S.current = setTimeout(() => {
      S.current = null, u.current === E && y((T) => ({
        identity: E,
        tick: T.identity === E ? T.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  $(() => (S.current && (clearTimeout(S.current), S.current = null), f((E) => E.identity === c && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: c, pages: { source: 0, translated: 0 } }), y((E) => E.identity === c && E.tick === 0 ? E : { identity: c, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [c]);
  const P = K(
    () => Math.max(p.source, p.translated),
    [p]
  ), I = w === "translated" ? p.translated : p.source || p.translated, L = t == null ? void 0 : t.userZoom, A = t == null ? void 0 : t.shellWidth, O = `${c}-${h}-${L}-${n}-${p.source}-${p.translated}-${A}`;
  return {
    ...b,
    numPagesByPane: p,
    hudNumPages: P,
    primaryNumPages: I,
    metricsTick: h,
    onNumPages: v,
    onMetrics: k,
    rowSyncRevision: O
  };
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
const Me = "data-reader-page", Pe = "data-reader-pane", Ur = "data-natural-height", Fs = "reader-react-root", zs = "reader-react-grid", Bs = "reader-react-scroll-shell", bn = "reader-react-pdf-pane", Hs = "reader-react-pdf-page", zn = "reader-react-pdf-page-placeholder", jr = "reader-react-pdf-page-slot";
function Bn(e, t) {
  const n = e != null ? `[${Me}="${e}"]` : `[${Me}]`;
  return t ? `${n}[${Pe}="${t}"]` : n;
}
function Wr() {
  return `.${jr}[${Me}]`;
}
function Hn(e) {
  return Number(e.getAttribute(Me));
========
const Ie = "data-reader-page", Ee = "data-reader-pane", Fr = "data-natural-height", Ns = "reader-react-root", _s = "reader-react-grid", As = "reader-react-scroll-shell", yn = "reader-react-pdf-pane", Ls = "reader-react-pdf-page", On = "reader-react-pdf-page-placeholder", Br = "reader-react-pdf-page-slot";
function zn(e, t) {
  const n = e != null ? `[${Ie}="${e}"]` : `[${Ie}]`;
  return t ? `${n}[${Ee}="${t}"]` : n;
}
function Hr() {
  return `.${Br}[${Ie}]`;
}
function Fn(e) {
  return Number(e.getAttribute(Ie));
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
}
const Us = 0.25, Un = 1, gu = 0.05, vn = 0.5, yu = 16, bu = 8, js = yu + bu, vu = 720;
function zt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Ws(e) {
  return Number.isFinite(e) && e < vu;
}
function Ot(e, t = Number.POSITIVE_INFINITY) {
  return Ws(t) && (e === "source" || e === "translated") ? Un : vn;
}
function ut(e) {
  return Number.isFinite(e) ? Math.min(Un, Math.max(Us, e)) : vn;
}
function dn(e, t) {
  const n = ut(Number(e) + t * gu);
  return Math.round(n * 100) / 100;
}
function wu(e) {
  return Math.round(ut(e) * 100);
}
function Ks(e) {
  const n = (Number(e) || 0) - js;
  return Math.max(160, Math.floor(n));
}
function Su(e, t = vn) {
  const n = ut(t);
  return Ks((Number(e) || 0) * n);
}
function ku(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Pe}]`)
  ).map((s) => ({
    pane: s,
    cx: s.scrollLeft + s.clientWidth / 2,
    hadOverflow: s.scrollWidth > s.clientWidth + 1
  })), a = () => {
    e.scrollLeft = Math.max(0, n * t - e.clientWidth / 2), e.scrollTop = Math.max(0, r * t - e.clientHeight / 2);
    for (const { pane: s, cx: i, hadOverflow: l } of o) {
      const c = Math.max(0, s.scrollWidth - s.clientWidth);
      if (c <= 0) {
        s.scrollLeft = 0;
        continue;
      }
      l ? s.scrollLeft = Math.min(
        c,
        Math.max(0, i * t - s.clientWidth / 2)
      ) : s.scrollLeft = c / 2;
    }
  };
  requestAnimationFrame(() => {
    requestAnimationFrame(a);
  });
}
const Tu = 8;
function Eu(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Tu ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Vs = 200, Pu = [
  "markdown"
], Iu = Pu;
function qs(e) {
  return Iu.includes(e);
}
const Mu = "retainpdf:reader:view:v1:", Do = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Ru = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Js() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function gr(e) {
  return `${e || ""}`.trim();
}
function xu({
  documentId: e,
  jobId: t
}) {
  const n = gr(e);
  if (n) return `document:${n}`;
  const r = gr(t);
  return r ? `job:${r}` : "";
}
function Xs(e) {
  const t = gr(e);
  return t ? `${Mu}${t}` : "";
}
function Nu(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function _u(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Do.has(t) || !Do.has(n) || t === n))
    return { left: t, right: n };
}
function Au(e) {
  return e === null ? null : qs(e) ? e : void 0;
}
function Lu(e) {
  return Ru.has(e) ? e : void 0;
}
function Gs(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Nu(t.anchor), r = Number(t.zoom), o = Lu(t.mode), a = _u(t.splitLayout), s = Au(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...a !== void 0 ? { splitLayout: a } : {},
    ...s !== void 0 ? { assistantPanel: s } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function rt(e, t = Js()) {
  const n = Xs(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Gs(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Kn(e, t, n = Js()) {
  const r = Xs(e);
  if (!r || !n) return null;
  const o = rt(e, n), a = Gs({
    schema: "retainpdf_reader_view_v1",
    ...o || {},
    ...t,
    updatedAt: Date.now()
  });
  if (!a) return null;
  try {
    return n.setItem(r, JSON.stringify(a)), a;
  } catch {
    return null;
  }
}
function Cu(e, t, n = "") {
  var f;
  const [r, o] = x(() => {
    var g;
    return ((g = rt(n)) == null ? void 0 : g.zoom) ?? Ot(e, zt());
  }), a = _(r), s = _(n);
  a.current = r;
  const i = _(1), l = _(((f = rt(n)) == null ? void 0 : f.zoom) !== void 0);
  $(() => {
    var p;
    if (s.current === n) return;
    s.current = n;
    const g = (p = rt(n)) == null ? void 0 : p.zoom;
    l.current = g !== void 0;
    const y = g ?? Ot(e, zt());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), $(() => {
    if (l.current) return;
    const g = Ot(e, zt()), y = a.current;
    Math.abs(g - y) < 5e-4 || (i.current = 1, a.current = g, o(g));
  }, [e]);
  const c = N((g, y) => {
    const p = ut(g), h = a.current;
    Math.abs(p - h) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : p / (h || 1), a.current = p, l.current = !0, Kn(s.current, { zoom: p }), o(p));
  }, []), u = N((g) => {
    c(dn(a.current, g));
  }, [c]), d = N((g) => {
    c(Ot(g));
  }, [c]);
  return Ce(() => {
    const g = i.current;
    Math.abs(g - 1) < 1e-3 || (i.current = 1, ku(t == null ? void 0 : t.current, g));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
const $u = 160, Du = 3e-3, Oo = 50, Ou = 16, Fu = 800;
function zu(e, t = 0) {
  const n = t === 1 ? Ou : t === 2 ? Fu : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Oo, Math.min(Oo, r));
  return Math.exp(-o * Du);
}
function Bu(e, t, n = 0) {
  return ut(e * zu(t, n));
}
function Hu(e) {
  return Math.round(ut(e) * 100) / 100;
}
function Uu(e, t, n) {
  const r = ut(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return ut(t) / r;
  const a = (o + js) / r;
  return Ks(a * ut(t)) / o;
}
function ju(e) {
  return Array.from(e.querySelectorAll(Wr()));
}
function Wu(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Ku(e, t, n) {
  let r = null;
  for (const s of ju(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = Wu(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    page: o.getAttribute(Me) || "",
    pane: o.getAttribute(Pe) || "",
========
    page: o.getAttribute(Ie) || "",
    pane: o.getAttribute(Ee) || "",
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Vu(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Ys(e, t) {
  if (!t) return;
  const n = e.querySelector(
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    `${Wr()}[${Me}="${t.page}"][${Pe}="${t.pane}"]`
========
    `${Hr()}[${Ie}="${t.page}"][${Ee}="${t.pane}"]`
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Vu(n, e).scrollLeft += a);
}
function qu(e, t, n, r) {
  const o = e.querySelector(`.${zs}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Gt(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Ju = 600, Xu = 1e3;
function Gu(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Ys(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), Xu);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function Yu(e, t, n) {
  const r = _(t);
  r.current = t;
  const o = _(n);
  o.current = n;
  const a = _(null), s = _(null), i = _(null);
  $(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Hu(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Gt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Gt(f.grid));
      }, Ju), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var g, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (g = i.current) == null || g.call(i), i.current = null;
        const p = s.current;
        p && (p.fallback && clearTimeout(p.fallback), s.current = null, Gt(p.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Ku(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Bu(d.target, u.deltaY, u.deltaMode);
      const f = Uu(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = qu(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, $u);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Gt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ce(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Gt(l.grid), !(!e || !l.anchor) && (Ys(e, l.anchor), (c = i.current) == null || c.call(i), i.current = Gu(e, l.anchor)));
  }, [t, e]);
}
function Zu(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = _(t), a = _(n), s = _(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: N((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const Kr = 56;
function Zs(e, t = Kr) {
  return e.getBoundingClientRect().top + t;
}
function Qs(e, t) {
  if (!e.length)
    return null;
  let n = null, r = -1 / 0;
  for (const l of e) {
    const c = l.getBoundingClientRect();
    c.height < 8 || c.width < 8 || c.top <= t + 1 && c.top >= r && (n = l, r = c.top);
  }
  if (!n && (n = e.find((c) => {
    const u = c.getBoundingClientRect();
    return u.height >= 8 && u.width >= 8;
  }) ?? null, n)) {
    const c = [...e].reverse().find((u) => {
      const d = u.getBoundingClientRect();
      return d.height >= 8 && d.width >= 8;
    });
    c && c.getBoundingClientRect().bottom < t && (n = c);
  }
  if (!n)
    return null;
  const o = Hn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Bt(e, t, n = Kr) {
  if (!e)
    return null;
  const r = Bn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Zs(e, n), i = Qs(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Et(e, t, n = "auto", r, o = Kr) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Bn(a, r))), i || (i = e.querySelector(Bn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Qu(e, t, n = "smooth", r) {
  return Et(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function yr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], l = () => {
    var u;
    if (a) return;
    Et(
      e(),
      t,
      r,
      n == null ? void 0 : n.pane
    ) && !s && (s = !0, (u = n == null ? void 0 : n.onDone) == null || u.call(n));
  };
  for (const c of o)
    c <= 0 ? requestAnimationFrame(() => {
      requestAnimationFrame(l);
    }) : i.push(setTimeout(l, c));
  return () => {
    a = !0;
    for (const c of i)
      clearTimeout(c);
  };
}
function ed(e, t, n) {
  return yr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function jn(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function Je(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function td(e, t, n = !0, r = "", o) {
  const [a, s] = x(1);
  return $(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = Bn(void 0, o), f = () => {
      if (l) return;
      const p = Array.from(i.querySelectorAll(d));
      if (!p.length)
        return;
      const h = Zs(i), b = Qs(p, h);
      b && s(b.page);
    }, g = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, y = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(y, 120);
        return;
      }
      f(), i.addEventListener("scroll", g, { passive: !0 });
    };
    return y(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", g);
    };
  }, [e, t, n, r, o]), a;
}
const nd = `canvas, .react-pdf__Page, .${Hs}, .${zn}`, Fo = /* @__PURE__ */ new WeakMap();
function rd(e) {
  const t = Number(e.getAttribute(Ur));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Fo.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(nd), Fo.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function od(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function ad(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Wr()).forEach((r) => {
    const o = Hn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = rd(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function sd(e, t, n = "", r) {
  const [o, a] = x(() => /* @__PURE__ */ new Map()), s = _(o), i = _(r);
  return i.current = r, Ce(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (l) return;
      const v = e.current;
      if (!v) return;
      const S = ad(v);
      od(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, g = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    g();
    const y = window.setTimeout(g, 100), p = window.setTimeout(() => {
      u = !0, g();
    }, 300), h = window.setTimeout(g, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => g()), w.observe(b)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(y), window.clearTimeout(p), window.clearTimeout(h), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const id = [0, 48, 140, 320, 560], ld = 700, cd = [80, 200, 400], ud = 500, dd = 50, fd = /* @__PURE__ */ new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
  "Spacebar",
  "j",
  "k"
]), md = 180, zo = [0, 48, 140, 320, 700, 1200];
function hd(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = _(
    ((T = rt(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), l = _(null), c = _(!1), u = _(r), d = _(null), f = _(null), g = _(null), y = _(null), p = _(a), h = _(""), b = _(n);
  b.current = n;
  const w = N(() => {
    var M;
    (M = d.current) == null || M.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = N(() => {
    !c.current && l.current == null || (w(), g.current != null && (clearTimeout(g.current), g.current = null), l.current = null, c.current = !1);
  }, [w]), S = N((M = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const D = () => {
      y.current = null, Kn(p.current, {
        anchor: Je(i.current)
      });
    };
    M ? D() : y.current = setTimeout(D, md);
  }, []), k = N((M) => {
    i.current = Je(M), l.current = null, g.current != null && clearTimeout(g.current), g.current = setTimeout(() => {
      g.current = null, c.current = !1;
    }, dd);
  }, []);
  $(() => {
    if (!o)
      return;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    let M = !1, D = null, z = null, j = null;
    const W = () => {
      if (M) return;
      const te = e.current;
      if (!te) {
        j = setTimeout(W, 50);
========
    let R = !1, D = null, z = null, W = null;
    const V = () => {
      if (R) return;
      const te = e.current;
      if (!te) {
        W = setTimeout(V, 50);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        return;
      }
      D = te, z = () => {
        if (c.current)
          return;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        const se = Bt(D, b.current);
        se && (i.current = se, S());
      }, D.addEventListener("scroll", z, { passive: !0 }), c.current || z();
    };
    return W(), () => {
      M = !0, j != null && clearTimeout(j), D && z && D.removeEventListener("scroll", z);
    };
  }, [o, r, n, e, S]), $(() => {
    if (!o) return;
    const M = e.current;
    if (!M) return;
    const D = (z) => {
      z.metaKey || z.ctrlKey || z.altKey || fd.has(z.key) && v();
========
        const ae = zt(D, b.current);
        ae && (i.current = ae, S());
      }, D.addEventListener("scroll", z, { passive: !0 }), c.current || z();
    };
    return V(), () => {
      R = !0, W != null && clearTimeout(W), D && z && D.removeEventListener("scroll", z);
    };
  }, [o, r, n, e, S]), $(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const D = (z) => {
      z.metaKey || z.ctrlKey || z.altKey || id.has(z.key) && v();
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    };
    return M.addEventListener("wheel", v, { passive: !0 }), M.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", D), () => {
      M.removeEventListener("wheel", v), M.removeEventListener("touchmove", v), window.removeEventListener("keydown", D);
    };
  }, [o, e, v]), Ce(() => {
    var D;
    if (p.current === a) return;
    S(!0), w(), g.current != null && (clearTimeout(g.current), g.current = null), p.current = a, h.current = "";
    const M = (D = rt(a)) == null ? void 0 : D.anchor;
    i.current = M ? Je(M) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, w]), $(() => {
    var D;
    if (!o || !s || !a || h.current === a) return;
    h.current = a;
    const M = Je(
      ((D = rt(a)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = M, l.current = M, c.current = !0, w(), d.current = yr(
      () => e.current,
      M,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: zo,
        onDone: () => k(M)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(M);
    }, Math.max(...zo) + 160), () => w();
  }, [o, s, a, e, k, w]), $(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, w();
      return;
    }
    const M = l.current ? Je(l.current) : Je(i.current);
    return c.current = !0, l.current = M, i.current = M, w(), d.current = yr(
      () => e.current,
      M,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: id,
        onDone: () => k(M)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(M);
    }, ld), () => {
      w();
    };
  }, [r, o, n, e, k, w]), $(() => () => {
    w(), g.current != null && (clearTimeout(g.current), g.current = null), S(!0);
  }, [w, S]);
  const P = N(() => {
    const M = Bt(
      e.current,
      b.current
    );
    return Je(M || i.current);
  }, [e]), I = N(() => {
    c.current = !0;
    const M = Bt(
      e.current,
      b.current
    ), D = Je(M ?? i.current);
    return i.current = D, l.current = D, S(), D;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }, [e, S]), L = N((M, D, z) => {
    const j = z || b.current, W = jn(M, D || 1), te = { page: W, fraction: 0 };
    i.current = te, c.current = !0, l.current = te, S(), w(), Qu(e.current, W, "smooth", j), d.current = ed(
      () => e.current,
      W,
      {
        behavior: "auto",
        pane: j,
        delaysMs: cd,
========
  }, [e, S]), L = N((R, D, z) => {
    const W = z || b.current, V = Hn(R, D || 1), te = { page: V, fraction: 0 };
    i.current = te, c.current = !0, l.current = te, S(), w(), Ju(e.current, V, "smooth", W), d.current = Xu(
      () => e.current,
      V,
      {
        behavior: "auto",
        pane: W,
        delaysMs: od,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        onDone: () => k(te)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(te);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    }, ud);
  }, [e, k, w, S]), A = N(() => Je(i.current), []), O = N(() => c.current, []), E = N(() => {
========
    }, ad);
  }, [e, k, w, S]), A = N(() => Ve(i.current), []), O = N(() => c.current, []), E = N(() => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    if (!c.current || !l.current)
      return;
    const M = Je(l.current);
    Et(
      e.current,
      M,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: I,
    goToPage: L,
    getAnchor: A,
    isRestoring: O,
    repinIfRestoring: E
  };
}
function pd(e, t) {
  if (!e) return null;
  if (e.blockId && t) {
    const o = t(e.blockId);
    if (o != null && Number.isFinite(o) && o >= 1)
      return Math.floor(o);
  }
  if (e.pageIdx === null || e.pageIdx === void 0) return null;
  const n = Number(e.pageIdx);
  if (!Number.isFinite(n)) return null;
  const r = Math.floor(n) + 1;
  return r >= 1 ? r : null;
}
function ei(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const gd = [0, 80, 200, 400, 800], yd = 120, bd = 400;
function vd(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = _(a);
  d.current = a;
  const f = _(s);
  f.current = s;
  const g = _(i);
  g.current = i;
  const y = _(n);
  y.current = n, $(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const p = dc(), h = pd(p, f.current);
    if (h == null && (p != null && p.blockId) && !u) return;
    const b = ei(p, h, { jobId: l, documentId: c });
    if (t.current === b)
      return;
    if (h == null) {
      t.current = b, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = b, p && ((k = g.current) == null || k.call(g, p, h));
    const w = [];
    let v = 0;
    for (const P of gd)
      v = Math.max(v, P), w.push(
        setTimeout(() => {
          d.current(h);
        }, P)
      );
    return w.push(
      setTimeout(() => {
        var P;
        (P = y.current) == null || P.call(y);
      }, v + yd)
    ), () => {
      for (const P of w) clearTimeout(P);
    };
  }, [r, o, l, c, t, u]);
}
function wd(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Sd(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = bd,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = _(a);
  u.current = a;
  const d = _(c);
  d.current = c;
  const f = _(0);
  $(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const g = setTimeout(() => {
      var b;
      const y = ((b = globalThis.location) == null ? void 0 : b.search) || "", p = Pl(y, o, u.current);
      if (f.current = o, p === null) return;
      const h = `${new URLSearchParams(p).get("block_id") || ""}`.trim();
      t.current = ei(
        { blockId: h },
        o,
        { jobId: i, documentId: l }
      ), (d.current || wd)(p);
    }, s);
    return () => clearTimeout(g);
  }, [
    n,
    r,
    o,
    s,
    i,
    l,
    t
  ]);
}
function kd(e) {
  const t = _(""), [n, r] = x(!1), o = N(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  vd(a, t, o), Sd(e, t, n);
}
const Yt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Td(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Bo(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function ti(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Bo(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Bo(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Ed(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = ti(r, t, n);
  if (o === "retry") return e;
  if (o === "ignore")
    return { ...e, lastSeq: t.seq, connection: "live", error: "" };
  const a = new Map(n.items.map((l) => [l.item_id, l])), s = new Map((r == null ? void 0 : r.changedAtSeqById) || []);
  for (const l of t.changed_item_ids)
    a.has(l) && s.set(l, t.seq);
  const i = new Map(e.pagesByPage);
  return i.set(t.page_idx, {
    attempt: n.attempt,
    generation: n.generation,
    pageHash: n.page_hash,
    itemsById: a,
    changedAtSeqById: s,
    lastEventSeq: t.seq
  }), {
    ...e,
    pagesByPage: i,
    lastSeq: t.seq,
    connection: "live",
    error: ""
  };
}
function Pd(e) {
  const { hasOverlayContent: t, connection: n, showSource: r } = e;
  return {
    topBarPill: t && n !== "terminal",
    // 顶栏 pill 在的时候它就是开关（还带进度），源栏不再另放一颗「译文」：
    // 两颗管同一件事的按钮并排在屏幕上，看着像两个功能。
    sourcePaneToggle: t && r && n === "terminal",
    // 和 resolveReaderPaneComposition 的 overlayOnSource 同一套条件，外加
    // 「源文栏得在台面上」——否则叠层没有落脚的地方。
    overlayRenderable: t && r && e.liveTranslationVisible && !e.assistantOpen
  };
}
function Id(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Md(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Rd(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function xd(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ho = [250, 500, 1e3, 2e3, 4e3], Yn = [80, 160, 320, 640, 1e3, 1500], Uo = [250, 500, 1e3, 2e3, 4e3, 5e3];
function br(e, t) {
  return new Promise((n, r) => {
    if (t.aborted) {
      r(new DOMException("Aborted", "AbortError"));
      return;
    }
    const o = () => {
      clearTimeout(a), r(new DOMException("Aborted", "AbortError"));
    }, a = setTimeout(() => {
      t.removeEventListener("abort", o), n();
    }, e);
    t.addEventListener("abort", o, { once: !0 });
  });
}
function Vr(e) {
  return _l(e) ? `${e.code || ""}`.trim() : "";
}
function Tn(e, t) {
  const n = Vr(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Nd(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (ti(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Al(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = Vr(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = Yn[Math.min(s, Yn.length - 1)];
    if (await br(i, r), s >= Yn.length + 2) throw a;
  }
}
function _d({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = x(Yt), s = _(o), i = _("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = un(c) ? c : "";
  return $(() => {
    if (!n || !l) {
      i.current = "", s.current = Yt, a(Yt);
      return;
    }
    const d = r === void 0 ? xs() : r, f = i.current === l;
    if (i.current = l, !d) {
      const v = {
        ...f ? s.current : Yt,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = v, a(v);
      return;
    }
    const g = new AbortController();
    let y = !1;
    const p = {
      ...f ? s.current : Yt,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = p, a(p);
    const h = (v) => {
      g.signal.aborted || a((S) => {
        const k = v(S);
        return s.current = k, k;
      });
    }, b = async () => {
      let v = 0;
      for (; !g.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: g.signal });
          y = !0, h((k) => ({
            ...k,
            layoutByPage: Td(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = Vr(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            h((I) => ({
              ...I,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: Tn(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            h((I) => ({
              ...I,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          h((I) => ({
            ...I,
            connection: "connecting",
            jobStatus: c,
            error: Tn(S, "正在等待 OCR 版面数据")
          })), await br(Ho[Math.min(v, Ho.length - 1)], g.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await b(), !y || g.signal.aborted) return;
      let v = 0;
      for (; !g.signal.aborted; ) {
        u || h((S) => ({
          ...S,
          connection: S.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: c,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: S.error
        }));
        try {
          await d.streamEvents(l, {
            afterSeq: s.current.lastSeq,
            signal: g.signal,
            onEvent: async (S) => {
              if (S.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await Nd(
                  l,
                  S,
                  s.current,
                  g.signal,
                  d
                );
              } catch (P) {
                if ((P == null ? void 0 : P.name) === "AbortError" || g.signal.aborted) throw P;
                h((I) => ({
                  ...I,
                  lastSeq: Math.max(I.lastSeq, S.seq),
                  error: Tn(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              h((P) => {
                const I = Ed(P, S, k);
                return u ? {
                  ...I,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...I,
                  jobStatus: c
                };
              }), v = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || g.signal.aborted) return;
          h((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: Tn(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (g.signal.aborted) return;
        if (u) {
          h((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await br(Uo[Math.min(v, Uo.length - 1)], g.signal).catch(() => {
        }), v += 1;
      }
    })(), () => g.abort();
  }, [n, r, l, u]), o;
}
function Ad(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Ld(e, t = !0) {
  const [n, r] = x(() => /* @__PURE__ */ new Map());
  return $(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = at().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Ad(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Cd = 4500;
function $d(e) {
  if (typeof e == "number") {
    const r = Number(e);
    return !Number.isFinite(r) || r < 0 ? null : Math.floor(r) + 1;
  }
  if (!e || typeof e != "object") return null;
  const t = e.page_idx;
  if (t != null && `${t}`.trim() !== "") {
    const r = Number(t);
    return !Number.isFinite(r) || r < 0 ? null : Math.floor(r) + 1;
  }
  const n = e.page;
  if (n != null && `${n}`.trim() !== "") {
    const r = Number(n);
    return !Number.isFinite(r) || r < 1 ? null : Math.floor(r);
  }
  return null;
}
const Dd = /* @__PURE__ */ new Set(["book", "translate"]);
function ni(e) {
  return !!(e.jobId && e.sourceUrl && Dd.has(e.workflow));
}
function Od(e) {
  return !!(ni(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Fd() {
  const e = cu(), t = ni({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Od({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = _({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !un(o) && (r.current.running = !0);
  const a = _d({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = mu(), u = Ld(e.jobId, !e.sourceOnly), d = xu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: g, onZoomChange: y } = Cu(e.mode, s, d);
  Yu(i, g, y);
  const p = pu(
    {
      mode: e.mode,
      sourceOnly: e.sourceOnly,
      assetsReady: e.assetsReady,
      sourceUrl: e.sourceUrl,
      translatedUrl: e.translatedUrl,
      sourceFile: e.sourceFile,
      translatedFile: e.translatedFile,
      translatedHtml: !!e.translatedLayout
    },
    { userZoom: g, shellWidth: l, identityKey: f }
  ), {
    beginModeSwitch: h,
    goToPage: b,
    repinIfRestoring: w
  } = hd(s, {
    primaryPane: p.primaryPane,
    mode: e.mode,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: p.primaryNumPages > 0
  });
  $(() => {
    w();
  }, [l, w]);
  const v = sd(
    s,
    p.compareMode,
    p.rowSyncRevision,
    w
  ), S = td(
    s,
    p.primaryNumPages,
    !e.boot.loading,
    `${e.mode}-${g}-${p.metricsTick}`,
    p.primaryPane
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  ), k = N((W, te) => {
    var re, le;
    const se = Math.max(
      Number(p.hudNumPages) || 0,
      Number(p.primaryNumPages) || 0,
      Number((re = p.numPagesByPane) == null ? void 0 : re.source) || 0,
      Number((le = p.numPagesByPane) == null ? void 0 : le.translated) || 0
    );
    b(W, se, te);
  }, [b, p.hudNumPages, p.primaryNumPages, p.numPagesByPane]), [P, I] = x(null), L = _(null), A = N((W) => {
    L.current && clearTimeout(L.current), I(W), W && (L.current = setTimeout(() => I(null), Cd));
========
  ), k = N((V, te) => {
    var ne, ge;
    const ae = Math.max(
      Number(p.hudNumPages) || 0,
      Number(p.primaryNumPages) || 0,
      Number((ne = p.numPagesByPane) == null ? void 0 : ne.source) || 0,
      Number((ge = p.numPagesByPane) == null ? void 0 : ge.translated) || 0
    );
    b(V, ae, te);
  }, [b, p.hudNumPages, p.primaryNumPages, p.numPagesByPane]), [P, I] = x(null), L = _(null), A = N((V) => {
    L.current && clearTimeout(L.current), I(V), V && (L.current = setTimeout(() => I(null), xd));
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  }, []);
  $(() => () => {
    L.current && clearTimeout(L.current);
  }, []);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const O = N((W) => {
    const te = Jn(e.regions, W);
    return te ? Eo(te, p.primaryPane).page : null;
  }, [e.regions, p.primaryPane]), E = N((W, te) => {
    const se = te || p.primaryPane, re = typeof W == "object" && W ? `${W.block_id || ""}`.trim() : "", le = typeof W == "object" && W ? `${W.image_url || ""}`.trim() : "", oe = typeof W == "object" && W ? W.page_idx != null ? Number(W.page_idx) + 1 : W.page != null ? Number(W.page) : null : typeof W == "number" ? W + 1 : null, ke = Ml(e.regions, le, oe) || Jn(e.regions, re) || (typeof W == "object" ? Rl(e.regions, W) : null);
    let fe = ke ? Eo(ke, se).page : null;
    fe == null && (fe = $d(W)), !(fe == null || fe < 1) && (A(ke), k(fe, se));
========
  const O = N((V) => {
    const te = Vn(e.regions, V);
    return te ? So(te, p.primaryPane).page : null;
  }, [e.regions, p.primaryPane]), E = N((V, te) => {
    const ae = te || p.primaryPane, ne = typeof V == "object" && V ? `${V.block_id || ""}`.trim() : "", ge = typeof V == "object" && V ? `${V.image_url || ""}`.trim() : "", re = typeof V == "object" && V ? V.page_idx != null ? Number(V.page_idx) + 1 : V.page != null ? Number(V.page) : null : typeof V == "number" ? V + 1 : null, we = Sl(e.regions, ge, re) || Vn(e.regions, ne) || (typeof V == "object" ? kl(e.regions, V) : null);
    let he = we ? So(we, ae).page : null;
    he == null && (he = Nd(V)), !(he == null || he < 1) && (A(we), k(he, ae));
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  }, [A, k, p.primaryPane, e.regions]);
  kd({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: p.hudNumPages || 0,
    currentPage: S,
    goToPage: k,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    onAnchorApplied: (W) => {
      A(Jn(e.regions, W.blockId));
========
    onAnchorApplied: (V) => {
      A(Vn(e.regions, V.blockId));
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    }
  });
  const { setModeKeepingPage: T } = Zu({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: h
  });
  $(() => {
    A(null);
  }, [f, A]);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const M = !e.boot.loading && !e.boot.failed, D = K(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), z = K(() => ({
========
  const R = !e.boot.loading && !e.boot.failed, D = K(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), z = K(() => ({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), j = K(() => ({
========
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), W = K(() => ({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: g,
    onZoomChange: y,
    shell: D,
    panes: p,
    sessionFiles: z,
    rowHeights: v,
    goToPage: k,
    activeRegion: P,
    jumpToAnchor: E,
    setModeKeepingPage: T,
    download: e.download,
    showHud: M,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }), [e, D, p, z, v, k, P, E, T, M, g, y, d, a, n, u]);
  return K(() => ({
    ...j,
========
  }), [e, D, p, z, v, k, P, E, T, R, g, y, d, a, n, u]);
  return K(() => ({
    ...W,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    currentPage: S
  }), [j, S]);
}
const zd = [
  { action: "mode-source", keys: ["1"], mode: "source" },
  { action: "mode-compare", keys: ["2"], mode: "compare" },
  { action: "mode-translated", keys: ["3"], mode: "translated" },
  { action: "zoom-in", keys: ["+", "="] },
  { action: "zoom-out", keys: ["-", "_"] },
  { action: "zoom-reset", keys: ["0"] },
  { action: "next-page", keys: ["j", "ArrowDown", "PageDown"], requiresPages: !0 },
  { action: "prev-page", keys: ["k", "ArrowUp", "PageUp"], requiresPages: !0 },
  { action: "first-page", keys: ["Home"], requiresPages: !0 },
  { action: "last-page", keys: ["End"], requiresPages: !0 },
  { action: "doc-dark", keys: ["d"] }
], Bd = [
  {
    title: "翻页",
    items: [
      { actions: ["next-page"], keys: "J · ↓ · PgDn", desc: "下一页" },
      { actions: ["prev-page"], keys: "K · ↑ · PgUp", desc: "上一页" },
      { actions: ["first-page", "last-page"], keys: "Home / End", desc: "首页 / 末页" },
      { actions: [], keys: "点底下的页码", desc: "输入页码跳转" },
      { actions: [], keys: "Alt+← / Alt+→", desc: "回到跳之前读到的地方 / 再过去（目录、搜索、引用、页码……都认）" },
      { actions: [], keys: "按住能跳的地方", desc: "看一眼那一处，松手回来（引用、AI 回答里的页码、目录、搜索结果、书签……）" }
    ]
  },
  {
    title: "缩放",
    items: [
      { actions: ["zoom-in", "zoom-out"], keys: "+ / −", desc: "放大 / 缩小" },
      { actions: ["zoom-reset"], keys: "0", desc: "重置为模式默认" },
      { actions: [], keys: "Ctrl + 滚轮 · 触控板捏合", desc: "以鼠标所在处为中心放大 / 缩小" },
      { actions: [], keys: "点百分比", desc: "重置为模式默认" }
    ]
  },
  {
    title: "显示",
    items: [
      { actions: ["doc-dark"], keys: "D", desc: "深色文档（书页黑底白字），再按一次换回来" }
    ]
  },
  {
    title: "搜索",
    items: [
      { actions: [], keys: "⌘F / Ctrl+F", desc: "在书里搜索（光标已在搜索框时再按，用浏览器自己的查找）" },
      { actions: [], keys: "Enter / Shift+Enter", desc: "下一处 / 上一处" },
      { actions: [], keys: "Esc", desc: "收起搜索" }
    ]
  },
  {
    // 画笔、提问这些扩展自己的快捷键由扩展登记（快捷键说明里排在这几组后面）。
    title: "右键",
    items: [
      { actions: [], keys: "Shift+右键", desc: "浏览器自己的右键菜单" }
    ]
  },
  {
    title: "待处理",
    items: [
      { actions: [], keys: "N / Shift+N", desc: "跳到下一处 / 上一处要看一眼的段落（左栏「待改」）" }
    ]
  },
  {
    title: "模式",
    items: [
      { actions: ["mode-source"], keys: "1", desc: "原文" },
      { actions: ["mode-compare"], keys: "2", desc: "对照" },
      { actions: ["mode-translated"], keys: "3", desc: "译文" }
    ]
  },
  {
    title: "改译文",
    items: [
      { actions: [], keys: "E", desc: "改鼠标停着的那一段" },
      { actions: [], keys: "Alt+↑ / Alt+↓", desc: "改上一段 / 下一段" },
      { actions: [], keys: "⌘Enter / Ctrl+Enter", desc: "保存" }
    ]
  }
];
function Hd(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of zd)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Ud(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const jd = ".reader-notes-panel";
function Wd(e) {
  return e instanceof Element ? !!e.closest(jd) : !1;
}
function Kd(e) {
  const {
    mode: t,
    sourceOnly: n,
    setMode: r,
    userZoom: o,
    onZoomChange: a,
    currentPage: s,
    numPages: i,
    goToPage: l,
    toggleDocDark: c,
    enabled: u = !0
  } = e;
  $(() => {
    if (!u)
      return;
    const d = (f) => {
      if (f.defaultPrevented || f.metaKey || f.ctrlKey || f.altKey || Ud(f.target) || Wd(f.target))
        return;
      const g = f.key, y = Hd(g);
      if (y) {
        if (y.mode) {
          if (n && y.mode !== "source")
            return;
          f.preventDefault(), r(y.mode);
          return;
        }
        if (y.action === "doc-dark") {
          if (!c || f.repeat) return;
          f.preventDefault(), c();
          return;
        }
        if (!(y.requiresPages && i <= 0))
          switch (f.preventDefault(), y.action) {
            case "zoom-in":
              a(dn(o, 1));
              return;
            case "zoom-out":
              a(dn(o, -1));
              return;
            case "zoom-reset":
              a(Ot(t, zt()));
              return;
            case "next-page":
              l(jn(s + 1, i));
              return;
            case "prev-page":
              l(jn(s - 1, i));
              return;
            case "first-page":
              l(1);
              return;
            case "last-page":
              l(i);
              return;
          }
      }
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [
    u,
    t,
    n,
    r,
    o,
    a,
    s,
    i,
    l,
    c
  ]);
}
const Ne = { size: 16, strokeWidth: 1.75 }, jo = { size: 12, strokeWidth: 1.75 }, Vd = "retainpdf:soft-reader-close";
function qd() {
  return new URL("./index.html", window.location.href).href;
}
function Jd() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Vd },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Xd(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Gd() {
  if (!(typeof window > "u") && !Jd()) {
    if (Xd(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(qd());
  }
}
function Yd({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function Zd({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ R(Yd, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Gd();
  }, children: [
    /* @__PURE__ */ m(us, { className: "reader-close-home-icon", ...Ne, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Qd = 3e3, ef = 8;
async function tf(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function nf(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function rf(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Qd;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = nf(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const g = l ? `${l}.${u}` : `${u}`, y = { id: g, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), c.push(y), i < ef && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, g));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await tf(e, i);
  })), a;
}
function ri(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function of(e, t) {
  let n = null;
  for (const r of ri(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const bt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), af = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, sf = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, lf = {
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  epsilon: "ε",
  varepsilon: "ε",
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  pi: "π",
  rho: "ρ",
  sigma: "σ",
  tau: "τ",
  phi: "φ",
  varphi: "φ",
  chi: "χ",
  psi: "ψ",
  omega: "ω",
  Gamma: "Γ",
  Delta: "Δ",
  Theta: "Θ",
  Lambda: "Λ",
  Xi: "Ξ",
  Pi: "Π",
  Sigma: "Σ",
  Phi: "Φ",
  Psi: "Ψ",
  Omega: "Ω"
}, Wo = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function cf(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Wo(o ?? a ?? "", af)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Wo(o ?? a ?? "", sf)).replace(/\\([a-zA-Z]+)/gu, (r, o) => lf[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function uf(e) {
  return bt(e.translatedBlockText) || bt(e.translated.text) || bt(e.source.text);
}
const df = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function ff(e) {
  const t = [];
  for (const n of e) {
    if (!df(n)) continue;
    const r = cf(uf(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const mf = 24, hf = 60;
function Ko(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - mf), o = Math.min(e.length, n + t.length + hf), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function pf(e, t, n = 200) {
  const r = bt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = bt(a.translatedBlockText) || bt(a.translated.text), l = i ? Ko(i, r) : null, c = l ?? Ko(bt(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function En(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function nn(e, t) {
  const n = bt(t).toLowerCase();
  if (!n || !e) return En(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${En(e.slice(a, s))}<mark class="reader-find-mark">${En(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + En(e.slice(a));
}
function gf(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const yf = /^data-[a-z0-9-]+$/;
function Vo(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function bf(e, t, n = "") {
  if (!t.length) return nn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += nn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => yf.test(l)).map(([l, c]) => ` ${l}="${Vo(c)}"`).join("");
    o += `<mark class="${Vo(s.className)}"${i}>${nn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + nn(e.slice(a), n);
}
function Ee(e) {
  return typeof e == "string" ? e : "";
}
function vf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function wf(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Sf(e) {
  return {
    source: Ee(e == null ? void 0 : e.source_text) || Ee(e == null ? void 0 : e.unit_source_text),
    translated: Ee(e == null ? void 0 : e.protected_translated_text) || Ee(e == null ? void 0 : e.translated_text)
  };
}
const kf = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function oi(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Tf(e) {
  const t = oi(e).sort((r, o) => Ee(r.ts).localeCompare(Ee(o.ts)));
  return t.length ? [
    { text: Ee(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Ee(r.new_text),
      label: kf[Ee(r.source)] || Ee(r.source) || "修订",
      ts: Ee(r.ts),
      reason: Ee(r.reason)
    }))
  ].reverse() : [];
}
function Ef(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Pf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Ee(r.finished_at) || Ee(n.finished_at) || "";
}
function If(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = oi(e).sort((a, s) => Ee(a.ts).localeCompare(Ee(s.ts)));
  for (const a of o) {
    const s = new Date(Ee(a.ts)).getTime(), i = Ee(a.reader_item_id) || Ee(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Ee(a.new_text));
  }
  return n;
}
const Mf = {
  empty_translation: "译文是空的",
  math_delimiter_unbalanced: "公式的 $ 或括号不成对",
  unexpected_placeholder: "多出了原文里没有的占位符",
  placeholder_inventory_mismatch: "占位符（公式、引用）和原文对不上，可能删掉或改坏了",
  english_residue: "还留着没翻的英文",
  mixed_english_residue: "中英文混在一起",
  protocol_shell_output: "混进了模型输出的格式标记",
  truncated_translation: "译文像是被截断了",
  context_bleed: "混进了别的段落的内容",
  formula_commands_dropped: "公式里的命令丢了",
  glossary_term_missing: "没用术语表规定的译法"
};
function Rf(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Mf[Ee(n.kind)] || Ee(n.kind) || "问题", o = Ee(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const xf = /* @__PURE__ */ new Set(["text", "formula"]);
function qr(e) {
  return xf.has(e);
}
function ai(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || qr(We(n));
}
function Nf(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !qr(We(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const _f = 300, Af = 72;
function Lf(e, t) {
  if (e.width >= _f && e.height >= Af)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Cf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function $f(e, t, n) {
  return e.flatMap((r) => {
    if (!Cf.has(We(r.region))) return [];
    const o = mt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function qo(e, t, n) {
  let r = null, o = Number.POSITIVE_INFINITY;
  for (const a of e) {
    const { rect: s } = a;
    if (t < s.left || t > s.left + s.width || n < s.top || n > s.top + s.height)
      continue;
    const i = s.width * s.height;
    i < o && (r = a, o = i);
  }
  return r;
}
async function Df(e) {
  var n;
  const t = `${e || ""}`;
  if (!t.trim()) return !1;
  try {
    if ((n = navigator.clipboard) != null && n.writeText)
      return await navigator.clipboard.writeText(t), !0;
  } catch {
  }
  try {
    const r = document.createElement("textarea");
    r.value = t, r.setAttribute("readonly", ""), r.style.position = "fixed", r.style.opacity = "0", document.body.appendChild(r), r.select();
    const o = document.execCommand("copy");
    return r.remove(), o;
  } catch {
    return !1;
  }
}
const Of = "reader-text-hover-copy", Ff = "reader-text-hover-edit", zf = "reader-text-hover-zoom", Bf = "reader-text-hover-id";
function Hf(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const si = "reader-text-hover-tools";
function Pn({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ m(
    "button",
    {
      type: "button",
      className: e,
      "data-copy-state": t,
      "aria-label": n,
      title: r,
      onPointerDown: (s) => s.stopPropagation(),
      onClick: o,
      children: a
    }
  );
}
const Uf = 26, jf = 220;
function Wf(e, t = jf) {
  return e.height < Uf * 2 || e.width < t;
}
function Kf({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? Dr : e === "failed" ? ot : ds, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Vf({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = x("idle"), [u, d] = x("idle"), [f] = x(() => Hf()), g = _([]), y = (e == null ? void 0 : e.itemId) || "";
  if ($(() => {
    c("idle"), d("idle");
    const k = g.current;
    return () => {
      k.forEach((P) => window.clearTimeout(P)), g.current = [];
    };
  }, [y]), !e) return null;
  const p = xl(e.highlight.region, t), h = We(e.highlight.region), b = (k, P) => async (I) => {
    I.preventDefault(), I.stopPropagation();
    const L = await Df(k);
    P(L ? "copied" : "failed"), g.current.push(window.setTimeout(() => P("idle"), 1200));
  }, w = h === "formula" ? "复制 LaTeX" : "复制", v = a || e.rect, S = s || (Wf(v) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": h,
      style: v,
      children: /* @__PURE__ */ R(
        "div",
        {
          className: si,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              Pn,
              {
                className: Bf,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && qr(h) ? /* @__PURE__ */ m(
              Pn,
              {
                className: Ff,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(Dn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            p ? /* @__PURE__ */ m(
              Pn,
              {
                className: Of,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: b(p, c),
                children: /* @__PURE__ */ m(Kf, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              Pn,
              {
                className: zf,
                state: "idle",
                label: "放大看这一块",
                title: h === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m(Cl, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function qf(e, t) {
  const n = e.page_idx + 1, r = {
    page: n,
    bbox: t.bbox,
    unit: "pdf_point",
    origin: "top_left",
    text: t.source_text
  }, o = {
    itemId: t.item_id,
    source: r,
    translated: r,
    markdown: t.source_text,
    regionType: t.kind,
    status: "live_translation",
    assetIds: [],
    assetUrls: []
  };
  return {
    itemId: t.item_id,
    region: o,
    box: r,
    pageSize: { page: n, width: e.width, height: e.height }
  };
}
function Jf(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = mt(
      qf(e, a),
      n,
      r
    );
    i && o.push({
      itemId: a.item_id,
      translatedText: s.translated_text,
      status: s.status,
      kind: a.kind,
      sourceText: a.source_text,
      typography: a.typography,
      rect: i,
      changedAtSeq: t.changedAtSeqById.get(a.item_id) || 0,
      changedNow: t.changedAtSeqById.get(a.item_id) === t.lastEventSeq
    });
  }
  return o;
}
const Xf = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Gf = 256, Zt = /* @__PURE__ */ new Map();
function Yf(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function ii(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ps(t, { bareLatex: !0 }), o = Yf(n), a = sc(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Zt.get(t);
  if (!s && (s = Is(o, r), Zt.set(t, s), Zt.size > Gf)) {
    const i = Zt.keys().next().value;
    i !== void 0 && Zt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Zn(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function lt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Zf(e, t) {
  const n = e.typography, r = lt(t) || 1, o = lt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Zn(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = lt(n == null ? void 0 : n.fit_min_font_size_pt), u = lt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), g = o ? o * r : l, y = lt(n == null ? void 0 : n.leading_em), p = [
    lt(n == null ? void 0 : n.padding_top_pt) || 0,
    lt(n == null ? void 0 : n.padding_right_pt) || 0,
    lt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    lt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((h) => h * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Xf,
    fontSizePx: Math.max(d, Math.min(f, g)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Zn(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Zn(e.kind) ? "center" : "justify",
    padding: p,
    exact: !!o
  };
}
function Qf(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: g, height: y } = e(d), p = g <= t + 0.5 && y <= n + 0.5;
    return s.set(d, p), p;
  };
  let l = o, c = a, u = Math.min(r.requestedFontSizePx, c);
  if (i(u)) {
    if (!r.exact) {
      l = u;
      for (let d = 0; d < 6 && c > l; d += 1) {
        const f = (l + c) / 2;
        i(f) ? (u = f, l = f) : c = f;
      }
    }
  } else {
    c = u, u = l;
    for (let d = 0; d < 8 && c > l; d += 1) {
      const f = (l + c) / 2;
      i(f) ? (u = f, l = f) : c = f;
    }
  }
  return Math.max(o, u);
}
const em = 512, Qt = /* @__PURE__ */ new Map();
let vr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  vr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  vr += 1;
}));
function tm(e, t, n, r) {
  return [
    vr,
    r.fontFamily,
    r.fontWeight,
    r.lineHeight,
    r.textAlign,
    r.minFontSizePx,
    r.maxFontSizePx,
    r.fontSizePx,
    r.exact ? 1 : 0,
    t,
    n,
    e
  ].join("");
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Jr({ item: e, pageScale: t }) {
  const n = _(null), r = K(
    () => ii(e.translatedText),
    [e.translatedText]
  ), [o, a] = x(r.fallbackHtml), s = K(
    () => Zf(e, t),
========
function Kr({ item: e, pageScale: t }) {
  const n = _(null), r = K(
    () => Qs(e.translatedText),
    [e.translatedText]
  ), [o, a] = x(r.fallbackHtml), s = K(
    () => qf(e, t),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    [e, t]
  );
  $(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ce(() => {
    const d = n.current;
    if (!d) return;
    const [f, g, y, p] = s.padding, h = Math.max(1, e.rect.width - p - g), b = Math.max(1, e.rect.height - f - y), w = tm(o, h, b, s);
    let v = Qt.get(w);
    if (v === void 0 && (v = Qf(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      h,
      b,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), Qt.set(w, v), Qt.size > em)) {
      const S = Qt.keys().next().value;
      S !== void 0 && Qt.delete(S);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, l, c, u] = s.padding;
  return /* @__PURE__ */ m(
    "div",
    {
      className: `reader-live-translation-item${e.changedNow ? " is-changed" : ""}`,
      "data-live-translation-item": e.itemId,
      "data-live-translation-kind": e.kind,
      "data-live-translation-status": e.status,
      "data-live-translation-typography": s.exact ? "typst" : "fitted",
      style: {
        ...e.rect,
        padding: `${i}px ${l}px ${c}px ${u}px`
      },
      children: /* @__PURE__ */ m(
        "div",
        {
          ref: n,
          className: "reader-live-translation-content",
          style: {
            fontFamily: s.fontFamily,
            fontSize: s.fontSizePx,
            fontWeight: s.fontWeight,
            lineHeight: s.lineHeight,
            textAlign: s.textAlign
          },
          dangerouslySetInnerHTML: { __html: o }
        }
      )
    }
  );
}
function nm({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = K(
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    () => Jf(e, t, n, r),
========
    () => jf(e, t, n, r),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ m(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((a) => /* @__PURE__ */ m(
        Jr,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const rm = gn(nm);
function om({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ R("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ m(
        Jr,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: We(a.highlight.region),
            sourceText: a.highlight.box.text || "",
            rect: a.rect,
            changedAtSeq: 0,
            changedNow: !1
          },
          pageScale: s > 0 ? n / s : 1
        }
      ),
      /* @__PURE__ */ m("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const am = gn(om), li = 24, gt = li * 2 + 4, ct = 24, sm = 4, im = 6, Pt = (e) => e.left + e.width, wt = (e) => e.top + e.height;
function rn(e, t) {
  const n = Math.min(Pt(e), Pt(t)) - Math.max(e.left, t.left), r = Math.min(wt(e), wt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Jo = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Pt(t) && r >= t.top && r <= wt(t);
}, lm = (e) => e.height > 40 && e.height > e.width * 2.5;
function cm(e, t, n) {
  if (!t.length || e.height < ct || e.width < n + 8) return null;
  const r = Math.max(...t.map(wt)), o = Pt(e) - 4 - n;
  for (const a of [r, wt(e) - 2]) {
    const s = Math.max(e.top, a - ct), i = { left: o, top: s, width: n, height: ct };
    if (!t.some((l) => rn(i, l) > 0)) return s - e.top;
  }
  return null;
}
function um(e, t) {
  const n = [], r = (a) => {
    const s = li + sm, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Pt(e), top: i, width: s, height: gt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: gt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - ct - 3, width: gt, height: ct + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: wt(e), width: gt, height: ct + 3 } }), r(!0);
  const o = cm(e, t, gt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Pt(e) - 4 - gt, top: e.top + o, width: gt, height: ct } }), n;
}
function dm(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !lm(w)), i = s.filter((w) => Jo(w, t)), l = s.filter((w) => !Jo(w, t)), c = n.filter((w) => w !== t && rn(w, t) < t.width * t.height * 0.5), u = um(t, i).filter(({ box: w, overhang: v }) => {
    const S = v ? im : 0;
    return w.left >= -S && Pt(w) <= r + S && w.top >= 0 && wt(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !l.some((v) => rn(w, v) > 0), g = u.filter((w) => w.placement !== "tail"), y = g.find((w) => f(w) && !c.some((v) => rn(w.box, v) > 0));
  if (y) return d(y);
  const p = g.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (p) return d(p);
  let h = null, b = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = l.reduce((S, k) => S + rn(w.box, k), 0);
    v < b && (h = w, b = v);
  }
  return h ? d(h) : { placement: "outside" };
}
function fm(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - ct - 3 : wt(r);
  return t >= r.left - 4 && t <= r.left + gt + 4 && n >= a && n <= a + ct + 3;
}
const Qn = (e) => e.left + e.width, er = (e) => e.top + e.height;
function mm(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > Qn(e) || d < e.top || d > er(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, Qn(c)), i = Math.max(i, er(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(Qn(e) + r, s + n) - l.left, l.height = Math.min(er(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function hm(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function pm(e, t, n, r) {
  const [o, a] = x(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? hm(s) : [], l = We(t.highlight.region) === "figure", c = i.length && !l ? mm(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...dm({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function gm({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = x(null), [i, l] = x(!1), [c, u] = x([]), [d, f] = x(""), [g, y] = x(""), [p, h] = x(!1), [b, w] = x(null), [v, S] = x([]), k = r.drafts, P = r.generation, I = N(async (E, T) => {
    if (e)
      try {
        u(Tf(await e.fetchRevisions(E, T)));
      } catch {
        u([]);
      }
  }, [e]);
  $(() => {
    if (s(null), u([]), w(null), S([]), y(""), !e || !t || !n) return;
    let E = !1;
    return l(!0), e.loadItem(t, n).then((T) => {
      if (E) return;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      const M = T == null ? void 0 : T.item;
      if (!M) throw new Error("找不到这一段的译文。");
      const D = `${(T == null ? void 0 : T.item_id) || n}`, { source: z, translated: j } = Sf(M);
      s({ readerItemId: n, itemId: D, source: z, current: j }), f(k.get(n) ?? j);
========
      const R = T == null ? void 0 : T.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const D = `${(T == null ? void 0 : T.item_id) || n}`, { source: z, translated: W } = gf(R);
      s({ readerItemId: n, itemId: D, source: z, current: W }), f(k.get(n) ?? W);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    }).catch((T) => {
      E || w({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || l(!1);
    }), I(t, n), () => {
      E = !0;
    };
  }, [e, t, n, I]);
  const L = N((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), A = N(async (E, T) => {
    if (!e || !a || p) return !1;
    const M = E ?? d;
    if (!M.trim()) return !1;
    h(!0), w(null), S([]);
    try {
      const D = await e.revise(t, a.itemId, {
        translated_text: M,
        source: "user",
        reason: (T ?? g).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), z = Number(D == null ? void 0 : D.generation);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      return Number.isFinite(z) && (P.current = z), k.delete(a.readerItemId), s({ ...a, current: M }), f(M), y(""), (D == null ? void 0 : D.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, M), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), I(t, a.readerItemId), !0;
    } catch (D) {
      const z = D;
      return (z == null ? void 0 : z.reason) === "generation_mismatch" && (P.current = null), w({ tone: "error", message: (z == null ? void 0 : z.message) || "保存失败，请稍后再试。" }), S(Rf(z == null ? void 0 : z.issues)), !1;
========
      return Number.isFinite(z) && (P.current = z), k.delete(a.readerItemId), s({ ...a, current: R }), f(R), y(""), (D == null ? void 0 : D.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, R), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), I(t, a.readerItemId), !0;
    } catch (D) {
      const z = D;
      return (z == null ? void 0 : z.reason) === "generation_mismatch" && (P.current = null), w({ tone: "error", message: (z == null ? void 0 : z.message) || "保存失败，请稍后再试。" }), S(Tf(z == null ? void 0 : z.issues)), !1;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    } finally {
      h(!1);
    }
  }, [e, a, p, d, g, t, o, I, k, P]), O = N(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: L,
    reason: g,
    setReason: y,
    saving: p,
    status: b,
    issues: v,
    save: A,
    discardDraft: O
  };
}
const ci = "reader-inline-edit";
function ym({ text: e }) {
  const [t, n] = x("");
  return $(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = ii(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ R("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ m("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ m("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function bm({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var O;
  const s = e.itemId, i = gm({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }), [l, c] = x(!1), [u, d] = x(!1), f = _(null), g = Lf(e.rect, t), y = K(() => Nf(o), [o]), p = y.indexOf(s), { loaded: h } = i, b = i.saving || i.loading, w = n.blockedReason, v = !h || i.draft === h.current, { close: S, select: k } = n, P = N((E) => {
========
  }), [l, c] = x(!1), [u, d] = x(!1), f = _(null), g = Mf(e.rect, t), y = K(() => Pf(o), [o]), p = y.indexOf(s), { loaded: h } = i, b = i.saving || i.loading, w = n.blockedReason, v = !h || i.draft === h.current, { close: S, select: k } = n, P = N((E) => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    const T = y[p + E];
    T && (k(T), a == null || a(T));
  }, [y, p, k, a]), I = N(() => {
    i.discardDraft(), S();
  }, [i, S]), L = N(async (E, T) => {
    await i.save(E, T) && S();
  }, [i, S]);
  $(() => {
    const E = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), P(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [P]), Ce(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const T = g.mode === "inline" ? g.minHeight : 0;
    E.style.height = `${Math.max(T, E.scrollHeight + 2)}px`;
  }, [i.draft, h, g.mode, g.mode === "inline" ? g.minHeight : 0]);
  const A = g.mode === "inline" ? { left: g.left, top: g.top, width: g.width } : { left: g.left, width: g.width, top: g.top, bottom: g.bottom };
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return /* @__PURE__ */ R(we, { children: [
========
  return /* @__PURE__ */ M(Se, { children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    g.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ R(
      "div",
      {
        className: `${ci} is-${g.mode}`,
        style: A,
        role: "group",
        "aria-label": `改第 ${((O = n.target) == null ? void 0 : O.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": g.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (h != null && h.source) ? /* @__PURE__ */ m(
            V,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((E) => !E),
              children: h.source
            }
          ) : null,
          w ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          h ? /* @__PURE__ */ m(
            Es,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), v || L()) : E.key === "Escape" && (E.preventDefault(), I());
              }
            }
          ) : null,
          h ? /* @__PURE__ */ m(ym, { text: i.draft }) : null,
          /* @__PURE__ */ R("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m(kt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: p <= 0, onClick: () => P(-1), children: /* @__PURE__ */ m($l, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(kt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: p < 0 || p >= y.length - 1, onClick: () => P(1), children: /* @__PURE__ */ m(On, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              Fr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !h,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  E.key === "Enter" ? (E.preventDefault(), v || L()) : E.key === "Escape" && (E.preventDefault(), I());
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ R(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ m(Dl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ m(V, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: I, children: "取消" }),
            /* @__PURE__ */ m(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  L();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ m("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ m("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ m("li", { children: E }, E)) }) : null,
          u && h && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, T) => {
            const M = E.text === h.current, D = [Ef(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ R("li", { "data-block-edit-history": E.label, "data-current": M ? "true" : void 0, children: [
              /* @__PURE__ */ R("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ R("span", { children: [
                  D,
                  M ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                M ? null : /* @__PURE__ */ m(
                  V,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      L(E.text, `回到「${D.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ m("p", { className: "reader-inline-edit-history-text", children: E.text })
            ] }, `${E.ts}:${T}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Xo = 6e3;
function ui(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function di(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Xo && (s *= Xo / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function wn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = _(null), [i, l] = x({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return $(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const g = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), p = di(n, g, r, y), h = s.current, b = h == null ? void 0 : h.getContext("2d");
        if (!h || !b) return;
        h.width = p.canvasWidth, h.height = p.canvasHeight, l({ status: "loading", cssHeight: p.cssHeight });
        const w = f.getViewport({ scale: p.scale, offsetX: p.offsetX, offsetY: p.offsetY }), v = f.render({ canvasContext: b, viewport: w });
        d = v, await v.promise, u || l({ status: "ready", cssHeight: p.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((g) => ({ status: "error", cssHeight: g.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ R(
    "div",
    {
      className: `reader-region-canvas${o ? ` ${o}` : ""}`,
      "data-status": i.status,
      style: { width: r, height: i.cssHeight || void 0 },
      children: [
        /* @__PURE__ */ m("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ m("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const vm = 1600, Vn = { left: 0, top: 0, width: 1, height: 1 };
function fi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function wm(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Sm(e, t, n = Vn, r = vm) {
  const o = await e.getPage(t), a = di(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, fi(s);
}
async function km(e, t = Vn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), fi(s);
}
function Tm(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function mi(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const en = /* @__PURE__ */ new Map(), Em = 512;
function Go(e) {
  let t = en.get(e);
  if (!t && (t = ic(e, !1).then(mi), en.set(e, t), en.size > Em)) {
    const n = en.keys().next().value;
    n !== void 0 && en.delete(n);
  }
  return t;
}
function Pm(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Yo = "rgb(40, 110, 215)", Im = 70, Mm = 1400, Rm = 520, xm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Nm(e) {
  if (xm() || typeof e.animate != "function") return;
  const t = Pm(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Yo }, { color: Yo, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function _m(e, t, n) {
  return !t || !n ? Go(e) : n(t).then((r) => mi(r) ?? Go(e));
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Am({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
========
function Rm({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  const u = K(() => {
    const h = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const v of w.lines) for (const S of v.items) "tex" in S && h.set(S.tex, S.svg);
    return [...h];
  }, [e]), [d, f] = x(() => /* @__PURE__ */ new Map());
  $(() => {
    let h = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await _m(b, w, s)])).then((b) => {
      h && f(new Map(b));
    }), () => {
      h = !1;
    };
  }, [u, s]);
  const g = Date.now() - o < 1500, y = _(null);
  $(() => {
    const h = y.current;
    if (!a || !h || typeof IntersectionObserver > "u") return;
    const b = [...h.querySelectorAll(".reader-layout-block")];
    for (const S of b) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const P = k.target;
        P.setAttribute("data-risen", "run"), v.unobserve(P);
        const I = P.querySelectorAll(".reader-layout-line").length, L = setTimeout(() => {
          w.delete(L), P.setAttribute("data-risen", "done");
        }, Math.min(I * Im, Mm) + Rm + 100);
        w.add(L);
      }
    }, { threshold: 0.2 });
    for (const S of b) v.observe(S);
    return () => {
      v.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const p = (h) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || Nm(h.currentTarget);
  };
  return /* @__PURE__ */ R(
    "svg",
    {
      ref: y,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((h, b) => /* @__PURE__ */ m("rect", { x: h.rect[0], y: h.rect[1], width: h.rect[2] - h.rect[0], height: h.rect[3] - h.rect[1], fill: Xt(h.fill) }, `erase:${b}`)),
        e.covers.map((h, b) => /* @__PURE__ */ m(
          "rect",
          {
            x: h.rect[0],
            y: h.rect[1],
            width: h.rect[2] - h.rect[0],
            height: h.rect[3] - h.rect[1],
            fill: Xt(h.fill)
          },
          `${h.block}:${b}`
        )),
        e.tables.flatMap((h) => [
          ...(h.cover ? [h.cover] : []).map((b) => /* @__PURE__ */ m("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Xt(b.fill) }, `${h.id}:cover`)),
          ...h.rules.map((b, w) => /* @__PURE__ */ m("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Xt(b.fill) }, `${h.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((h) => h.blocks)].map((h, b) => {
          const w = Xt(h.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${g ? " is-arriving" : ""}`,
              "data-html-block": h.id,
              fill: w,
              fontSize: h.fontSize,
              fontWeight: h.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: h.lines.map((v, S) => /* @__PURE__ */ R("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? Lm(v, l).map(([k, P], I) => /* @__PURE__ */ m(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: v.baseline - h.fontSize * 0.9,
                    width: P - k,
                    height: h.fontSize * 1.2,
                    rx: h.fontSize * 0.15
                  },
                  `find:${I}`
                )) : null,
                v.items.map((k, P) => {
                  const I = `${S}:${P}`;
                  if ("tex" in k) {
                    const L = d.get(k.tex), A = h.fontSize;
                    return L ? /* @__PURE__ */ m(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: v.baseline - k.h * A,
                        width: Math.max(0.01, k.w * A),
                        height: Math.max(0.01, (k.h + k.d) * A),
                        viewBox: L.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": v.baseline,
                        onClick: p,
                        dangerouslySetInnerHTML: { __html: L.inner }
                      },
                      I
                    ) : null;
                  }
                  return /* @__PURE__ */ m(
                    "text",
                    {
                      x: k.x,
                      y: v.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    I
                  );
                }),
                c ? Cm(v, c).map(({ mark: k, x0: P, x1: I }, L) => /* @__PURE__ */ R(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x: P, y: v.baseline - h.fontSize * 0.9, width: I - P, height: h.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: P, x2: I, y1: v.baseline + h.fontSize * 0.18, y2: v.baseline + h.fontSize * 0.18 })
                    ]
                  },
                  `mark:${L}`
                )) : null
              ] }, S))
            },
            `${h.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Lm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Xr(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(hi(e, s, s + n.length));
  return a;
}
function Xr(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function hi(e, t, n) {
  const { starts: r } = Xr(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Cm(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Xr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = hi(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Gr({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = x(null), g = e.pages.has(t);
  $(() => {
    if (!g) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, g]);
  const y = K(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), p = K(() => (S) => e.loadMath(S), [e]);
  if (!g) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return /* @__PURE__ */ R(we, { children: [
    i && w ? /* @__PURE__ */ m(wn, { pdf: i, page: w, region: Vn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
========
  return /* @__PURE__ */ M(Se, { children: [
    i && w ? /* @__PURE__ */ m(vn, { pdf: i, page: w, region: Wn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    /* @__PURE__ */ m(
      Am,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: p,
        fontByKey: y,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const pi = yn(null), gi = yn(null);
function $m({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(pi.Provider, { value: e, children: /* @__PURE__ */ m(gi.Provider, { value: t, children: n }) });
}
function Ge() {
  return Tt(pi);
}
function Yr() {
  return Tt(gi);
}
const yi = 1.414;
function Dm({
  pageNumber: e,
  width: t,
  devicePixelRatio: n,
  pane: r,
  active: o = !1,
  textLayer: a = !0,
  syncedMinHeight: s = 0,
  onMetrics: i,
  cachedAspect: l,
  onAspectChange: c,
  sentinelRef: u,
  regionHighlight: d = null,
  regionTargets: f = [],
  hoveredRegionId: g,
  onHoverRegion: y,
  liveTranslationLayout: p,
  liveTranslationPage: h,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  var ye, ve;
  const v = Ge(), S = v == null ? void 0 : v.revisedBlocks, k = v == null ? void 0 : v.blockEdit, P = k == null ? void 0 : k.pendingEdits, I = v == null ? void 0 : v.editBlock, L = (v == null ? void 0 : v.findTerm) || "", A = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", O = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, E = !!(O != null && O.source.pages.has(e)), T = v == null ? void 0 : v.textMarks, M = K(
    () => T ? ({ str: U }) => bf(U, T(U), L) : L ? ({ str: U }) => nn(U, L) : void 0,
    [L, T]
  ), D = _(l ?? yi), [z, j] = x(D.current);
========
  var be, le;
  const v = Je(), S = v == null ? void 0 : v.revisedBlocks, k = v == null ? void 0 : v.blockEdit, P = k == null ? void 0 : k.pendingEdits, I = v == null ? void 0 : v.editBlock, L = (v == null ? void 0 : v.findTerm) || "", A = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", O = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, E = !!(O != null && O.source.pages.has(e)), T = v == null ? void 0 : v.textMarks, R = K(
    () => T ? ({ str: B }) => mf(B, T(B), L) : L ? ({ str: B }) => tn(B, L) : void 0,
    [L, T]
  ), D = _(l ?? ci), [z, W] = x(D.current);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  $(() => {
    l != null && Math.abs(l - D.current) >= 1e-3 && (D.current = l, j(l));
  }, [l]);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const W = _(u);
  W.current = u;
  const te = _(null), se = _((U) => {
    var ne;
    te.current = U, (ne = W.current) == null || ne.call(W, U);
  }).current, re = _(null), le = _(`${t}@${n}`);
  Ce(() => {
    const U = `${t}@${n}`;
    le.current !== U && (le.current = U, o && Fm(te.current, re.current));
  }, [o, n, t]), $(() => {
    o || tr(re.current);
  }, [o]), $(() => () => tr(re.current), []);
  const oe = Math.max(120, Math.floor(t * z)), ke = Math.max(oe, Math.ceil(s || 0)), fe = mt(d, t, oe), de = K(
    () => $f(f, t, oe),
    [oe, f, t]
  ), [me, _e] = x(null), ie = typeof y == "function", F = ie ? g ?? null : me, X = (U) => {
    ie ? U !== (g ?? null) && (y == null || y(U)) : _e((ne) => ne === U ? ne : U);
  }, q = K(
    () => de.find((U) => U.itemId === F) || null,
    [F, de]
  ), he = r === "translated" && ((ye = k == null ? void 0 : k.target) == null ? void 0 : ye.itemId) || "", ae = K(
    () => he && de.find((U) => U.itemId === he) || null,
    [he, de]
  ), Y = pm(te, o ? q : null, de, t), Se = (U) => {
    var $e, Ye, Be, De;
    if (U.pointerType === "touch") return;
========
  const V = _(u);
  V.current = u;
  const te = _(null), ae = _((B) => {
    var Q;
    te.current = B, (Q = V.current) == null || Q.call(V, B);
  }).current, ne = _(null), ge = _(`${t}@${n}`);
  Ae(() => {
    const B = `${t}@${n}`;
    ge.current !== B && (ge.current = B, o && Lm(te.current, ne.current));
  }, [o, n, t]), $(() => {
    o || Qn(ne.current);
  }, [o]), $(() => () => Qn(ne.current), []);
  const re = Math.max(120, Math.floor(t * z)), we = Math.max(re, Math.ceil(s || 0)), he = bt(d, t, re), ye = K(
    () => Nf(f, t, re),
    [re, f, t]
  ), [pe, Me] = x(null), ce = typeof y == "function", ue = ce ? g ?? null : pe, Pe = (B) => {
    ce ? B !== (g ?? null) && (y == null || y(B)) : Me((Q) => Q === B ? Q : B);
  }, F = K(
    () => ye.find((B) => B.itemId === ue) || null,
    [ue, ye]
  ), J = r === "translated" && ((be = k == null ? void 0 : k.target) == null ? void 0 : be.itemId) || "", G = K(
    () => J && ye.find((B) => B.itemId === J) || null,
    [J, ye]
  ), se = um(te, o ? F : null, ye, t), de = (B) => {
    var Le, Xe, ze, Ce;
    if (B.pointerType === "touch") return;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    if (v != null && v.pointerTaken) {
      Pe(null);
      return;
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    if (U.buttons !== 0) {
      X(null);
      return;
    }
    if ((Ye = ($e = U.target) == null ? void 0 : $e.closest) != null && Ye.call($e, `.${si}`) || (De = (Be = U.target) == null ? void 0 : Be.closest) != null && De.call(Be, `.${ci}`)) return;
    const ne = U.currentTarget.getBoundingClientRect(), ce = U.clientX - ne.left, Re = U.clientY - ne.top;
    if (fm(Y, ce, Re)) return;
    const Ae = qo(de, ce, Re);
    X((Ae == null ? void 0 : Ae.itemId) || null);
  }, xe = (U) => {
    if (U.pointerType === "mouse") return;
    const ne = U.currentTarget.getBoundingClientRect(), ce = qo(
      de,
      U.clientX - ne.left,
      U.clientY - ne.top
    );
    X((ce == null ? void 0 : ce.itemId) || null);
  }, Q = (U) => {
    !Number.isFinite(U) || U <= 0 || Math.abs(D.current - U) < 1e-3 || (D.current = U, j(U), c == null || c(e, U));
========
    if (B.buttons !== 0) {
      Pe(null);
      return;
    }
    if ((Xe = (Le = B.target) == null ? void 0 : Le.closest) != null && Xe.call(Le, `.${Zs}`) || (Ce = (ze = B.target) == null ? void 0 : ze.closest) != null && Ce.call(ze, `.${ti}`)) return;
    const Q = B.currentTarget.getBoundingClientRect(), me = B.clientX - Q.left, Re = B.clientY - Q.top;
    if (im(se, me, Re)) return;
    const Ne = Wo(ye, me, Re);
    Pe((Ne == null ? void 0 : Ne.itemId) || null);
  }, ie = (B) => {
    if (B.pointerType === "mouse") return;
    const Q = B.currentTarget.getBoundingClientRect(), me = Wo(
      ye,
      B.clientX - Q.left,
      B.clientY - Q.top
    );
    Pe((me == null ? void 0 : me.itemId) || null);
  }, ee = (B) => {
    !Number.isFinite(B) || B <= 0 || Math.abs(D.current - B) < 1e-3 || (D.current = B, W(B), c == null || c(e, B));
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  };
  return /* @__PURE__ */ R(
    "div",
    {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      ref: se,
      [Me]: e,
      [Pe]: r,
      [Ur]: oe,
      className: jr,
      onPointerMoveCapture: Se,
      onPointerDown: xe,
      onDoubleClick: (U) => {
        const ne = v == null ? void 0 : v.zoomBlock;
        !ne || v != null && v.pointerTaken || !q || We(q.highlight.region) === "figure" && (U.preventDefault(), ne(q.itemId));
      },
      onPointerLeave: (U) => {
        U.pointerType === "mouse" && X(null);
      },
      style: {
        width: t,
        height: ke,
        minHeight: ke
========
      ref: ae,
      [Ie]: e,
      [Ee]: r,
      [Fr]: re,
      className: Br,
      onPointerMoveCapture: de,
      onPointerDown: ie,
      onDoubleClick: (B) => {
        const Q = v == null ? void 0 : v.zoomBlock;
        !Q || v != null && v.pointerTaken || !F || He(F.highlight.region) === "figure" && (B.preventDefault(), Q(F.itemId));
      },
      onPointerLeave: (B) => {
        B.pointerType === "mouse" && Pe(null);
      },
      style: {
        width: t,
        height: we,
        minHeight: we
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      },
      children: [
        o ? /* @__PURE__ */ m(
          bl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !E,
            customTextRenderer: M,
            renderAnnotationLayer: !1,
            className: Hs,
            loading: /* @__PURE__ */ m(
              "div",
              {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                className: zn,
                style: { width: t, height: oe }
              }
            ),
            onLoadSuccess: (U) => {
              try {
                const ne = U.getViewport({ scale: 1 });
                if (ne.width > 0) {
                  const ce = ne.height / ne.width;
                  Q(ce);
========
                className: On,
                style: { width: t, height: re }
              }
            ),
            onLoadSuccess: (B) => {
              try {
                const Q = B.getViewport({ scale: 1 });
                if (Q.width > 0) {
                  const me = Q.height / Q.width;
                  ee(me);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
              tr(re.current), i == null || i();
========
              Qn(ne.current), i == null || i();
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            }
          }
        ) : /* @__PURE__ */ m(
          "div",
          {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
            className: zn,
            style: { width: t, height: oe },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: re, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        fe ? /* @__PURE__ */ m(
========
            className: On,
            style: { width: t, height: re },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: ne, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        he ? /* @__PURE__ */ m(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
            style: fe,
========
            style: he,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            "aria-hidden": "true"
          }
        ) : null,
        o && a && b ? /* @__PURE__ */ m(
          rm,
          {
            layoutPage: p,
            pageState: h,
            width: t,
            height: re
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ m(am, { targets: de, edits: P, width: t, excludeId: ae == null ? void 0 : ae.itemId }) : null,
        o && ae && k ? /* @__PURE__ */ m(
          bm,
          {
            target: ae,
            page: { width: t, height: oe },
========
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ m(em, { targets: ye, edits: P, width: t, excludeId: G == null ? void 0 : G.itemId }) : null,
        o && G && k ? /* @__PURE__ */ m(
          mm,
          {
            target: G,
            page: { width: t, height: re },
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            edit: k,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: de.filter((U) => S.has(U.itemId)).map((U) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": U.itemId,
            style: { left: U.rect.left, top: U.rect.top, height: U.rect.height }
          },
          U.itemId
========
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ye.filter((B) => S.has(B.itemId)).map((B) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": B.itemId,
            style: { left: B.rect.left, top: B.rect.top, height: B.rect.height }
          },
          B.itemId
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        )) }) : null,
        o && O && E ? /* @__PURE__ */ m(
          Gr,
          {
            source: O.source,
            page: e,
            width: t,
            height: re,
            fontFamily: O.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: L,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        (ve = v == null ? void 0 : v.pageLayers) == null ? void 0 : ve.map((U) => /* @__PURE__ */ m(Wn, { children: U.render({ page: e, width: t, height: oe, pane: A, active: o }) }, U.id)),
========
        (le = v == null ? void 0 : v.pageLayers) == null ? void 0 : le.map((B) => /* @__PURE__ */ m(Un, { children: B.render({ page: e, width: t, height: re, pane: A, active: o }) }, B.id)),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        /* @__PURE__ */ m(
          Vf,
          {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
            target: o && !(v != null && v.pointerTaken) && (q == null ? void 0 : q.itemId) !== (ae == null ? void 0 : ae.itemId) ? q : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: q && (S == null ? void 0 : S.get(q.itemId)) || 0,
            onEdit: I,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: Y == null ? void 0 : Y.rect,
            placement: Y == null ? void 0 : Y.placement,
            tailTop: Y == null ? void 0 : Y.tailTop
========
            target: o && !(v != null && v.pointerTaken) && (F == null ? void 0 : F.itemId) !== (G == null ? void 0 : G.itemId) ? F : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: F && (S == null ? void 0 : S.get(F.itemId)) || 0,
            onEdit: I,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: se == null ? void 0 : se.rect,
            placement: se == null ? void 0 : se.placement,
            tailTop: se == null ? void 0 : se.tailTop
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          }
        )
      ]
    }
  );
}
const Om = gn(Dm);
function Fm(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function tr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const nr = 5, zm = "120% 0px", Bm = 120, Hm = "25% 0px";
let Zo = 1;
const Qo = /* @__PURE__ */ new WeakMap();
function Um(e) {
  if (!e) return 0;
  const t = Qo.get(e);
  if (t) return t;
  const n = Zo;
  return Zo += 1, Qo.set(e, n), n;
}
function jm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Wm = gl(
  function({
    pane: t,
    url: n = "",
    preloadedFile: r = null,
    userZoom: o = 1,
    visible: a = !0,
    emptyLabel: s = "暂无 PDF",
    scrollRoot: i = null,
    pageWidthOverride: l = null,
    rowHeights: c,
    onMetrics: u,
    onLoadSuccess: d,
    onOutline: f,
    onDocument: g,
    onLoadError: y,
    onNumPagesChange: p,
    activeRegion: h = null,
    regions: b = [],
    readerMetadata: w = null,
    hoveredRegionId: v = null,
    onHoverRegion: S,
    liveTranslation: k,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: I = "",
    paneAction: L
  }, A) {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    As();
    const { file: O, loading: E, error: T } = Pc(n, r), M = `${n}\0${Um(O)}`, D = _(M);
    D.current = M;
    const z = K(() => {
      const H = vc(O);
      return H ? "ranged" in H ? { range: _s(H.ranged) } : H : null;
    }, [O, n]), [j, W] = x(0), [te, se] = x(""), [re, le] = x(null), [oe, ke] = x(480), fe = _(null), de = _(0), me = K(() => jm(), []), _e = K(() => ({
      cMapUrl: Wt().resolvePdfjsVendorUrl("cmaps/"),
========
    Es();
    const { file: O, loading: E, error: T } = wc(n, r), R = `${n}\0${Om(O)}`, D = _(R);
    D.current = R;
    const z = K(() => {
      const H = hc(O);
      return H ? "ranged" in H ? { range: Ts(H.ranged) } : H : null;
    }, [O, n]), [W, V] = x(0), [te, ae] = x(""), [ne, ge] = x(null), [re, we] = x(480), he = _(null), ye = _(0), pe = K(() => zm(), []), Me = K(() => ({
      cMapUrl: Ut().resolvePdfjsVendorUrl("cmaps/"),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      cMapPacked: !0,
      standardFontDataUrl: Wt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Ns,
      disableAutoFetch: !0
    }), []);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    $r(A, () => re, [re]), $(() => {
      const H = (C) => {
        de.current = C, ke(C);
      }, Z = (C) => {
        const B = Eu(C, de.current);
        if (B !== "ignore") {
          if (fe.current && clearTimeout(fe.current), B === "immediate") {
            H(C);
            return;
          }
          fe.current = setTimeout(() => H(C), Vs);
        }
      }, G = !!(l && l >= 80);
      Z(G ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const pe = !G && i && typeof ResizeObserver < "u" ? new ResizeObserver((C) => {
        var B, J;
        Z(((J = (B = C[0]) == null ? void 0 : B.contentRect) == null ? void 0 : J.width) ?? i.clientWidth);
      }) : null;
      return pe && i && pe.observe(i), () => {
        pe == null || pe.disconnect(), fe.current && clearTimeout(fe.current);
      };
    }, [l, i, a]);
    const ie = K(
      () => Su(oe, o),
      [oe, o]
    ), [F, X] = x(() => /* @__PURE__ */ new Map()), [q, he] = x(() => /* @__PURE__ */ new Set()), [ae, Y] = x(() => /* @__PURE__ */ new Set()), Se = _(/* @__PURE__ */ new Map()), xe = _(null), Q = _(null), [ye, ve] = x(() => /* @__PURE__ */ new Set()), U = _(/* @__PURE__ */ new Map()), ne = N((H, Z) => {
      X((G) => {
        if (G.get(H) === Z) return G;
        const ee = new Map(G);
        return ee.set(H, Z), ee;
      });
    }, []), ce = N((H, Z) => {
      const G = Se.current, ee = G.get(H), pe = [xe.current, Q.current];
      if (ee)
        for (const C of pe)
          try {
            C == null || C.unobserve(ee);
          } catch {
          }
      if (Z) {
        G.set(H, Z);
        for (const C of pe)
          try {
            C == null || C.observe(Z);
          } catch {
          }
      } else
        G.delete(H);
    }, []), Re = _(/* @__PURE__ */ new Map()), Ae = N((H) => {
      const Z = Re.current;
      let G = Z.get(H);
      return G || (G = (ee) => ce(H, ee), Z.set(H, G)), G;
    }, [ce]);
    $(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = U.current, Z = new IntersectionObserver(
        (G) => {
          const ee = [], pe = [];
          for (const C of G) {
            const B = C.target, J = Hn(B);
            Number.isFinite(J) && (C.isIntersecting ? ee : pe).push(J);
          }
          if ((ee.length || pe.length) && he((C) => {
            let B = null;
            for (const J of ee)
              C.has(J) || (B = B || new Set(C), B.add(J));
            for (const J of pe)
              C.has(J) && (B = B || new Set(C), B.delete(J));
            return B || C;
          }), ee.length) {
            for (const C of ee) {
              const B = H.get(C);
              B && (clearTimeout(B), H.delete(C));
            }
            Y((C) => {
              let B = null;
              for (const J of ee)
                C.has(J) || (B = B || new Set(C), B.add(J));
              return B || C;
            });
          }
          for (const C of pe)
            H.has(C) || H.set(C, setTimeout(() => {
              H.delete(C), Y((B) => {
                if (!B.has(C)) return B;
                const J = new Set(B);
                return J.delete(C), J;
========
    Ar(A, () => ne, [ne]), $(() => {
      const H = (j) => {
        ye.current = j, we(j);
      }, Y = (j) => {
        const X = vu(j, ye.current);
        if (X !== "ignore") {
          if (he.current && clearTimeout(he.current), X === "immediate") {
            H(j);
            return;
          }
          he.current = setTimeout(() => H(j), zs);
        }
      }, Z = !!(l && l >= 80);
      Y(Z ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const U = !Z && i && typeof ResizeObserver < "u" ? new ResizeObserver((j) => {
        var X, oe;
        Y(((oe = (X = j[0]) == null ? void 0 : X.contentRect) == null ? void 0 : oe.width) ?? i.clientWidth);
      }) : null;
      return U && i && U.observe(i), () => {
        U == null || U.disconnect(), he.current && clearTimeout(he.current);
      };
    }, [l, i, a]);
    const ce = K(
      () => gu(re, o),
      [re, o]
    ), [ue, Pe] = x(() => /* @__PURE__ */ new Map()), [F, J] = x(() => /* @__PURE__ */ new Set()), [G, se] = x(() => /* @__PURE__ */ new Set()), de = _(/* @__PURE__ */ new Map()), ie = _(null), ee = _(null), [be, le] = x(() => /* @__PURE__ */ new Set()), B = _(/* @__PURE__ */ new Map()), Q = N((H, Y) => {
      Pe((Z) => {
        if (Z.get(H) === Y) return Z;
        const C = new Map(Z);
        return C.set(H, Y), C;
      });
    }, []), me = N((H, Y) => {
      const Z = de.current, C = Z.get(H), U = [ie.current, ee.current];
      if (C)
        for (const j of U)
          try {
            j == null || j.unobserve(C);
          } catch {
          }
      if (Y) {
        Z.set(H, Y);
        for (const j of U)
          try {
            j == null || j.observe(Y);
          } catch {
          }
      } else
        Z.delete(H);
    }, []), Re = _(/* @__PURE__ */ new Map()), Ne = N((H) => {
      const Y = Re.current;
      let Z = Y.get(H);
      return Z || (Z = (C) => me(H, C), Y.set(H, Z)), Z;
    }, [me]);
    $(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = B.current, Y = new IntersectionObserver(
        (Z) => {
          const C = [], U = [];
          for (const j of Z) {
            const X = j.target, oe = Fn(X);
            Number.isFinite(oe) && (j.isIntersecting ? C : U).push(oe);
          }
          if ((C.length || U.length) && J((j) => {
            let X = null;
            for (const oe of C)
              j.has(oe) || (X = X || new Set(j), X.add(oe));
            for (const oe of U)
              j.has(oe) && (X = X || new Set(j), X.delete(oe));
            return X || j;
          }), C.length) {
            for (const j of C) {
              const X = H.get(j);
              X && (clearTimeout(X), H.delete(j));
            }
            se((j) => {
              let X = null;
              for (const oe of C)
                j.has(oe) || (X = X || new Set(j), X.add(oe));
              return X || j;
            });
          }
          for (const j of U)
            H.has(j) || H.set(j, setTimeout(() => {
              H.delete(j), se((X) => {
                if (!X.has(j)) return X;
                const oe = new Set(X);
                return oe.delete(j), oe;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
              });
            }, Bm));
        },
        { root: i, rootMargin: zm, threshold: 0 }
      );
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      xe.current = Z;
      for (const G of Se.current.values())
        try {
          Z.observe(G);
        } catch {
        }
      return () => {
        Z.disconnect(), xe.current === Z && (xe.current = null);
        for (const G of H.values()) clearTimeout(G);
========
      ie.current = Y;
      for (const Z of de.current.values())
        try {
          Y.observe(Z);
        } catch {
        }
      return () => {
        Y.disconnect(), ie.current === Y && (ie.current = null);
        for (const Z of H.values()) clearTimeout(Z);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        H.clear();
      };
    }, [i]), $(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = new IntersectionObserver(
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        (Z) => {
          ve((G) => {
            let ee = null;
            for (const pe of Z) {
              const C = Hn(pe.target);
              !Number.isFinite(C) || pe.isIntersecting === G.has(C) || (ee = ee || new Set(G), pe.isIntersecting ? ee.add(C) : ee.delete(C));
            }
            return ee || G;
========
        (Y) => {
          le((Z) => {
            let C = null;
            for (const U of Y) {
              const j = Fn(U.target);
              !Number.isFinite(j) || U.isIntersecting === Z.has(j) || (C = C || new Set(Z), U.isIntersecting ? C.add(j) : C.delete(j));
            }
            return C || Z;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          });
        },
        { root: i, rootMargin: Hm, threshold: 0 }
      );
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      Q.current = H;
      for (const Z of Se.current.values())
        try {
          H.observe(Z);
        } catch {
        }
      return () => {
        H.disconnect(), Q.current === H && (Q.current = null);
      };
    }, [i]);
    const $e = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      W(0), se(""), he(/* @__PURE__ */ new Set()), Y(/* @__PURE__ */ new Set()), X(/* @__PURE__ */ new Map()), Se.current.clear();
      const H = U.current;
      for (const Z of H.values()) clearTimeout(Z);
      H.clear(), p == null || p(0, t);
    }, [M, p, t]);
    const Ye = N(
      (H) => {
        if (D.current !== M) return;
        const Z = H.numPages;
        W(Z), se(""), p == null || p(Z, t), d == null || d({ numPages: Z, pane: t }), g && typeof H.getPage == "function" && g(H, t), f && typeof H.getOutline == "function" && rf(H).then((G) => {
          D.current === M && f(G, t);
        }, () => {
        });
      },
      [M, d, f, g, p, t]
    ), Be = N(
      (H) => {
        if (D.current !== M) return;
        const Z = (H == null ? void 0 : H.message) || "PDF 解析失败";
        se(Z), W(0), p == null || p(0, t), y == null || y(H, t);
      },
      [M, y, p, t]
    ), De = K(
      () => j > 0 ? Array.from({ length: j }, (H, Z) => Z + 1) : [],
      [j]
    );
    $(() => {
      typeof IntersectionObserver < "u" || Y(new Set(De));
    }, [De]);
    const Ke = K(
      () => dt(h, w, t),
      [h, w, t]
    ), Fe = K(() => {
      const H = /* @__PURE__ */ new Map();
      for (const Z of b) {
        const G = dt(Z, w, t);
        if (!G) continue;
        const ee = H.get(G.box.page) || [];
        ee.push(G), H.set(G.box.page, ee);
      }
      return H;
    }, [t, w, b]), Ze = K(() => {
      const H = /* @__PURE__ */ new Set();
      if (!v) return H;
      for (const [Z, G] of Fe)
        G.some((ee) => ee.itemId === v) && H.add(Z);
      return H;
    }, [v, Fe]), He = K(() => {
      if (j === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(De);
      if (q.size === 0) {
        const G = Math.min(j, nr * 2 + 1);
        return new Set(Array.from({ length: G }, (ee, pe) => pe + 1));
      }
      const Z = /* @__PURE__ */ new Set();
      for (const G of q)
        for (let ee = -nr; ee <= nr; ee++) {
          const pe = G + ee;
          pe >= 1 && pe <= j && Z.add(pe);
        }
      return Z;
    }, [j, De, i, a, q]), Ue = !n || !!T || !!te, je = n && (T || te) || s;
    return /* @__PURE__ */ R(
      "section",
      {
        ref: le,
        className: `reader-panel ${bn}${a ? "" : " is-hidden"}`,
        [Pe]: t,
========
      ee.current = H;
      for (const Y of de.current.values())
        try {
          H.observe(Y);
        } catch {
        }
      return () => {
        H.disconnect(), ee.current === H && (ee.current = null);
      };
    }, [i]);
    const Le = !!i && typeof IntersectionObserver < "u";
    Ae(() => {
      V(0), ae(""), J(/* @__PURE__ */ new Set()), se(/* @__PURE__ */ new Set()), Pe(/* @__PURE__ */ new Map()), de.current.clear();
      const H = B.current;
      for (const Y of H.values()) clearTimeout(Y);
      H.clear(), p == null || p(0, t);
    }, [R, p, t]);
    const Xe = N(
      (H) => {
        if (D.current !== R) return;
        const Y = H.numPages;
        V(Y), ae(""), p == null || p(Y, t), d == null || d({ numPages: Y, pane: t }), g && typeof H.getPage == "function" && g(H, t), f && typeof H.getOutline == "function" && Zd(H).then((Z) => {
          D.current === R && f(Z, t);
        }, () => {
        });
      },
      [R, d, f, g, p, t]
    ), ze = N(
      (H) => {
        if (D.current !== R) return;
        const Y = (H == null ? void 0 : H.message) || "PDF 解析失败";
        ae(Y), V(0), p == null || p(0, t), y == null || y(H, t);
      },
      [R, y, p, t]
    ), Ce = K(
      () => W > 0 ? Array.from({ length: W }, (H, Y) => Y + 1) : [],
      [W]
    );
    $(() => {
      typeof IntersectionObserver < "u" || se(new Set(Ce));
    }, [Ce]);
    const Fe = K(
      () => gt(h, w, t),
      [h, w, t]
    ), $e = K(() => {
      const H = /* @__PURE__ */ new Map();
      for (const Y of b) {
        const Z = gt(Y, w, t);
        if (!Z) continue;
        const C = H.get(Z.box.page) || [];
        C.push(Z), H.set(Z.box.page, C);
      }
      return H;
    }, [t, w, b]), Ge = K(() => {
      const H = /* @__PURE__ */ new Set();
      if (!v) return H;
      for (const [Y, Z] of $e)
        Z.some((C) => C.itemId === v) && H.add(Y);
      return H;
    }, [v, $e]), Ue = K(() => {
      if (W === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ce);
      if (F.size === 0) {
        const Z = Math.min(W, er * 2 + 1);
        return new Set(Array.from({ length: Z }, (C, U) => U + 1));
      }
      const Y = /* @__PURE__ */ new Set();
      for (const Z of F)
        for (let C = -er; C <= er; C++) {
          const U = Z + C;
          U >= 1 && U <= W && Y.add(U);
        }
      return Y;
    }, [W, Ce, i, a, F]), je = !n || !!T || !!te, Be = n && (T || te) || s;
    return /* @__PURE__ */ M(
      "section",
      {
        ref: ge,
        className: `reader-panel ${yn}${a ? "" : " is-hidden"}`,
        [Ee]: t,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (k == null ? void 0 : k.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          L ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: L }) : null,
          I ? /* @__PURE__ */ R("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: I })
          ] }) : null,
          Ue && !E ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: je }) : null,
          E ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          z && !T ? /* @__PURE__ */ m("div", { className: "reader-viewer-wrap reader-react-pdf-wrap", children: /* @__PURE__ */ m(
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
            vl,
========
            ml,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            {
              file: z,
              loading: null,
              error: null,
              options: _e,
              onLoadSuccess: Ye,
              onLoadError: Be,
              className: "reader-react-pdf-document",
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
              children: De.map((H) => {
                if (He.has(H))
========
              children: Ce.map((H) => {
                if (Ue.has(H))
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                  return /* @__PURE__ */ m(
                    Om,
                    {
                      pane: t,
                      pageNumber: H,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                      width: ie,
                      devicePixelRatio: me,
                      active: ae.has(H),
                      textLayer: !$e || ye.has(H),
                      syncedMinHeight: (c == null ? void 0 : c.get(H)) || 0,
                      onMetrics: u,
                      cachedAspect: F.get(H),
                      onAspectChange: ne,
                      sentinelRef: Ae(H),
                      regionHighlight: (Ke == null ? void 0 : Ke.box.page) === H ? Ke : null,
                      regionTargets: Fe.get(H),
                      hoveredRegionId: v && Ze.has(H) ? v : null,
========
                      width: ce,
                      devicePixelRatio: pe,
                      active: G.has(H),
                      textLayer: !Le || be.has(H),
                      syncedMinHeight: (c == null ? void 0 : c.get(H)) || 0,
                      onMetrics: u,
                      cachedAspect: ue.get(H),
                      onAspectChange: Q,
                      sentinelRef: Ne(H),
                      regionHighlight: (Fe == null ? void 0 : Fe.box.page) === H ? Fe : null,
                      regionTargets: $e.get(H),
                      hoveredRegionId: v && Ge.has(H) ? v : null,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                      onHoverRegion: S,
                      liveTranslationLayout: k == null ? void 0 : k.layoutByPage.get(H - 1),
                      liveTranslationPage: k == null ? void 0 : k.pagesByPage.get(H - 1),
                      showLiveTranslation: P,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                      liveTranslationMissing: Md(k, H - 1)
                    },
                    `${t}-${H}`
                  );
                const G = F.get(H) ?? yi, ee = Math.max(120, Math.floor(ie * G)), pe = Math.max(ee, Math.ceil((c == null ? void 0 : c.get(H)) || 0));
                return /* @__PURE__ */ m(
                  "div",
                  {
                    ref: Ae(H),
                    [Me]: H,
                    [Pe]: t,
                    [Ur]: ee,
                    className: `${jr} is-placeholder`,
                    style: {
                      width: ie,
                      height: pe,
                      minHeight: pe
========
                      liveTranslationMissing: kd(k, H - 1)
                    },
                    `${t}-${H}`
                  );
                const Z = ue.get(H) ?? ci, C = Math.max(120, Math.floor(ce * Z)), U = Math.max(C, Math.ceil((c == null ? void 0 : c.get(H)) || 0));
                return /* @__PURE__ */ m(
                  "div",
                  {
                    ref: Ne(H),
                    [Ie]: H,
                    [Ee]: t,
                    [Fr]: C,
                    className: `${Br} is-placeholder`,
                    style: {
                      width: ce,
                      height: U,
                      minHeight: U
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                    },
                    children: /* @__PURE__ */ m(
                      "div",
                      {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                        className: zn,
                        style: { width: ie, height: ee },
========
                        className: On,
                        style: { width: ce, height: C },
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                        "aria-hidden": !0
                      }
                    )
                  },
                  `${t}-${H}`
                );
              })
            },
            M
          ) }) : null
        ]
      }
    );
  }
), ea = gn(Wm), Km = 2e3, Vm = 6, qm = 500, ta = "reader-react-resizing";
function Jm(e, t) {
  const n = _(null), r = _(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = Xm(e), k = Bt(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, g = f, y = 0, p = c;
    const h = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const P of S) {
        const I = Math.round(P.contentRect.height);
        h.has(P.target) && h.get(P.target) !== I && (k = !0), h.set(P.target, I);
      }
      k && Et(e, l, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(ta);
      for (const k of na) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, v = () => {
      Et(e, l, "auto", i);
      const S = e.scrollHeight;
      y = S === g ? y + 1 : 0, g = S;
      const k = performance.now() - p;
      y >= Vm && (S !== f || k > qm) || k > Km ? w() : u = requestAnimationFrame(v);
    };
    for (const S of na) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) b == null || b.observe(S);
    e.classList.add(ta), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, p = performance.now(), f = e.scrollHeight, g = f, y = 0, u = requestAnimationFrame(v);
    }, Vs);
  }, [e, t]), $(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Xm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Me}]`))) {
========
function Wm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ie}]`))) {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Pe) || null;
  }
  return null;
}
const na = ["wheel", "touchstart", "keydown", "pointerdown"];
function Gm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Ym(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(bn)) && ((n = e.hasAttribute) != null && n.call(e, Pe)));
}
function Zm(e, t) {
  $(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Ym(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${bn}[${Pe}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = Gm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Qm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function eh(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const ra = 12;
function Zr(e) {
  return Array.from(e.querySelectorAll(`.${bn}[${Pe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function th(e) {
  const t = e.getBoundingClientRect();
  return Zr(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Pe) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function nh(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function rh(e, t) {
  return e ? Zr(e).find((n) => n.getAttribute(Pe) === t) ?? null : null;
}
function oh({ shellEl: e }) {
  const [t, n] = x([]), r = _(0), o = N(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = th(e);
      n((i) => nh(i, s) ? i : s);
    }));
  }, [e]);
  $(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Zr(e))
          i.observe(d), d.firstElementChild && i.observe(d.firstElementChild);
      }
    };
    l();
    const c = s && typeof s.MutationObserver < "u" ? new s.MutationObserver(() => {
      l(), o();
    }) : null, u = e.firstElementChild;
    return c && u && c.observe(u, { childList: !0, attributes: !0, attributeFilter: ["class"], subtree: !1 }), () => {
      e.removeEventListener("scroll", o, { capture: !0 }), i == null || i.disconnect(), c == null || c.disconnect(), r.current && cancelAnimationFrame(r.current), r.current = 0;
    };
  }, [e, o]);
  const a = t.filter((s) => s.scrollWidth - s.width > 1);
  return a.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ m(ah, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function ah({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - ra * 2), r = Qm(e, n), o = _(null);
  if (!r) return null;
  const a = (f) => {
    const g = rh(t, e.pane);
    g && (g.scrollLeft = f);
  }, s = (f) => {
    var g, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (g = f.currentTarget).setPointerCapture) == null || y.call(g, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const g = o.current;
    !g || g.pointerId !== f.pointerId || a(g.startScroll + eh(e, n, r.size, f.clientX - g.startX));
  }, l = (f) => {
    var g, y, p;
    ((g = o.current) == null ? void 0 : g.pointerId) === f.pointerId && (o.current = null, (p = (y = f.currentTarget).releasePointerCapture) == null || p.call(y, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const g = f.currentTarget.getBoundingClientRect(), y = f.clientX - g.left, p = e.width * 0.8;
    a(e.scrollLeft + (y < r.offset ? -p : p));
  }, u = e.pane === "translated" ? "译文栏左右滚动" : "原文栏左右滚动", d = Math.max(0, e.scrollWidth - e.width);
  return /* @__PURE__ */ m(
    "div",
    {
      className: "reader-pane-scrollbar",
      "data-reader-pane-scrollbar": e.pane,
      role: "scrollbar",
      "aria-label": u,
      "aria-orientation": "horizontal",
      "aria-valuemin": 0,
      "aria-valuemax": Math.round(d),
      "aria-valuenow": Math.round(e.scrollLeft),
      style: { left: e.left + ra, width: n },
      onPointerDown: c,
      children: /* @__PURE__ */ m(
        "div",
        {
          className: "reader-pane-scrollbar-thumb",
          style: { width: r.size, transform: `translateX(${r.offset}px)` },
          onPointerDown: s,
          onPointerMove: i,
          onPointerUp: l,
          onPointerCancel: l
        }
      )
    }
  );
}
function bi(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function sh(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function ih({ compare: e, onDone: t }) {
  return /* @__PURE__ */ R("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ R(
        V,
        {
          className: "reader-version-compare-item",
          "data-version-id": n.versionId,
          "aria-current": o ? "true" : void 0,
          disabled: r,
          onClick: () => {
            e.choose(n.versionId), t();
          },
          children: [
            /* @__PURE__ */ m("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: bi(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(Dr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ m(Ol, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ R("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ R(
        V,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ m(fs, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ R(
        V,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ m(Fl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function oa({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = sh(t), a = [e === "compare" ? "对比" : "正在读", r, bi(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ R("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: a })
  ] });
}
function lh({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = x({ source: null, translated: null });
  return Ce(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Pe}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Pe}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ R("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(oa, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(oa, { role: "reading", ...n }) }) : null
  ] });
}
const ch = () => () => {
}, aa = () => null;
function uh({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function dh(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function fh(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function mh(e) {
  const t = Ge(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, g = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? vn, y = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, p = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), h = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, b = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, v = (t == null ? void 0 : t.compareVersion) ?? null, S = (v == null ? void 0 : v.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", k = (t == null ? void 0 : t.translatedLayout) ?? null, P = k ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", I = v ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, L = k ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, A = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), O = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), E = t == null ? void 0 : t.onPdfOutline, T = t == null ? void 0 : t.onPdfDocument, M = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), D = e.regions ?? (t == null ? void 0 : t.regions) ?? [], z = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), j = (t == null ? void 0 : t.regionHover) ?? null, [W, te] = x(null), se = xt(
    j ? j.subscribe : ch,
    j ? () => j.get().itemId : aa,
    j ? () => j.get().itemId : aa
  ), re = j ? se : W, le = N((de) => {
    j ? j.set(de, "pdf") : te(de);
  }, [j]), oe = uh({
========
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, g = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? bn, y = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, p = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), h = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, b = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, v = (t == null ? void 0 : t.compareVersion) ?? null, S = (v == null ? void 0 : v.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", k = (t == null ? void 0 : t.translatedLayout) ?? null, P = k ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", I = v ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, L = k ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, A = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), O = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), E = t == null ? void 0 : t.onPdfOutline, T = t == null ? void 0 : t.onPdfDocument, R = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), D = e.regions ?? (t == null ? void 0 : t.regions) ?? [], z = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), W = (t == null ? void 0 : t.regionHover) ?? null, [V, te] = x(null), ae = Mt(
    W ? W.subscribe : oh,
    W ? () => W.get().itemId : na,
    W ? () => W.get().itemId : na
  ), ne = W ? ae : V, ge = N((ye) => {
    W ? W.set(ye, "pdf") : te(ye);
  }, [W]), re = ah({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }), fe = Number.isFinite(y) && y > 0 ? dh(
========
  }), he = Number.isFinite(y) && y > 0 ? sh(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    y,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    (n || r) && !re.compareMode,
    typeof document > "u" ? y * 2 : document.documentElement.clientWidth
  ) : null;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return Jm(f, fe), Zm(f, oe.compareMode), /* @__PURE__ */ R(
========
  return jm(f, he), qm(f, re.compareMode), /* @__PURE__ */ M(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    "div",
    {
      ref: d,
      className: Bs,
      "data-reader-region-count": D.length,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      "data-reader-structured-region-count": D.filter(cs).length,
========
      "data-reader-structured-region-count": D.filter(El).length,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      "data-reader-metadata-ready": z ? "true" : "false",
      children: [
        /* @__PURE__ */ R(
          "main",
          {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
            className: `${zs} reader-mode-${oe.mode}`,
            "data-reader-mode": oe.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
========
            className: `${_s} reader-mode-${re.mode}`,
            "data-reader-mode": re.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            children: [
              h ? /* @__PURE__ */ m(
                ea,
                {
                  pane: "source",
                  url: S,
                  preloadedFile: I,
                  userZoom: g,
                  visible: re.showSource,
                  scrollRoot: f,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                  pageWidthOverride: fe,
                  rowHeights: oe.compareMode ? p : void 0,
========
                  pageWidthOverride: he,
                  rowHeights: re.compareMode ? p : void 0,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                  onMetrics: A,
                  emptyLabel: w ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: O,
                  onOutline: v ? void 0 : E,
                  onDocument: v ? void 0 : T,
                  activeRegion: M,
                  regions: (v == null ? void 0 : v.regions) ?? D,
                  readerMetadata: z,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                  hoveredRegionId: re,
                  onHoverRegion: le,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? fh(o) : "",
                  paneAction: u && oe.showTranslated ? /* @__PURE__ */ R(we, { children: [
========
                  hoveredRegionId: ne,
                  onHoverRegion: ge,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? ih(o) : "",
                  paneAction: u && re.showTranslated ? /* @__PURE__ */ M(Se, { children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                    e.sourcePaneAction,
                    /* @__PURE__ */ m(
                      "span",
                      {
                        className: "reader-source-overlay-badge",
                        "data-source-overlay-badge": "true",
                        title: "源栏正在叠加实时译文，右栏为最终译文 PDF",
                        children: "原文+实时译文叠加"
                      }
                    )
                  ] }) : e.sourcePaneAction
                },
                v ? `compare:${v.url}` : "source"
              ) : null,
              b ? /* @__PURE__ */ m(
                ea,
                {
                  pane: "translated",
                  url: P,
                  preloadedFile: L,
                  userZoom: g,
                  visible: re.showTranslated,
                  scrollRoot: f,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                  pageWidthOverride: fe,
                  rowHeights: oe.compareMode ? p : void 0,
========
                  pageWidthOverride: he,
                  rowHeights: re.compareMode ? p : void 0,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                  onMetrics: A,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: O,
                  onOutline: k ? void 0 : E,
                  onDocument: k ? void 0 : T,
                  activeRegion: M,
                  regions: D,
                  readerMetadata: z,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                  hoveredRegionId: re,
                  onHoverRegion: le,
========
                  hoveredRegionId: ne,
                  onHoverRegion: ge,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                k ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ m(oh, { shellEl: f }),
        v ? /* @__PURE__ */ m(lh, { shellEl: f, left: v.left, right: v.right }) : null
      ]
    }
  );
}
const hh = 72, In = 1500, ph = 2e3, gh = 1200;
function yh(e, t) {
  return e - t < hh;
}
function bh(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function vh(e, t) {
  const [n, r] = x(!0), o = _(null), a = _(!1), s = _(!1), i = N(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = N((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  $(() => {
    var S;
    const u = (S = e.current) == null ? void 0 : S.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, g = (k) => {
      k.pointerType !== "touch" && (yh(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(In)));
    }, y = () => {
      a.current && (a.current = !1, l(In));
    }, p = (k) => {
      s.current = k.target instanceof Element && bh(k.target), s.current && (i(), r(!0));
    }, h = (k) => {
      var L;
      const P = k.relatedTarget;
      if (P instanceof Node && ((L = e.current) != null && L.contains(P))) return;
      const I = s.current;
      s.current = !1, I && !a.current && l(In);
    }, b = () => {
      a.current || (r(!0), l(In));
    }, w = () => {
      s.current = !1;
    }, v = e.current;
    return l(ph), v == null || v.addEventListener("focusin", p), v == null || v.addEventListener("focusout", h), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", g, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", p), v == null || v.removeEventListener("focusout", h), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", g), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = _(t);
  return $(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(gh)));
  }, [t, l]), n;
}
const wh = [
  { id: "source", label: "原文", Icon: ms },
  { id: "compare", label: "对照", Icon: hs },
  { id: "translated", label: "译文", Icon: ps }
];
function Sh(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function kh(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Th(e) {
  const t = Ge(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Sh(a.state) : "", c = _(null), u = vh(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ R("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ R("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: wh.map(({ id: d, label: f, Icon: g }) => {
          const y = n === d, p = kh({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ R(Wn, { children: [
            /* @__PURE__ */ m(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${y ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": y,
                "aria-label": f,
                title: p ? `${f} 需要文档任务` : f,
                disabled: p,
                onClick: () => o(d),
                children: /* @__PURE__ */ m(g, { ...Ne, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ R("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ R(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${l}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ m(zl, { ...Ne, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ R(
            V,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ m(Bl, { ...Ne, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ R(
          V,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ m(Hl, { ...Ne, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const vi = [];
function Eh() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = vi;
  const r = () => {
    n = [...e].map(([o, a]) => ({ id: o, ...a }));
    for (const o of t) o();
  };
  return {
    set: (o, a, s) => {
      e.set(o, { title: a, contribution: s }), r();
    },
    remove: (o) => {
      e.delete(o) && r();
    },
    subscribe: (o) => (t.add(o), () => t.delete(o)),
    getSnapshot: () => n
  };
}
function sa(e, t) {
  const n = [];
  for (const { id: r, contribution: o } of e)
    if (o.menuItems)
      try {
        for (const a of o.menuItems(t)) n.push({ ...a, key: `${r}:${a.key}` });
      } catch (a) {
        console.error(`[reader] 扩展 ${r} 的右键菜单出错`, a);
      }
  return n;
}
function Ph(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Ih(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Mh(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Rh(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function xh(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Nh(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function _h(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
const qn = yn(null), wi = yn(null);
function Ah({ api: e, store: t, children: n }) {
  const r = K(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(qn.Provider, { value: r, children: n });
========
const Kn = gn(null), fi = gn(null);
function Rh({ api: e, store: t, children: n }) {
  const r = K(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(Kn.Provider, { value: r, children: n });
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
}
function Nt() {
  const e = Tt(qn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Lh = () => () => {
}, ia = () => vi;
function Ch(e) {
  return xt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Si() {
  var t;
  const e = (t = Tt(qn)) == null ? void 0 : t.store;
  return xt((e == null ? void 0 : e.subscribe) ?? Lh, (e == null ? void 0 : e.getSnapshot) ?? ia, (e == null ? void 0 : e.getSnapshot) ?? ia);
}
function qt(e) {
  var a;
  const t = (a = Tt(qn)) == null ? void 0 : a.store, n = Tt(wi);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  $(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), $(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class $h extends yl {
  constructor() {
    super(...arguments);
    wo(this, "state", { failed: !1 });
  }
  static getDerivedStateFromError() {
    return { failed: !0 };
  }
  componentDidCatch(n, r) {
    console.error(`[reader] 扩展 ${this.props.id} 出错，已停用`, n, r.componentStack);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
const Dh = gn(function({ extensions: t }) {
  return /* @__PURE__ */ m(we, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m($h, { id: n, children: /* @__PURE__ */ m(Oh, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function Oh({ id: e, title: t, children: n }) {
  const r = K(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(wi.Provider, { value: r, children: n });
========
const _h = pn(function({ extensions: t }) {
  return /* @__PURE__ */ m(Se, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(Nh, { id: n, children: /* @__PURE__ */ m(Ah, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function Ah({ id: e, title: t, children: n }) {
  const r = K(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(fi.Provider, { value: r, children: n });
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
}
function Fh({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((a) => a.anchor.page === t);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((a) => {
    var i;
    const s = a.title || a.anchor.selection || a.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ m(
      V,
      {
        className: "reader-ask-mark",
        style: { top: Math.round((((i = a.anchor.point) == null ? void 0 : i.y) ?? 0) * n) },
        "aria-label": `打开在这里的提问：${s.slice(0, 40)}`,
        title: `在这里问过：${s.slice(0, 80)}`,
        onPointerDown: (l) => l.stopPropagation(),
        onClick: () => r(a),
        children: "?"
      },
      a.key
    );
  }) }) : null;
}
const la = 5e4, zh = 2e4;
function rr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function o0(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Bh(e, t = null) {
  var n;
  return {
    pane: e.pane === "source" ? "source" : "translated",
    page: e.page,
    itemId: ((n = e.item_ids) == null ? void 0 : n[0]) ?? null,
    selection: e.selected_text || "",
    sourceText: e.source_text || "",
    translatedText: e.translated_text || "",
    section: e.section || "",
    point: t
  };
}
function Hh(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function ki(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function a0(e, t) {
  var r;
  const n = ki(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function s0(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Uh(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? jh(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function jh(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Wh(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Uh(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Hh(o.selection, n),
        ...s ? { marks: { rewrote: s } } : {}
      };
    }
    return o.role === "side_summary" ? {
      id: o.message_id,
      role: "assistant",
      text: `**深挖的结论**

${o.text}`,
      marks: { sideSummary: { sideId: o.side_conversation_id }, ...a }
    } : {
      id: o.message_id,
      role: "assistant",
      text: o.text,
      thought: o.thought,
      usage: o.usage ?? null,
      ...a.compactedBefore ? { marks: a } : {}
    };
  });
}
function Kh(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: rr(e.question.text, la), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: rr(e.answer.text, la),
      thought: e.answer.thought ? rr(e.answer.thought, zh) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Vh(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function qh(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Jh(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Xh(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const sn = "draft";
function or(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function fn(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Gh({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = x([]), [a, s] = x(null), [i, l] = x(null), [c, u] = x(""), d = _(t);
  d.current = t, $(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let w = !0;
    return e.list(t).then(
      (v) => {
        w && o(or(v));
      },
      (v) => {
        w && u(v instanceof Error ? v.message : String(v));
      }
    ), () => {
      w = !1;
    };
  }, [e, t, n]);
  const f = (w) => {
    throw u(w instanceof Error ? w.message : String(w)), w;
  }, g = N(async (w, v, S) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const k = await e.create({ documentId: d.current, anchor: w, body: v, ...S ? { source: S } : {} }).catch(f);
    return o((P) => or([...P.filter((I) => I.id !== k.id), k])), k;
  }, [e]), y = N(async (w, v) => {
    if (!e) return;
    if (w === sn) {
      if (!i) return;
      const k = await g(i, v);
      l(null), s({ id: k.id, editing: !1 });
      return;
    }
    u("");
    const S = await e.update(d.current, w, { body: v }).catch(f);
    o((k) => or(k.map((P) => P.id === S.id ? S : P))), s({ id: S.id, editing: !1 });
  }, [e, i, g]), p = N(async (w) => {
    if (w === sn) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, w).catch(f), o((v) => v.filter((S) => S.id !== w)), s((v) => (v == null ? void 0 : v.id) === w ? null : v));
  }, [e]), h = N((w) => {
    l(w), s({ id: sn, editing: !0 });
  }, []), b = N(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: g, save: y, remove: p, startDraft: h, close: b };
}
function Yh(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Zh(e, t, n) {
  var o;
  const r = ki(e);
  if (r) {
    const a = r.pane === "source" ? "source" : "translated", s = ((o = r.item_ids) == null ? void 0 : o[0]) ?? null;
    return {
      page: r.page,
      pane: a,
      ...r.translation_version ? { translationVersion: r.translation_version } : {},
      itemId: s,
      point: t(s, a, r.page),
      selectedText: r.selected_text || ""
    };
  }
  return e.page ? { page: e.page, pane: n, itemId: null, point: null, selectedText: "" } : null;
}
function Qh({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(Or, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function ep({ saved: e, onShow: t, onDone: n }) {
  return $(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ m(Or, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ R("span", { children: [
========
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ M(Se, { children: [
    /* @__PURE__ */ m(Cr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ M("span", { children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(V, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ R("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
function tp({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ m("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ R(V, { className: "reader-notes-row", "data-reader-peek": "", onClick: () => t(n), title: fn(n.body, 120), children: [
    /* @__PURE__ */ m("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ m("span", { className: "reader-notes-title", children: fn(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ m("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let Mn = null;
function np() {
  return Mn || (Mn = import("marked").catch((e) => {
    throw Mn = null, e;
  })), Mn;
}
function rp(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function op(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, rp(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const ap = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function sp(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(ap, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function ip({ body: e, onCite: t }) {
  const n = _(null);
  return $(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await np(), { text: s, slots: i } = Ps(sp(e), { bareLatex: !0 }), l = String(a.parse(s, { async: !1 })), c = i.length ? await Is(l, i) : l;
        o && op(r, c, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e]), /* @__PURE__ */ m(
    "div",
    {
      ref: n,
      className: "reader-note-body",
      "data-cites": t ? "true" : void 0,
      onClick: (r) => {
        var a, s, i;
        const o = (i = (s = (a = r.target).closest) == null ? void 0 : s.call(a, "sup.reader-note-cite")) == null ? void 0 : i.getAttribute("data-ref");
        o && t && t(o);
      }
    }
  );
}
function lp({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? sn, [i, l] = x((e == null ? void 0 : e.body) ?? ""), [c, u] = x(!1), [d, f] = x(!1);
  $(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const g = async (y) => {
    u(!0);
    try {
      await y();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ R(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${fn(e.body)}` : "记一笔",
      onPointerDown: (y) => y.stopPropagation(),
      onKeyDown: (y) => {
        y.key === "Escape" && (y.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ R("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ m(gs, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(V, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(ot, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ R("form", { className: "reader-note-edit", onSubmit: (y) => {
          y.preventDefault(), i.trim() && g(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ m(
            Es,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (y) => l(y.target.value),
              onKeyDown: (y) => {
                y.key === "Enter" && (y.metaKey || y.ctrlKey) && (y.preventDefault(), i.trim() && g(() => r.save(s, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ R("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ m(V, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(V, { type: "submit", variant: "primary", size: "sm", pending: c, disabled: !i.trim(), children: "存" })
          ] })
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        ] }) : e ? /* @__PURE__ */ R(we, { children: [
          /* @__PURE__ */ m(ip, { body: e.body, onCite: a }),
          /* @__PURE__ */ R("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(Ul, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            d ? /* @__PURE__ */ R(we, { children: [
              /* @__PURE__ */ m("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ m(V, { variant: "ghost", size: "sm", onClick: () => f(!1), children: "不删" }),
              /* @__PURE__ */ m(V, { variant: "danger", size: "sm", pending: c, onClick: () => void g(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ R(we, { children: [
              /* @__PURE__ */ m(V, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => f(!0), children: /* @__PURE__ */ m(ys, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ m(V, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(jl, { size: 13, "aria-hidden": !0 }) })
========
        ] }) : e ? /* @__PURE__ */ M(Se, { children: [
          /* @__PURE__ */ m(np, { body: e.body, onCite: a }),
          /* @__PURE__ */ M("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ M(q, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(Ol, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            d ? /* @__PURE__ */ M(Se, { children: [
              /* @__PURE__ */ m("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ m(q, { variant: "ghost", size: "sm", onClick: () => f(!1), children: "不删" }),
              /* @__PURE__ */ m(q, { variant: "danger", size: "sm", pending: c, onClick: () => void g(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ M(Se, { children: [
              /* @__PURE__ */ m(q, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => f(!0), children: /* @__PURE__ */ m(cs, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ m(q, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(zl, { size: 13, "aria-hidden": !0 }) })
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function cp({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = e.notes.filter((d) => d.anchor.page === t), l = e.draft && e.draft.page === t ? e.draft : null;
  if (!i.length && !l) return null;
  const c = (d) => {
    var f;
    return Math.round((((f = d.point) == null ? void 0 : f.y) ?? 0.04) * n);
  }, u = [
    ...i.map((d) => ({ note: d, anchor: d.anchor, id: d.id })),
    ...l ? [{ note: null, anchor: l, id: sn }] : []
  ];
  return /* @__PURE__ */ m("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: u.map(({ note: d, anchor: f, id: g }) => {
    var p, h;
    const y = ((p = e.open) == null ? void 0 : p.id) === g;
    return /* @__PURE__ */ R("div", { className: "reader-note-pin-slot", style: { top: c(f) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ m(
        V,
        {
          className: "reader-note-pin",
          "data-draft": d ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": d ? `笔记：${fn(d.body)}` : "正在记的这一笔",
          title: d ? fn(d.body, 80) : "正在记的这一笔",
          onPointerDown: (b) => b.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: g, editing: !d }),
          children: /* @__PURE__ */ m(gs, { size: 12, "aria-hidden": !0 })
        }
      ),
      y && (s || !a || a === f.pane) ? /* @__PURE__ */ m(lp, { note: d, anchor: f, editing: ((h = e.open) == null ? void 0 : h.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, g);
  }) });
}
function up([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Ti(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => up(o, t));
}
function dp(e, t, n = 0.06) {
  var y, p;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((h) => h[3] - h[1]).sort((h, b) => h - b), s = (p = e.sentenceBoxes) != null && p.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((h) => h[1])) - s * 2, l = Math.max(...r.map((h) => h[3])) + s * 2;
  o && (i = Math.max(i, o[1]), l = Math.min(l, o[3]));
  const c = Math.min(...r.map((h) => h[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((h) => h[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, l /= t.height, l - i < n) {
    const h = (n - (l - i)) / 2;
    i = Math.max(0, i - h), l = Math.min(1, l + h);
  }
  const d = 0.015, f = Math.max(0, c / t.width - d), g = Math.max(0, i - d);
  return { left: f, top: g, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, l + d) - g };
}
function fp(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const mp = 4200, hp = 314, pp = 1.1;
function gp(e) {
  return {
    ref: e.ref,
    found: e.found,
    page: e.page,
    sentences: e.sentences,
    sentenceCount: e.sentenceCount,
    sourceText: e.sourceText,
    sourceRange: e.sourceRange ?? null,
    translatedText: e.translatedText,
    translatedRange: e.translatedRange ?? null
  };
}
function yp({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = x(null);
  $(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? dp(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(hp, Math.round(a.width * r.width * pp));
  return /* @__PURE__ */ R("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ m(wn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Ti(t, r).map((i, l) => /* @__PURE__ */ m("span", { className: "reader-cite-preview-box", style: fp(i, a) }, l))
  ] });
}
function bp({ flash: e, page: t, width: n, height: r }) {
  const o = _(null), a = !!(e && e.page === t);
  return $(() => {
    var l;
    if (!a) return;
    const s = (l = o.current) == null ? void 0 : l.querySelector("span"), i = setTimeout(() => {
      var c;
      return (c = s == null ? void 0 : s.scrollIntoView) == null ? void 0 : c.call(s, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(i);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ m("div", { ref: o, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((s, i) => /* @__PURE__ */ m("span", { style: { left: s.left * n, top: s.top * r, width: s.width * n, height: s.height * r } }, i)) }, e.serial);
}
function vp({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a }) {
  const s = _(/* @__PURE__ */ new Map()), [i, l] = x(null), c = (e == null ? void 0 : e.citations) ?? null, u = _(/* @__PURE__ */ new Map()), d = _(() => null);
  d.current = (h) => {
    var w, v;
    const b = h.itemId ? n.find((S) => S.itemId === h.itemId) : null;
    return ((w = dt(b, r, "source")) == null ? void 0 : w.pageSize) ?? ((v = r == null ? void 0 : r.source) == null ? void 0 : v.pages.find((S) => S.page === h.page)) ?? null;
  };
  const f = N(async (h) => {
    const b = d.current(h);
    if (b || !h.page || !a) return b;
    const w = h.page;
    return u.current.has(w) || u.current.set(w, a.getPage(w).then((v) => v.getViewport({ scale: 1 }), () => null)), u.current.get(w);
  }, [a]);
  $(() => {
    if (!i) return;
    const h = setTimeout(() => l(null), mp);
    return () => clearTimeout(h);
  }, [i]), $(() => {
    s.current.clear(), u.current.clear();
  }, [t, a]);
  const g = N((h) => {
    if (!h.found || !h.page) return;
    o(h.page, "source", "出处");
    const b = h.page;
    f(h).then((w) => l({ page: b, boxes: Ti(h, w), serial: Date.now() }));
  }, [o, f]), y = N(async (h) => {
    let b = s.current.get(h);
    !b && c && t && ([b] = await c(t, [h]).catch(() => []), b && s.current.set(h, b)), b && g(b);
  }, [c, t, g]);
  return { citations: K(() => c && t ? {
    resolve: async (h) => {
      const b = await c(t, h);
      for (const w of b) s.current.set(w.ref, w);
      return b.map(gp);
    },
    open: (h) => {
      const b = s.current.get(h.ref);
      b && g(b);
    },
    preview: a ? (h) => {
      const b = s.current.get(h.ref);
      return b != null && b.page ? /* @__PURE__ */ m(yp, { pdf: a, citation: b, sizeOf: f }) : null;
    } : void 0
  } : void 0, [c, t, g, a, f]), flash: i, openRef: c && t ? y : null };
}
const wp = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ca = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Sp(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(wp, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => kp(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function kp(e) {
  let t = "";
  for (const n of e) {
    const r = n.replace(/[ \t ]+/g, " ").trim();
    if (!r) continue;
    if (!t) {
      t = r;
      continue;
    }
    if (new RegExp("\\p{L}-$", "u").test(t) && new RegExp("^\\p{Ll}", "u").test(r)) {
      t = t.slice(0, -1) + r;
      continue;
    }
    if (new RegExp("\\p{L}-$", "u").test(t) && /^[\p{Lu}\p{N}]/u.test(r)) {
      t += r;
      continue;
    }
    const o = t.slice(-1), a = r.charAt(0);
    t += ca.test(o) || ca.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Tp = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function ua(e) {
  return Tp.test(e);
}
function Ep(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Pp(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (ua(l.text) || Ep(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) ua(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Ip(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? da(s) : null;
    i && Mp(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = da(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function da(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Mp(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const wr = ".textLayer, .reader-layout-page, .reader-html-page", Rn = ".reader-layout-page", fa = "svg.reader-layout-math";
function Sr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Rp(e) {
  var t, n;
  return ((t = Sr(e.startContainer)) == null ? void 0 : t.closest(wr)) ?? ((n = Sr(e.endContainer)) == null ? void 0 : n.closest(wr)) ?? null;
}
const xp = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Np = /^[\p{Script=Latin}\p{N}(\[$]/u;
function _p(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${fa}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, g;
    if (c.matches(fa))
      u = `$${c.getAttribute("data-tex") || ""}$`, g = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const p = c.textContent || "", h = c.firstChild;
      let b = 0, w = p.length;
      h && h === e.startContainer && (b = e.startOffset), h && h === e.endContainer && (w = e.endOffset), u = p.slice(b, w), g = c.getAttribute("y");
      let v = 0;
      try {
        v = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const y = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && y !== o) n += `

`;
    else if (r !== null && g !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const p = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > p * 0.2 && xp.test(n) && Np.test(u) && (n += " ");
    }
    n += u, r = g, o = y, a = f;
  }
  return n;
}
function Ap(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Sr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Rn)) ?? (n != null && n.querySelector(Rn) ? n : null);
  if (r) {
    const o = r.matches(Rn) ? [r] : [...r.querySelectorAll(Rn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => _p(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ei(e) {
  return Sp(Ap(e));
}
const Lp = 4e3;
function Cp(e, t, n) {
  if (e.length) {
    const o = of(e, n), a = o ? ri(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ma(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Me}]`)) ?? null;
  return r ? { text: Ei(e).slice(0, Lp), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
========
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ie}]`)) ?? null;
  return r ? { text: gi(e).slice(0, Mp), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
}
function $p(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = dt(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = mt(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function Dp({
  pageElement: e,
  clientX: t,
  clientY: n,
  itemId: r,
  selection: o,
  regions: a,
  bookmarks: s,
  metadata: i = null
}) {
  if (!e) return null;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const l = Number(e.getAttribute(Me)) || 0;
========
  const l = Number(e.getAttribute(Ie)) || 0;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  if (l < 1) return null;
  const c = e.getAttribute(Pe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, g = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? $p(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (g == null ? void 0 : g.itemId) ?? null,
    selection: o,
    sourceText: `${(g == null ? void 0 : g.source.text) || (g == null ? void 0 : g.markdown) || ""}`.trim(),
    translatedText: `${(g == null ? void 0 : g.translatedBlockText) || (g == null ? void 0 : g.translated.text) || ""}`.trim(),
    section: Cp(s, a, (g == null ? void 0 : g.source.page) ?? l),
    point: d
  };
}
const Op = 50, kr = 1, Fp = 200;
function zp(e, t) {
  const n = [];
  for (let r = 1; r <= t; r += 1) {
    const o = e.find((a) => {
      var s, i;
      return a.found && ((s = a.sentences) == null ? void 0 : s[0]) === r && ((i = a.sentences) == null ? void 0 : i[1]) === r;
    });
    if (!(o != null && o.sourceRange)) return [];
    n.push({ index: r, source: o.sourceRange, translated: o.translatedRange ?? null, boxes: o.sentenceBoxes ?? [] });
  }
  return n;
}
function ha(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function pa(e, t, n) {
  const r = (i) => {
    const l = n ? t.slice(t.length - i) : t.slice(0, i);
    return n ? e.lastIndexOf(l) : e.indexOf(l);
  };
  let o = 0, a = t.length;
  for (; o < a; ) {
    const i = Math.floor((o + a + 1) / 2);
    r(i) >= 0 ? o = i : a = i - 1;
  }
  const s = o ? r(o) : -1;
  return { start: s, end: s + o, length: o };
}
const Bp = 8;
function ga(e, t) {
  const n = ha(e), r = ha(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = pa(n.chars, r, !1), s = pa(n.chars, r, !0), i = Math.min(Bp, r.length), l = a.length >= i, c = s.length >= i;
  return l && c && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : l ? [n.at[a.start], e.length] : c ? [0, n.at[s.end - 1] + 1] : null;
}
function ya(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Hp(e, t, n, r, o, a = 0) {
  var c;
  if (!e.length) return null;
  if (n === "translated" && a > 0 && e.every((u) => u.translated)) {
    const u = Math.min(a - 1, Math.max(0, Math.floor(o * a)));
    return ((c = e.find((d) => d.translated[1] > u)) == null ? void 0 : c.index) ?? e[e.length - 1].index;
  }
  if (!t || !e.some((u) => u.boxes.length)) return null;
  const s = t[0] + r * (t[2] - t[0]), i = t[1] + o * (t[3] - t[1]);
  let l = null;
  for (const u of e)
    for (const [d, f, g, y] of u.boxes) {
      const p = i < f ? f - i : i > y ? i - y : 0, h = s < d ? d - s : s > g ? s - g : 0, b = p * 4 + h;
      (!l || b < l.distance) && (l = { index: u.index, distance: b });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function Up(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - kr), a = Math.min(r, n[1] + kr);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], l = e.sourceText.slice(s.source[0], i.source[1]).trim(), c = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: a, count: r } };
}
function jp(e, t, n) {
  if (e.selection) {
    const s = ga(e.sourceText, e.selection);
    if (s) return ya(t, s, "source");
    const i = t.every((l) => l.translated) ? ga(e.translatedText, e.selection) : null;
    return i ? ya(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = Hp(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const Wp = 1200;
function Kp(e, t, n = Wp) {
  return Promise.race([Vp(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Vp(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Fp) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || cs(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + kr || i > Op || s.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (y, p) => `${e.itemId}#${p + 1}`), c = zp(await t(n, l), i);
    if (!c.length) return e;
    const u = s.translatedText === e.translatedText ? c : c.map((y) => ({ ...y, translated: null })), d = dt(a, o, e.pane), f = d ? mt(d, 1, 1) : null, g = jp(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return g ? Up(e, u, g) : e;
  } catch {
    return e;
  }
}
function qp(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    const o = r.closest(`[${Me}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Me)) || 0, i = (o.closest(`[${Pe}]`) ?? o).getAttribute(Pe) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
========
    const o = r.closest(`[${Ie}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ie)) || 0, i = (o.closest(`[${Ee}]`) ?? o).getAttribute(Ee) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function Jp({ onDone: e, onCancel: t }) {
  const [n, r] = x(null), o = _(null), a = _(null);
  $(() => {
    const l = (c) => {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const s = (l, c) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return qp(l, c);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ R(
    "div",
    {
      ref: a,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (l) => {
        l.preventDefault(), t();
      },
      onPointerDown: (l) => {
        var u, d;
        if (l.button !== 0) return;
        const c = s(l.clientX, l.clientY);
        c && (o.current = c, (d = (u = l.currentTarget).setPointerCapture) == null || d.call(u, l.pointerId), r({ from: { x: l.clientX, y: l.clientY }, to: { x: l.clientX, y: l.clientY } }));
      },
      onPointerMove: (l) => {
        n && r({ from: n.from, to: { x: l.clientX, y: l.clientY } });
      },
      onPointerUp: (l) => {
        const c = o.current, u = n == null ? void 0 : n.from;
        if (o.current = null, r(null), !c || !u) return;
        const d = wm(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ m("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ m("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Xp = 50, Pi = 2, ar = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Gp() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ba(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Yp({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = x(!1), [i, l] = x(ar), [c, u] = x(!1), [d, f] = x(""), [g, y] = x("idle"), [p, h] = x(null), [b, w] = x([]), v = N((F) => {
    h(F), w([]);
  }, []), S = N((F) => w((X) => [...X, F].slice(-Pi)), []), [k, P] = x(() => /* @__PURE__ */ new Map()), I = _(/* @__PURE__ */ new Set()), L = _(/* @__PURE__ */ new Map()), A = (F) => {
    if (!F) return null;
    const X = L.current.get(F);
    return X || (O.current.records.some((q) => q.message_id === F) ? F : null);
  }, O = _(i);
  O.current = i;
  const E = _(t);
  E.current = t;
  const T = _(0), M = N(async (F, X, q, he = []) => {
    if (!r) return;
    const ae = await r.messages(F.conversation_id, { limit: Xp, ...q ? { beforeSeq: q } : {} }), Y = [...ae.messages, ...he];
    T.current += 1;
    const Se = {
      conversation: F,
      main: X ?? F,
      records: Y,
      compactions: ae.compactions || [],
      hasMore: ae.has_more,
      key: `${F.conversation_id}:${T.current}`,
      initial: Wh(Y, ae.compactions || [], E.current.documentId)
    };
    O.current = Se, l(Se);
  }, [r]), D = N(async () => {
    s(!0);
    const F = O.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) === "main" && F.status !== "archived")) {
      u(!0), f("");
      try {
        const X = await r.main(E.current.documentId || void 0);
        await M(X, X);
      } catch (X) {
        f(X instanceof Error ? X.message : String(X));
========
function Dp({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = x(!1), [i, l] = x(rr), [c, u] = x(!1), [d, f] = x(""), [g, y] = x("idle"), [p, h] = x(null), [b, w] = x(0), [v, S] = x([]), k = N((F) => {
    h(F), S([]);
  }, []), P = N((F) => S((J) => [...J, F].slice(-yi)), []), [I, L] = x(() => /* @__PURE__ */ new Map()), A = _(/* @__PURE__ */ new Set()), O = _(/* @__PURE__ */ new Map()), E = (F) => {
    if (!F) return null;
    const J = O.current.get(F);
    return J || (T.current.records.some((G) => G.message_id === F) ? F : null);
  }, T = _(i);
  T.current = i;
  const R = _(t);
  R.current = t;
  const D = _(0), z = N(async (F, J, G, se = []) => {
    if (!r) return;
    const de = await r.messages(F.conversation_id, { limit: Cp, ...G ? { beforeSeq: G } : {} }), ie = [...de.messages, ...se];
    D.current += 1;
    const ee = {
      conversation: F,
      main: J ?? F,
      records: ie,
      compactions: de.compactions || [],
      hasMore: de.has_more,
      key: `${F.conversation_id}:${D.current}`,
      initial: Fh(ie, de.compactions || [], R.current.documentId)
    };
    T.current = ee, l(ee);
  }, [r]), W = N(async () => {
    s(!0);
    const F = T.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) === "main" && F.status !== "archived")) {
      u(!0), f("");
      try {
        const J = await r.main(R.current.documentId || void 0);
        await z(J, J);
      } catch (J) {
        f(J instanceof Error ? J.message : String(J));
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      } finally {
        u(!1);
      }
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }, [r, M]), z = N((F) => {
    v(F), D();
  }, [D]), j = _(t.documentId);
  $(() => {
    j.current !== t.documentId && (j.current = t.documentId, O.current = ar, l(ar), v(null), P(/* @__PURE__ */ new Map()), L.current.clear(), a && D());
  }, [t.documentId, a, D]);
  const W = N(async () => {
    const F = O.current, X = F.records[0];
    if (!(!F.conversation || !X || !F.hasMore)) {
      u(!0);
      try {
        await M(F.conversation, F.main, X.seq, F.records);
========
  }, [r, z]), V = N((F) => {
    k(F), W();
  }, [W]), te = _(t.documentId);
  $(() => {
    te.current !== t.documentId && (te.current = t.documentId, T.current = rr, l(rr), k(null), L(/* @__PURE__ */ new Map()), O.current.clear(), a && W());
  }, [t.documentId, a, W]);
  const ae = N(async () => {
    const F = T.current, J = F.records[0];
    if (!(!F.conversation || !J || !F.hasMore)) {
      u(!0);
      try {
        await z(F.conversation, F.main, J.seq, F.records);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      } finally {
        u(!1);
      }
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }, [M]), te = N(async (F) => {
    const X = () => O.current.records.some((q) => q.message_id === F);
    for (let q = 0; q < 20 && !X() && O.current.hasMore; q += 1) await W();
    for (const [q, he] of L.current) if (he === F) return q;
    return X() ? F : null;
  }, [W]), se = N(async (F) => {
    const q = O.current.conversation;
    if (!r || !q) return;
    for (const Q of F.memoryIds) I.current.add(Q);
    let he = F.memoryIds;
    if (!he.length && o && F.startedAt) {
      const Q = qh(
        await o.list({ source_conversation_id: q.conversation_id, created_after: Vh(F.startedAt) }).catch(() => []),
        I.current
      );
      for (const ve of Q) I.current.add(ve.id);
      he = Q.map((ve) => ve.id);
      const ye = F.answerId;
      Q.length && ye && P((ve) => new Map(ve).set(ye, Q));
    }
    const ae = Kh({ ...F, memoryIds: he }, E.current.documentId, Gp(), A(F.editedFrom));
    let Y;
    try {
      Y = await r.append(q.conversation_id, ae);
    } catch (Q) {
      if (q.kind !== "side" || !/ask_conversation_not_open/.test(ba(Q))) throw Q;
      await r.reopen(q.conversation_id), Y = await r.append(q.conversation_id, ae);
    }
    const [Se, xe] = Y.messages;
    F.questionId && Se && L.current.set(F.questionId, Se.message_id), F.answerId && xe && L.current.set(F.answerId, xe.message_id), l((Q) => {
      var ye;
      return ((ye = Q.conversation) == null ? void 0 : ye.conversation_id) === q.conversation_id ? { ...Q, conversation: Y.conversation, records: [...Q.records, ...Y.messages] } : Q;
    }), n == null || n(Y.messages), Y.compaction_due && q.kind === "main" && r.compact(q.conversation_id).catch(() => {
    });
  }, [r, o, n]), re = N(async (F) => {
    const X = O.current.conversation, q = A(F);
    if (!r || !X || !q) return null;
    try {
      await r.supersede(X.conversation_id, q);
    } catch (Y) {
      if (!/ask_message_superseded/.test(ba(Y))) throw Y;
    }
    const he = O.current.records.find((Y) => Y.message_id === q), ae = O.current.records.findIndex((Y) => Y.message_id === q);
    return l((Y) => ({ ...Y, records: Y.records.map((Se, xe) => xe >= ae && ae >= 0 && !Se.superseded_at ? { ...Se, superseded_at: "now" } : Se) })), (he == null ? void 0 : he.selection) ?? null;
  }, [r]), le = N((F) => {
    se(F).catch((X) => f(`这一轮没存上：${X instanceof Error ? X.message : String(X)}`));
  }, [se]), oe = N(async (F) => {
    var he;
    const X = O.current, q = X.main;
    if (!(!r || !q || ((he = X.conversation) == null ? void 0 : he.kind) !== "main")) {
      f("");
      try {
        const ae = Jh(X.records, F), Y = await r.fork({
          parent_id: q.conversation_id,
          ...ae ? { forked_from_message_id: ae } : {},
          title: Xh(F.text),
          ...E.current.documentId ? { document_id: E.current.documentId } : {}
        });
        await M(Y, q);
      } catch (ae) {
        f(`开不了副对话：${ae instanceof Error ? ae.message : String(ae)}`);
      }
    }
  }, [r, M]), ke = N(async (F) => {
    const X = O.current.main;
    if (r)
      try {
        await M(await r.get(F), X);
      } catch (q) {
        f(`打不开副对话：${q instanceof Error ? q.message : String(q)}`);
      }
  }, [r, M]), fe = N(async () => {
    const F = O.current.main;
    F && await M(F, F).catch(() => {
    });
  }, [M]), de = N(async () => {
    const F = O.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) !== "side")) {
      y("busy");
      try {
        await r.close(F.conversation_id), y("idle"), await fe();
========
  }, [z]), ne = N(async (F) => {
    const J = () => T.current.records.some((G) => G.message_id === F);
    for (let G = 0; G < 20 && !J() && T.current.hasMore; G += 1) await ae();
    for (const [G, se] of O.current) if (se === F) return G;
    return J() ? F : null;
  }, [ae]), ge = N(async (F) => {
    const G = T.current.conversation;
    if (!r || !G) return;
    for (const le of F.memoryIds) A.current.add(le);
    let se = F.memoryIds;
    if (!se.length && o && F.startedAt) {
      const le = Uh(
        await o.list({ source_conversation_id: G.conversation_id, created_after: Hh(F.startedAt) }).catch(() => []),
        A.current
      );
      for (const Q of le) A.current.add(Q.id);
      se = le.map((Q) => Q.id);
      const B = F.answerId;
      le.length && B && L((Q) => new Map(Q).set(B, le));
    }
    const de = Bh({ ...F, memoryIds: se }, R.current.documentId, $p(), E(F.editedFrom));
    let ie;
    try {
      ie = await r.append(G.conversation_id, de);
    } catch (le) {
      if (G.kind !== "side" || !/ask_conversation_not_open/.test(da(le))) throw le;
      await r.reopen(G.conversation_id), ie = await r.append(G.conversation_id, de);
    }
    const [ee, be] = ie.messages;
    F.questionId && ee && O.current.set(F.questionId, ee.message_id), F.answerId && be && O.current.set(F.answerId, be.message_id), l((le) => {
      var B;
      return ((B = le.conversation) == null ? void 0 : B.conversation_id) === G.conversation_id ? { ...le, conversation: ie.conversation, records: [...le.records, ...ie.messages] } : le;
    }), n == null || n(ie.messages), ie.compaction_due && G.kind === "main" && r.compact(G.conversation_id).then(() => w((le) => le + 1), () => {
    });
  }, [r, o, n]), re = N(async (F) => {
    const J = T.current.conversation, G = E(F);
    if (!r || !J || !G) return null;
    try {
      await r.supersede(J.conversation_id, G);
    } catch (ie) {
      if (!/ask_message_superseded/.test(da(ie))) throw ie;
    }
    const se = T.current.records.find((ie) => ie.message_id === G), de = T.current.records.findIndex((ie) => ie.message_id === G);
    return l((ie) => ({ ...ie, records: ie.records.map((ee, be) => be >= de && de >= 0 && !ee.superseded_at ? { ...ee, superseded_at: "now" } : ee) })), (se == null ? void 0 : se.selection) ?? null;
  }, [r]), we = N((F) => {
    ge(F).catch((J) => f(`这一轮没存上：${J instanceof Error ? J.message : String(J)}`));
  }, [ge]), he = N(async (F) => {
    var se;
    const J = T.current, G = J.main;
    if (!(!r || !G || ((se = J.conversation) == null ? void 0 : se.kind) !== "main")) {
      f("");
      try {
        const de = jh(J.records, F), ie = await r.fork({
          parent_id: G.conversation_id,
          ...de ? { forked_from_message_id: de } : {},
          title: Wh(F.text),
          ...R.current.documentId ? { document_id: R.current.documentId } : {}
        });
        await z(ie, G);
      } catch (de) {
        f(`开不了副对话：${de instanceof Error ? de.message : String(de)}`);
      }
    }
  }, [r, z]), ye = N(async (F) => {
    const J = T.current.main;
    if (r)
      try {
        await z(await r.get(F), J);
      } catch (G) {
        f(`打不开副对话：${G instanceof Error ? G.message : String(G)}`);
      }
  }, [r, z]), pe = N(async () => {
    const F = T.current.main;
    F && await z(F, F).catch(() => {
    });
  }, [z]), Me = N(async () => {
    const F = T.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) !== "side")) {
      y("busy");
      try {
        await r.close(F.conversation_id), y("idle"), await pe();
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      } catch {
        y("failed");
      }
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }, [r, fe]), me = N(async () => r != null && r.archived ? r.archived(E.current.documentId) : [], [r]), _e = N(async (F) => {
    f(""), v(null);
    try {
      await M(F, O.current.main);
    } catch (X) {
      f(`打不开这个对话：${X instanceof Error ? X.message : String(X)}`);
    }
  }, [M, v]), ie = N(async () => {
    const F = O.current.main;
    if (!r || !F) return;
    await r.archive(F.conversation_id);
    const X = await r.main(E.current.documentId || void 0);
    await M(X, X);
  }, [r, M]);
========
  }, [r, pe]), ce = N(async () => r != null && r.archived ? r.archived(R.current.documentId) : [], [r]), ue = N(async (F) => {
    f(""), k(null);
    try {
      await z(F, T.current.main);
    } catch (J) {
      f(`打不开这个对话：${J instanceof Error ? J.message : String(J)}`);
    }
  }, [z, k]), Pe = N(async () => {
    const F = T.current.main;
    if (!r || !F) return;
    await r.archive(F.conversation_id);
    const J = await r.main(R.current.documentId || void 0);
    await z(J, J);
  }, [r, z]);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: p,
    compacted: b,
    setPending: k,
    extras: v,
    addExtra: P,
    closingSide: g,
    notices: I,
    persistent: !!r,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    openMain: D,
    ask: z,
    close: N(() => s(!1), []),
    loadEarlier: W,
    locate: te,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: A,
    onTurn: le,
    rewrite: re,
    fork: oe,
    openSide: ke,
    backToMain: fe,
    closeSide: de,
    archiveMain: ie,
    listArchived: me,
    viewArchived: _e,
========
    openMain: W,
    ask: V,
    close: N(() => s(!1), []),
    loadEarlier: ae,
    locate: ne,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: E,
    onTurn: we,
    rewrite: re,
    fork: he,
    openSide: ye,
    backToMain: pe,
    closeSide: Me,
    archiveMain: Pe,
    listArchived: ce,
    viewArchived: ue,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function va(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Bh({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Zp({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = x([]), s = _(0), i = _(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  $(() => {
    var g, y;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (p) => {
      !d && p.length && a((h) => [...h, ...p]);
    };
    return (g = e.threads) == null || g.list(t).then(
      (p) => f(p.map((h) => ({ key: l(), anchor: h.anchor, threadId: h.threadId, title: h.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (p) => f(p.map((h) => va(h, l(), i.current)).filter((h) => !!h)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = N((d) => {
    const f = d.filter((g) => !g.document_id || g.document_id === t).map((g) => va(g, l(), i.current)).filter((g) => !!g);
    f.length && a((g) => [...g.filter((y) => !f.some((p) => p.messageId === y.messageId)), ...f]);
  }, [t]), u = N((d) => a((f) => f.filter((g) => g.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
const Qp = ss(() => import("./ReaderAskPanel-DUhyCC8K.js"));
function eg({
========
const zp = Qa(() => import("./ReaderAskPanel-DHXo00c4.js"));
========
const zp = Qa(() => import("./ReaderAskPanel-B8735t6G.js"));
>>>>>>>> feat/ask-opencode-default:frontend/packages/reader/dist/ReaderApp-BffbMb01.js
function Fp({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  port: e,
  documentId: t,
  jobId: n,
  versionId: r,
  regions: o,
  metadata: a,
  bookmarks: s,
  hoveredItemId: i,
  resetKey: l,
  goToPage: c,
  pageCount: u,
  editBlock: d,
  jumpToBlock: f,
  pdfDocuments: g,
  loadTranslatedPdf: y,
  currentPage: p,
  visibleMode: h,
  activePanel: b = null,
  panelHost: w = null
}) {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const v = K(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = N((C, B, J) => {
    const ge = C ? o.find((Lt) => Lt.itemId === C) : null, Ie = ge ? dt(ge, a, B) : null, Qe = Ie && Ie.box.page === J ? mt(Ie, 1, 1) : null;
    return Qe ? { x: Qe.left, y: Qe.top } : null;
  }, [o, a]), k = Zp({ port: e, documentId: t, resetKey: l, pointOf: S }), P = Yp({ port: e, book: v, onAppended: k.addRecords }), I = Gh({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), L = vp({ port: e, jobId: n, regions: o, metadata: a, goToPage: c, pdf: g.source }), [A, O] = x(null), [E, T] = x(null), M = N(
    (C, B, J, ge) => Dp({
      pageElement: (C == null ? void 0 : C.closest(`[${Me}]`)) ?? null,
      clientX: B,
      clientY: J,
      itemId: i(),
      selection: ge,
========
  const v = K(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = N((C, U, j) => {
    const X = C ? o.find((vt) => vt.itemId === C) : null, oe = X ? gt(X, a, U) : null, Ye = oe && oe.box.page === j ? bt(oe, 1, 1) : null;
    return Ye ? { x: Ye.left, y: Ye.top } : null;
  }, [o, a]), k = Op({ port: e, documentId: t, resetKey: l, pointOf: S }), P = Dp({ port: e, book: v, onAppended: k.addRecords }), I = Kh({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), L = hp({ port: e, jobId: n, regions: o, metadata: a, goToPage: c, pdf: g.source }), [A, O] = x(null), [E, T] = x(null), R = N(
    (C, U, j, X) => _p({
      pageElement: (C == null ? void 0 : C.closest(`[${Ie}]`)) ?? null,
      clientX: U,
      clientY: j,
      itemId: i(),
      selection: X,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), D = N(() => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    var B;
    const C = ma(((B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) ?? null);
    return !C.text || !C.element || !C.rect ? null : M(C.element, C.rect.left + C.rect.width / 2, C.rect.top + C.rect.height / 2, C.text);
  }, [M]), [z, j] = x(null), [W, te] = x(null), se = _({ visible: P.visible, pending: P.pending, legacy: E });
  se.current = { visible: P.visible, pending: P.pending, legacy: E };
  const re = _(0), le = N((C) => {
    const B = ++re.current;
    Kp(C, { citations: e == null ? void 0 : e.citations, jobId: n, regions: o, metadata: a }).then((J) => {
      B === re.current && oe(J);
    });
  }, [e, n, o, a, P.ask]), oe = (C) => {
    const { visible: B, pending: J, legacy: ge } = se.current;
    if (B && !ge && J && !tg(J, C)) {
      j(C);
========
    var U;
    const C = ua(((U = globalThis.getSelection) == null ? void 0 : U.call(globalThis)) ?? null);
    return !C.text || !C.element || !C.rect ? null : R(C.element, C.rect.left + C.rect.width / 2, C.rect.top + C.rect.height / 2, C.text);
  }, [R]), [z, W] = x(null), [V, te] = x(null), ae = _({ visible: P.visible, pending: P.pending, legacy: E });
  ae.current = { visible: P.visible, pending: P.pending, legacy: E };
  const ne = N((C) => {
    const { visible: U, pending: j, legacy: X } = ae.current;
    if (U && !X && j && !Bp(j, C)) {
      W(C);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      return;
    }
    j(null), T(null), P.ask(C);
  };
  $(() => {
    (!P.pending || !P.visible) && j(null);
  }, [P.pending, P.visible]);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const ke = K(() => z ? {
    label: ng(z),
    replace: () => {
      j(null), P.setPending(z);
========
  const ge = K(() => z ? {
    label: Hp(z),
    replace: () => {
      W(null), P.setPending(z);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    },
    ...P.extras.length < Pi ? {
      add: () => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        j(null), P.addExtra(z);
      }
    } : {},
    dismiss: () => j(null)
  } : null, [z, P.extras.length, P.setPending, P.addExtra]);
  $(() => {
    if (!e) return;
    const C = (B) => {
      var Ie;
      if (B.key !== "?" || B.metaKey || B.ctrlKey || B.altKey || B.defaultPrevented) return;
      const J = B.target;
      if ((Ie = J == null ? void 0 : J.closest) != null && Ie.call(J, "input, textarea, select, [contenteditable='true']")) return;
      const ge = D();
      ge && (B.preventDefault(), B.stopImmediatePropagation(), le(ge));
    };
    return window.addEventListener("keydown", C, !0), () => window.removeEventListener("keydown", C, !0);
  }, [e, D, le]);
  const fe = _(g);
  fe.current = g;
  const de = _(y);
  de.current = y;
  const me = N(async ({ page: C, pane: B, region: J, canvas: ge }) => {
    var Lt;
    const Ie = fe.current[B] ?? (B === "translated" ? await ((Lt = de.current) == null ? void 0 : Lt.call(de)) ?? null : null);
    let Qe;
    if (Ie)
      Qe = await Sm(Ie, C, J);
    else {
      const Sn = ge ?? document.querySelector(`[${Pe}="${B}"] [${Me}="${C}"] canvas`);
      if (!Sn) throw new Error(`第 ${C} 页还没画出来，翻到那一页再试`);
      Qe = await km(Sn, J);
    }
    return new File([Qe], Tm(C, J), { type: "image/png" });
  }, []), [_e, ie] = x(null), F = _(P.pending);
  F.current = P.pending;
  const X = K(() => [{
========
        W(null), P.addExtra(z);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [z, P.extras.length, P.setPending, P.addExtra]);
  $(() => {
    if (!e) return;
    const C = (U) => {
      var oe;
      if (U.key !== "?" || U.metaKey || U.ctrlKey || U.altKey || U.defaultPrevented) return;
      const j = U.target;
      if ((oe = j == null ? void 0 : j.closest) != null && oe.call(j, "input, textarea, select, [contenteditable='true']")) return;
      const X = D();
      X && (U.preventDefault(), U.stopImmediatePropagation(), ne(X));
    };
    return window.addEventListener("keydown", C, !0), () => window.removeEventListener("keydown", C, !0);
  }, [e, D, ne]);
  const re = _(g);
  re.current = g;
  const we = _(y);
  we.current = y;
  const he = N(async ({ page: C, pane: U, region: j, canvas: X }) => {
    var vt;
    const oe = re.current[U] ?? (U === "translated" ? await ((vt = we.current) == null ? void 0 : vt.call(we)) ?? null : null);
    let Ye;
    if (oe)
      Ye = await gm(oe, C, j);
    else {
      const Vt = X ?? document.querySelector(`[${Ee}="${U}"] [${Ie}="${C}"] canvas`);
      if (!Vt) throw new Error(`第 ${C} 页还没画出来，翻到那一页再试`);
      Ye = await ym(Vt, j);
    }
    return new File([Ye], bm(C, j), { type: "image/png" });
  }, []), [ye, pe] = x(null), Me = _(P.pending);
  Me.current = P.pending;
  const ce = K(() => [{
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(Wl, { size: 15, "aria-hidden": !0 }),
    run: () => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      const C = F.current, B = (C == null ? void 0 : C.pane) || (h === "translated" ? "translated" : "source");
      return me({ page: (C == null ? void 0 : C.page) || p() || 1, pane: B, region: Vn });
    }
  }], [me, p, h]), [q, he] = x(!1), [ae, Y] = x(""), Se = N(async (C) => {
    he(!1), Y("");
    try {
      const B = await me(C), J = M(C.point.target, C.point.x, C.point.y, "");
      ie((ge) => ({ id: ((ge == null ? void 0 : ge.id) || 0) + 1, files: [B] })), J ? le({ ...J, itemId: null, sourceText: "", translatedText: "" }) : P.openMain();
    } catch (B) {
      Y(B instanceof Error ? B.message : String(B));
    }
  }, [me, M, le]), xe = N(() => he(!1), []), Q = N(() => {
    Y(""), he((C) => !C);
  }, []), ye = N(async (C) => {
    if (C.threadId && (e != null && e.threads) && t) {
      try {
        const B = await e.threads.get(t, C.threadId);
        T({ anchor: B.anchor || C.anchor, messages: B.messages || [], mark: C });
========
      const C = Me.current, U = (C == null ? void 0 : C.pane) || (h === "translated" ? "translated" : "source");
      return he({ page: (C == null ? void 0 : C.page) || p() || 1, pane: U, region: Wn });
    }
  }], [he, p, h]), [ue, Pe] = x(!1), [F, J] = x(""), G = N(async (C) => {
    Pe(!1), J("");
    try {
      const U = await he(C), j = R(C.point.target, C.point.x, C.point.y, "");
      pe((X) => ({ id: ((X == null ? void 0 : X.id) || 0) + 1, files: [U] })), j ? ne({ ...j, itemId: null, sourceText: "", translatedText: "" }) : P.openMain();
    } catch (U) {
      J(U instanceof Error ? U.message : String(U));
    }
  }, [he, R, ne]), se = N(() => Pe(!1), []), de = N(() => {
    J(""), Pe((C) => !C);
  }, []), ie = N(async (C) => {
    if (C.threadId && (e != null && e.threads) && t) {
      try {
        const U = await e.threads.get(t, C.threadId);
        T({ anchor: U.anchor || C.anchor, messages: U.messages || [], mark: C });
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      } catch {
        T({ anchor: C.anchor, messages: [], mark: C });
      }
      return;
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    await ve(C.messageId);
  }, [e, t]), ve = async (C) => {
    T(null), await P.openMain();
    const B = C ? await P.locate(C) : null;
    B && te((J) => ({ id: B, serial: ((J == null ? void 0 : J.serial) || 0) + 1 }));
  }, U = _(ve);
  U.current = ve;
  const ne = N((C) => {
    var B;
    return void U.current((B = C.source) == null ? void 0 : B.messageId);
  }, []), ce = K(() => I.enabled ? Qh({
    anchorOf: (C) => Zh(C, S, h === "translated" ? "translated" : "source"),
    sourceOf: (C) => {
      var ge;
      const B = (ge = P.view.conversation) == null ? void 0 : ge.conversation_id, J = C ? P.storedIdOf(C) : null;
      return B && J ? { conversationId: B, messageId: J } : null;
    },
    save: (C, B, J) => {
      I.create(C, B, J).then(
        (ge) => O((Ie) => ({ note: ge, error: "", serial: ((Ie == null ? void 0 : Ie.serial) || 0) + 1 })),
        (ge) => O((Ie) => ({ note: null, error: ge instanceof Error ? ge.message : String(ge), serial: ((Ie == null ? void 0 : Ie.serial) || 0) + 1 }))
      );
    }
  }) : null, [I.enabled, I.create, S, h, P.view.conversation, P.storedIdOf]), Re = N((C) => {
    c(C.anchor.page, C.anchor.pane, "笔记"), I.setOpen({ id: C.id, editing: !1 }), O(null);
  }, [c, I.setOpen]), Ae = N((C) => {
    var ge;
    if (!e) return [];
    const B = ma(((ge = globalThis.getSelection) == null ? void 0 : ge.call(globalThis)) ?? null), J = M(C.target, C.clientX, C.clientY, B.element ? B.text : "");
    return J ? [{
      key: "ask",
      label: J.selection ? "问这段" : "在这里提问",
      hint: J.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: J.selection ? "提问" : void 0,
      onSelect: () => le(J)
========
    await ee(C.messageId);
  }, [e, t]), ee = async (C) => {
    T(null), await P.openMain();
    const U = C ? await P.locate(C) : null;
    U && te((j) => ({ id: U, serial: ((j == null ? void 0 : j.serial) || 0) + 1 }));
  }, be = _(ee);
  be.current = ee;
  const le = N((C) => {
    var U;
    return void be.current((U = C.source) == null ? void 0 : U.messageId);
  }, []), B = K(() => I.enabled ? Jh({
    anchorOf: (C) => qh(C, S, h === "translated" ? "translated" : "source"),
    sourceOf: (C) => {
      var X;
      const U = (X = P.view.conversation) == null ? void 0 : X.conversation_id, j = C ? P.storedIdOf(C) : null;
      return U && j ? { conversationId: U, messageId: j } : null;
    },
    save: (C, U, j) => {
      I.create(C, U, j).then(
        (X) => O((oe) => ({ note: X, error: "", serial: ((oe == null ? void 0 : oe.serial) || 0) + 1 })),
        (X) => O((oe) => ({ note: null, error: X instanceof Error ? X.message : String(X), serial: ((oe == null ? void 0 : oe.serial) || 0) + 1 }))
      );
    }
  }) : null, [I.enabled, I.create, S, h, P.view.conversation, P.storedIdOf]), Q = N((C) => {
    c(C.anchor.page, C.anchor.pane, "笔记"), I.setOpen({ id: C.id, editing: !1 }), O(null);
  }, [c, I.setOpen]), me = N((C) => {
    var X;
    if (!e) return [];
    const U = ua(((X = globalThis.getSelection) == null ? void 0 : X.call(globalThis)) ?? null), j = R(C.target, C.clientX, C.clientY, U.element ? U.text : "");
    return j ? [{
      key: "ask",
      label: j.selection ? "问这段" : "在这里提问",
      hint: j.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: j.selection ? "提问" : void 0,
      onSelect: () => ne(j)
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        Y(""), he(!0);
========
        J(""), Pe(!0);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      }
    }, ...I.enabled ? [{
      key: "note",
      label: "在这里记一笔",
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      onSelect: () => I.startDraft(Yh(J, r))
    }] : []] : [];
  }, [e, M, le, I.enabled, I.startDraft, r]), $e = E ? {
========
      onSelect: () => I.startDraft(Vh(j, r))
    }] : []] : [];
  }, [e, R, ne, I.enabled, I.startDraft, r]), Re = E ? {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    anchor: E.anchor,
    messages: E.messages,
    onClose: () => T(null),
    onDelete: e != null && e.threads && E.mark.threadId ? () => {
      e.threads.remove(t, E.mark.threadId).catch(() => {
      }), k.removeMark(E.mark.key), T(null);
    } : void 0
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  } : null, Ye = K(() => d ? (C, B) => {
    d(C, B ?? void 0), requestAnimationFrame(() => f(C, "translated"));
  } : null, [d, f]), Be = N((C) => ai(o, C), [o]), [De, Ke] = x(0), Fe = N(({ mode: C, width: B }) => {
    Ke(C === "dock" ? Math.round(B) : 0);
  }, []), Ze = !P.persistent || !!P.view.conversation || !!P.error, [He, Ue] = x(0);
========
  } : null, Ne = K(() => d ? (C, U) => {
    d(C, U ?? void 0), requestAnimationFrame(() => f(C, "translated"));
  } : null, [d, f]), Le = N((C) => Ys(o, C), [o]), [Xe, ze] = x(0), Ce = N(({ mode: C, width: U }) => {
    ze(C === "dock" ? Math.round(U) : 0);
  }, []), Fe = !P.persistent || !!P.view.conversation || !!P.error, [$e, Ge] = x(0);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  $(() => {
    if (!P.visible) return;
    Ue(p());
    let C = 0;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    const B = () => {
      window.clearTimeout(C), C = window.setTimeout(() => Ue(p()), 200);
    };
    return document.addEventListener("scroll", B, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", B, { capture: !0 }), window.clearTimeout(C);
========
    const U = () => {
      window.clearTimeout(C), C = window.setTimeout(() => Ge(p()), 200);
    };
    return document.addEventListener("scroll", U, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", U, { capture: !0 }), window.clearTimeout(C);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    };
  }, [P.visible, p]);
  const je = e && (P.visible && Ze || E) ? /* @__PURE__ */ m(as, { fallback: null, children: /* @__PURE__ */ m(
    Qp,
    {
      port: e,
      jobId: n,
      book: v,
      ask: P,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      legacy: $e,
      onShowSelection: ({ page: C, pane: B }) => c(C, B, "提问"),
========
      legacy: Re,
      onShowSelection: ({ page: C, pane: U }) => c(C, U, "提问"),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      onJumpToPage: (C) => c(C, void 0, "提问"),
      pageCount: u,
      onLayout: Fe,
      dockTaken: b !== null,
      dockHost: w,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      onEditBlock: Ye,
      canEditBlock: Be,
      attachTools: X,
      attachRequest: _e,
      reading: He > 0 ? { page: He, pane: h === "translated" ? "translated" : "source" } : null,
      contextOffer: ke,
      focusMessage: W,
      extraAnswerActions: ce ? [ce] : void 0,
      citations: L.citations
    }
  ) }) : null, H = N(() => O(null), []), Z = q || ae || A ? /* @__PURE__ */ R(we, { children: [
    q ? /* @__PURE__ */ m(Jp, { onDone: (C) => void Se(C), onCancel: xe }) : null,
    ae ? /* @__PURE__ */ R("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => Y(""), children: [
      "截图没成：",
      ae
    ] }) : null,
    /* @__PURE__ */ m(ep, { saved: A, onShow: Re, onDone: H })
  ] }) : null, G = P.visible && Ze || !!E, ee = P.close, pe = N(() => {
    if (G) {
      T(null), ee();
      return;
    }
    P.openMain();
  }, [G, ee, P.openMain]);
  return { marks: k.marks, onMark: ye, menuItems: Ae, panel: je, overlay: Z, cropping: q, toggleCrop: Q, open: P.openMain, toggle: pe, showing: G, reserveRight: G ? De : 0, enabled: !!e, notes: I, showNote: Re, backToConversation: ne, citationFlash: L.flash, openCitation: L.openRef };
========
      onEditBlock: Ne,
      canEditBlock: Le,
      attachTools: ce,
      attachRequest: ye,
      reading: $e > 0 ? { page: $e, pane: h === "translated" ? "translated" : "source" } : null,
      contextOffer: ge,
      focusMessage: V,
      extraAnswerActions: B ? [B] : void 0,
      citations: L.citations
    }
  ) }) : null, je = N(() => O(null), []), Be = ue || F || A ? /* @__PURE__ */ M(Se, { children: [
    ue ? /* @__PURE__ */ m(Lp, { onDone: (C) => void G(C), onCancel: se }) : null,
    F ? /* @__PURE__ */ M("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => J(""), children: [
      "截图没成：",
      F
    ] }) : null,
    /* @__PURE__ */ m(Xh, { saved: A, onShow: Q, onDone: je })
  ] }) : null, H = P.visible && Fe || !!E, Y = P.close, Z = N(() => {
    if (H) {
      T(null), Y();
      return;
    }
    P.openMain();
  }, [H, Y, P.openMain]);
  return { marks: k.marks, onMark: ie, menuItems: me, panel: Ue, overlay: Be, cropping: ue, toggleCrop: de, open: P.openMain, toggle: Z, showing: H, reserveRight: H ? Xe : 0, enabled: !!e, notes: I, showNote: Q, backToConversation: le, citationFlash: L.flash, openCitation: L.openRef };
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
}
function tg(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function ng(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
const rg = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function og() {
  const e = Nt(), t = K(() => {
========
const Up = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function jp() {
  const e = xt(), t = K(() => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    try {
      return at().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = eg({
    port: t,
    documentId: e.documentId,
    jobId: e.jobId,
    versionId: e.versionId,
    regions: e.regions,
    metadata: e.metadata,
    bookmarks: e.bookmarks,
    hoveredItemId: e.hoveredItemId,
    resetKey: e.resetKey,
    goToPage: e.goToPage,
    pageCount: e.pageCount,
    editBlock: e.editBlock,
    jumpToBlock: e.jumpToBlock,
    pdfDocuments: e.pdfDocuments,
    loadTranslatedPdf: e.translatedPane.loadPdf,
    currentPage: e.currentPage,
    visibleMode: e.visibleMode,
    activePanel: e.activePanel,
    panelHost: e.panelHost
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: g, notes: y, showNote: p, backToConversation: h, citationFlash: b, openCitation: w } = n, v = y.enabled, S = K(() => u ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: bs,
      pressed: f,
      onClick: d
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Kl,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...v ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: y.notes.length ? `笔记（${y.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: Or,
      place: "bottom",
      popup: (k) => /* @__PURE__ */ m(tp, { notes: y, onPick: (P) => {
        k(), p(P);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    pageLayer: r.length || y.notes.length || y.draft || b ? ({ page: k, width: P, height: I, pane: L }) => /* @__PURE__ */ R(we, { children: [
      L === "source" ? /* @__PURE__ */ m(bp, { flash: b, page: k, width: P, height: I }) : null,
      r.length ? /* @__PURE__ */ m(Fh, { marks: r, page: k, height: I, onOpen: o }) : null,
      v ? /* @__PURE__ */ m(cp, { notes: y, page: k, height: I, onBack: h, onCite: w, pane: L, single: e.visibleMode !== "compare" }) : null
========
    pageLayer: r.length || y.notes.length || y.draft || b ? ({ page: k, width: P, height: I, pane: L }) => /* @__PURE__ */ M(Se, { children: [
      L === "source" ? /* @__PURE__ */ m(mp, { flash: b, page: k, width: P, height: I }) : null,
      r.length ? /* @__PURE__ */ m(Lh, { marks: r, page: k, height: I, onOpen: o }) : null,
      v ? /* @__PURE__ */ m(op, { notes: y, page: k, height: I, onBack: h, onCite: w, pane: L, single: e.visibleMode !== "compare" }) : null
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    ] }) : void 0,
    shortcuts: rg,
    reserveRight: g,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, g, l, c, v, y, p, h, e.visibleMode, b, w]);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return qt(S), /* @__PURE__ */ R(we, { children: [
========
  return Kt(S), /* @__PURE__ */ M(Se, { children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    s,
    i
  ] });
}
const ag = { id: "ask", title: "提问", Component: og };
function Tr() {
  try {
    return at().translationVersions ?? null;
  } catch {
    return null;
  }
}
function sg(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function ig(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function lg(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function cg({ documentId: e, jobId: t }) {
  const [n, r] = x([]), [o, a] = x(null);
  $(() => {
    r([]);
    const i = Tr();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const s = ig(n, t, o);
========
  const s = Vp(n, t, o);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  return K(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function ug({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = x(null), [s, i] = x(""), [l, c] = x(""), u = _(0);
  $(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = N((y) => {
    const p = Tr(), h = n.find((w) => w.versionId === y);
    if (!p || !h || !e) return;
    const b = ++u.current;
    i(y), c(""), (async () => {
      const w = at(), v = await p.resolveJob(e, y);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: h.name, jobId: v, url: k, regions: sg(ls(S.regionsPayload)) };
    })().then((w) => {
      b === u.current && a(w);
    }).catch((w) => {
      b === u.current && c((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = N(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), g = N(async () => {
    var h, b;
    const y = Tr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const p = (h = globalThis.location) == null ? void 0 : h.href;
    p && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", lg(p, o.jobId))), a(null);
  }, [o, e]);
  return K(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: s,
    error: l,
    choose: d,
    clear: f,
    adopt: g
  }), [n, r, o, s, l, d, f, g]);
}
function dg(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Vl,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(ih, { compare: e, onDone: t })
  } : null;
}
function fg(e) {
  const { compared: t, versions: n, readingVersionId: r } = e;
  if (!t) return null;
  const o = n.find((s) => s.versionId === t.versionId), a = n.find((s) => s.versionId === r);
  return {
    url: t.url,
    regions: t.regions,
    left: { name: t.name, createdAt: (o == null ? void 0 : o.createdAt) || "" },
    right: { name: (a == null ? void 0 : a.name) || "当前译文", createdAt: (a == null ? void 0 : a.createdAt) || "" }
  };
}
function mg() {
  var i;
  const e = Nt(), t = ug({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  $(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const a = t.clear;
  $(() => {
    n !== "compare" && a();
  }, [n, a]);
  const s = K(() => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    const l = dg(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: fg(t) };
========
    const l = Gp(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: Yp(t) };
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  }, [t]);
  return qt(s), null;
}
const hg = { id: "compare", title: "对比版本", Component: mg }, pg = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', xn = 1.5;
function gg(e, t) {
  const n = We(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function yg(e) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = Number((n = r.source) == null ? void 0 : n.page);
    if (!Number.isFinite(o)) continue;
    const a = t.get(o);
    a ? a.push(r) : t.set(o, [r]);
  }
  return t;
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function bg({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
========
function rg({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  const { items: i, scale: l } = K(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((g, y) => (g.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const g of d) {
      const y = gg(g, a);
      if (!y) continue;
      const p = dt(g, o, "source");
      if (!p || p.box.page !== e) continue;
      const h = mt(p, t, n);
      !h || h.width < 2 || h.height < 2 || (!u && ((f = p.pageSize) != null && f.width) && (u = t / p.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: g.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: g.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: pg } : void 0,
          rect: {
            left: h.left - xn,
            top: h.top - xn,
            width: h.width + xn * 2,
            height: h.height + xn * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ m("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ m(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ m(Jr, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const vg = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], wa = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function wg() {
  var P;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const e = Nt(), [t, n] = x(null), [r, o] = x(0), [a, s] = x(!1), i = K(() => yg(e.regions), [e.regions]), l = nu(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", g = ((P = c == null ? void 0 : c.source.background) == null ? void 0 : P.url) || "", [y, p] = x(null);
========
  const e = xt(), [t, n] = x(null), [r, o] = x(0), [a, s] = x(!1), i = K(() => ng(e.regions), [e.regions]), l = Yc(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", g = ((P = c == null ? void 0 : c.source.background) == null ? void 0 : P.url) || "", [y, p] = x(null);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  $(() => {
    if (p(null), !g) return;
    const I = new AbortController();
    return Ls(g, I.signal).then((L) => {
      !I.signal.aborted && L && p(L);
    }).catch((L) => {
      I.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", L);
    }), () => I.abort();
  }, [g]);
  const h = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: v, translatedPane: S } = e, k = K(() => {
    const I = (L) => {
      n(L), o(Date.now()), L && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: ql,
        pressed: !!t,
        popup: (L) => /* @__PURE__ */ R("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          vg.filter((A) => A.value !== "translated" || h).map((A) => /* @__PURE__ */ m(
            V,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === A.value,
              title: A.hint,
              onClick: () => {
                I(A.value), L();
              },
              children: A.label
            },
            A.label
          )),
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
          t === "translated" && d ? /* @__PURE__ */ R(we, { children: [
========
          t === "translated" && d ? /* @__PURE__ */ M(Se, { children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ R("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              wa[d.reason] || wa.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ m(
              V,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), L();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
          t === "translated" && f ? /* @__PURE__ */ R(we, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ R(we, { children: [
========
          t === "translated" && f ? /* @__PURE__ */ M(Se, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ M(Se, { children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              V,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": S.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  S.setUsePdf(!S.usePdf), L();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
          c ? /* @__PURE__ */ R(we, { children: [
========
          c ? /* @__PURE__ */ M(Se, { children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              V,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((A) => !A), t || I("translated"), L();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: L, width: A, height: O, pane: E, active: T }) => !T || E !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ m(
        Gr,
        {
          source: c.source,
          page: L,
          width: A,
          height: O,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ m(
        bg,
        {
          page: L,
          width: A,
          height: O,
          regions: i.get(L) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, h, w, v, c, a, d, f, u, y, S]);
  return qt(k), null;
}
const Sg = { id: "html-page", title: "HTML 页", Component: wg }, Ii = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], Sa = { pen: 35e-4, highlighter: 0.018 }, ka = 0.015, Er = "retainpdf.reader.ink.v1:";
function Ta(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Er + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function kg(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Er + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Er + e);
    } catch {
    }
}
function Tg(e, t, n, r, o, a) {
  const s = ka * ka;
  return e.filter((i) => Mi(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Mi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Eg(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Pg(e) {
  const [t, n] = x(null), [r, o] = x(Ii[0].key), [a, s] = x(() => Ta(e)), i = _(a), l = _([]);
  $(() => {
    const p = Ta(e);
    i.current = p, s(p), l.current = [];
  }, [e]);
  const c = N((p) => {
    i.current = p, s(p), kg(e, p);
  }, [e]), u = N((p) => {
    const h = i.current, b = p(h);
    b !== h && (l.current = [...l.current.slice(-49), h], c(b));
  }, [c]), d = N((p) => {
    p.points.length < 1 || u((h) => [...h, { ...p, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = N((p) => {
    p.length && u((h) => h.filter((b) => !p.includes(b.id)));
  }, [u]), g = N((p) => {
    u((h) => h.some((b) => b.page === p) ? h.filter((b) => b.page !== p) : h);
  }, [u]), y = N(() => {
    const p = l.current.pop();
    p && c(p);
  }, [c]);
  return K(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: g }),
    [t, r, a, d, f, y, g]
  );
}
const Ig = [
  { tool: "pen", label: "画笔", Icon: Dn },
  { tool: "highlighter", label: "荧光笔", Icon: Jl },
  { tool: "eraser", label: "橡皮", Icon: Xl }
];
function Mg(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Rg({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return /* @__PURE__ */ R(we, { children: [
    Ig.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ m(
      V,
========
  return /* @__PURE__ */ M(Se, { children: [
    dg.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ m(
      q,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      {
        className: "reader-ink-tool",
        "aria-label": a,
        title: a,
        "aria-pressed": e.tool === o,
        "data-ink-tool": o,
        onClick: () => {
          e.setTool(e.tool === o ? null : o), r();
        },
        children: /* @__PURE__ */ m(s, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      },
      o
    )),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    Ii.map((o) => /* @__PURE__ */ m(
      V,
      {
        className: "reader-ink-color",
        "aria-label": `${o.label}色`,
        title: `${o.label}色`,
        "aria-pressed": e.color === o.key,
        "data-ink-color": o.key,
        style: { color: `var(--${o.key})` },
        onClick: () => {
          e.setColor(o.key), (!e.tool || e.tool === "eraser") && e.setTool("pen"), r();
        },
        children: /* @__PURE__ */ m("span", { "aria-hidden": !0 })
      },
      o.key
    )),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(V, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m(Gl, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(ys, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ m(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ m(ot, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Ea({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(Rg, { ink: e, page: t, onPick: n }) });
}
function xg(e) {
  const t = _(e);
  t.current = e, $(() => {
    const n = (r) => {
      if (Mg(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Ng = "reader-ink-layer";
function _g(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Pa({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: _g(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Ag({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = x(null), i = _(!1), l = o.strokes.filter((p) => Mi(p, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (p) => {
    const h = p.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (p.clientX - h.left) / Math.max(1, h.width))),
      Math.min(1, Math.max(0, (p.clientY - h.top) / Math.max(1, h.height)))
    ];
  }, d = (p, h) => o.erase(Tg(o.strokes, e, t, p, h, r / Math.max(1, n))), f = (p) => {
    if (!o.tool || p.button !== 0) return;
    p.preventDefault(), p.stopPropagation(), p.currentTarget.setPointerCapture(p.pointerId), i.current = !0;
    const [h, b] = u(p);
    o.tool === "eraser" ? d(h, b) : s([[h, b]]);
  }, g = (p) => {
    if (!i.current || !o.tool) return;
    p.stopPropagation();
    const [h, b] = u(p);
    o.tool === "eraser" ? d(h, b) : s((w) => w ? Eg(w, h, b) : [[h, b]]);
  }, y = (p) => {
    i.current && (i.current = !1, p.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: Sa[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ R(
    "svg",
    {
      className: Ng,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: g,
      onPointerUp: y,
      onPointerCancel: y,
      children: [
        l.map((p) => /* @__PURE__ */ m(Pa, { stroke: p, width: n, height: r }, p.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(Pa, { stroke: { tool: o.tool, color: o.color, width: Sa[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Lg = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Cg(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Dn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ R("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(Dn, { ...Ne }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ m(Ea, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ m(Ea, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ m(Ag, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: Lg
  };
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function $g() {
  const e = Nt(), t = Pg(e.resetKey);
  xg(t);
  const n = K(() => Cg(t), [t]);
  return qt(n), null;
========
function wg() {
  const e = xt(), t = ug(e.resetKey);
  hg(t);
  const n = K(() => vg(t), [t]);
  return Kt(n), null;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
}
const Dg = { id: "ink", title: "画笔", Component: $g };
function Og(e) {
  const t = _(!1);
  return e && (t.current = !0), t.current;
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
const Fg = ss(() => import("./ReaderMarkdownPanel-WrOsSG87.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Ri = { id: "markdown", label: "Markdown", short: "MD", Icon: Yl, needsJob: !0 };
function zg() {
  const e = Nt(), t = e.activePanel === Ri.id;
  if (!Og(t)) return null;
  const r = /* @__PURE__ */ m(as, { fallback: null, children: /* @__PURE__ */ m(Fg, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Ms(r, e.panelHost) : r;
========
const Tg = Qa(() => import("./ReaderMarkdownPanel-jJNJOlH1.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), wi = { id: "markdown", label: "Markdown", short: "MD", Icon: Vl, needsJob: !0 };
========
const Tg = Qa(() => import("./ReaderMarkdownPanel-B0SOoQ9Z.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), wi = { id: "markdown", label: "Markdown", short: "MD", Icon: Vl, needsJob: !0 };
>>>>>>>> feat/ask-opencode-default:frontend/packages/reader/dist/ReaderApp-BffbMb01.js
function Eg() {
  const e = xt(), t = e.activePanel === wi.id;
  if (!kg(t)) return null;
  const r = /* @__PURE__ */ m(Za, { fallback: null, children: /* @__PURE__ */ m(Tg, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? vs(r, e.panelHost) : r;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
}
const Bg = {
  id: "markdown",
  title: "Markdown",
  Component: zg,
  panels: [Ri]
}, xi = "reader-xref", Pr = "data-xref", on = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Hg = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${on})`), Ug = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Ir(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function jg(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Wg(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Kg(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = We(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function Vg(e, t, n) {
  return (e.find((o) => We(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function qg(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = We(r), s = Wg(r);
    if (a === "formula") {
      for (const y of s.matchAll(Ug)) {
        const p = Ir(y[1]);
        p && n({ key: `equation:${p}`, kind: "equation", label: p, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Hg.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = jg(i[1]), u = Ir(i[2]), d = Kg(e, o, c), f = [...d.map((y) => y.itemId), r.itemId], g = new Map(e.map((y, p) => [y.itemId, p]));
    f.sort((y, p) => (g.get(y) ?? 0) - (g.get(p) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: Vg(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const Jg = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${on})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${on})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${on})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${on})\s*[）)]`, "g"), kind: () => "equation" }
];
function Xg(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Jg) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = Ir(s[s.length - 1]), c = `${a(i)}:${l}`;
      if (!t.has(c)) continue;
      const u = s.index ?? 0;
      n.push({ start: u, end: u + s[0].length, key: c });
    }
  }
  n.sort((o, a) => o.start - a.start);
  const r = [];
  for (const o of n)
    (!r.length || o.start >= r[r.length - 1].end) && r.push(o);
  return r;
}
function Gg(e, t) {
  return Xg(e, t).map((n) => ({ start: n.start, end: n.end, className: xi, attrs: { [Pr]: n.key } }));
}
const Yg = { figure: "图", table: "表", equation: "式" };
function Ia(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Yg[e.kind]} ${e.label}`;
}
const Ma = { figure: "图", table: "表", formula: "公式", text: "文字" }, pt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Zg(e, t, n) {
  const r = dt(e, t, n), o = r ? mt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = ui({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Qg(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = dt(u, t, n), f = d ? mt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = ui({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function ey(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function ty(e, t) {
  const n = (o) => {
    const a = We(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function ny({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var O;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const l = t.find((E) => E.itemId === e) ?? null, c = K(() => l ? ty(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = x(pt.indexOf(1)), g = pt[d], y = _(null), [p, h] = x(0);
  Ce(() => {
========
  const l = t.find((E) => E.itemId === e) ?? null, c = K(() => l ? Bg(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = x(dt.indexOf(1)), g = dt[d], y = _(null), [p, h] = x(0);
  Ae(() => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    const E = y.current;
    if (!E) return;
    const T = () => h(E.clientWidth);
    T();
    const M = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return M == null || M.observe(E), () => M == null ? void 0 : M.disconnect();
  }, []);
  const b = N((E) => {
    const T = c[u + E];
    T && s(T.itemId);
  }, [c, u, s]);
  $(() => {
    const E = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), b(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), b(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((M) => Math.min(pt.length - 1, M + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((M) => Math.max(0, M - 1));
      else if (T.key === "0")
        T.preventDefault(), f(pt.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, b]), $(() => {
    const E = y.current;
    if (!E) return;
    const T = (M) => {
      !M.ctrlKey && !M.metaKey || (M.preventDefault(), f((D) => Math.max(0, Math.min(pt.length - 1, D + (M.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", T, { passive: !1 }), () => E.removeEventListener("wheel", T);
  }, []);
  const w = _(null);
  if (!l) return null;
  const v = We(l), S = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && a ? r.source : r[E]) ?? null,
    where: Zg(l, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, P = typeof window > "u" ? 800 : window.innerHeight, I = Math.min(880, P * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), L = S.length ? ey(Math.max(120, (p - k * (S.length - 1) - 32) / S.length), I, S.map((E) => E.where.aspect)) : 0, A = ((O = S[0]) == null ? void 0 : O.where.page) ?? l.source.page;
  return /* @__PURE__ */ R("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ma[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ R("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ R("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ R("span", { className: "reader-zoom-title", children: [
          Ma[v] ?? "这一块",
          " · 第 ",
          A,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ R("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m(kt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ m(us, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(kt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => b(1), children: /* @__PURE__ */ m(vs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(kt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ m(ws, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ R(V, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(pt.indexOf(1)), children: [
            Math.round(g * 100),
            "%"
          ] }),
          /* @__PURE__ */ m(kt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === pt.length - 1, onClick: () => f((E) => Math.min(pt.length - 1, E + 1)), children: /* @__PURE__ */ m(Ss, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(kt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(ot, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ m(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const T = y.current;
            !T || E.button !== 0 || (w.current = { x: E.clientX, y: E.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const T = y.current, M = w.current;
            !T || !M || (T.scrollLeft = M.left - (E.clientX - M.x), T.scrollTop = M.top - (E.clientY - M.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && p ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: E, pdf: T, where: M }) => /* @__PURE__ */ R("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ m("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && a ? /* @__PURE__ */ m(Ni, { layout: a, pdf: T, where: M, cssWidth: L * g }) : /* @__PURE__ */ m(
              wn,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: M.page,
                region: M.fraction,
                cssWidth: L * g,
                label: `${E === "source" ? "原文" : "译文"}第 ${M.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: p ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Ni({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ R("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(wn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ m(
          Gr,
          {
            source: e.source,
            page: n.page,
            width: a,
            height: s,
            fontFamily: e.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            coverWhileLoading: !0
          }
        )
      }
    )
  ] });
}
const ry = 380, oy = 320, Ct = 8;
function ay(e, t, n) {
  const r = Math.max(Ct, Math.min(e.left, n.width - t.width - Ct)), o = e.bottom + Ct, a = o + t.height <= n.height - Ct ? o : Math.max(Ct, e.top - Ct - t.height);
  return { left: r, top: a };
}
function sy({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((g) => t.find((y) => y.itemId === g)).filter((g) => !!g);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const g of s) {
    const y = g === "translated" && !r.translated ? o : null, p = y ? r.source : r[g], h = p ? Qg(a, n, g) : null;
    if (p && h) {
      i = { pdf: p, where: h, layout: y };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(ry, oy / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = ay(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ R("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ R("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: Ia(e.target) }),
      /* @__PURE__ */ R("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(Ni, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ m(wn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: Ia(e.target) })
  ] });
}
const iy = 250;
function ly(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function cy(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function uy({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = x(null), [s, i] = x({ back: [], forward: [] }), l = _(s);
  l.current = s;
  const c = _(null), u = _({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = N(() => {
    const { shellEl: g, primaryPane: y } = u.current;
    return Bt(g, y);
  }, []);
  $(() => {
    if (!e) return;
    const g = (v) => {
      var S, k;
      return (k = (S = v.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${xi}`);
    }, y = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, p = (v) => {
      var I;
      const S = g(v);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(Pr) || "");
      if (!k) return;
      const P = ((I = S.closest("[data-reader-pane]")) == null ? void 0 : I.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), c.current = window.setTimeout(() => {
        const L = S.getBoundingClientRect();
        a({ target: k, pane: P, anchor: { left: L.left, top: L.top, right: L.right, bottom: L.bottom } });
      }, iy);
    }, h = (v) => {
      const S = g(v);
      !S || S.contains(v.relatedTarget) || (y(), a(null));
    }, b = (v) => {
      var L, A;
      const S = g(v);
      if (!S || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((L = window.getSelection) == null ? void 0 : L.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(Pr) || "");
      if (!k) return;
      v.preventDefault(), v.stopPropagation(), y(), a(null);
      const P = ((A = S.closest("[data-reader-pane]")) == null ? void 0 : A.getAttribute("data-reader-pane")) || u.current.primaryPane, I = d();
      I && i((O) => ly(O, I)), u.current.follow(k, P);
    }, w = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", p), e.addEventListener("pointerout", h), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", p), e.removeEventListener("pointerout", h), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = N((g) => {
    const y = d();
    if (!y) return !1;
    const p = cy(l.current, y, g);
    if (!p) return !1;
    const { shellEl: h, primaryPane: b } = u.current;
    return Et(h, p.to, "auto", b) ? (i(p.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: N(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: N(() => f("back"), [f])
  };
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
const dy = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function fy() {
  const e = Nt(), t = K(() => qg(e.regions), [e.regions]), { jumpToBlock: n } = e, r = N((s, i) => n(s.itemId, i, "引用"), [n]), o = uy({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = K(() => ({
========
const Gg = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Yg() {
  const e = xt(), t = K(() => Ag(e.regions), [e.regions]), { jumpToBlock: n } = e, r = N((s, i) => n(s.itemId, i, "引用"), [n]), o = Xg({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = K(() => ({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Gg(s, t) : void 0,
    shortcuts: dy
  }), [t]);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return qt(a), /* @__PURE__ */ R(we, { children: [
    o.preview ? /* @__PURE__ */ m(sy, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ R(V, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(Zl, { size: 14, "aria-hidden": !0 }),
========
  return Kt(a), /* @__PURE__ */ M(Se, { children: [
    o.preview ? /* @__PURE__ */ m(Kg, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ M(q, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(ql, { size: 14, "aria-hidden": !0 }),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const my = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: fy }, Ra = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), _i = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, hy = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function py(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function sr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Xe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? py(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function et(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function xa(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function gy(e) {
  return e.role === "reviewer" ? `审校${sr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${sr(e.range)}` : `翻译${sr(e.range)}`;
}
function yy(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${_i[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Xe(c, r, u.map((d) => d.id), (d) => et(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Xe(l, r, [c], (d) => et(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Xe({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: gy(c) }, r, o, (g) => et(
        g,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Xe(a, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Xe(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => et(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Xe(a, r, t.ok_ids, (f) => et(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Xe(u, r, d, (f) => et(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Xe(a, r, o, (u) => et(u, n, `${hy[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Xe(a, r, o.slice(0, 1), (c) => et(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? xa(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Xe(a, r, o.slice(0, 1), (c) => et(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? xa(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Xe(a, r, o.slice(0, 1), (c) => et(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function by(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function vy(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const wy = _i, Sy = 1800;
function ky() {
  let e = Ra, t = [];
  const n = /* @__PURE__ */ new Set();
  let r = !1;
  const o = () => {
    if (r) return;
    r = !0;
    const a = () => {
      r = !1, n.forEach((s) => s());
    };
    typeof requestAnimationFrame == "function" ? requestAnimationFrame(a) : setTimeout(a, 16);
  };
  return {
    get: () => e,
    subscribe: (a) => (n.add(a), () => {
      n.delete(a);
    }),
    push(a, s = !0) {
      s && t.push(a), e = yy(e, a), o();
    },
    finish() {
      e = by(e), o();
    },
    reset(a = !0) {
      e = Ra, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Ty(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), Sy) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Ai(e, t) {
  return xt(e.subscribe, () => e.get().pages[t]);
}
function Ey(e) {
  return xt(e.subscribe, e.get);
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Py({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = K(() => ky(), [r]), a = xt(o.subscribe, () => o.get().started), [s, i] = x(!0), [l, c] = x(/* @__PURE__ */ new Map()), [u, d] = x(!1), f = _(null), [g, y] = x("");
========
function uy({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = K(() => iy(), [r]), a = Mt(o.subscribe, () => o.get().started), [s, i] = x(!0), [l, c] = x(/* @__PURE__ */ new Map()), [u, d] = x(!1), f = _(null), [g, y] = x("");
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  $(() => {
    n && y(r);
  }, [n, r]);
  const p = g === r;
  $(() => {
    if (!e || !t || !p) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, p, o]), $(() => {
    if (!a || !t) return;
    const b = xs();
    if (!b) return;
    const w = new AbortController();
    return b.fetchLayout(t, { signal: w.signal }).then(
      (v) => c(new Map(v.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), $(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const h = N((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = Ty(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: h };
}
const Iy = 58;
function My(e) {
  const [t, n] = x(null);
  return Ce(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + Iy, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Ry({ trace: e, shellEl: t, total: n }) {
  const r = Ey(e.store), o = My(t), [a, s] = x(0);
  if ($(() => {
    r.counts.terms && s((g) => g + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const g of Object.values(r.pages))
    for (const y of Object.values(g.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return Ms(
    /* @__PURE__ */ R(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ R("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ m("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ m("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ m("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ R("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
            ] }, `terms-${a}`),
            /* @__PURE__ */ R("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ R("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ R("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ R(we, { children: [
              /* @__PURE__ */ R(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(Ql, { size: 12, "aria-hidden": !0 }),
========
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ M(Se, { children: [
              /* @__PURE__ */ M(q, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(Jl, { size: 12, "aria-hidden": !0 }),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                "回放"
              ] }),
              /* @__PURE__ */ m(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(V, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(ot, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const xy = 45, Ny = 0.9;
function _y() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Ay(e, t = !0) {
  const n = [...e], r = !t || _y() || typeof requestAnimationFrame != "function", [o, a] = x(r ? n.length : 0), s = _(e), i = _(o);
  return $(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const l = [...e].length;
    if (r) {
      i.current = l, a(l);
      return;
    }
    let c = 0, u = performance.now();
    const d = (f) => {
      const g = (f - u) / 1e3;
      u = f;
      const y = l - i.current, p = Math.max(xy, y / Ny);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(p * g))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : a(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Na = {
  queued: "",
  skipped: "不用翻",
  sent: "交给模型",
  drafting: "出字中",
  translated: "译好了",
  retry: "重交",
  reviewing: "审校中",
  done: "落定",
  kept: "保留原文"
};
function Ly(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Cy({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Ay(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ R("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ m("del", { children: n.before }),
      /* @__PURE__ */ m("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ m("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ R("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ m("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function $y({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ R("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ R("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(V, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(ot, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ R("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, a)) })
  ] });
}
function Dy({ store: e, pageIdx: t }) {
  const n = Ai(e, t);
  if (!n) return null;
  const { done: r, active: o } = vy(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${wy[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ R("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Oy({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ R("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Ly(t) ? /* @__PURE__ */ m(Cy, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ m(V, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${Na.skipped} · ${t.note}` : Na[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m($y, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Fy({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Ai(e, o), [s, i] = x(null), l = _(e.get().fxSeq);
  if ($(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ R("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(Oy, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(Dy, { store: e, pageIdx: o })
  ] });
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function zy() {
  const e = Nt(), t = K(() => {
========
function Ey() {
  const e = xt(), t = K(() => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    try {
      return at().translationTrace ?? null;
    } catch {
      return null;
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }, []), n = Py({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = K(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = K(() => o ? {
========
  }, []), n = uy({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = K(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = K(() => o ? {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: ec,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: g }) => f === "source" && g ? /* @__PURE__ */ m(Fy, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return qt(c), o && a ? /* @__PURE__ */ m(Ry, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const By = { id: "translation-trace", title: "翻译过程", Component: zy }, Qr = [Dg, Bg, hg, my, ag, By, Sg];
function eo(e = Qr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Hy(e) {
  const t = Ge(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return /* @__PURE__ */ m(we, { children: (e.tabs ?? eo()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
========
  return /* @__PURE__ */ m(Se, { children: (e.tabs ?? Yr()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    const u = n === s, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? a() : o(s),
        children: /* @__PURE__ */ m(l, { className: "reader-close-home-icon", ...Ne, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function Uy(e) {
  const t = Ge(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = eo().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => a(l)
  }));
  return n ? /* @__PURE__ */ R("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: g, onClick: y }) => /* @__PURE__ */ R(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${c} 需打开任务阅读` : c,
        disabled: d,
        onClick: y,
        children: [
          /* @__PURE__ */ m(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { className: "reader-assistant-dock-tab-label", children: c }),
          g ? /* @__PURE__ */ m("span", { className: "reader-assistant-dock-badge", children: g }) : null
        ]
      },
      l
    )) }),
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: s,
        children: /* @__PURE__ */ m(ot, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function jy(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Wy(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Ky(e) {
  return e / 100 * window.innerHeight;
}
function Vy(e) {
  return e / 100 * window.innerWidth;
}
function qy(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function an({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = qy(n);
  switch (a) {
    case "%": {
      r = o / 100 * e;
      break;
    }
    case "px": {
      r = o;
      break;
    }
    case "rem": {
      r = Wy(t, o);
      break;
    }
    case "em": {
      r = jy(t, o);
      break;
    }
    case "vh": {
      r = Ky(o);
      break;
    }
    case "vw": {
      r = Vy(o);
      break;
    }
  }
  return r;
}
function Oe(e) {
  return parseFloat(e.toFixed(3));
}
function Kt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Mr(e) {
  const { panels: t } = e, n = Kt({ group: e });
  return n === 0 ? t.map((r) => ({
    groupResizeBehavior: r.panelConstraints.groupResizeBehavior,
    collapsedSize: 0,
    collapsible: r.panelConstraints.collapsible === !0,
    defaultSize: void 0,
    disabled: r.panelConstraints.disabled,
    minSize: 0,
    maxSize: 100,
    panelId: r.id
  })) : t.map((r) => {
    const { element: o, panelConstraints: a } = r;
    let s = 0;
    if (a.collapsedSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Oe(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Oe(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = Oe(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = an({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      c = Oe(u / n * 100);
    }
    return {
      groupResizeBehavior: a.groupResizeBehavior,
      collapsedSize: s,
      collapsible: a.collapsible === !0,
      defaultSize: i,
      disabled: a.disabled,
      minSize: l,
      maxSize: c,
      panelId: r.id
    };
  });
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function be(e, t = "Assertion error") {
========
function ve(e, t = "Assertion error") {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  if (!e)
    throw Error(t);
}
function Rr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Jy : Xy
  );
}
function Jy(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Xy(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Li(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Ci(e, t) {
  return {
    x: e.x >= t.left && e.x <= t.right ? 0 : Math.min(
      Math.abs(e.x - t.left),
      Math.abs(e.x - t.right)
    ),
    y: e.y >= t.top && e.y <= t.bottom ? 0 : Math.min(
      Math.abs(e.y - t.top),
      Math.abs(e.y - t.bottom)
    )
  };
}
function Gy({
  orientation: e,
  rects: t,
  targetRect: n
}) {
  const r = {
    x: n.x + n.width / 2,
    y: n.y + n.height / 2
  };
  let o, a = Number.MAX_VALUE;
  for (const s of t) {
    const { x: i, y: l } = Ci(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return be(o, "No rect found"), o;
========
  return ve(o, "No rect found"), o;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
}
let Nn;
function Yy() {
  return Nn === void 0 && (typeof matchMedia == "function" ? Nn = !!matchMedia("(pointer:coarse)").matches : Nn = !1), Nn;
}
function $i(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Rr(
    n,
    Array.from(t.children).filter(Li).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, g = [];
  {
    let y = -1;
    for (const p of a)
      p.hasAttribute("data-panel") && (y++, p.hasAttribute("data-disabled") || (d++, c === -1 && (c = y), u = y));
  }
  if (d > 1) {
    let y = -1;
    for (const p of a)
      if (p.hasAttribute("data-panel")) {
        y++;
        const h = r.find(
          (b) => b.element === p
        );
        if (h) {
          if (f) {
            const b = f.element.getBoundingClientRect(), w = p.getBoundingClientRect();
            let v;
            if (l) {
              const S = n === "horizontal" ? new DOMRect(
                b.right,
                b.top,
                0,
                b.height
              ) : new DOMRect(
                b.left,
                b.bottom,
                b.width,
                0
              ), k = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (g.length) {
                case 0: {
                  v = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const P = g[0], I = Gy({
                    orientation: n,
                    rects: [b, w],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  v = [
                    P,
                    I === b ? k : S
                  ];
                  break;
                }
                default: {
                  v = g;
                  break;
                }
              }
            } else
              g.length ? v = g : v = [
                n === "horizontal" ? new DOMRect(
                  b.right,
                  w.top,
                  w.left - b.right,
                  w.height
                ) : new DOMRect(
                  w.left,
                  b.bottom,
                  w.width,
                  w.top - b.bottom
                )
              ];
            for (const S of v) {
              let k = "width" in S ? S : S.element.getBoundingClientRect();
              const P = Yy() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < P) {
                const L = P - k.width;
                k = new DOMRect(
                  k.x - L / 2,
                  k.y,
                  k.width + L,
                  k.height
                );
              }
              if (k.height < P) {
                const L = P - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - L / 2,
                  k.width,
                  k.height + L
                );
              }
              const I = y <= c || y > u;
              !i && !I && s.push({
                group: e,
                groupSize: Kt({ group: e }),
                panels: [f, h],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = h, g = [];
        }
      } else if (p.hasAttribute("data-separator")) {
        p.ariaDisabled !== null && (i = !0);
        const h = o.find(
          (b) => b.element === p
        );
        h ? g.push(h) : (f = void 0, g = []);
      } else
        l = !0;
  }
  return s;
}
var yt;
class Di {
  constructor() {
    ko(this, yt, {});
  }
  addListener(t, n) {
    const r = Jt(this, yt)[t];
    return r === void 0 ? Jt(this, yt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Jt(this, yt)[t];
    if (r !== void 0)
      if (r.length === 1)
        r[0].call(null, n);
      else {
        let o = !1, a = null;
        const s = Array.from(r);
        for (let i = 0; i < s.length; i++) {
          const l = s[i];
          try {
            l.call(null, n);
          } catch (c) {
            a === null && (o = !0, a = c);
          }
        }
        if (o)
          throw a;
      }
  }
  removeAllListeners() {
    To(this, yt, {});
  }
  removeListener(t, n) {
    const r = Jt(this, yt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
yt = new WeakMap();
let Ht = {
  cursorFlags: 0,
  state: "inactive"
};
const to = new Di();
function It() {
  return Ht;
}
function Zy(e) {
  return to.addListener("change", e);
}
function Qy(e) {
  const t = Ht, n = { ...Ht };
  n.cursorFlags = e, Ht = n, to.emit("change", {
    prev: t,
    next: n
  });
}
function Ut(e) {
  const t = Ht;
  Ht = e, to.emit("change", {
    prev: t,
    next: e
  });
}
const eb = (e) => e, ir = () => {
}, Oi = 1, Fi = 2, zi = 4, Bi = 8, _a = 3, Aa = 12;
let _n;
function La() {
  return _n === void 0 && (_n = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (_n = !0)), _n;
}
function tb({
  cursorFlags: e,
  groups: t,
  state: n
}) {
  let r = 0, o = 0;
  switch (n) {
    case "active":
    case "hover":
      t.forEach((a) => {
        if (!a.mutableState.disableCursor)
          switch (a.orientation) {
            case "horizontal": {
              r++;
              break;
            }
            case "vertical": {
              o++;
              break;
            }
          }
      });
  }
  if (!(r === 0 && o === 0)) {
    switch (n) {
      case "active": {
        if (e && La()) {
          const a = (e & Oi) !== 0, s = (e & Fi) !== 0, i = (e & zi) !== 0, l = (e & Bi) !== 0;
          if (a)
            return i ? "se-resize" : l ? "ne-resize" : "e-resize";
          if (s)
            return i ? "sw-resize" : l ? "nw-resize" : "w-resize";
          if (i)
            return "s-resize";
          if (l)
            return "n-resize";
        }
        break;
      }
    }
    return La() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ca = /* @__PURE__ */ new WeakMap();
function no(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ca.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = It();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = tb({
        cursorFlags: r.cursorFlags,
        groups: r.hitRegions.map((s) => s.group),
        state: r.state
      }), a = `*, *:hover {cursor: ${o} !important; }`;
      if (t === a)
        return;
      t = a, o ? n.cssRules.length === 0 ? n.insertRule(a) : n.replaceSync(a) : n.cssRules.length === 1 && n.deleteRule(0);
      break;
    }
    case "inactive": {
      t = void 0, n.cssRules.length === 1 && n.deleteRule(0);
      break;
    }
  }
  Ca.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let nt = /* @__PURE__ */ new Map();
const Hi = new Di();
function nb(e) {
  nt = new Map(nt), nt.delete(e);
}
function $a(e, t) {
  for (const [n] of nt)
    if (n.id === e)
      return n;
}
function vt(e, t) {
  for (const [n, r] of nt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function _t() {
  return nt;
}
function ro(e, t) {
  return Hi.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function ft(e, t, n) {
  const r = nt.get(e);
  nt = new Map(nt), nt.set(e, t), Hi.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Ui(e) {
  const t = It();
  let n = !1;
  switch (t.state) {
    case "active":
      Ut({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (no(e), n = !0, t.hitRegions.forEach((r) => {
        const o = vt(r.group.id, !0);
        ft(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Da(e) {
  e.defaultPrevented || Ui(e.currentTarget);
}
function rb(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Ci(n, a.rect);
    switch (e) {
      case "horizontal": {
        s.x <= o.x && (r = a, o = s);
        break;
      }
      case "vertical": {
        s.y <= o.y && (r = a, o = s);
        break;
      }
    }
  }
  return r ? {
    distance: o,
    hitRegion: r
  } : void 0;
}
function ob(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function ab(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: za(e),
    b: za(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  be(
========
  ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Fa(Oa(n.a)),
    b: Fa(Oa(n.b))
  };
  if (o.a === o.b) {
    const a = r.childNodes, s = {
      a: n.a.at(-1),
      b: n.b.at(-1)
    };
    let i = a.length;
    for (; i--; ) {
      const l = a[i];
      if (l === s.a) return 1;
      if (l === s.b) return -1;
    }
  }
  return Math.sign(o.a - o.b);
}
const sb = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function ib(e) {
  const t = getComputedStyle(ji(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function lb(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || ib(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || sb.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Oa(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    if (be(n, "Missing node"), lb(n)) return n;
========
    if (ve(n, "Missing node"), qy(n)) return n;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  }
  return null;
}
function Fa(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function za(e) {
  const t = [];
  for (; e; )
    t.push(e), e = ji(e);
  return t;
}
function ji(e) {
  const { parentNode: t } = e;
  return ob(t) ? t.host : t;
}
function cb(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function ub({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Li(n) || n.contains(e) || e.contains(n))
    return !0;
  if (ab(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (cb(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function oo(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = $i(o), s = rb(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && ub({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function db(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Le(e, t, n = 0) {
  return Math.abs(Oe(e) - Oe(t)) <= n;
}
function tt(e, t) {
  return Le(e, t) ? 0 : e > t ? 1 : -1;
}
function Ft({
  overrideDisabledPanels: e,
  panelConstraints: t,
  prevSize: n,
  size: r
}) {
  const {
    collapsedSize: o = 0,
    collapsible: a,
    disabled: s,
    maxSize: i = 100,
    minSize: l = 0
  } = t;
  if (s && !e)
    return n;
  if (tt(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      tt(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = Oe(r), r;
}
function mn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (Le(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  be(u != null, "Invalid first pivot index"), be(d != null, "Invalid second pivot index");
========
  ve(u != null, "Invalid first pivot index"), ve(d != null, "Invalid second pivot index");
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const p = e < 0 ? d : u, h = n[p];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        be(
========
        ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          h,
          `Panel constraints not found for index ${p}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = h;
        if (w) {
          const S = i[p];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
          if (be(
========
          if (ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            S != null,
            `Previous layout not found for panel index ${p}`
          ), Le(S, b)) {
            const k = v - S;
            tt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const p = e < 0 ? u : d, h = n[p];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        be(
========
        ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          h,
          `No panel constraints found for index ${p}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = h;
        if (w) {
          const S = i[p];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
          if (be(
========
          if (ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            S != null,
            `Previous layout not found for panel index ${p}`
          ), Le(S, v)) {
            const k = S - b;
            tt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const p = e < 0 ? d : u, h = n[p];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      be(
========
      ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        h,
        `Panel constraints not found for index ${p}`
      );
      const b = i[p], { collapsible: w, collapsedSize: v, minSize: S } = h;
      if (w && tt(b, S) < 0)
        if (e > 0) {
          const k = S - v, P = k / 2, I = b + e;
          tt(I, S) < 0 && (e = tt(e, P) <= 0 ? 0 : k);
        } else {
          const k = S - v, P = 100 - k / 2, I = b - e;
          tt(I, S) < 0 && (e = tt(100 + e, P) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const p = e < 0 ? 1 : -1;
    let h = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const v = i[h];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      be(
========
      ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        v != null,
        `Previous layout not found for panel index ${h}`
      );
      const S = Ft({
        overrideDisabledPanels: s,
        panelConstraints: n[h],
        prevSize: v,
        size: 100
      }) - v;
      if (b += S, h += p, h < 0 || h >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let p = e < 0 ? u : d;
    for (; p >= 0 && p < n.length; ) {
      const h = Math.abs(e) - Math.abs(f), b = i[p];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      be(
========
      ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        b != null,
        `Previous layout not found for panel index ${p}`
      );
      const w = b - h, v = Ft({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: b,
        size: w
      });
      if (!Le(b, v) && (f += b - v, c[p] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? p-- : p++;
    }
  }
  if (db(l, c))
    return o;
  {
    const p = e < 0 ? d : u, h = i[p];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    be(
========
    ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      h != null,
      `Previous layout not found for panel index ${p}`
    );
    const b = h + f, w = Ft({
      overrideDisabledPanels: s,
      panelConstraints: n[p],
      prevSize: h,
      size: b
    });
    if (c[p] = w, !Le(w, b)) {
      let v = b - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        be(
========
        ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const P = k + v, I = Ft({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: P
        });
        if (Le(k, I) || (v -= I - k, c[S] = I), Le(v, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const g = Object.values(c).reduce(
    (p, h) => h + p,
    0
  );
  if (!Le(g, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return c.reduce((p, h, b) => (p[y[b]] = h, p), {});
}
function Mt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || tt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Rt({
  layout: e,
  panelConstraints: t
}) {
  const n = Object.values(e), r = [...n], o = r.reduce(
    (i, l) => i + l,
    0
  );
  if (r.length !== t.length)
    throw Error(
      `Invalid ${t.length} panel layout: ${r.map((i) => `${i}%`).join(", ")}`
    );
  if (!Le(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      be(l != null, `No layout data found for index ${i}`);
========
      ve(l != null, `No layout data found for index ${i}`);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    be(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    be(c != null, `No layout data found for index ${i}`);
    const u = Ft({
========
    ve(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    ve(c != null, `No layout data found for index ${i}`);
    const u = Dt({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!Le(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      be(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Ft({
========
      ve(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Dt({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, Le(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function Wi({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = _t();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: g,
        separatorToPanels: y
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: g,
          layout: f,
          separatorToPanels: y
        };
    throw Error(`Group ${e} not found`);
  }, r = () => {
    const l = n().derivedPanelConstraints.find(
      (c) => c.panelId === t
    );
    if (l !== void 0)
      return l;
    throw Error(`Panel constraints not found for Panel ${t}`);
  }, o = () => {
    const l = n().group.panels.find((c) => c.id === t);
    if (l !== void 0)
      return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, a = () => {
    const l = n().layout[t];
    if (l !== void 0)
      return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, s = ({
    nextSize: l,
    panels: c,
    prevLayout: u,
    derivedPanelConstraints: d
  }) => {
    const f = a(), g = c.findIndex((h) => h.id === t), y = g === 0, p = g === c.length - 1;
    if (p && l < f && (y || c.slice(0, g).every((h, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && Le(w.collapsedSize, u[w.panelId]);
    }))) {
      const h = c.slice(0, g).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: Oe(100 - h)
      };
    }
    return mn({
      delta: p ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: p ? [g - 1, g] : [g, g + 1],
      prevLayout: u,
      trigger: "imperative-api"
    });
  }, i = (l) => {
    const c = a();
    if (l === c)
      return;
    const {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      group: f,
      groupSize: g,
      layout: y,
      separatorToPanels: p
    } = n(), h = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), b = Rt({
      layout: h,
      panelConstraints: d
    });
    Mt(y, b) || ft(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: g,
      layout: b,
      separatorToPanels: p
    });
  };
  return {
    collapse: () => {
      const { collapsible: l, collapsedSize: c } = r(), { mutableValues: u } = o(), d = a();
      l && d !== c && (u.expandToSize = d, i(c));
    },
    expand: () => {
      const { collapsible: l, collapsedSize: c, minSize: u } = r(), { mutableValues: d } = o(), f = a();
      if (l && f === c) {
        let g = d.expandToSize ?? u;
        g === 0 && (g = 1), i(g);
      }
    },
    getSize: () => {
      const { group: l } = n(), c = a(), { element: u } = o(), d = l.orientation === "horizontal" ? u.offsetWidth : u.offsetHeight;
      return {
        asPercentage: c,
        inPixels: d
      };
    },
    isCollapsed: () => {
      const { collapsible: l, collapsedSize: c } = r(), u = a();
      return l && Le(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = Kt({ group: c }), f = an({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), g = Oe(f / d * 100);
      i(g);
    }
  };
}
function Ba(e) {
  if (e.defaultPrevented)
    return;
  const t = _t();
  oo(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Wi({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function An(e) {
  const t = _t();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Ki({
  groupId: e
}) {
  const t = () => {
    const n = _t();
    for (const [r, o] of n)
      if (r.id === e)
        return { group: r, ...o };
    throw Error(`Could not find Group with id "${e}"`);
  };
  return {
    getLayout() {
      const { defaultLayoutDeferred: n, layout: r } = t();
      return n ? {} : r;
    },
    setLayout(n) {
      const {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        group: a,
        groupSize: s,
        layout: i,
        separatorToPanels: l
      } = t(), c = Rt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Mt(i, c) || ft(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function St(e, t) {
  const n = An(e), r = vt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  be(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  be(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Ki({ groupId: n.id }).getLayout(), l = mn({
========
  ve(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ve(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Oi({ groupId: n.id }).getLayout(), l = fn({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = Rt({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  Mt(i, c) || ft(
    n,
    {
      defaultLayoutDeferred: r.defaultLayoutDeferred,
      derivedPanelConstraints: r.derivedPanelConstraints,
      groupSize: r.groupSize,
      layout: c,
      separatorToPanels: r.separatorToPanels
    },
    // Keyboard resizes (arrow keys, Home/End, Enter collapse/expand) originate
    // from a real DOM event on the separator, so they are user interactions
    // just like pointer drags. This function is only reached from
    // onDocumentKeyDown. See #716.
    { isUserInteraction: !0 }
  );
}
function Ha(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = An(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && St(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && St(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && St(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && St(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), St(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = An(t), o = vt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        be(l, "Matching separator not found");
        const c = i.get(l);
        be(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (be(d, "Panel metadata not found"), d.collapsible) {
========
        ve(l, "Matching separator not found");
        const c = i.get(l);
        ve(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (ve(d, "Panel metadata not found"), d.collapsible) {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          const f = s[u.id], g = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          St(t, g - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = An(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        be(o !== null, "Index not found");
========
        ve(o !== null, "Index not found");
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), St(t, -100);
        break;
      }
    }
}
function Ua(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = _t(), n = oo(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), Ut({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Vi({
  document: e,
  event: t,
  hitRegions: n,
  initialLayoutMap: r,
  mountedGroups: o,
  pointerDownAtPoint: a,
  prevCursorFlags: s
}) {
  let i = 0;
  n.forEach((c) => {
    const { group: u, groupSize: d } = c, { orientation: f, panels: g } = u, { disableCursor: y } = u.mutableState;
    let p = 0;
    a ? f === "horizontal" ? p = (t.clientX - a.x) / d * 100 : p = (t.clientY - a.y) / d * 100 : f === "horizontal" ? p = t.clientX < 0 ? -100 : 100 : p = t.clientY < 0 ? -100 : 100;
    const h = r.get(u), b = o.get(u);
    if (!h || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: S,
      layout: k,
      separatorToPanels: P
    } = b;
    if (v && k && P) {
      const I = mn({
        delta: p,
        initialLayout: h,
        panelConstraints: v,
        pivotIndices: c.panels.map((L) => g.indexOf(L)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (Mt(I, k)) {
        if (p !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= p < 0 ? Oi : Fi;
              break;
            }
            case "vertical": {
              i |= p < 0 ? zi : Bi;
              break;
            }
          }
      } else
        ft(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: S,
          layout: I,
          separatorToPanels: P
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & _a : l |= i & _a, t.movementY === 0 ? l |= s & Aa : l |= i & Aa, Qy(l), no(e);
}
function ja(e) {
  const t = _t(), n = It();
  switch (n.state) {
    case "active":
      Vi({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Wa(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = It(), n = _t();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Ut({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = vt(a.group.id, !0);
          ft(a.group, s, {
            isUserInteraction: !0
          });
        });
        return;
      }
      for (const a of t.hitRegions)
        if (a.separator) {
          const { element: s } = a.separator;
          (r = s.hasPointerCapture) != null && r.call(s, e.pointerId) || ((o = s.setPointerCapture) == null || o.call(s, e.pointerId));
        }
      Vi({
        document: e.currentTarget,
        event: e,
        hitRegions: t.hitRegions,
        initialLayoutMap: t.initialLayoutMap,
        mountedGroups: n,
        pointerDownAtPoint: t.pointerDownAtPoint,
        prevCursorFlags: t.cursorFlags
      });
      break;
    }
    default: {
      const a = oo(e, n);
      a.length === 0 ? t.state !== "inactive" && Ut({
        cursorFlags: 0,
        state: "inactive"
      }) : Ut({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), no(e.currentTarget);
      break;
    }
  }
}
function Ka(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (It().state) {
      case "hover":
        Ut({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Va(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Ui(e.currentTarget) && e.preventDefault();
}
function qa(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Oe(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Oe((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function fb(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Kt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Oe(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function mb(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function hb({
  group: e,
  nextGroupSize: t,
  prevGroupSize: n,
  prevLayout: r
}) {
  if (n <= 0 || t <= 0 || n === t)
    return r;
  let o = 0, a = 0, s = !1;
  const i = /* @__PURE__ */ new Map(), l = [];
  for (const d of e.panels) {
    const f = r[d.id] ?? 0;
    switch (d.panelConstraints.groupResizeBehavior) {
      case "preserve-pixel-size": {
        s = !0;
        const g = f / 100 * n, y = Oe(
          g / t * 100
        );
        i.set(d.id, y), o += y;
        break;
      }
      case "preserve-relative-size":
      default: {
        l.push(d.id), a += f;
        break;
      }
    }
  }
  if (!s || l.length === 0)
    return r;
  const c = 100 - o, u = { ...r };
  if (i.forEach((d, f) => {
    u[f] = d;
  }), a > 0)
    for (const d of l) {
      const f = r[d] ?? 0;
      u[d] = Oe(
        f / a * c
      );
    }
  else {
    const d = Oe(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function pb(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const $t = /* @__PURE__ */ new Map();
function gb(e) {
  let t = !0;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  be(
========
  ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const p of y) {
      const { borderBoxSize: h, target: b } = p;
      if (b === e.element) {
        if (t) {
          const w = Kt({ group: e });
          if (w === 0)
            return;
          const v = vt(e.id);
          if (!v)
            return;
          const S = Mr(e), k = v.defaultLayoutDeferred ? qa(S) : v.layout, P = hb({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: k
          }), I = Rt({
            layout: P,
            panelConstraints: S
          });
          if (!v.defaultLayoutDeferred && Mt(v.layout, I) && mb(
            v.derivedPanelConstraints,
            S
          ) && v.groupSize === w)
            return;
          ft(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: I,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        fb(e, b, h);
    }
  });
  a.observe(e.element), e.panels.forEach((y) => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    be(
========
    ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && a.observe(y.element);
  });
  const s = Kt({ group: e }), i = Mr(e), l = e.panels.map(({ id: y }) => y).join(",");
  let c = e.mutableState.defaultLayout;
  c && (pb(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? qa(i), d = Rt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  $t.set(
    f,
    ($t.get(f) ?? 0) + 1
  );
  const g = /* @__PURE__ */ new Map();
  return $i(e).forEach((y) => {
    y.separator && g.set(y.separator, y.panels);
  }), ft(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: g
  }), e.separators.forEach((y) => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    be(
========
    ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", Ha);
  }), $t.get(f) === 1 && (f.addEventListener("contextmenu", Da, !0), f.addEventListener("dblclick", Ba, !0), f.addEventListener("pointerdown", Ua, !0), f.addEventListener("pointerleave", ja), f.addEventListener("pointermove", Wa), f.addEventListener("pointerout", Ka), f.addEventListener("pointerup", Va, !0)), function() {
    t = !1, $t.set(
      f,
      Math.max(0, ($t.get(f) ?? 0) - 1)
    ), nb(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", Ha);
    }), $t.get(f) || (f.removeEventListener(
      "contextmenu",
      Da,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ba,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Ua,
      !0
    ), f.removeEventListener("pointerleave", ja), f.removeEventListener("pointermove", Wa), f.removeEventListener("pointerout", Ka), f.removeEventListener("pointerup", Va, !0)), a.disconnect();
  };
}
function yb() {
  const [e, t] = x({}), n = N(() => t({}), []);
  return [e, n];
}
function ao(e) {
  const t = is();
  return `${e ?? t}`;
}
const At = typeof window < "u" ? Ce : $;
function ln(e) {
  const t = _(e);
  return At(() => {
    t.current = e;
  }, [e]), N(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function so(...e) {
  return ln((t) => {
    e.forEach((n) => {
      if (n)
        switch (typeof n) {
          case "function": {
            n(t);
            break;
          }
          case "object": {
            n.current = t;
            break;
          }
        }
    });
  });
}
function io(e) {
  const t = _({ ...e });
  return At(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const qi = yn(null);
function bb(e, t) {
  const n = _({
    getLayout: () => ({}),
    setLayout: eb
  });
  $r(t, () => n.current, []), At(() => {
    Object.assign(
      n.current,
      Ki({ groupId: e })
    );
  });
}
function Ji({
  children: e,
  className: t,
  defaultLayout: n,
  disableCursor: r,
  disabled: o,
  elementRef: a,
  groupRef: s,
  id: i,
  onLayoutChange: l,
  onLayoutChanged: c,
  orientation: u = "horizontal",
  resizeTargetMinimumSize: d = {
    coarse: 20,
    fine: 10
  },
  style: f,
  ...g
}) {
  const y = _({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), p = ln((E) => {
    Mt(y.current.onLayoutChange, E) || (y.current.onLayoutChange = E, l == null || l(E));
  }), h = ln(
    (E, T) => {
      Mt(y.current.onLayoutChanged, E) || (y.current.onLayoutChanged = E, c == null || c(E, { isUserInteraction: T }));
    }
  ), b = ao(i), w = _(null), [v, S] = yb(), k = _({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = so(w, a);
  bb(b, s);
  const I = ln(
    (E, T) => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      const M = It(), D = $a(E), z = vt(E);
      if (z) {
        let j = !1;
        switch (M.state) {
          case "active": {
            j = M.hitRegions.some(
              (W) => W.group === D
========
      const R = Pt(), D = Ma(E), z = pt(E);
      if (z) {
        let W = !1;
        switch (R.state) {
          case "active": {
            W = R.hitRegions.some(
              (V) => V.group === D
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            );
            break;
          }
        }
        return {
          flexGrow: z.layout[T] ?? 1,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
          pointerEvents: j ? "none" : void 0
========
          pointerEvents: W ? "none" : void 0
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        };
      }
      if (n != null && n[T])
        return {
          flexGrow: n == null ? void 0 : n[T]
        };
    }
  ), L = io({
    defaultLayout: n,
    disableCursor: r
  }), A = K(
    () => ({
      get disableCursor() {
        return !!L.disableCursor;
      },
      getPanelStyles: I,
      id: b,
      orientation: u,
      registerPanel: (E) => {
        const T = k.current;
        return T.panels = Rr(u, [
          ...T.panels,
          E
        ]), S(), () => {
          T.panels = T.panels.filter(
            (M) => M !== E
          ), S();
        };
      },
      registerSeparator: (E) => {
        const T = k.current;
        return T.separators = Rr(u, [
          ...T.separators,
          E
        ]), S(), () => {
          T.separators = T.separators.filter(
            (M) => M !== E
          ), S();
        };
      },
      updatePanelProps: (E, { disabled: T }) => {
        const M = k.current.panels.find(
          (j) => j.id === E
        );
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
        M && (M.panelConstraints.disabled = T);
        const D = $a(b), z = vt(b);
        D && z && ft(D, {
          ...z,
          derivedPanelConstraints: Mr(D)
========
        R && (R.panelConstraints.disabled = T);
        const D = Ma(b), z = pt(b);
        D && z && ct(D, {
          ...z,
          derivedPanelConstraints: Er(D)
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        });
      },
      updateSeparatorProps: (E, {
        disabled: T,
        disableDoubleClick: M
      }) => {
        const D = k.current.separators.find(
          (z) => z.id === E
        );
        D && (D.disabled = T, D.disableDoubleClick = M);
      }
    }),
    [I, b, S, u, L]
  ), O = _(null);
  return At(() => {
    const E = w.current;
    if (E === null)
      return;
    const T = k.current;
    let M;
    if (L.defaultLayout !== void 0 && Object.keys(L.defaultLayout).length === T.panels.length) {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      M = {};
      for (const re of T.panels) {
        const le = L.defaultLayout[re.id];
        le !== void 0 && (M[re.id] = le);
========
      R = {};
      for (const ne of T.panels) {
        const ge = L.defaultLayout[ne.id];
        ge !== void 0 && (R[ne.id] = ge);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      }
    }
    const D = {
      disabled: !!o,
      element: E,
      id: b,
      mutableState: {
        defaultLayout: M,
        disableCursor: !!L.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    O.current = D;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    const z = gb(D), { defaultLayoutDeferred: j, derivedPanelConstraints: W, layout: te } = vt(D.id, !0);
    !j && W.length > 0 && (p(te), h(te, !1));
    const se = ro(b, (re) => {
      const { defaultLayoutDeferred: le, derivedPanelConstraints: oe, layout: ke } = re.next;
      if (le || oe.length === 0)
        return;
      const fe = D.panels.map(({ id: me }) => me).join(",");
      D.mutableState.layouts[fe] = ke, oe.forEach((me) => {
        if (me.collapsible) {
          const { layout: _e } = re.prev ?? {};
          if (_e) {
            const ie = Le(
              me.collapsedSize,
              ke[me.panelId]
            ), F = Le(
              me.collapsedSize,
              _e[me.panelId]
            );
            ie && !F && (D.mutableState.expandedPanelSizes[me.panelId] = _e[me.panelId]);
          }
        }
      });
      const de = It().state !== "active";
      p(ke), de && h(ke, re.isUserInteraction);
    });
    return () => {
      O.current = null, z(), se();
========
    const z = tb(D), { defaultLayoutDeferred: W, derivedPanelConstraints: V, layout: te } = pt(D.id, !0);
    !W && V.length > 0 && (p(te), h(te, !1));
    const ae = eo(b, (ne) => {
      const { defaultLayoutDeferred: ge, derivedPanelConstraints: re, layout: we } = ne.next;
      if (ge || re.length === 0)
        return;
      const he = D.panels.map(({ id: pe }) => pe).join(",");
      D.mutableState.layouts[he] = we, re.forEach((pe) => {
        if (pe.collapsible) {
          const { layout: Me } = ne.prev ?? {};
          if (Me) {
            const ce = _e(
              pe.collapsedSize,
              we[pe.panelId]
            ), ue = _e(
              pe.collapsedSize,
              Me[pe.panelId]
            );
            ce && !ue && (D.mutableState.expandedPanelSizes[pe.panelId] = Me[pe.panelId]);
          }
        }
      });
      const ye = Pt().state !== "active";
      p(we), ye && h(we, ne.isUserInteraction);
    });
    return () => {
      O.current = null, z(), ae();
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    };
  }, [
    o,
    b,
    h,
    p,
    u,
    v,
    L
  ]), $(() => {
    const E = O.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m(qi.Provider, { value: A, children: /* @__PURE__ */ m(
    "div",
    {
      ...g,
      className: t,
      "data-group": !0,
      "data-testid": b,
      id: b,
      ref: P,
      style: {
        height: "100%",
        width: "100%",
        overflow: "hidden",
        ...f,
        display: "flex",
        flexDirection: u === "horizontal" ? "row" : "column",
        flexWrap: "nowrap",
        // Inform the browser that the library is handling touch events for this element
        // but still allow users to scroll content within panels in the non-resizing direction
        // NOTE This is not an inherited style
        // See github.com/bvaughn/react-resizable-panels/issues/662
        touchAction: u === "horizontal" ? "pan-y" : "pan-x"
      },
      children: e
    }
  ) });
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
Ji.displayName = "Group";
function lo() {
  const e = Tt(qi);
  return be(
========
Bi.displayName = "Group";
function ao() {
  const e = kt(Fi);
  return ve(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function vb(e, t) {
  const { id: n } = lo(), r = _({
    collapse: ir,
    expand: ir,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: ir
  });
  $r(t, () => r.current, []), At(() => {
    Object.assign(
      r.current,
      Wi({ groupId: n, panelId: e })
    );
  });
}
function xr({
  children: e,
  className: t,
  collapsedSize: n = "0%",
  collapsible: r = !1,
  defaultSize: o,
  disabled: a,
  elementRef: s,
  groupResizeBehavior: i = "preserve-relative-size",
  id: l,
  maxSize: c = "100%",
  minSize: u = "0%",
  onResize: d,
  panelRef: f,
  style: g,
  ...y
}) {
  const p = !!l, h = ao(l), b = io({
    disabled: a
  }), w = _(null), v = so(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: P,
    registerPanel: I,
    updatePanelProps: L
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  } = lo(), A = d !== null, O = ln(
    (D, z, j) => {
      d == null || d(D, l, j);
========
  } = ao(), A = d !== null, O = sn(
    (D, z, W) => {
      d == null || d(D, l, W);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    }
  );
  At(() => {
    const D = w.current;
    if (D !== null) {
      const z = {
        element: D,
        id: h,
        idIsStable: p,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: A ? O : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: b.disabled,
          maxSize: c,
          minSize: u
        }
      };
      return I(z);
    }
  }, [
    i,
    n,
    r,
    o,
    A,
    h,
    p,
    c,
    u,
    O,
    I,
    b
  ]), $(() => {
    L(h, { disabled: a });
  }, [a, h, L]), vb(h, f);
  const E = () => {
    const D = S(k, h);
    if (D)
      return JSON.stringify(D);
  }, T = xt(
    (D) => ro(k, D),
    E,
    E
  );
  let M;
  return T ? M = JSON.parse(T) : o !== void 0 ? M = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : M = { flexGrow: 1 }, /* @__PURE__ */ m(
    "div",
    {
      ...y,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": h,
      id: h,
      ref: v,
      style: {
        ...wb,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...M
      },
      children: /* @__PURE__ */ m(
        "div",
        {
          className: t,
          style: {
            maxHeight: "100%",
            maxWidth: "100%",
            flexGrow: 1,
            overflow: "auto",
            ...g,
            // Inform the browser that the library is handling touch events for this element
            // but still allow users to scroll content within panels in the non-resizing direction
            // NOTE This is not an inherited style
            // See github.com/bvaughn/react-resizable-panels/issues/662
            touchAction: P === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
xr.displayName = "Panel";
const wb = {
  minHeight: 0,
  maxHeight: "100%",
  height: "auto",
  minWidth: 0,
  maxWidth: "100%",
  width: "auto",
  border: "none",
  borderWidth: 0,
  padding: 0,
  margin: 0
};
function Sb({
  layout: e,
  panelConstraints: t,
  panelId: n,
  panelIndex: r
}) {
  let o, a;
  const s = e[n], i = t.find(
    (l) => l.panelId === n
  );
  if (i) {
    const l = i.maxSize, c = i.collapsible ? i.collapsedSize : i.minSize, u = [r, r + 1];
    a = Rt({
      layout: mn({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Rt({
      layout: mn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n];
  }
  return {
    valueControls: n,
    valueMax: o,
    valueMin: a,
    valueNow: s
  };
}
function Xi({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = ao(a), c = io({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = x({}), [f, g] = x("inactive"), [y, p] = x(!1), h = _(null), b = so(h, o), {
    disableCursor: w,
    id: v,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: P
  } = lo(), I = S === "horizontal" ? "vertical" : "horizontal";
  At(() => {
    const O = h.current;
    if (O !== null) {
      const E = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: O,
        id: l
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      }, T = k(E), M = Zy(
        (z) => {
          g(
            z.next.state !== "inactive" && z.next.hitRegions.some(
              (j) => j.separator === E
========
      }, T = k(E), R = Oy(
        (z) => {
          g(
            z.next.state !== "inactive" && z.next.hitRegions.some(
              (W) => W.separator === E
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            ) ? z.next.state : "inactive"
          );
        }
      ), D = ro(
        v,
        (z) => {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
          const { derivedPanelConstraints: j, layout: W, separatorToPanels: te } = z.next, se = te.get(E);
          if (se) {
            const re = se[0], le = se.indexOf(re);
            d(
              Sb({
                layout: W,
                panelConstraints: j,
                panelId: re.id,
                panelIndex: le
========
          const { derivedPanelConstraints: W, layout: V, separatorToPanels: te } = z.next, ae = te.get(E);
          if (ae) {
            const ne = ae[0], ge = ae.indexOf(ne);
            d(
              sb({
                layout: V,
                panelConstraints: W,
                panelId: ne.id,
                panelIndex: ge
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
              })
            );
          }
        }
      );
      return () => {
        M(), D(), T();
      };
    }
  }, [v, l, k, c]), $(() => {
    P(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, P]);
  let L;
  n && !w && (L = "not-allowed");
  let A;
  if (n)
    A = "disabled";
  else
    switch (f) {
      case "active": {
        A = "active";
        break;
      }
      default:
        y ? A = "focus" : A = f;
    }
  return /* @__PURE__ */ m(
    "div",
    {
      ...i,
      "aria-controls": u.valueControls,
      "aria-disabled": n || void 0,
      "aria-orientation": I,
      "aria-valuemax": u.valueMax,
      "aria-valuemin": u.valueMin,
      "aria-valuenow": u.valueNow,
      children: e,
      className: t,
      "data-separator": A,
      "data-testid": l,
      id: l,
      onBlur: () => p(!1),
      onFocus: () => p(!0),
      ref: b,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: L,
        ...s,
        flexGrow: 0,
        flexShrink: 0,
        // Inform the browser that the library is handling touch events for this element
        // See github.com/bvaughn/react-resizable-panels/issues/662
        touchAction: "none"
      },
      tabIndex: n ? void 0 : 0
    }
  );
}
Xi.displayName = "Separator";
const co = 30, uo = 65, hn = 50, kb = 100 - uo, Tb = 100 - co;
function Eb(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(uo, Math.max(co, t)) : hn;
}
function fo(e) {
  return 100 - e;
}
function Dt(e) {
  return `${e}%`;
}
const mo = "reader-document", pn = "reader-assistant", Gi = "retainpdf.reader.ai-split-layout.v1", Pb = {
  [mo]: fo(hn),
  [pn]: hn
};
function ho(e) {
  const t = Eb(e == null ? void 0 : e[pn]);
  return {
    [mo]: fo(t),
    [pn]: t
  };
}
function Ib() {
  try {
    const e = JSON.parse(localStorage.getItem(Gi) || "null");
    return ho(e);
  } catch {
    return Pb;
  }
}
function Mb(e) {
  try {
    localStorage.setItem(Gi, JSON.stringify(ho(e)));
  } catch {
  }
}
function lr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ho(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[pn]}vw`
  );
}
function Rb() {
  const e = _(null), [t] = x(Ib);
  Ce(() => {
    const o = e.current;
    return lr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = N((o) => {
    lr(e.current, o);
  }, []), r = N((o, a) => {
    lr(e.current, o), a.isUserInteraction && Mb(o);
  }, []);
  return /* @__PURE__ */ R(
    Ji,
    {
      id: "reader-ai-split",
      className: "reader-ai-split-resizer",
      elementRef: e,
      orientation: "horizontal",
      defaultLayout: t,
      onLayoutChange: n,
      onLayoutChanged: r,
      resizeTargetMinimumSize: { fine: 12, coarse: 28 },
      children: [
        /* @__PURE__ */ m(
          xr,
          {
            id: mo,
            defaultSize: Dt(fo(hn)),
            minSize: Dt(kb),
            maxSize: Dt(Tb)
          }
        ),
        /* @__PURE__ */ m(
          Xi,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
          xr,
          {
            id: pn,
            defaultSize: Dt(hn),
            minSize: Dt(co),
            maxSize: Dt(uo)
          }
        )
      ]
    }
  );
}
function xb({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = x(!1);
  if ($(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ R("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ R("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ m(V, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-error-notice-dismiss",
        "aria-label": "关闭提示",
        onClick: () => o(!0),
        children: "×"
      }
    )
  ] });
}
function Nb({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return !e && !t ? /* @__PURE__ */ m(xb, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ R(we, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ R("div", { className: "reader-boot-loading-card", children: [
========
  return !e && !t ? /* @__PURE__ */ m(hb, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ M(Se, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ M("div", { className: "reader-boot-loading-card", children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ m(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ R("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ m("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ m(V, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function _b(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Ab() {
  const [e, t] = x(!1), n = is(), r = _(null), o = Si(), a = K(() => [...Bd, ..._h(o)], [o]);
========
function yb() {
  const [e, t] = x(!1), n = es(), r = _(null), o = mi(), a = K(() => [...$d, ...Ih(o)], [o]);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  return $(() => {
    if (!e) return;
    const s = (l) => {
      const c = r.current;
      c && l.target instanceof Node && !c.contains(l.target) && t(!1);
    }, i = (l) => {
      l.key === "Escape" && (l.preventDefault(), t(!1));
    };
    return document.addEventListener("mousedown", s), window.addEventListener("keydown", i), () => {
      document.removeEventListener("mousedown", s), window.removeEventListener("keydown", i);
    };
  }, [e]), $(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || _b(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ R("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((s) => !s),
        children: /* @__PURE__ */ m(tc, { ...Ne, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ R(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ R("div", { className: "reader-react-shortcuts-head", children: [
            /* @__PURE__ */ m("strong", { children: "快捷键" }),
            /* @__PURE__ */ m(
              "button",
              {
                type: "button",
                className: "reader-react-shortcuts-close reader-floating-close",
                "aria-label": "关闭",
                onClick: () => t(!1),
                children: "×"
              }
            )
          ] }),
          /* @__PURE__ */ m("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ R("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ m("h3", { children: s.title }),
            /* @__PURE__ */ m("ul", { children: s.items.map((i) => /* @__PURE__ */ R("li", { children: [
              /* @__PURE__ */ m("kbd", { children: i.keys }),
              /* @__PURE__ */ m("span", { children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ m("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const Lb = ["source", "sideBySide", "translated"], Cb = { source: "", translated: "", sideBySide: "" };
function $b(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = $n(e.sourceUrl), n = $n(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return pc({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Db(e) {
  const [t, n] = x(() => /* @__PURE__ */ new Set()), r = K(
    () => e ? $b(e) : Cb,
    [e]
  ), o = K(
    () => Lb.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
========
function Sb(e) {
  const [t, n] = x(() => /* @__PURE__ */ new Set()), r = K(
    () => e ? wb(e) : vb,
    [e]
  ), o = K(
    () => bb.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    [e == null ? void 0 : e.sourceOnly]
  ), a = N(async (s) => {
    if (!e) return;
    const i = $n(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? hc(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await gc(
          e.fetchProtected,
          i,
          l,
          l,
          null,
          (c) => n((u) => {
            const d = new Set(u);
            return c ? d.add(s) : d.delete(s), d;
          })
        );
      } catch (l) {
        const c = l instanceof Error ? l.message : "下载失败";
        yc(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Ob = {
  source: ms,
  sideBySide: hs,
  translated: ps
}, Fb = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function zb(e) {
  const t = Ge(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Db(n), i = _(null);
  return $(() => {
    const l = () => {
      var d;
      (d = i.current) != null && d.open && (i.current.open = !1);
    }, c = (d) => {
      i.current && !i.current.contains(d.target) && l();
    }, u = (d) => {
      d.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", c), document.addEventListener("keydown", u), () => {
      document.removeEventListener("pointerdown", c), document.removeEventListener("keydown", u);
    };
  }, []), /* @__PURE__ */ R("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ R("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ m(nc, { ...Ne, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = kl[l], u = $n(r[l]), d = a.has(l), f = !!u && !d, g = f ? "" : Tl(l, r), y = Ob[l];
      return /* @__PURE__ */ R(
        "button",
        {
          type: "button",
          id: `reader-download-${l}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${c.label}` : g,
          onClick: () => {
            i.current && (i.current.open = !1), s(l);
          },
          children: [
            /* @__PURE__ */ m(y, { ...Ne, "aria-hidden": !0 }),
            /* @__PURE__ */ R("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ R("span", { className: "reader-download-action-label", children: [
                Fb[l],
                " PDF"
              ] }),
              g ? /* @__PURE__ */ m("span", { className: "reader-download-action-reason", children: g }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const Bb = "retainpdf:reader:bookmarks:v1:", Hb = 200;
function po() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Yi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Bb}${t}` : "";
}
function Ub(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function cn(e, t = po()) {
  const n = Yi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = Ub(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Nr = /* @__PURE__ */ new Set();
function jb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Nr.add(n), () => {
    Nr.delete(n);
  };
}
function _r(e, t, n) {
  const r = Yi(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Hb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Nr]) a(e);
  return o;
}
function Wb(e, t, n = "", { storage: r = po(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = cn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? _r(e, a.filter((i) => i.page !== s), r) : _r(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function Kb(e, t, n = po()) {
  return _r(e, cn(e, n).filter((r) => r.page !== t), n);
}
function Vb(e, t) {
  var r, o, a, s;
  let n = null;
  for (const i of e || []) {
    if (`${(i == null ? void 0 : i.regionType) || ""}` != "heading") continue;
    const l = Number(((r = i.source) == null ? void 0 : r.page) ?? ((o = i.translated) == null ? void 0 : o.page));
    if (!Number.isFinite(l) || l > t) continue;
    const c = `${((a = i.translated) == null ? void 0 : a.text) || i.markdown || ((s = i.source) == null ? void 0 : s.text) || ""}`.replace(/\s+/g, " ").trim();
    if (!c) continue;
    const u = Number(i.readingOrder) || 0;
    (!n || l > n.page || l === n.page && u >= n.order) && (n = { page: l, order: u, text: c });
  }
  return n ? n.text.slice(0, 60) : "";
}
function Zi(e, t) {
  const [n, r] = x(() => cn(e));
  $(() => (r(cn(e)), jb(e, () => r(cn(e)))), [e]);
  const o = N((s) => {
    r(Wb(e, s, Vb(t, s)));
  }, [e, t]), a = N((s) => r(Kb(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
const qb = "retainpdf:reader:favorites:v1:", Jb = 500, go = 2e3;
function yo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Qi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${qb}${t}` : "";
}
function Xb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, go), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function jt(e, t = yo()) {
  const n = Qi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Xb(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Ar = /* @__PURE__ */ new Set();
function Gb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ar.add(n), () => {
    Ar.delete(n);
  };
}
function el(e, t, n) {
  const r = Qi(e), o = t.slice(0, Jb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Ar]) a(e);
  return o;
}
function bo(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, go);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function tl(e, t, { storage: n = yo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Zb } = {}) {
  const a = jt(e, n), s = `${t.text || ""}`.trim().slice(0, go), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || bo(a, s, i) ? a : el(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Yb(e, t, n = yo()) {
  return el(e, jt(e, n).filter((r) => r.id !== t), n);
}
function Zb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function nl(e) {
  const [t, n] = x(() => jt(e));
  $(() => (n(jt(e)), Gb(e, () => n(jt(e)))), [e]);
  const r = N(
    (a) => n(tl(e, a)),
    [e]
  ), o = N((a) => n(Yb(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function Qb({ filled: e }) {
  return /* @__PURE__ */ m(rc, { ...Ne, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function ev({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = Zi(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ R("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
        "aria-pressed": i,
        "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
        title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
        onClick: () => a(s),
        children: /* @__PURE__ */ m(Qb, { filled: i })
      }
    ),
    /* @__PURE__ */ m(tv, { scope: e })
  ] });
}
function tv({ scope: e }) {
  var l;
  const [t, n] = x(!1), r = _(null), { favorites: o, remove: a } = nl(e), s = (l = Ge()) == null ? void 0 : l.goToPage;
  $(() => {
    if (!t) return;
    const c = (d) => {
      var f;
      (f = r.current) != null && f.contains(d.target) || n(!1);
    }, u = (d) => {
      d.key === "Escape" && n(!1);
    };
    return document.addEventListener("pointerdown", c, !0), document.addEventListener("keydown", u), () => {
      document.removeEventListener("pointerdown", c, !0), document.removeEventListener("keydown", u);
    };
  }, [t]);
  const i = o.length;
  return /* @__PURE__ */ R("span", { className: "reader-favorites", ref: r, children: [
    /* @__PURE__ */ m(
      V,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ m(ks, { ...Ne, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ R("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ R("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ m("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ m("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ R("li", { children: [
        /* @__PURE__ */ R(
          V,
          {
            className: "reader-favorites-jump",
            "data-reader-peek": "",
            title: `翻到第 ${c.page} 页`,
            onClick: () => {
              s == null || s(c.page, c.pane), n(!1);
            },
            children: [
              /* @__PURE__ */ m("span", { className: "reader-favorites-text", children: c.text }),
              /* @__PURE__ */ R("span", { className: "reader-favorites-page", children: [
                "p.",
                c.page,
                c.pane === "translated" ? " · 译文" : ""
              ] })
            ]
          }
        ),
        /* @__PURE__ */ m(
          V,
          {
            className: "reader-favorites-remove",
            "aria-label": `删掉第 ${c.page} 页这段收藏`,
            title: "删掉",
            onClick: () => a(c.id),
            children: /* @__PURE__ */ m(ot, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ m("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function nv(e) {
  const t = Ge(), n = Yr(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? vn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = wu(a), d = a > Us + 1e-3, f = a < Un - 1e-3, g = Ot(r, zt()), y = g >= Un ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [p, h] = x(!1), [b, w] = x(`${i}`);
  $(() => {
    p || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, p]);
  const v = () => {
    if (h(!1), !c || l <= 0)
      return;
    const S = Number(`${b}`.trim());
    c(jn(S, l));
  };
  return /* @__PURE__ */ R("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ R("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        ev,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: l,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ R("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "页码", children: p ? /* @__PURE__ */ R(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (S) => {
            S.preventDefault(), v();
          },
          children: [
            /* @__PURE__ */ m(
              "input",
              {
                className: "reader-react-hud-page-input",
                type: "text",
                inputMode: "numeric",
                pattern: "[0-9]*",
                "aria-label": "跳转到页码",
                value: b,
                autoFocus: !0,
                onChange: (S) => w(S.target.value.replace(/[^\d]/g, "")),
                onBlur: v,
                onKeyDown: (S) => {
                  S.key === "Escape" && (S.preventDefault(), h(!1), w(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ R("span", { className: "reader-react-hud-page-suffix", children: [
              "/ ",
              l || "—"
            ] })
          ]
        }
      ) : /* @__PURE__ */ m(
        "button",
        {
          type: "button",
          className: "reader-react-hud-page reader-react-hud-page-btn",
          "aria-label": l > 0 ? `跳转页码，当前第 ${i} 页，共 ${l} 页` : "页码",
          title: l > 0 ? "点击输入页码跳转" : void 0,
          disabled: !c || l <= 0,
          onClick: () => {
            !c || l <= 0 || (w(`${i}`), h(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "显示", children: /* @__PURE__ */ m(
        V,
        {
          className: "reader-react-hud-btn reader-react-hud-doc-dark",
          "aria-pressed": t.docDark ? "true" : "false",
          "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
          title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
          onClick: t.toggleDocDark,
          children: /* @__PURE__ */ m(oc, { ...Ne, "aria-hidden": !0 })
        }
      ) }) : null,
      /* @__PURE__ */ R("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(dn(a, -1)),
            children: /* @__PURE__ */ m(ws, { ...Ne, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ R(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${u}%，点击${y}`,
            title: y,
            onClick: () => s(g),
            children: [
              u,
              "%"
            ]
          }
        ),
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "放大",
            disabled: !f,
            onClick: () => s(dn(a, 1)),
            children: /* @__PURE__ */ m(Ss, { ...Ne, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ R("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ m(Ab, {}) })
    ] })
  ] });
}
function Ja(e) {
  var t, n;
  return qs(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function rv(e) {
  const [t, n] = x(() => ({
    scope: e,
    panel: Ja(rt(e))
  }));
  $(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ja(rt(e))
    });
  }, [e]), $(() => {
    t.scope === e && Kn(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = N((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Lr = "download-toast";
function ov({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ R("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ R("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ m("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ m("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ m("div", { className: "download-toast-track", children: /* @__PURE__ */ m("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ m("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function av(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    ur.dismiss(Lr);
    return;
  }
  ur.custom(
    () => /* @__PURE__ */ m(ov, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Lr, duration: 1 / 0 }
  );
}
function sv() {
  const e = N((t) => {
    t && (t.setState = av, t.hide = () => ur.dismiss(Lr));
  }, []);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ m(Ll, { position: "bottom-right" }),
========
  return /* @__PURE__ */ M(Se, { children: [
    /* @__PURE__ */ m(Ml, { position: "bottom-right" }),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Xa = { itemId: null, origin: null };
function iv() {
  let e = Xa;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Xa : { itemId: n, origin: r };
        for (const o of t) o();
      }
    },
    subscribe(n) {
      return t.add(n), () => {
        t.delete(n);
      };
    }
  };
}
const Ga = ["ask"];
function lv(e) {
  const t = (n) => {
    const r = Ga.indexOf(n.id);
    return r < 0 ? Ga.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Cr({
  place: e,
  active: t = null,
  extensions: n = Qr
}) {
  const r = e === "side" ? lv(n) : n, [o, a] = x(null), s = Si(), i = (f) => {
    var g;
    return (((g = s.find((y) => y.id === f)) == null ? void 0 : g.contribution.toolbarItems) ?? []).filter((y) => (y.place ?? "side") === e);
  }, l = () => a(null), c = (() => {
    if (!o) return null;
    for (const { id: f } of r)
      for (const g of i(f)) {
        if (`${f}:${g.key}:popup` === o && g.popup) return g.popup(l);
        if (`${f}:${g.key}:dropdown` === o && g.dropdown) return g.dropdown(l);
      }
    return null;
  })(), u = _(null);
  $(() => {
    if (!o) return;
    const f = (y) => {
      var p;
      (p = u.current) != null && p.contains(y.target) || l();
    }, g = (y) => {
      y.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", g), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", g);
    };
  }, [o]);
  const d = r.map((f) => {
    const g = i(f.id), y = e === "side" ? eo([f]) : [];
    return !g.length && !y.length ? null : /* @__PURE__ */ R(Wn, { children: [
      g.map((p) => {
        const h = `${f.id}:${p.key}`, b = p.Icon;
        return /* @__PURE__ */ R("span", { className: "reader-bar-tool-group", "data-has-dropdown": p.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            V,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": p.label,
              title: p.title || p.label,
              "aria-pressed": !!p.pressed || o === `${h}:popup`,
              "aria-expanded": p.popup ? o === `${h}:popup` : void 0,
              "data-bar-tool": p.key,
              onClick: () => {
                var w;
                if (p.popup) {
                  a((v) => v === `${h}:popup` ? null : `${h}:popup`);
                  return;
                }
                (w = p.onClick) == null || w.call(p), l();
              },
              children: e === "compare" ? /* @__PURE__ */ m(On, { ...jo, "aria-hidden": !0 }) : p.mark ?? /* @__PURE__ */ m(b, { ...Ne, "aria-hidden": !0 })
            }
          ),
          p.dropdown ? /* @__PURE__ */ m(
            V,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${p.label}：选项`,
              title: `${p.label}的选项`,
              "aria-expanded": o === `${h}:dropdown`,
              "data-bar-tool-caret": p.key,
              onClick: () => a((w) => w === `${h}:dropdown` ? null : `${h}:dropdown`),
              children: /* @__PURE__ */ m(On, { ...jo, "aria-hidden": !0 })
            }
          ) : null
        ] }, h);
      }),
      y.length ? /* @__PURE__ */ m(Hy, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ R("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const Ya = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, cv = [];
function uv({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ R("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ R(V, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(Ts, { ...Ne, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function dv({
  tab: e,
  onTab: t,
  onClose: n,
  onJump: r,
  query: o,
  onQuery: a,
  term: s,
  focusSignal: i = 0,
  pinned: l = !1,
  bookmarkPane: c,
  visitedPane: u,
  issuesPane: d,
  issueCount: f = 0
}) {
  var L;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const g = ((L = Ge()) == null ? void 0 : L.regions) ?? cv, y = K(() => pf(g, s), [g, s]), [p, h] = x(-1);
========
  const g = ((L = Je()) == null ? void 0 : L.regions) ?? Jb, y = K(() => uf(g, s), [g, s]), [p, h] = x(-1);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  $(() => h(-1), [s]);
  const b = _(null), w = _(null), v = _(n);
  v.current = n, $(() => {
    if (l) return;
    const A = (E) => {
      var M, D;
      const T = E.target;
      !T || (M = w.current) != null && M.contains(T) || (D = T.closest) != null && D.call(T, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, O = (E) => {
      E.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", A, !0), document.addEventListener("keydown", O), () => {
      document.removeEventListener("pointerdown", A, !0), document.removeEventListener("keydown", O);
    };
  }, [l]);
  const S = _(null);
  $(() => {
    var A;
    e === "search" && ((A = b.current) == null || A.focus());
  }, [e, i]), $(() => {
    var A, O, E;
    e === "search" && p >= 0 && ((E = (O = (A = S.current) == null ? void 0 : A.querySelector('[aria-current="true"]')) == null ? void 0 : O.scrollIntoView) == null || E.call(O, { block: "nearest" }));
  }, [e, p]);
  const k = (A) => {
    const O = y[A];
    O && (h(A), r(O.itemId));
  }, P = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], I = P.includes(e) ? e : "search";
  return /* @__PURE__ */ R("aside", { ref: w, className: "reader-finder", "data-finder-tab": I, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Ya[I]}`, children: [
    /* @__PURE__ */ R("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: P.map((A) => /* @__PURE__ */ R(V, { className: "reader-finder-tab", role: "tab", "aria-selected": I === A, onClick: () => t(A), children: [
        Ya[A],
        A === "issues" && f ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, A)) }),
      /* @__PURE__ */ m(V, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(ot, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    I === "bookmarks" ? c : I === "visited" ? u : I === "issues" ? d : null,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    I !== "search" ? null : /* @__PURE__ */ R(we, { children: [
      /* @__PURE__ */ R("div", { className: "reader-finder-search", children: [
========
    I !== "search" ? null : /* @__PURE__ */ M(Se, { children: [
      /* @__PURE__ */ M("div", { className: "reader-finder-search", children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
        /* @__PURE__ */ m(
          Fr,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (A) => a(A.target.value),
            onKeyDown: (A) => {
              A.key === "Enter" ? (A.preventDefault(), k(gf(p, y.length, A.shiftKey))) : A.key === "Escape" && (A.preventDefault(), l ? A.currentTarget.blur() : n()), A.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${p >= 0 ? `第 ${p + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${p < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: S, className: "reader-finder-list", children: y.map((A, O) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ R(V, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": O === p ? "true" : void 0, onClick: () => k(O), children: [
        /* @__PURE__ */ R("span", { className: "reader-finder-entry-text", children: [
          A.snippet.slice(0, A.at),
          /* @__PURE__ */ m("mark", { children: A.snippet.slice(A.at, A.at + A.length) }),
          A.snippet.slice(A.at + A.length)
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: A.page })
      ] }) }, A.itemId)) })
    ] })
  ] });
}
function rl(e, t = []) {
  for (const n of e)
    t.push(n), rl(n.children, t);
  return t;
}
const fv = 24, tn = 28, Za = 15;
function ol(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function mv(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: rl(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function hv(e, t) {
  let n = null, r = null, o = !1;
  for (const a of e) {
    const s = (i, l) => {
      if (i.page === null || i.page > t) return;
      const c = !l && o && (r == null ? void 0 : r.id) === a.id;
      (!r || i.page > (r.page ?? 0) || i.page === r.page && c) && (r = i, o = l, n = a.id);
    };
    s(a, !0);
    for (const i of a.children) s(i, !1);
  }
  return { chapterId: n, nodeId: (r == null ? void 0 : r.id) ?? null };
}
function pv(e, t) {
  const n = ol(e) > fv, r = Math.max(1, Math.ceil(e.length / tn)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= tn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(tn / 2)), o.length - tn);
  return o.slice(s, s + tn);
}
function gv(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const yv = [];
function Qa({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var O, E;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const s = ((O = Ge()) == null ? void 0 : O.regions) ?? yv, i = ((E = Yr()) == null ? void 0 : E.currentPage) ?? 1, l = K(() => mv(e, ff(s)), [e, s]), c = K(() => hv(l, i), [l, i]), u = K(() => pv(l, c), [l, c]), d = ol(l), [f, g] = x(""), y = K(() => gv(l, f), [l, f]), [p, h] = x(() => /* @__PURE__ */ new Set()), b = _(null), w = _(!1), v = () => {
========
  const s = ((O = Je()) == null ? void 0 : O.regions) ?? nv, i = ((E = Jr()) == null ? void 0 : E.currentPage) ?? 1, l = K(() => Zb(e, sf(s)), [e, s]), c = K(() => Qb(l, i), [l, i]), u = K(() => ev(l, c), [l, c]), d = Gi(l), [f, g] = x(""), y = K(() => tv(l, f), [l, f]), [p, h] = x(() => /* @__PURE__ */ new Set()), b = _(null), w = _(!1), v = () => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    c.chapterId && !p.has(c.chapterId) && h((T) => new Set(T).add(c.chapterId)), w.current = !0;
  };
  if ($(() => {
    (r || o) && v();
  }, [r, o]), Ce(() => {
    var T, M, D;
    w.current && (w.current = !1, (D = (M = (T = b.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : M.scrollIntoView) == null || D.call(M, { block: "center" }));
  }), !l.length) return null;
  const S = (T) => h((M) => {
    const D = new Set(M);
    return D.has(T) ? D.delete(T) : D.add(T), D;
  }), k = (T, M) => {
    h((D) => D.has(M) ? D : new Set(D).add(M)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, P = !!f.trim(), I = (T, M) => /* @__PURE__ */ R(
    V,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === c.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => k(T, M),
      children: [
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ R("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  ), L = r ? "取消固定" : "固定在左边", A = /* @__PURE__ */ R(we, { children: [
    /* @__PURE__ */ R("div", { className: "reader-toc-head", children: [
========
  ), L = r ? "取消固定" : "固定在左边", A = /* @__PURE__ */ M(Se, { children: [
    /* @__PURE__ */ M("div", { className: "reader-toc-head", children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(V, { className: "reader-toc-pin", "aria-label": L, title: L, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ m(ac, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(fs, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Za ? /* @__PURE__ */ R("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(Ts, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        Fr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (T) => g(T.target.value),
          onKeyDown: (T) => {
            T.stopPropagation(), T.key === "Escape" && (f ? g("") : (T.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ m(V, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => g(""), children: /* @__PURE__ */ m(ot, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: b, children: y.length ? y.map((T) => {
      const M = P || p.has(T.id);
      return /* @__PURE__ */ R("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ R("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ m(
            V,
            {
              className: "reader-toc-caret",
              "aria-expanded": M,
              "aria-label": `${M ? "收起" : "展开"}「${T.title}」`,
              onClick: () => S(T.id),
              children: M ? /* @__PURE__ */ m(On, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ m(vs, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          I(T, T.id)
        ] }),
        M ? T.children.map((D) => /* @__PURE__ */ m("div", { children: I(D, T.id) }, D.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: A }) : /* @__PURE__ */ R(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (T) => {
        r && T.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (T) => {
        !r && !T.currentTarget.contains(T.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ m("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ m("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": d <= Za ? "true" : void 0, children: A })
      ]
    }
  );
}
function bv({ active: e }) {
  return /* @__PURE__ */ R("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ m(Cr, { place: "side", active: e }),
    /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(zb, {})
  ] });
}
const vv = ".textLayer", es = 8, wv = 34, Sv = 56;
function kv(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ln(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Rp(n);
  if (!r) return null;
  const o = Ei(e);
  if (!o) return null;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const a = r.closest(`[${Me}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Me)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Pe)) === "translated" ? "translated" : "source",
========
  const a = r.closest(`[${Ie}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ie)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Ee)) === "translated" ? "translated" : "source",
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    layer: r
  };
}
async function al(e) {
  var t, n;
  try {
    if ((n = (t = globalThis.navigator) == null ? void 0 : t.clipboard) != null && n.writeText)
      return await globalThis.navigator.clipboard.writeText(e), !0;
  } catch {
  }
  try {
    return document.execCommand("copy");
  } catch {
    return !1;
  }
}
const sl = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Tv(e) {
  const t = Ln();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: sl ? "⌘C" : "Ctrl+C", onSelect: () => {
    al(t.text);
  } }];
  if (e) {
    const r = bo(jt(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        tl(e, t);
      }
    });
  }
  return n;
}
function Ev(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Pv(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Iv(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function ts(e, t) {
  const n = kv(e), r = n == null ? void 0 : n.closest(vv), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Ev(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = Pp(Pv(l), s - i);
  if (!c) return null;
  const u = Iv(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Mv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = ts(t.startContainer, "start"), r = ts(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Rv(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(wr);
    if (!c) continue;
    const u = c.closest(`.${bn}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const g of f.getClientRects()) {
        const y = Math.max(g.left, d.left), p = Math.min(g.right, d.right);
        p - y > 0.5 && o.push({ left: y, top: g.top, right: p, bottom: g.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Ip(o);
}
function xv({ scope: e, menuItemsAt: t }) {
  const n = _(null), r = _(!1), o = _(!1), a = _(0), s = _(t);
  s.current = t;
  const [i, l] = x(null), c = _(null), u = N(() => {
    var P;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const g = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, y = Rv(g), p = f.getBoundingClientRect();
    for (; f.children.length > y.length; ) f.lastElementChild.remove();
    if (y.forEach((I, L) => {
      const A = f.children[L] ?? f.appendChild(document.createElement("div"));
      A.className = "reader-selection-band", A.style.left = `${I.left - p.left}px`, A.style.top = `${I.top - p.top}px`, A.style.width = `${I.right - I.left}px`, A.style.height = `${I.bottom - I.top}px`;
    }), !r.current) return;
    const h = Ln(g);
    if (!h || !y.length) {
      r.current = !1, l(null);
      return;
    }
    const b = y[0], w = y[y.length - 1], v = (Math.min(...y.map((I) => I.left)) + Math.max(...y.map((I) => I.right))) / 2 - p.left, S = b.top - p.top - es - wv, k = S >= Sv ? S : w.bottom - p.top + es;
    l((I) => {
      var E;
      const L = I && I.text === h.text ? I.actions : s.current({
        target: h.layer,
        clientX: (b.left + b.right) / 2,
        clientY: (b.top + b.bottom) / 2,
        page: h.page
      }).filter((T) => T.inSelectionBar), A = ((E = c.current) == null ? void 0 : E.offsetWidth) || 220, O = Math.min(Math.max(v, A / 2 + 8), p.width - A / 2 - 8);
      return I && I.text === h.text && Math.abs(I.left - O) < 0.5 && Math.abs(I.top - k) < 0.5 ? I : { left: O, top: k, text: h.text, page: h.page, pane: h.pane, actions: L };
    });
  }, []), d = N(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return $(() => {
    const f = n.current, g = f == null ? void 0 : f.parentElement, y = f == null ? void 0 : f.closest(`.${Fs}`);
    if (!f || !g) return;
    const p = () => {
      y && delete y.dataset.selectPane;
    }, h = (S) => {
      var I, L, A;
      const k = S.target;
      if (k && ((I = c.current) != null && I.contains(k))) return;
      r.current = !1, l(null);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      const P = (A = (L = k == null ? void 0 : k.closest) == null ? void 0 : L.call(k, `[${Me}][${Pe}]`)) == null ? void 0 : A.getAttribute(Pe);
========
      const P = (A = (L = k == null ? void 0 : k.closest) == null ? void 0 : L.call(k, `[${Ie}][${Ee}]`)) == null ? void 0 : A.getAttribute(Ee);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
      o.current = !!P && S.button === 0, y && P && S.button === 0 && (y.dataset.selectPane = P);
    }, b = (S) => {
      var I;
      p();
      const k = o.current;
      if (o.current = !1, S.button !== 0 || !k) return;
      const P = ((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) ?? null;
      Ln(P) && (Mv(P), r.current = !0, d());
    }, w = (S) => {
      const k = Ln();
      !k || !S.clipboardData || (S.clipboardData.setData("text/plain", k.text), S.preventDefault());
    }, v = (S) => {
      S.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return g.addEventListener("pointerdown", h, !0), window.addEventListener("pointerup", b), window.addEventListener("pointercancel", p), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", v), g.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      p(), a.current && cancelAnimationFrame(a.current), g.removeEventListener("pointerdown", h, !0), window.removeEventListener("pointerup", b), window.removeEventListener("pointercancel", p), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", v), g.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }, [d]), /* @__PURE__ */ R(we, { children: [
========
  }, [d]), /* @__PURE__ */ M(Se, { children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ m(
      Nv,
      {
        ref: c,
        bar: i,
        scope: e,
        onDone: () => {
          r.current = !1, l(null);
        }
      }
    ) : null
  ] });
}
function Nv({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = nl(t), s = !!t && !!bo(o, e.text, e.page), [i, l] = x(!1);
  return $(() => {
    if (!i) return;
    const c = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(c);
  }, [i]), /* @__PURE__ */ R(
    "div",
    {
      ref: r,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        /* @__PURE__ */ R(
          V,
          {
            className: "reader-selection-action",
            title: sl ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              al(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ m(Dr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(ds, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: i ? "已复制" : "复制" })
            ]
          }
        ),
        t ? /* @__PURE__ */ R(
          V,
          {
            className: "reader-selection-action",
            "aria-pressed": s,
            title: s ? "已收藏，在左下角「收藏」（星）里" : "收藏这段，在左下角「收藏」（星）里翻回来",
            onClick: () => {
              s || a({ text: e.text, page: e.page, pane: e.pane });
            },
            children: [
              /* @__PURE__ */ m(ks, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: s ? "已收藏" : "收藏" })
            ]
          }
        ) : null,
        e.actions.map((c) => /* @__PURE__ */ R(
          V,
          {
            className: "reader-selection-action",
            title: c.hint ? `${c.label}（${c.hint}）` : c.label,
            onClick: () => {
              n(), c.onSelect();
            },
            children: [
              /* @__PURE__ */ m(bs, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: c.inSelectionBar })
            ]
          },
          c.key
        ))
      ]
    }
  );
}
function _v(e) {
  const [t, n] = x([]);
  return $(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = at().loadIssues;
    } catch {
      o = void 0;
    }
    if (!r || !o) return;
    let a = !1;
    return o(r).then((s) => {
      a || n(Array.isArray(s) ? s : []);
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e]), t;
}
function Av(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const Lv = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Cv = ["failed", "content", "layout"];
function $v(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Dv(e, t, n) {
  const r = _v(e), [o, a] = x(-1);
  $(() => a(-1), [r]);
  const s = N((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = _({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, $(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || $v(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: g } = i.current, y = Av(u, d, f, c.shiftKey);
      y < 0 || (c.preventDefault(), g(y));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function Ov(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Fv(e) {
  var r;
  if (e.shiftKey || Ov(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  if (!(t != null && t.closest(`.${Bs}`))) return null;
  const n = Number((r = t.closest(`[${Me}]`)) == null ? void 0 : r.getAttribute(Me)) || 0;
========
  if (!(t != null && t.closest(`.${As}`))) return null;
  const n = Number((r = t.closest(`[${Ie}]`)) == null ? void 0 : r.getAttribute(Ie)) || 0;
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  return { x: e.clientX, y: e.clientY, page: n };
}
function zv({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = _(null);
  if ($(() => {
    if (!e) return;
    const l = (u) => {
      var d;
      (d = o.current) != null && d.contains(u.target) || t();
    }, c = (u) => {
      u.key === "Escape" && t();
    };
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c);
    };
  }, [e, t]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ R("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ R(
      V,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: l.hint,
        onClick: () => {
          l.onSelect(), t();
        },
        children: [
          l.label,
          l.hint ? /* @__PURE__ */ m("kbd", { children: l.hint }) : null
        ]
      },
      l.key
    )) }) : null,
    r.map((l) => /* @__PURE__ */ m(Wn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function Bv({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ R("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ m("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ m(
      V,
      {
        className: "reader-pending-edits-act",
        size: "sm",
        variant: "primary",
        "data-block-edit-action": "rerender",
        onClick: () => {
          e.startRerender();
        },
        children: "重新排版"
      }
    ) : null
  ] });
}
const il = "retainpdf:reader:doc-theme:v1", ns = "data-reader-doc";
function ll() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Hv(e = ll()) {
  try {
    return (e == null ? void 0 : e.getItem(il)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function Uv(e, t = ll()) {
  try {
    t == null || t.setItem(il, e);
  } catch {
  }
}
function rs(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ns, "dark") : t.removeAttribute(ns));
}
function jv() {
  const [e, t] = x(() => Hv());
  $(() => {
    rs(e);
  }, [e]), $(() => () => rs("light"), []);
  const n = N(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return Uv(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Wv({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Zi(e, t);
  return a.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ R("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ R(
      V,
      {
        className: "reader-finder-entry reader-bookmark-jump",
        "data-reader-peek": "",
        "aria-current": i.page === n ? "location" : void 0,
        onClick: () => o(r > 0 ? Math.min(i.page, r) : i.page),
        children: [
          /* @__PURE__ */ m("span", { className: "reader-finder-entry-text", children: i.label || `第 ${i.page} 页` }),
          /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: i.page })
        ]
      }
    ),
    /* @__PURE__ */ m(V, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function Kv({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ R("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Cv.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ R("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ R("h4", { children: [
          Lv[o],
          /* @__PURE__ */ m("span", { children: a.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ R(V, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ m("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ R("span", { className: "reader-issues-page", children: [
            "第 ",
            s.page,
            " 页"
          ] }),
          s.detail ? /* @__PURE__ */ m("span", { className: "reader-issues-detail", children: s.detail }) : null
        ] }) }, `${s.kind}:${s.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function Vv(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function qv(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function Jv({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ R("div", { className: "reader-visited", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = Vv(t, a.page);
      return /* @__PURE__ */ m("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ R(
        V,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ R("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ R("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                qv(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Xv({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: g } = e, y = Ge(), p = Yr(), h = (p == null ? void 0 : p.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ m(we, { children: a ? /* @__PURE__ */ m(
    dv,
========
function Cv({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: g } = e, y = Je(), p = Jr(), h = (p == null ? void 0 : p.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ m(Se, { children: a ? /* @__PURE__ */ m(
    Gb,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    {
      tab: a,
      onTab: s,
      onClose: () => s(null),
      onJump: d,
      query: i,
      onQuery: l,
      term: c,
      focusSignal: u,
      pinned: g,
      bookmarkPane: t ? /* @__PURE__ */ m(
        Wv,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: h,
          numPages: (p == null ? void 0 : p.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ m(
        Jv,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: h,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ m(Kv, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function Gv({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return /* @__PURE__ */ m(we, { children: n ? /* @__PURE__ */ m(
    ny,
========
  return /* @__PURE__ */ m(Se, { children: n ? /* @__PURE__ */ m(
    Hg,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    {
      itemId: n,
      regions: e.regions,
      metadata: e.readerMetadata,
      documents: t,
      panes: a === "compare" ? ["source", "translated"] : a === "translated" ? ["translated"] : ["source"],
      translatedLayout: s,
      onNavigate: r,
      onClose: o
    }
  ) : null });
}
function Yv(e) {
  const t = e.sourceOnly || !e.translatedUrl, n = !!(e.overlayContentAvailable && e.liveTranslationVisible && !e.assistantOpen), o = e.compareFits === !1 && e.mode === "compare" ? "source" : e.mode, a = !t && (o === "translated" || o === "compare");
  return {
    kind: n ? "live-overlay" : o === "compare" ? "final-compare" : o === "translated" ? "translated-only" : "source-only",
    visibleMode: o,
    compareMode: o === "compare" && a,
    showSource: n || o !== "translated" || !a,
    showTranslated: a,
    overlayOnSource: n,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: t
  };
}
const Zv = 720;
function Qv(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Zv;
}
function ew(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function tw(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = x(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Yv({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Pd({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  $(() => {
    a(!1);
  }, [e.viewStateKey]), $(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = _(null);
  return $(() => {
    d.current !== e.viewStateKey && Rd({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function nw(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Id(e.liveTranslation), i = N(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = x(null);
  $(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && xd({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = K(() => r.sourcePaneToggle ? /* @__PURE__ */ m(
    "button",
    {
      type: "button",
      className: `reader-live-translation-toggle${t ? " is-active" : ""}`,
      onClick: () => n((f) => !f),
      "aria-pressed": t,
      title: t ? "隐藏实时译文" : "在原文 PDF 上叠加实时译文",
      children: "译文"
    }
  ) : null, [r.sourcePaneToggle, t]);
  return { latestLivePage: s, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: c, sourcePaneAction: d };
}
function rw() {
  const [e] = x(Eh), t = Ch(e), n = xh(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function ow(e, t, n) {
  const r = _(e);
  $(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function aw(e, t, {
  translationVersions: n,
  bookmarks: r,
  regionHover: o,
  assistantPanel: a,
  closeAssistant: s,
  visiblePdfMode: i,
  changeWorkspace: l,
  jumpToBlockIn: c,
  zoomDocuments: u,
  editBlock: d,
  translatedPane: f,
  panelHost: g = null,
  goToPage: y
}) {
  const { session: p, panes: h } = e, b = _(e.currentPage);
  b.current = e.currentPage;
  const w = N(() => b.current, []), v = K(() => ({
    documentId: p.documentId || "",
    jobId: p.jobId,
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: p.regions,
    metadata: p.readerMetadata,
    bookmarks: r,
    pageCount: h.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    panelHost: g,
    visibleMode: i,
    setWorkspace: l,
    jumpToBlock: c,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: u,
    editBlock: d,
    currentPage: w,
    translatedPane: f
  }), [
    p.documentId,
    p.jobId,
    n,
    p.regions,
    p.readerMetadata,
    r,
    h.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    y,
    e.sourceOnly,
    e.liveTranslationAvailable,
    a,
    s,
    i,
    l,
    c,
    e.shell.shellEl,
    e.panes.primaryPane,
    u,
    d,
    g,
    f
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  ]), { contributionStore: S, contributions: k, reserveRight: P } = t, I = K(() => Ph(k), [k]), L = K(() => Nh(k), [k]), A = K(() => Rh(k), [k]), O = K(() => Ih(k), [k]), E = Mh(k);
========
  ]), { contributionStore: S, contributions: k, reserveRight: P } = t, I = K(() => wh(k), [k]), L = K(() => Ph(k), [k]), A = K(() => Th(k), [k]), O = K(() => Sh(k), [k]), E = kh(k);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  return { readerApi: v, contributionStore: S, contributions: k, pageLayers: I, compareVersion: L, textMarks: A, menuSections: O, pointerTakenId: E, reserveRight: P };
}
function sw() {
  try {
    return at().translationEdit ?? null;
  } catch {
    return null;
  }
}
const iw = "这本书正在处理（翻译或排版），处理完才能改。", lw = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function cw({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = sw(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = vf(s), c = !t || un(t), u = Pf(n), [d, f] = x(""), [g, y] = x(null), [p, h] = x(() => /* @__PURE__ */ new Map()), [b, w] = x(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, S] = x(() => /* @__PURE__ */ new Map()), [k, P] = x({ phase: "idle" }), I = _({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  $(() => {
    y(null), I.drafts.clear(), I.generation.current = null, S(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [s]), $(() => {
    if (f(""), !i || l || !a) return;
    let z = !1;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    return a.resolveOwnerJobId(s).then((j) => {
      z || f(`${j || s}`.trim() || s);
========
    return a.resolveOwnerJobId(s).then((W) => {
      z || f(`${W || s}`.trim() || s);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    }).catch(() => {
      z || f(s);
    }), () => {
      z = !0;
    };
  }, [i, l, a, s]), $(() => {
    if (h(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let z = !1;
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    return a.fetchRevisions(d).then((j) => {
      z || h(If(j, u));
========
    return a.fetchRevisions(d).then((W) => {
      z || h(Sf(W, u));
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    }).catch(() => {
    }), () => {
      z = !0;
    };
  }, [a, d, u, c]);
  const L = k.phase === "running" && k.seenActive;
  $(() => {
    if (k.phase === "running") {
      if (!c) {
        L || P({ phase: "running", seenActive: !0 });
        return;
      }
      L && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, L, c, t]);
  const A = K(() => {
    const z = new Map(p);
    if (b.renderedAt === u)
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      for (const [j, W] of b.edits) z.set(j, W);
    return z;
  }, [p, b, u]), O = N((z) => {
    const j = `${z || ""}`.trim();
    j && y({ itemId: j, page: wf(j) });
  }, []), E = N(() => y(null), []), T = N((z, j) => {
    w((W) => {
      const te = new Map(W.renderedAt === u ? W.edits : []);
      return te.set(z, j), { renderedAt: u, edits: te };
    }), S((W) => new Map(W).set(z, (W.get(z) || 0) + 1));
  }, [u]), M = N(async () => {
========
      for (const [W, V] of b.edits) z.set(W, V);
    return z;
  }, [p, b, u]), O = N((z) => {
    const W = `${z || ""}`.trim();
    W && y({ itemId: W, page: pf(W) });
  }, []), E = N(() => y(null), []), T = N((z, W) => {
    w((V) => {
      const te = new Map(V.renderedAt === u ? V.edits : []);
      return te.set(z, W), { renderedAt: u, edits: te };
    }), S((V) => new Map(V).set(z, (V.get(z) || 0) + 1));
  }, [u]), R = N(async () => {
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await a.rerender(s), P({ phase: "running", seenActive: !1 }), await o();
      } catch (z) {
        P({ phase: "failed", message: (z == null ? void 0 : z.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  }, [a, s, k.phase, o]), D = l ? lw : !c || k.phase === "running" || k.phase === "submitting" ? iw : "";
========
  }, [a, s, k.phase, o]), D = l ? qv : !c || k.phase === "running" || k.phase === "submitting" ? Vv : "";
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  return K(() => ({
    available: i,
    blockedReason: D,
    port: a,
    ownerJobId: d,
    target: g,
    select: O,
    close: E,
    memory: I,
    pendingEdits: A,
    savedCounts: v,
    markSaved: T,
    rerender: k,
    startRerender: M
  }), [i, D, a, d, g, O, E, I, A, v, T, k, M]);
}
function uw(e, t) {
  $(() => {
    if (!e) return;
    const n = (r) => {
      var s;
      if (r.key !== "e" && r.key !== "E" || r.metaKey || r.ctrlKey || r.altKey || r.repeat) return;
      const o = r.target;
      if ((s = o == null ? void 0 : o.closest) != null && s.call(o, "input, textarea, select, [contenteditable='true']")) return;
      const a = t.get().itemId;
      a && (r.preventDefault(), e(a));
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, [e, t]);
}
function dw(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = cw({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = N((f, g) => {
    ai(l, f) && (t === "source" && i("compare"), g != null && g.trim() && c.set(f, g), s(f));
  }, [l, s, t, i, c]);
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  uw(a.available ? u : null, n);
========
  Xv(a.available ? u : null, n);
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  const d = K(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [g, y] of a.savedCounts) f.set(g, (f.get(g) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const fw = "reader-finder-input";
function mw(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function hw(e, t = typeof window > "u" ? null : window) {
  $(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!mw(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(fw) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const cl = "retainpdf.reader.sidebar.v1", pw = ["search", "bookmarks", "visited", "issues"], gw = 900;
function yw() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(cl)) || "{}");
    return { tab: pw.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function bw(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(cl, JSON.stringify(e));
  } catch {
  }
}
function vw() {
  const e = `(min-width: ${gw}px)`, [t, n] = x(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return $(() => {
    var a;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (a = r.addEventListener) == null || a.call(r, "change", o), () => {
      var s;
      return (s = r.removeEventListener) == null ? void 0 : s.call(r, "change", o);
    };
  }, [e]), t;
}
function ww(e, t) {
  const [n] = x(yw), [r, o] = x(null), [a, s] = x(n.tab), l = vw(), c = N((P) => {
    o(P), P && s(P);
  }, []);
  $(() => {
    bw({ tab: r || a });
  }, [r, a]);
  const u = N(() => o((P) => P ? null : a), [a]), d = N((P) => {
    o((I) => I === P ? null : P), s(P);
  }, []), [f, g] = x(""), [y, p] = x("");
  $(() => {
    const P = f.replace(/\s+/gu, " ").trim(), I = window.setTimeout(() => p(P), P ? 150 : 0);
    return () => window.clearTimeout(I);
  }, [f]);
  const [h, b] = x(0), w = N(() => {
    c("search"), b((P) => P + 1);
  }, [c]);
  hw(w);
  const v = N(() => {
    l || o(null);
  }, [l]), S = N((P) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: P }), v();
  }, [e.jumpToAnchor, v, t]), k = N((P) => {
    t == null || t("书签"), e.goToPage(P), v();
  }, [e.goToPage, v, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: g,
    findTerm: y,
    findFocus: h,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const Sw = 1500, kw = 30, Tw = 450, os = { back: [], forward: [], visited: [] };
function ul(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, kw);
}
function Ew(e, t, n) {
  const r = ul(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Pw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function Iw(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Mw({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = x(os), a = _({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = _(0), i = _(0), l = _(null);
  $(() => {
    o(os), s.current = 0;
  }, [n]), $(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = N(() => Bt(a.current.shellEl, a.current.pane), []), u = N((p) => Et(a.current.shellEl, p, "auto", a.current.pane), []), d = N((p) => {
    if (i.current) return;
    const h = c();
    if (!h) return;
    const b = Date.now(), w = b - s.current < Sw;
    s.current = b, o((v) => Ew(v, { ...h, at: b, source: "跳走前" }, w)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const v = c();
      v && !i.current && o((S) => ({ ...S, visited: ul(S.visited, { ...v, at: Date.now(), source: p }) }));
    }, Tw);
  }, [c]), f = N((p, h) => (...b) => {
    d(p), h(...b);
  }, [d]), g = N((p) => {
    const h = c();
    if (!h) return !1;
    const b = Pw(a.current.history, { ...h, at: Date.now(), source: "跳走前" }, p);
    return !b || !u(b.to) ? !1 : (s.current = 0, o(b.history), !0);
  }, [c, u]);
  $(() => {
    const p = (h) => {
      !h.altKey || h.metaKey || h.ctrlKey || h.shiftKey || h.defaultPrevented || h.key !== "ArrowLeft" && h.key !== "ArrowRight" || Iw(h.target) || g(h.key === "ArrowLeft" ? "back" : "forward") && h.preventDefault();
    };
    return window.addEventListener("keydown", p), () => window.removeEventListener("keydown", p);
  }, [g]);
  const y = N(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: g, here: c, restore: u, pause: y };
}
const Rw = 250, xw = 6, Nw = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function _w(e) {
  const [t, n] = x(null), r = _(e);
  return r.current = e, $(() => {
    let o = null, a = null, s = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), a = null, !s) return;
      const { from: h, release: b } = s;
      s = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(h) && w < 6) {
          w += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(h), b();
        });
      };
      v(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (h) => {
      var w, v;
      if (h.button !== 0 || h.pointerType === "touch" || h.metaKey || h.ctrlKey || h.shiftKey || h.altKey) return;
      const b = (v = (w = h.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, Nw);
      b && (b.classList.contains("reader-xref") && h.preventDefault(), a = { x: h.clientX, y: h.clientY, target: b }, c(), o = window.setTimeout(() => {
        var P, I;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (I = (P = window.getSelection) == null ? void 0 : P.call(window)) == null || I.removeAllRanges(), a.target.click();
      }, Rw));
    }, f = (h) => {
      !a || s || Math.hypot(h.clientX - a.x, h.clientY - a.y) > xw && (c(), a = null);
    }, g = () => {
      s ? u() : (c(), a = null);
    }, y = (h) => {
      i && (i = !1, h.preventDefault(), h.stopPropagation());
    }, p = (h) => {
      h.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", g, !0), window.addEventListener("pointercancel", g, !0), window.addEventListener("blur", g), window.addEventListener("click", y, !0), window.addEventListener("keydown", p, !0), () => {
      c(), l != null && window.clearTimeout(l), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", g, !0), window.removeEventListener("pointercancel", g, !0), window.removeEventListener("blur", g), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", p, !0);
    };
  }, []), { peekingFrom: t };
}
function Aw({ page: e }) {
  return e ? /* @__PURE__ */ R("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function Lw(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Ws(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Cw(e, t) {
  return t === null || e !== t;
}
function $w(e, t) {
  const { boot: n } = e, r = _(null), o = _(null);
  $(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = rt(e.viewStateKey), s = Lw({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: zt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      Cw(e.mode, o.current) && (o.current = null, Kn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Dw = [];
function Ow(e) {
  const { sessionFiles: t } = e, [n, r] = x({}), o = _({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = N((h, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: h } }));
  }, []), s = K(() => {
    const h = n.source;
    if (h && h.url === t.sourceUrl && h.nodes.length) return h.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : Dw;
  }, [n, t.sourceUrl, t.translatedUrl]), i = _({}), [l, c] = x(0), u = N((h, b) => {
    i.current[b] = { url: o.current[b], pdf: h }, c((w) => w + 1);
  }, []), [d, f] = x(null), g = N((h) => f(h), []), y = N(() => f(null), []);
  $(() => f(null), [e.viewStateKey]);
  const p = K(() => {
    const h = (b, w) => {
      const v = i.current[b];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: h("source", t.sourceUrl), translated: h("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: g, closeZoom: y, zoomDocuments: p };
}
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
function Fw() {
  const e = Fd(), { boot: t, panes: n, session: r } = e, o = Mw({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = _w(o), i = N((ue, ze, ht = "跳转") => {
    a(ht), e.goToPage(ue, ze);
  }, [a, e.goToPage]), l = N((ue, ze, ht = "跳转") => {
    a(ht), e.jumpToAnchor({ block_id: ue }, ze);
  }, [a, e.jumpToAnchor]), c = N((ue) => i(ue, void 0, "目录"), [i]), u = N((ue) => l(ue, void 0, "目录"), [l]), d = N((ue) => i(ue, void 0, "页码"), [i]), f = N((ue, ze) => i(ue, ze, "收藏"), [i]), g = rv(e.viewStateKey), y = g.panel, p = g.setPanel, h = y !== null, b = rw(), { reserveRight: w } = b, v = h || w > 0, S = ww(e, a), { finder: k, findTerm: P } = S, I = !!k && S.pinned, [L, A] = x(!1), O = L && S.pinned, E = N(() => {
    p(null);
  }, []);
  ow(w, y, E);
  const { liveTranslationVisible: T, setLiveTranslationVisible: M, paneComposition: D, liveToggles: z, sourceViewOnly: j, visiblePdfMode: W } = tw(
========
function Tw() {
  const e = Ld(), { boot: t, panes: n, session: r } = e, o = fw({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = gw(o), i = N((fe, Oe, ut = "跳转") => {
    a(ut), e.goToPage(fe, Oe);
  }, [a, e.goToPage]), l = N((fe, Oe, ut = "跳转") => {
    a(ut), e.jumpToAnchor({ block_id: fe }, Oe);
  }, [a, e.jumpToAnchor]), c = N((fe) => i(fe, void 0, "目录"), [i]), u = N((fe) => l(fe, void 0, "目录"), [l]), d = N((fe) => i(fe, void 0, "页码"), [i]), f = N((fe, Oe) => i(fe, Oe, "收藏"), [i]), g = Ub(e.viewStateKey), y = g.panel, p = g.setPanel, h = y !== null, b = Uv(), { reserveRight: w } = b, v = h || w > 0, S = aw(e, a), { finder: k, findTerm: P } = S, I = !!k && S.pinned, [L, A] = x(!1), O = L && S.pinned, E = N(() => {
    p(null);
  }, []);
  jv(w, y, E);
  const { liveTranslationVisible: T, setLiveTranslationVisible: R, paneComposition: D, liveToggles: z, sourceViewOnly: W, visiblePdfMode: V } = Bv(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    e,
    h,
    Qv(e.shell.shellWidth, v || I || O)
  );
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  $w(e, j);
  const te = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: se, toggleDocDark: re } = jv();
  Kd({
    toggleDocDark: re,
    mode: W,
========
  ww(e, W);
  const te = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: ae, toggleDocDark: ne } = Mv();
  Bd({
    toggleDocDark: ne,
    mode: V,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: d,
    enabled: e.showHud
  });
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  const { latestLivePage: le, jumpToLatestLivePage: oe, offerCompletion: ke, setCompletionDismissedKey: fe, sourcePaneAction: de } = nw(e, {
    liveTranslationVisible: T,
    setLiveTranslationVisible: M,
    liveToggles: z,
    sourceViewOnly: j,
    visiblePdfMode: W
  }), me = N((ue) => {
    const ze = ew(ue, e.liveTranslationAvailable);
    ze !== null && M(ze), e.setModeKeepingPage(ue);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), _e = N((ue) => {
    p(ue);
  }, []), [ie] = x(iv), F = N((ue) => e.jumpToAnchor({ block_id: ue }), [e.jumpToAnchor]), X = N((ue) => l(ue, void 0, "待改"), [l]), q = Dv(e.sourceOnly ? "" : r.jobId, e.currentPage, X), [he, ae] = x(null), Y = l, { bookmarks: Se, onPdfOutline: xe, onPdfDocument: Q, zoomItem: ye, setZoomItem: ve, zoomBlock: U, closeZoom: ne, zoomDocuments: ce } = Ow(e), { blockEdit: Re, editBlock: Ae, revisedBlocks: $e } = dw(e, W, ie), [Ye, Be] = x(null), De = N(() => Be(null), []), Ke = cg({ documentId: r.documentId, jobId: r.jobId }), [Fe, Ze] = x(!1), He = Fe ? null : r.translatedLayout, Ue = e.sessionFiles.translatedUrl, je = _(null), H = N(() => {
    var ue;
    if (!Ue) return Promise.resolve(null);
    if (((ue = je.current) == null ? void 0 : ue.url) !== Ue) {
      const ze = Ls(Ue).catch((ht) => (console.warn("[reader] 译文 PDF 没读到：", ht), je.current = null, null));
      je.current = { url: Ue, promise: ze };
    }
    return je.current.promise;
  }, [Ue]), Z = K(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Fe,
      setUsePdf: Ze,
      layout: He,
      loadPdf: H
    }),
    [r.translatedLayout, Fe, He, H]
  ), {
    readerApi: G,
    contributionStore: ee,
    contributions: pe,
    pageLayers: C,
    compareVersion: B,
    textMarks: J,
    menuSections: ge,
    pointerTakenId: Ie
  } = aw(e, b, {
    translationVersions: Ke,
    bookmarks: Se,
    regionHover: ie,
    assistantPanel: y,
    closeAssistant: E,
    visiblePdfMode: W,
    changeWorkspace: me,
    jumpToBlockIn: Y,
    zoomDocuments: ce,
    editBlock: Re.available && !Re.blockedReason ? Ae : null,
    translatedPane: Z,
    panelHost: he,
    goToPage: i
  }), Qe = !!Ie, [Lt, Sn] = x([]), dl = K(() => ({
========
  const { latestLivePage: ge, jumpToLatestLivePage: re, offerCompletion: we, setCompletionDismissedKey: he, sourcePaneAction: ye } = Hv(e, {
    liveTranslationVisible: T,
    setLiveTranslationVisible: R,
    liveToggles: z,
    sourceViewOnly: W,
    visiblePdfMode: V
  }), pe = N((fe) => {
    const Oe = Fv(fe, e.liveTranslationAvailable);
    Oe !== null && R(Oe), e.setModeKeepingPage(fe);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), Me = N((fe) => {
    p(fe);
  }, []), [ce] = x(Vb), ue = N((fe) => e.jumpToAnchor({ block_id: fe }), [e.jumpToAnchor]), Pe = N((fe) => l(fe, void 0, "待改"), [l]), F = Sv(e.sourceOnly ? "" : r.jobId, e.currentPage, Pe), [J, G] = x(null), se = l, { bookmarks: de, onPdfOutline: ie, onPdfDocument: ee, zoomItem: be, setZoomItem: le, zoomBlock: B, closeZoom: Q, zoomDocuments: me } = kw(e), { blockEdit: Re, editBlock: Ne, revisedBlocks: Le } = Gv(e, V, ce), [Xe, ze] = x(null), Ce = N(() => ze(null), []), Fe = Jp({ documentId: r.documentId, jobId: r.jobId }), [$e, Ge] = x(!1), Ue = $e ? null : r.translatedLayout, je = e.sessionFiles.translatedUrl, Be = _(null), H = N(() => {
    var fe;
    if (!je) return Promise.resolve(null);
    if (((fe = Be.current) == null ? void 0 : fe.url) !== je) {
      const Oe = Ps(je).catch((ut) => (console.warn("[reader] 译文 PDF 没读到：", ut), Be.current = null, null));
      Be.current = { url: je, promise: Oe };
    }
    return Be.current.promise;
  }, [je]), Y = K(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: $e,
      setUsePdf: Ge,
      layout: Ue,
      loadPdf: H
    }),
    [r.translatedLayout, $e, Ue, H]
  ), {
    readerApi: Z,
    contributionStore: C,
    contributions: U,
    pageLayers: j,
    compareVersion: X,
    textMarks: oe,
    menuSections: Ye,
    pointerTakenId: vt
  } = Wv(e, b, {
    translationVersions: Fe,
    bookmarks: de,
    regionHover: ce,
    assistantPanel: y,
    closeAssistant: E,
    visiblePdfMode: V,
    changeWorkspace: pe,
    jumpToBlockIn: se,
    zoomDocuments: me,
    editBlock: Re.available && !Re.blockedReason ? Ne : null,
    translatedPane: Y,
    panelHost: J,
    goToPage: i
  }), Vt = !!vt, [rl, ol] = x([]), al = K(() => ({
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    bindShell: e.shell.bindShell,
    shellEl: e.shell.shellEl,
    shellWidth: e.shell.shellWidth,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    rowHeights: e.rowHeights,
    mountSource: e.panes.mountSource,
    mountTranslated: e.panes.mountTranslated,
    onMetrics: e.panes.onMetrics,
    onNumPagesChange: e.panes.onNumPages,
    sourceUrl: e.sessionFiles.sourceUrl,
    translatedUrl: e.sessionFiles.translatedUrl,
    sourceFile: e.sessionFiles.sourceFile,
    translatedFile: e.sessionFiles.translatedFile,
    regions: r.regions,
    readerMetadata: r.readerMetadata,
    activeRegion: e.activeRegion,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    regionHover: ie,
    jumpToBlock: F,
    revisedBlocks: $e,
    onPdfOutline: xe,
    onPdfDocument: Q,
    zoomBlock: U,
    textMarks: J,
    pageLayers: C,
    editBlock: Re.available ? Ae : void 0,
    blockEdit: Re,
    editShowsSource: W !== "compare",
    findTerm: k === "search" ? P : "",
    compareVersion: B,
    translatedLayout: He,
    pointerTaken: Qe,
========
    regionHover: ce,
    jumpToBlock: ue,
    revisedBlocks: Le,
    onPdfOutline: ie,
    onPdfDocument: ee,
    zoomBlock: B,
    textMarks: oe,
    pageLayers: j,
    editBlock: Re.available ? Ne : void 0,
    blockEdit: Re,
    editShowsSource: V !== "compare",
    findTerm: k === "search" ? P : "",
    compareVersion: X,
    translatedLayout: Ue,
    pointerTaken: Vt,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    sourceOnly: e.sourceOnly,
    sourceViewOnly: j,
    download: e.download,
    goToPage: f,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    assistant: { select: _e, close: E },
    docDark: se,
    toggleDocDark: re
========
    assistant: { select: Me, close: E },
    docDark: ae,
    toggleDocDark: ne
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
  }), [
    e.shell,
    e.userZoom,
    e.onZoomChange,
    e.rowHeights,
    e.panes,
    e.sessionFiles,
    r.regions,
    r.readerMetadata,
    e.activeRegion,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    ie,
    F,
    $e,
    xe,
    Q,
    U,
    J,
    C,
    Re,
    Ae,
    W,
    k,
    P,
    B,
    He,
    Qe,
========
    ce,
    ue,
    Le,
    ie,
    ee,
    B,
    oe,
    j,
    Re,
    Ne,
    V,
    k,
    P,
    X,
    Ue,
    Vt,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    e.sourceOnly,
    j,
    e.download,
    f,
    _e,
    E,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
    se,
    re
  ]), fl = K(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), ml = [
    Fs,
========
    ae,
    ne
  ]), sl = K(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), il = [
    Ns,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    `is-workspace-${te}`,
    h ? "is-assistant-open" : "",
    k ? "is-finder-open" : "",
    I ? "is-sidebar-pinned" : "",
    O ? "is-toc-docked" : "",
    D.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
  return /* @__PURE__ */ m(Ah, { api: G, store: ee, children: /* @__PURE__ */ m($m, { value: dl, hud: fl, children: /* @__PURE__ */ R(
========
  return /* @__PURE__ */ m(Rh, { api: Z, store: C, children: /* @__PURE__ */ m(Nm, { value: al, hud: sl, children: /* @__PURE__ */ M(
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
    "div",
    {
      className: ml,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": te,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
      "data-pointer-taken": Ie || void 0,
      onContextMenu: (ue) => {
        const ze = Fv(ue);
        if (!ze) return;
        const ht = [
          ...Tv(e.viewStateKey),
          ...sa(pe, { target: ue.target, clientX: ue.clientX, clientY: ue.clientY, page: ze.page })
        ];
        !ht.length && !ge.length || (ue.preventDefault(), Sn(ht), Be(ze));
      },
      children: [
        /* @__PURE__ */ R("div", { className: "reader-workspace", children: [
          O ? /* @__PURE__ */ m(Qa, { bookmarks: Se, onJumpPage: c, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: A }) : null,
          /* @__PURE__ */ m(Xv, { state: S, bookmarkScope: e.viewStateKey, issues: q, journal: o, outline: Se }),
          /* @__PURE__ */ R("div", { className: "reader-stage", children: [
========
      "data-pointer-taken": vt || void 0,
      onContextMenu: (fe) => {
        const Oe = Tv(fe);
        if (!Oe) return;
        const ut = [
          ...lv(e.viewStateKey),
          ...ra(U, { target: fe.target, clientX: fe.clientX, clientY: fe.clientY, page: Oe.page })
        ];
        !ut.length && !Ye.length || (fe.preventDefault(), ol(ut), ze(Oe));
      },
      children: [
        /* @__PURE__ */ M("div", { className: "reader-workspace", children: [
          O ? /* @__PURE__ */ m(Va, { bookmarks: de, onJumpPage: c, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: A }) : null,
          /* @__PURE__ */ m(Cv, { state: S, bookmarkScope: e.viewStateKey, issues: F, journal: o, outline: de }),
          /* @__PURE__ */ M("div", { className: "reader-stage", children: [
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            /* @__PURE__ */ m(
              Th,
              {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                mode: W,
                documentReady: !!r.jobId,
                sourceViewOnly: j,
                onModeChange: me,
                compareExtra: /* @__PURE__ */ m(Cr, { place: "compare" }),
                liveTranslation: z.topBarPill ? {
                  visible: T,
                  state: e.liveTranslation,
                  onToggle: () => M((ue) => !ue),
                  latestPage: T ? le : null,
========
                mode: V,
                documentReady: !!r.jobId,
                sourceViewOnly: W,
                onModeChange: pe,
                compareExtra: /* @__PURE__ */ m(_r, { place: "compare" }),
                liveTranslation: z.topBarPill ? {
                  visible: T,
                  state: e.liveTranslation,
                  onToggle: () => R((fe) => !fe),
                  latestPage: T ? ge : null,
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                  currentPage: e.currentPage,
                  onJumpToLatest: re
                } : null,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                completion: ke ? {
                  onOpenCompare: () => {
                    fe(e.viewStateKey), me("compare");
========
                completion: we ? {
                  onOpenCompare: () => {
                    he(e.viewStateKey), pe("compare");
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
                  }
                } : null,
                start: /* @__PURE__ */ m(Zd, { onBeforeClose: r.prepareClose })
              }
            ),
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
            O ? null : /* @__PURE__ */ m(Qa, { bookmarks: Se, onJumpPage: c, onJumpBlock: u, pinned: L, onPinChange: A }),
            /* @__PURE__ */ m(bv, { active: y }),
            /* @__PURE__ */ m(xv, { scope: e.viewStateKey, menuItemsAt: (ue) => sa(pe, ue) }),
            /* @__PURE__ */ m(mh, { paneComposition: D, markdownSplit: h, assistantSplit: v, liveTranslation: e.liveTranslation, sourcePaneAction: de }),
            /* @__PURE__ */ m(Nb, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
========
            O ? null : /* @__PURE__ */ m(Va, { bookmarks: de, onJumpPage: c, onJumpBlock: u, pinned: L, onPinChange: A }),
            /* @__PURE__ */ m(rv, { active: y }),
            /* @__PURE__ */ m(hv, { scope: e.viewStateKey, menuItemsAt: (fe) => ra(U, fe) }),
            /* @__PURE__ */ m(lh, { paneComposition: D, markdownSplit: h, assistantSplit: v, liveTranslation: e.liveTranslation, sourcePaneAction: ye }),
            /* @__PURE__ */ m(pb, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
            /* @__PURE__ */ m(
              nv,
              {
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                mode: W,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(uv, { open: k, onToggle: S.toggleSidebar, issueCount: q.issues.length }),
                leftSlot: /* @__PURE__ */ m(Bv, { edit: Re }),
                toolsSlot: /* @__PURE__ */ m(Cr, { place: "bottom" })
========
                mode: V,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(Xb, { open: k, onToggle: S.toggleSidebar, issueCount: F.issues.length }),
                leftSlot: /* @__PURE__ */ m(Pv, { edit: Re }),
                toolsSlot: /* @__PURE__ */ m(_r, { place: "bottom" })
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
              }
            )
          ] }),
          /* @__PURE__ */ R(
            "aside",
            {
              className: "reader-dock",
              hidden: !v,
              "data-dock": h ? "panel" : w ? "extension" : void 0,
              style: !h && w ? { "--reader-dock-width": `${w}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
                /* @__PURE__ */ m(Uy, { active: y }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: ae })
========
                /* @__PURE__ */ m(Ry, { active: y }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: G })
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
              ]
            }
          )
        ] }),
        h ? /* @__PURE__ */ m(Rb, {}) : null,
        /* @__PURE__ */ m(
          Gv,
          {
            session: r,
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
            zoomDocuments: ce,
            translatedLayout: He,
            zoomItem: ye,
            setZoomItem: ve,
            closeZoom: ne,
            visiblePdfMode: W
========
            zoomDocuments: me,
            translatedLayout: Ue,
            zoomItem: be,
            setZoomItem: le,
            closeZoom: Q,
            visiblePdfMode: V
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
          }
        ),
        /* @__PURE__ */ m(zv, { menu: Ye, onClose: De, actions: Lt, sections: ge }),
        /* @__PURE__ */ m(Dh, { extensions: Qr }),
        /* @__PURE__ */ m(sv, {}),
        /* @__PURE__ */ m(Aw, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function i0() {
  return /* @__PURE__ */ m(Fw, {});
}
export {
  i0 as R,
  Fw as a,
  o0 as b,
  a0 as c,
  Bh as d,
  ki as e,
  Io as f,
  r0 as g,
  t0 as h,
  np as l,
  op as m,
  n0 as r,
  s0 as s,
  Ge as u
};
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
<<<<<<<< HEAD:frontend/packages/reader/dist/ReaderApp-DhjFtEOq.js
//# sourceMappingURL=ReaderApp-DhjFtEOq.js.map
========
//# sourceMappingURL=ReaderApp-DdsmobWk.js.map
>>>>>>>> feat/ask-long-conversation:frontend/packages/reader/dist/ReaderApp-DdsmobWk.js
========
//# sourceMappingURL=ReaderApp-BffbMb01.js.map
>>>>>>>> feat/ask-opencode-default:frontend/packages/reader/dist/ReaderApp-BffbMb01.js

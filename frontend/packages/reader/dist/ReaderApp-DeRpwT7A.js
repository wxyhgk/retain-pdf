var il = Object.defineProperty;
var go = (e) => {
  throw TypeError(e);
};
var ll = (e, t, n) => t in e ? il(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var yo = (e, t, n) => ll(e, typeof t != "symbol" ? t + "" : t, n), bo = (e, t, n) => t.has(e) || go("Cannot " + n);
var qt = (e, t, n) => (bo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), vo = (e, t, n) => t.has(e) ? go("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), wo = (e, t, n, r) => (bo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as M, jsx as m, Fragment as ve } from "react/jsx-runtime";
import { useState as N, useEffect as O, useMemo as W, useCallback as x, useRef as _, useLayoutEffect as $e, memo as hn, createContext as pn, useContext as wt, Fragment as Bn, forwardRef as cl, useImperativeHandle as _r, useSyncExternalStore as Rt, Component as ul, Suspense as Za, lazy as Qa, useId as es } from "react";
import { pdfjs as xn, Page as dl, Document as fl } from "react-pdf";
import { getReaderAdapters as Ke, requireAdapter as Ut } from "./adapters.js";
import { resolveReaderDownloadName as ml, resolveReaderDownloadUrls as hl, READER_PROGRESS_COPY as rt, trimString as _n, READER_DOWNLOAD_ACTIONS as pl, disabledReason as gl } from "./runtime/state.js";
import { r as yl, b as bl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as sr, isFinishedJobStatus as ln } from "@retainpdf/domain/job";
import { n as ts, d as vl, f as Kn, k as So, b as wl, c as Sl, j as He, p as gt, g as kl, l as St, i as Tl } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as El } from "@retainpdf/api/documents";
import { isReaderTransportError as Pl, createReaderTransportError as Il } from "./contracts.js";
import { toast as ir, Toaster as Rl } from "sonner";
import { ChevronLeft as ns, PenLine as An, ZoomIn as Ml, Check as Ar, X as et, Copy as rs, ChevronUp as Nl, ChevronDown as Ln, History as xl, LoaderCircle as _l, Pin as os, LogOut as Al, FileText as as, Columns2 as ss, Languages as is, Radio as Ll, ArrowDownToLine as $l, CheckCircle2 as Cl, NotebookPen as Lr, StickyNote as ls, MessageSquareText as Dl, Trash2 as cs, Pencil as Ol, FileImage as zl, MessageCircle as us, Scan as Fl, GitCompareArrows as Bl, CodeXml as Hl, Highlighter as jl, Eraser as Ul, Undo2 as Wl, BookText as Kl, ChevronRight as ds, Minus as fs, Plus as ms, ArrowLeft as ql, Play as Vl, Activity as Jl, CircleHelp as Xl, Download as Gl, Bookmark as Yl, Star as hs, Contrast as Zl, Search as ps, PinOff as Ql } from "lucide-react";
import { Button as X, Textarea as gs, IconButton as vt, Input as $r } from "@retainpdf/ui";
import { e as ys, m as ec, a as bs, c as tc } from "./markdown-math-B8jhIfTG.js";
import { createPortal as vs } from "react-dom";
const nc = (...e) => {
  var t, n;
  return ((n = (t = Ke()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, rc = "", oc = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Cr = (e) => {
  var t, n;
  return ((n = (t = Ke()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, Rw = (...e) => {
  var n;
  return (((n = Ke()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, Mw = () => {
  var e, t;
  return ((t = (e = Ke()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ot = () => Ut("defaultReaderDataPort"), ko = () => Ut("defaultReaderPageConfigPort"), To = {
  get apiPrefix() {
    return ot().apiPrefix;
  },
  fetchProtected: (...e) => ot().fetchProtected(...e),
  loadMarkdownPayload: (e) => ot().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => ot().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => ot().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => ot().loadJobPayload(e),
  loadReaderPayload: (e, t) => ot().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => ot().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return ot().liveTranslation;
  }
}, ws = {
  messageTargetOrigin: () => ko().messageTargetOrigin(),
  readerJobId: () => ko().readerJobId()
}, Ss = () => {
  var e;
  return ((e = Ke()) == null ? void 0 : e.liveTranslation) ?? null;
}, Ht = () => {
  var t;
  const e = Ke();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, tt = () => {
  const e = Ke();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => Ut("fetchDocumentByJobId")(...n),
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
}, ac = (...e) => {
  var t, n;
  return ((n = (t = Ke()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, sc = () => {
  var e, t;
  return ((t = (e = Ke()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, ic = (...e) => {
  var t, n;
  return ((n = (t = Ke()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, lc = (...e) => {
  var t, n;
  return ((n = (t = Ke()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? ml(...e);
}, cc = (...e) => {
  var t, n;
  return ((n = (t = Ke()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? hl(...e);
}, uc = (...e) => Ut("downloadProtectedResource")(...e), dc = (...e) => Ut("failDownloadToast")(...e), Nw = (e, t) => Ut("resolveMarkdownAssetUrl")(e, t), Eo = "/api/v1", ks = 2 * 1024 * 1024;
function Ts(e) {
  const t = new xn.PDFDataRangeTransport(e.length, null);
  return t.requestDataRange = (n, r) => {
    e.fetchRange(n, r).then(
      (o) => t.onDataRange(n, o),
      () => {
        t.abort();
      }
    );
  }, t;
}
let Po = !1;
function Es() {
  if (Po)
    return;
  const e = Ht().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (xn.GlobalWorkerOptions.workerSrc = e, Po = !0);
}
const fc = 48 * 1024 * 1024;
function mc(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const hc = 2, We = /* @__PURE__ */ new Map();
function lr(e, t) {
  We.delete(e), We.set(e, t);
}
function Io(e) {
  if (We.size < hc) return;
  const t = We.keys().next().value;
  t && We.delete(t);
}
async function pc(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Dr(e, t = Ht().fetchProtected, n = {}) {
  var u, d, f, p, y, h, g, v, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (We.has(r)) {
    const b = We.get(r);
    return lr(r, b), b;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (y = (p = n.signal) == null ? void 0 : p.removeEventListener) == null || y.call(p, "abort", a);
  }
  if (!s.ok) {
    const b = new Error(`读取 PDF 失败 (${s.status})`);
    b.status = s.status;
    const S = await pc(s);
    throw S && (b.reason = S), b;
  }
  const i = gc(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return Io(), We.set(r, b), b;
  }
  (g = (h = n.signal) == null ? void 0 : h.addEventListener) == null || g.call(h, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (v = n.signal) == null ? void 0 : v.removeEventListener) == null || w.call(v, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return We.has(r) ? lr(r, c) : (Io(), We.set(r, c)), c;
}
function gc(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < fc ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const yc = { file: null, loading: !1, error: "" }, bc = { file: null, loading: !0, error: "" };
function vc(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (O(() => {
    if (t || !n) return;
    const s = We.get(n);
    if (s) {
      lr(n, s);
      return;
    }
    const i = new AbortController();
    return Dr(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return yc;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = We.get(n);
  return a ? { file: a, loading: !1, error: "" } : bc;
}
async function Ps(e, t) {
  Es();
  const n = await Dr(Cr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Ht(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: ks,
    disableAutoFetch: !0
  };
  return await ("ranged" in n ? xn.getDocument({ ...o, range: Ts(n.ranged) }) : xn.getDocument({ ...o, data: n.data })).promise;
}
function wc() {
  const e = () => {
    var r;
    return yl(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return O(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), a = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...p) {
          const y = f.apply(this, p);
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
function Sc() {
  const e = wc(), t = W(() => ic(ws), [e]), n = W(() => sc(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function kc(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [l, c] = N({
    documentId: "",
    jobId: ""
  }), [u, d] = N({
    documentId: "",
    jobId: ""
  }), f = l.documentId === t ? l.jobId : "", p = u.documentId === t ? u.jobId : "", y = n || f, [h, g] = N({
    jobId: "",
    documentId: ""
  }), v = h.jobId === y ? h.documentId : "", w = t || v, b = !!t && !y, [S, k] = N(null), P = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, I = b || !!P, $ = x((D) => {
    const E = `${D.documentId || ""}`.trim();
    if (!E || a.current && a.current !== E) return;
    if (!a.current && s.current)
      g({
        jobId: s.current,
        documentId: E
      });
    else if (!a.current)
      return;
    const T = `${D.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: E,
      revision: T,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    k((D) => D && D.sessionIdentity !== r ? null : D);
  }, [r]);
  const A = x((D) => {
    switch (D.type) {
      case "resolved-document-job":
        c({ documentId: D.documentId, jobId: D.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: D.documentId, jobId: D.jobId });
        break;
      case "resolved-job-document":
        g((E) => E.jobId === D.jobId && E.documentId === D.documentId ? E : { jobId: D.jobId, documentId: D.documentId });
        break;
      case "committed-source":
        k({
          documentId: D.documentId,
          revision: D.revision,
          sessionIdentity: D.sessionIdentity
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
    rejectedDocumentJobId: p,
    sessionJobId: y,
    resolvedJobDocument: h,
    setResolvedJobDocument: g,
    jobDocumentId: v,
    documentId: w,
    sourceOnly: b,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: P,
    sourceViewOnly: I,
    refreshCommittedDocument: $,
    applyIdentityEvent: A
  };
}
function Ro(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Tc(e) {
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
function Mo(e, t) {
  return Cr(sr(e, t));
}
function Ec(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Pc(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Ec(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function cr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: oc.progress,
        stage: n,
        percent: e,
        text: t
      },
      ws.messageTargetOrigin()
    );
  } catch {
  }
}
function $n(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), cr({ percent: t, text: n, stage: r });
}
function Ic(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = N(null), [c, u] = N(null), [d, f] = N(""), [p, y] = N(0), h = d === n ? i : null, g = d === n ? c : null, v = Ro(h), w = ln(v), b = x(() => {
    y((A) => A + 1);
  }, []), S = x((A) => {
    l(A.jobPayload), u(A.manifestPayload), f(A.sessionIdentity);
  }, []), k = x((A) => {
    l(null), u(null), f(A);
  }, []), P = _(""), I = _(""), $ = x(async () => {
    const A = o.current;
    if (!A || P.current === A) return;
    const D = tt().loadJobPayload;
    if (typeof D != "function") return;
    const E = a.current.value;
    P.current = A;
    try {
      const T = await D(A);
      if (s.current || a.current.value !== E || o.current !== A || !T || typeof T != "object")
        return;
      const R = Ro(T);
      l(T), f(r.current), !ln(R) && I.current === A && (I.current = ""), R === "succeeded" && I.current !== A && (I.current = A, y((C) => C + 1));
    } catch {
    } finally {
      P.current === A && (P.current = "");
    }
  }, []);
  return O(() => {
    I.current = "";
  }, [n]), O(() => {
    if (!t || w || !h) return;
    const A = window.setInterval(() => {
      document.visibilityState !== "hidden" && $();
    }, 1e3);
    return () => window.clearInterval(A);
  }, [w, $, h, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: h,
    scopedManifestPayload: g,
    jobStatus: v,
    jobTerminal: w,
    jobRefreshRevision: p,
    refreshJobArtifacts: b,
    refreshJobStatus: $,
    publishPayload: S,
    clearPayload: k
  };
}
function ur(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Rc(e, t) {
  e(t), ur(t);
}
function Mc(e) {
  const [t, n] = N(e ? "source" : "compare"), r = x((a) => {
    e && a !== "source" || (n(a), ur(a));
  }, [e]), o = x((a) => {
    Rc(n, a);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), ur(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function No(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Nc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: No(n.active_job_id),
    activeVersionId: No(n.active_version_id)
  };
}
function xc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function _c(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Ac(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Lc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function $c(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Lc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Cc(e) {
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
async function dr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  $n(s, r, n, "download");
  const i = await Dr(t, Ht().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : ($n(s, o, n, "download"), i);
}
async function Dc(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  $n(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    dr({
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
    dr({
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
function Oc(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function zc({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = El,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Oc(o.href, t, a)), !0);
}
const ke = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Or = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [ke(t[0]), ke(t[1]), ke(t[2])];
};
function Vt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Is(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(ke(t.index));
  if (n < 0 || !(ke(t.width) > 0) || !(ke(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(ke) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Or(l.fill) }] : [];
  }), o = xo(t.blocks), a = qn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: qn([l.cover])[0] ?? null, rules: qn(l.rules), blocks: xo(l.blocks) }] : [];
  });
  return { index: n, width: ke(t.width), height: ke(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function qn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(ke) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Or(n.fill) }] : [];
  });
}
function xo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = ke(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: ke(c.x),
          tex: c.tex,
          display: !!c.display,
          w: ke(c.w),
          h: ke(c.h),
          d: ke(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: ke(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: ke(s.x), baseline: ke(s.baseline), width: ke(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Or(n.color), lines: o }];
  });
}
function Fc(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Is(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Bc(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: ke(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Fc(a, o);
}
const Hc = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), jc = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Uc(e) {
  const t = `${e || ""}`.trim();
  return Hc.has(t) ? t : "not_kept";
}
const _o = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Wc = (e) => `RPR ${e}`;
async function fr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = _o(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Uc(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const v of Array.isArray(a.pages) ? a.pages : []) {
    const w = v, b = Math.floor(ke(w.index));
    b >= 0 && l.set(b + 1, `${w.url || `${r}/pages/${b}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((v) => {
    const w = v;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Wc(`${w.family}`), weight: ke(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((v) => `${v}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((v) => Math.floor(ke(v))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(v) {
      const w = f.indexOf(v - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), g = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: p,
    loadPage(v) {
      const w = l.get(v);
      if (!w) return Promise.resolve(null);
      let b = y.get(v);
      return b || (b = n(w).then(async (S) => S.ok ? Is(_o(await S.json())) : null).catch(() => null), y.set(v, b)), b;
    },
    loadMath(v) {
      let w = h.get(v);
      return w || (w = n(`${r}/${v.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), h.set(v, w)), w;
    },
    async loadFont(v) {
      const w = await n(v.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: g };
}
function Kc(e, t = fetch) {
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
function Rs(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Ao = /* @__PURE__ */ new Set();
async function qc(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Ao.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Ao.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Ms(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await qc(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Vc() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Jc = 5e3, Xc = 360;
function Ns() {
  try {
    const e = To.fetchProtected;
    return {
      apiPrefix: To.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Cr(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Gc(e, t) {
  const [n, r] = N({ status: "idle" }), [o, a] = N(0), s = _(Vc()).current, i = _(Ns()).current;
  O(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await Bc(s);
        d = y ? Kc(y) : null;
      } else {
        const y = await fr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const h = jc.has(y.reason || "");
            r((g) => g.status === "generating" || h ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await Ms(f.fonts, (y) => f.loadFont(y));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Rs(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const l = n.status === "unavailable" ? n.generate : null, c = x(() => {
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
  return O(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Xc) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      fr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((p) => p + 1));
      }).catch(() => {
      });
    }, Jc);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const Yc = 3e3, Zc = ["erase", "tables"];
function Qc(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function eu(e) {
  return !!(e && e.fonts.length && Zc.every((t) => e.features.has(t)));
}
async function tu(e, { signal: t, waitMs: n = Yc } = {}) {
  const r = Ns();
  if (!e || !r || Qc()) return null;
  const o = (async () => {
    const l = (await fr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !eu(l) || t != null && t.aborted ? null : await Ms(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: Rs(l.fonts) } : null;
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
const bn = {
  regions: null,
  metadata: null
};
function nu(e) {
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
    switchSessionMode: p,
    jobRefreshRevision: y,
    sessionEpochRef: h,
    closingRef: g,
    activeLoadAbortRef: v
  } = e, [w, b] = N(""), [S, k] = N(""), [P, I] = N(null), [$, A] = N(null), [D, E] = N(null), [T, R] = N(!1), [C, B] = N(""), [q, U] = N([]), [te, re] = N(!1), [ae, de] = N(() => ({
    source: null,
    translated: null
  })), [ne, be] = N(
    bn
  ), [ue, fe] = N({
    loading: !0,
    percent: 4,
    text: rt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const me = new AbortController(), Ne = h.current.value, se = Cc({
      sessionEpochRef: h,
      closingRef: g,
      abort: me,
      sessionEpoch: Ne
    });
    v.current = me;
    const z = tt();
    if (g.current)
      return me.abort(), () => {
        v.current === me && (v.current = null);
      };
    let G = !1;
    function J(Y, he) {
      se.markFailed(), re(!0), fe({
        loading: !1,
        percent: 100,
        text: Y,
        stage: "failed",
        failed: !0
      }), cr({ percent: 100, text: he, stage: "failed" });
    }
    function pe() {
      R(!0), G || re(!0), fe({
        loading: !1,
        percent: 100,
        text: rt.ready,
        stage: "ready",
        failed: !1
      }), cr({ percent: 100, text: rt.ready, stage: "ready" });
    }
    function ie() {
      return c != null && c.documentId ? Mo(
        c.documentId,
        c.revision
      ) : nc() ? rc : z.resolveResourceUrl(sr(r));
    }
    async function ee() {
      var oe;
      let Y = { activeJobId: "", activeVersionId: "" };
      try {
        const ce = await ((oe = z.fetchDocument) == null ? void 0 : oe.call(z, r));
        ce && (Y = Nc(ce));
      } catch {
      }
      const he = xc({
        link: Y,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (he.kind === "follow-active-job") {
        if (se.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: he.jobId
        }), he.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: he.activeVersionId,
          sessionIdentity: l
        }), p("source")) : p("compare");
        return;
      }
      if (he.kind === "open-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: he.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const Se = ie();
      if (se.isInactive()) return;
      b(Se), k(""), B(""), f(l);
      const j = await dr({
        url: Se,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: se,
        setBoot: fe
      });
      if (!se.isInactive()) {
        if (!j) {
          J("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        I(j), pe();
      }
    }
    async function we() {
      var L;
      const Y = !c, he = !!(Y && z.loadSessionSnapshot && z.loadReaderOptionalArtifacts), Se = he ? z.loadReaderOptionalArtifacts(t) : null, j = await ((L = z.loadSessionSnapshot) == null ? void 0 : L.call(z, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: Y && !he
      })), oe = j ? {
        jobPayload: j.sourcePayload,
        manifestPayload: j.manifestPayload,
        readerMetadata: j.readerMetadata,
        regionsPayload: j.regions,
        readerErrors: j.readerErrors
      } : await z.loadReaderPayload(t, {
        includeOptionalArtifacts: Y
      });
      if (se.isInactive()) return;
      let ce = null;
      if (n && !r)
        if (j && j.linkedDocument !== void 0)
          ce = j.linkedDocument;
        else {
          try {
            ce = await z.fetchDocumentByJobId(Eo, t);
          } catch {
          }
          if (se.isInactive()) return;
        }
      const Re = Tc(oe.jobPayload) || `${(ce == null ? void 0 : ce.document_id) || ""}`.trim();
      Re && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Re
      });
      const xe = _c({
        payloadDocumentId: Re,
        linkedActiveJobId: `${(ce == null ? void 0 : ce.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ce == null ? void 0 : ce.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (xe.kind === "restore-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: xe.documentId,
          revision: xe.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const Ce = z.resolveReaderSourcePdf(oe.manifestPayload), Xe = z.resolveReaderTranslatedPdfUrl(oe.jobPayload, oe.manifestPayload), Fe = typeof Ce == "string" ? Ce : z.resolveReaderArtifactUrl(Ce), _e = r || Re, Be = c != null && c.documentId ? Mo(
        c.documentId,
        c.revision
      ) : Fe || (_e ? z.resolveResourceUrl(sr(_e)) : ""), De = c ? "" : Xe || "";
      b(Be || ""), k(De), B(Pc(oe.jobPayload, t)), d({
        jobPayload: oe.jobPayload || null,
        manifestPayload: oe.manifestPayload || null,
        sessionIdentity: l
      });
      let nt = null;
      const je = () => (nt = De ? tu(t, { signal: se.signal }) : Promise.resolve(null), Dc({
        sourceFinal: Be || "",
        translatedFinal: nt.then((F) => F ? "" : De),
        fence: se,
        setBoot: fe
      })), Ue = !!(Be || De), Ae = Se && Ue ? je() : null;
      Ae == null || Ae.catch(() => {
      });
      const H = (F) => {
        se.isInactive() || (U(c ? [] : ts(F.regionsPayload)), de(c ? { source: null, translated: null } : vl(F.readerMetadata)), be(c ? bn : F.readerErrors ?? bn), re(!0));
      };
      if (Se ? (G = !0, Se.then(H)) : H(oe), !Ue) {
        J(rt.failed, rt.failed);
        return;
      }
      const Z = await (Ae ?? je());
      if (Z.status !== "inactive") {
        if (Z.status === "incomplete") {
          J("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        I(Z.sourceBytes), A(Z.translatedBytes), E(await nt ?? null), pe();
      }
    }
    async function Pe() {
      R(!1), I(null), A(null), E(null), U([]), re(!1), de({ source: null, translated: null }), be(bn), $n(fe, 8, rt.metadata, "metadata");
      try {
        if (s) {
          await ee();
          return;
        }
        if (!t) {
          J(rt.failed, rt.failed);
          return;
        }
        await we();
      } catch (Y) {
        if (se.isClosedOrStale() || (Y == null ? void 0 : Y.name) === "AbortError") return;
        se.markFailed();
        const he = Number(Y == null ? void 0 : Y.status), Se = `${(Y == null ? void 0 : Y.reason) || ""}`, j = $c({ status: he, reason: Se, sessionJobId: t });
        if (j && (await zc({
          apiPrefix: Eo,
          documentId: j,
          expiredJobId: t
        }) || se.isClosedOrStale()))
          return;
        if (Ac({
          status: he,
          reason: Se,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const oe = Y instanceof Error ? Y.message : rt.failed;
        J(oe, oe);
      }
    }
    return Pe(), () => {
      me.abort(), v.current === me && (v.current = null);
    };
  }, [t, r, o, a, s, i, c, y, n, l, u, d, f, p]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: P,
    translatedFile: $,
    translatedLayout: D,
    assetsReady: T,
    title: C,
    regions: q,
    regionsSettled: te,
    readerMetadata: ae,
    readerErrors: ne,
    boot: ue
  };
}
function ru() {
  const e = _(!1), t = _(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Sc(), s = _({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = _(a), l = _(""), c = _(""), u = _(() => {
  }), d = x(() => u.current(), []), f = kc({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: y,
    sourceOnly: h,
    sourceViewOnly: g
  } = f, { mode: v, setMode: w, switchSessionMode: b } = Mc(g);
  u.current = () => {
    b("source");
  }, i.current = a, l.current = y, c.current = p;
  const S = Ic({
    sessionJobId: p,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: P,
    jobStatus: I,
    jobTerminal: $,
    jobRefreshRevision: A,
    refreshJobArtifacts: D,
    refreshJobStatus: E
  } = S, T = nu({
    sessionJobId: p,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: h,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: S.publishPayload,
    clearPayload: S.clearPayload,
    switchSessionMode: b,
    jobRefreshRevision: A,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), R = x(() => {
    var B;
    e.current = !0, (B = t.current) == null || B.abort();
  }, []), C = W(
    () => ({
      fetchProtected: tt().fetchProtected,
      jobId: p,
      jobPayload: k,
      manifestPayload: P,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: g
    }),
    [p, k, P, T.sourceUrl, T.translatedUrl, g]
  );
  return {
    jobId: p,
    jobStatus: I,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: $,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: h,
    mode: v,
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
    download: C,
    refreshJobArtifacts: D,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const ou = 160, au = 8, su = 0;
function iu() {
  const e = _(null), [t, n] = N(null), [r, o] = N(su), a = x((s) => {
    e.current = s, n(s);
  }, []);
  return O(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < ou || o((u) => Math.abs(u - c) < au ? u : c);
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
function lu(e) {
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
const Vn = { source: 0, translated: 0 };
function cu(e, t) {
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
  const [d, f] = N(() => ({
    identity: c,
    pages: Vn
  })), [p, y] = N(() => ({ identity: c, tick: 0 })), h = d.identity === c ? d.pages : Vn, g = p.identity === c ? p.tick : 0, v = lu({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = v, b = x((E, T) => {
    u.current === c && f((R) => {
      const C = R.identity === c ? R.pages : Vn;
      return C[T] === E && R.identity === c ? R : {
        identity: c,
        pages: { ...C, [T]: E }
      };
    });
  }, [c]), S = _(null), k = x(() => {
    S.current && clearTimeout(S.current);
    const E = c;
    S.current = setTimeout(() => {
      S.current = null, u.current === E && y((T) => ({
        identity: E,
        tick: T.identity === E ? T.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  O(() => (S.current && (clearTimeout(S.current), S.current = null), f((E) => E.identity === c && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: c, pages: { source: 0, translated: 0 } }), y((E) => E.identity === c && E.tick === 0 ? E : { identity: c, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [c]);
  const P = W(
    () => Math.max(h.source, h.translated),
    [h]
  ), I = w === "translated" ? h.translated : h.source || h.translated, $ = t == null ? void 0 : t.userZoom, A = t == null ? void 0 : t.shellWidth, D = `${c}-${g}-${$}-${n}-${h.source}-${h.translated}-${A}`;
  return {
    ...v,
    numPagesByPane: h,
    hudNumPages: P,
    primaryNumPages: I,
    metricsTick: g,
    onNumPages: b,
    onMetrics: k,
    rowSyncRevision: D
  };
}
const Ie = "data-reader-page", Ee = "data-reader-pane", zr = "data-natural-height", xs = "reader-react-root", _s = "reader-react-grid", As = "reader-react-scroll-shell", gn = "reader-react-pdf-pane", Ls = "reader-react-pdf-page", Cn = "reader-react-pdf-page-placeholder", Fr = "reader-react-pdf-page-slot";
function Dn(e, t) {
  const n = e != null ? `[${Ie}="${e}"]` : `[${Ie}]`;
  return t ? `${n}[${Ee}="${t}"]` : n;
}
function Br() {
  return `.${Fr}[${Ie}]`;
}
function On(e) {
  return Number(e.getAttribute(Ie));
}
const $s = 0.25, zn = 1, uu = 0.05, yn = 0.5, du = 16, fu = 8, Cs = du + fu, mu = 720;
function Dt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Ds(e) {
  return Number.isFinite(e) && e < mu;
}
function $t(e, t = Number.POSITIVE_INFINITY) {
  return Ds(t) && (e === "source" || e === "translated") ? zn : yn;
}
function it(e) {
  return Number.isFinite(e) ? Math.min(zn, Math.max($s, e)) : yn;
}
function cn(e, t) {
  const n = it(Number(e) + t * uu);
  return Math.round(n * 100) / 100;
}
function hu(e) {
  return Math.round(it(e) * 100);
}
function Os(e) {
  const n = (Number(e) || 0) - Cs;
  return Math.max(160, Math.floor(n));
}
function pu(e, t = yn) {
  const n = it(t);
  return Os((Number(e) || 0) * n);
}
function gu(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Ee}]`)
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
const yu = 8;
function bu(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < yu ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const zs = 200, vu = [
  "markdown"
], wu = vu;
function Fs(e) {
  return wu.includes(e);
}
const Su = "retainpdf:reader:view:v1:", Lo = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), ku = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Bs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function mr(e) {
  return `${e || ""}`.trim();
}
function Tu({
  documentId: e,
  jobId: t
}) {
  const n = mr(e);
  if (n) return `document:${n}`;
  const r = mr(t);
  return r ? `job:${r}` : "";
}
function Hs(e) {
  const t = mr(e);
  return t ? `${Su}${t}` : "";
}
function Eu(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Pu(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Lo.has(t) || !Lo.has(n) || t === n))
    return { left: t, right: n };
}
function Iu(e) {
  return e === null ? null : Fs(e) ? e : void 0;
}
function Ru(e) {
  return ku.has(e) ? e : void 0;
}
function js(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Eu(t.anchor), r = Number(t.zoom), o = Ru(t.mode), a = Pu(t.splitLayout), s = Iu(t.assistantPanel);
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
function Qe(e, t = Bs()) {
  const n = Hs(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? js(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Hn(e, t, n = Bs()) {
  const r = Hs(e);
  if (!r || !n) return null;
  const o = Qe(e, n), a = js({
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
function Mu(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var p;
    return ((p = Qe(n)) == null ? void 0 : p.zoom) ?? $t(e, Dt());
  }), a = _(r), s = _(n);
  a.current = r;
  const i = _(1), l = _(((f = Qe(n)) == null ? void 0 : f.zoom) !== void 0);
  O(() => {
    var h;
    if (s.current === n) return;
    s.current = n;
    const p = (h = Qe(n)) == null ? void 0 : h.zoom;
    l.current = p !== void 0;
    const y = p ?? $t(e, Dt());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), O(() => {
    if (l.current) return;
    const p = $t(e, Dt()), y = a.current;
    Math.abs(p - y) < 5e-4 || (i.current = 1, a.current = p, o(p));
  }, [e]);
  const c = x((p, y) => {
    const h = it(p), g = a.current;
    Math.abs(h - g) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : h / (g || 1), a.current = h, l.current = !0, Hn(s.current, { zoom: h }), o(h));
  }, []), u = x((p) => {
    c(cn(a.current, p));
  }, [c]), d = x((p) => {
    c($t(p));
  }, [c]);
  return $e(() => {
    const p = i.current;
    Math.abs(p - 1) < 1e-3 || (i.current = 1, gu(t == null ? void 0 : t.current, p));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
const Nu = 160, xu = 3e-3, $o = 50, _u = 16, Au = 800;
function Lu(e, t = 0) {
  const n = t === 1 ? _u : t === 2 ? Au : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-$o, Math.min($o, r));
  return Math.exp(-o * xu);
}
function $u(e, t, n = 0) {
  return it(e * Lu(t, n));
}
function Cu(e) {
  return Math.round(it(e) * 100) / 100;
}
function Du(e, t, n) {
  const r = it(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return it(t) / r;
  const a = (o + Cs) / r;
  return Os(a * it(t)) / o;
}
function Ou(e) {
  return Array.from(e.querySelectorAll(Br()));
}
function zu(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Fu(e, t, n) {
  let r = null;
  for (const s of Ou(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = zu(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Ie) || "",
    pane: o.getAttribute(Ee) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Bu(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Us(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Br()}[${Ie}="${t.page}"][${Ee}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Bu(n, e).scrollLeft += a);
}
function Hu(e, t, n, r) {
  const o = e.querySelector(`.${_s}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Jt(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const ju = 600, Uu = 1e3;
function Wu(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Us(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), Uu);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function Ku(e, t, n) {
  const r = _(t);
  r.current = t;
  const o = _(n);
  o.current = n;
  const a = _(null), s = _(null), i = _(null);
  O(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Cu(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Jt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Jt(f.grid));
      }, ju), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var p, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const h = s.current;
        h && (h.fallback && clearTimeout(h.fallback), s.current = null, Jt(h.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Fu(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = $u(d.target, u.deltaY, u.deltaMode);
      const f = Du(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = Hu(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Nu);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Jt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), $e(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Jt(l.grid), !(!e || !l.anchor) && (Us(e, l.anchor), (c = i.current) == null || c.call(i), i.current = Wu(e, l.anchor)));
  }, [t, e]);
}
function qu(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = _(t), a = _(n), s = _(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: x((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const Hr = 56;
function Ws(e, t = Hr) {
  return e.getBoundingClientRect().top + t;
}
function Ks(e, t) {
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
  const o = On(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Ot(e, t, n = Hr) {
  if (!e)
    return null;
  const r = Dn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Ws(e, n), i = Ks(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function kt(e, t, n = "auto", r, o = Hr) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Dn(a, r))), i || (i = e.querySelector(Dn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Vu(e, t, n = "smooth", r) {
  return kt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function hr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], l = () => {
    var u;
    if (a) return;
    kt(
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
function Ju(e, t, n) {
  return hr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Fn(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function qe(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Xu(e, t, n = !0, r = "", o) {
  const [a, s] = N(1);
  return O(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = Dn(void 0, o), f = () => {
      if (l) return;
      const h = Array.from(i.querySelectorAll(d));
      if (!h.length)
        return;
      const g = Ws(i), v = Ks(h, g);
      v && s(v.page);
    }, p = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, y = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(y, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return y(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), a;
}
const Gu = `canvas, .react-pdf__Page, .${Ls}, .${Cn}`, Co = /* @__PURE__ */ new WeakMap();
function Yu(e) {
  const t = Number(e.getAttribute(zr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Co.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Gu), Co.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Zu(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Qu(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Br()).forEach((r) => {
    const o = On(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Yu(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function ed(e, t, n = "", r) {
  const [o, a] = N(() => /* @__PURE__ */ new Map()), s = _(o), i = _(r);
  return i.current = r, $e(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (l) return;
      const b = e.current;
      if (!b) return;
      const S = Qu(b);
      Zu(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, p = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const y = window.setTimeout(p, 100), h = window.setTimeout(() => {
      u = !0, p();
    }, 300), g = window.setTimeout(p, 700), v = e.current;
    let w = null;
    return v && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => p()), w.observe(v)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(y), window.clearTimeout(h), window.clearTimeout(g), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const td = [0, 48, 140, 320, 560], nd = 700, rd = [80, 200, 400], od = 500, ad = 50, sd = /* @__PURE__ */ new Set([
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
]), id = 180, Do = [0, 48, 140, 320, 700, 1200];
function ld(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = _(
    ((T = Qe(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), l = _(null), c = _(!1), u = _(r), d = _(null), f = _(null), p = _(null), y = _(null), h = _(a), g = _(""), v = _(n);
  v.current = n;
  const w = x(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = x(() => {
    !c.current && l.current == null || (w(), p.current != null && (clearTimeout(p.current), p.current = null), l.current = null, c.current = !1);
  }, [w]), S = x((R = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const C = () => {
      y.current = null, Hn(h.current, {
        anchor: qe(i.current)
      });
    };
    R ? C() : y.current = setTimeout(C, id);
  }, []), k = x((R) => {
    i.current = qe(R), l.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, c.current = !1;
    }, ad);
  }, []);
  O(() => {
    if (!o)
      return;
    let R = !1, C = null, B = null, q = null;
    const U = () => {
      if (R) return;
      const te = e.current;
      if (!te) {
        q = setTimeout(U, 50);
        return;
      }
      C = te, B = () => {
        if (c.current)
          return;
        const re = Ot(C, v.current);
        re && (i.current = re, S());
      }, C.addEventListener("scroll", B, { passive: !0 }), c.current || B();
    };
    return U(), () => {
      R = !0, q != null && clearTimeout(q), C && B && C.removeEventListener("scroll", B);
    };
  }, [o, r, n, e, S]), O(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const C = (B) => {
      B.metaKey || B.ctrlKey || B.altKey || sd.has(B.key) && b();
    };
    return R.addEventListener("wheel", b, { passive: !0 }), R.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", C), () => {
      R.removeEventListener("wheel", b), R.removeEventListener("touchmove", b), window.removeEventListener("keydown", C);
    };
  }, [o, e, b]), $e(() => {
    var C;
    if (h.current === a) return;
    S(!0), w(), p.current != null && (clearTimeout(p.current), p.current = null), h.current = a, g.current = "";
    const R = (C = Qe(a)) == null ? void 0 : C.anchor;
    i.current = R ? qe(R) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, w]), O(() => {
    var C;
    if (!o || !s || !a || g.current === a) return;
    g.current = a;
    const R = qe(
      ((C = Qe(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, l.current = R, c.current = !0, w(), d.current = hr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: v.current,
        delaysMs: Do,
        onDone: () => k(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(R);
    }, Math.max(...Do) + 160), () => w();
  }, [o, s, a, e, k, w]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, w();
      return;
    }
    const R = l.current ? qe(l.current) : qe(i.current);
    return c.current = !0, l.current = R, i.current = R, w(), d.current = hr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: td,
        onDone: () => k(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(R);
    }, nd), () => {
      w();
    };
  }, [r, o, n, e, k, w]), O(() => () => {
    w(), p.current != null && (clearTimeout(p.current), p.current = null), S(!0);
  }, [w, S]);
  const P = x(() => {
    const R = Ot(
      e.current,
      v.current
    );
    return qe(R || i.current);
  }, [e]), I = x(() => {
    c.current = !0;
    const R = Ot(
      e.current,
      v.current
    ), C = qe(R ?? i.current);
    return i.current = C, l.current = C, S(), C;
  }, [e, S]), $ = x((R, C, B) => {
    const q = B || v.current, U = Fn(R, C || 1), te = { page: U, fraction: 0 };
    i.current = te, c.current = !0, l.current = te, S(), w(), Vu(e.current, U, "smooth", q), d.current = Ju(
      () => e.current,
      U,
      {
        behavior: "auto",
        pane: q,
        delaysMs: rd,
        onDone: () => k(te)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(te);
    }, od);
  }, [e, k, w, S]), A = x(() => qe(i.current), []), D = x(() => c.current, []), E = x(() => {
    if (!c.current || !l.current)
      return;
    const R = qe(l.current);
    kt(
      e.current,
      R,
      "auto",
      v.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: I,
    goToPage: $,
    getAnchor: A,
    isRestoring: D,
    repinIfRestoring: E
  };
}
function cd(e, t) {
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
function qs(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const ud = [0, 80, 200, 400, 800], dd = 120, fd = 400;
function md(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = _(a);
  d.current = a;
  const f = _(s);
  f.current = s;
  const p = _(i);
  p.current = i;
  const y = _(n);
  y.current = n, O(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const h = ac(), g = cd(h, f.current);
    if (g == null && (h != null && h.blockId) && !u) return;
    const v = qs(h, g, { jobId: l, documentId: c });
    if (t.current === v)
      return;
    if (g == null) {
      t.current = v, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = v, h && ((k = p.current) == null || k.call(p, h, g));
    const w = [];
    let b = 0;
    for (const P of ud)
      b = Math.max(b, P), w.push(
        setTimeout(() => {
          d.current(g);
        }, P)
      );
    return w.push(
      setTimeout(() => {
        var P;
        (P = y.current) == null || P.call(y);
      }, b + dd)
    ), () => {
      for (const P of w) clearTimeout(P);
    };
  }, [r, o, l, c, t, u]);
}
function hd(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function pd(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = fd,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = _(a);
  u.current = a;
  const d = _(c);
  d.current = c;
  const f = _(0);
  O(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const p = setTimeout(() => {
      var v;
      const y = ((v = globalThis.location) == null ? void 0 : v.search) || "", h = bl(y, o, u.current);
      if (f.current = o, h === null) return;
      const g = `${new URLSearchParams(h).get("block_id") || ""}`.trim();
      t.current = qs(
        { blockId: g },
        o,
        { jobId: i, documentId: l }
      ), (d.current || hd)(h);
    }, s);
    return () => clearTimeout(p);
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
function gd(e) {
  const t = _(""), [n, r] = N(!1), o = x(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  md(a, t, o), pd(e, t, n);
}
const Xt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function yd(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Oo(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Vs(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Oo(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Oo(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function bd(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Vs(r, t, n);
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
function vd(e) {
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
function wd(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Sd(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function kd(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Td(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const zo = [250, 500, 1e3, 2e3, 4e3], Jn = [80, 160, 320, 640, 1e3, 1500], Fo = [250, 500, 1e3, 2e3, 4e3, 5e3];
function pr(e, t) {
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
function jr(e) {
  return Pl(e) ? `${e.code || ""}`.trim() : "";
}
function vn(e, t) {
  const n = jr(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Ed(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Vs(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Il(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = jr(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = Jn[Math.min(s, Jn.length - 1)];
    if (await pr(i, r), s >= Jn.length + 2) throw a;
  }
}
function Pd({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = N(Xt), s = _(o), i = _("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = ln(c) ? c : "";
  return O(() => {
    if (!n || !l) {
      i.current = "", s.current = Xt, a(Xt);
      return;
    }
    const d = r === void 0 ? Ss() : r, f = i.current === l;
    if (i.current = l, !d) {
      const b = {
        ...f ? s.current : Xt,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = b, a(b);
      return;
    }
    const p = new AbortController();
    let y = !1;
    const h = {
      ...f ? s.current : Xt,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = h, a(h);
    const g = (b) => {
      p.signal.aborted || a((S) => {
        const k = b(S);
        return s.current = k, k;
      });
    }, v = async () => {
      let b = 0;
      for (; !p.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: p.signal });
          y = !0, g((k) => ({
            ...k,
            layoutByPage: yd(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = jr(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            g((I) => ({
              ...I,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: vn(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            g((I) => ({
              ...I,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          g((I) => ({
            ...I,
            connection: "connecting",
            jobStatus: c,
            error: vn(S, "正在等待 OCR 版面数据")
          })), await pr(zo[Math.min(b, zo.length - 1)], p.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await v(), !y || p.signal.aborted) return;
      let b = 0;
      for (; !p.signal.aborted; ) {
        u || g((S) => ({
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
            signal: p.signal,
            onEvent: async (S) => {
              if (S.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await Ed(
                  l,
                  S,
                  s.current,
                  p.signal,
                  d
                );
              } catch (P) {
                if ((P == null ? void 0 : P.name) === "AbortError" || p.signal.aborted) throw P;
                g((I) => ({
                  ...I,
                  lastSeq: Math.max(I.lastSeq, S.seq),
                  error: vn(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              g((P) => {
                const I = bd(P, S, k);
                return u ? {
                  ...I,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...I,
                  jobStatus: c
                };
              }), b = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || p.signal.aborted) return;
          g((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: vn(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          g((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await pr(Fo[Math.min(b, Fo.length - 1)], p.signal).catch(() => {
        }), b += 1;
      }
    })(), () => p.abort();
  }, [n, r, l, u]), o;
}
function Id(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Rd(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = tt().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Id(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Md = 4500;
function Nd(e) {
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
const xd = /* @__PURE__ */ new Set(["book", "translate"]);
function Js(e) {
  return !!(e.jobId && e.sourceUrl && xd.has(e.workflow));
}
function _d(e) {
  return !!(Js(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Ad() {
  const e = ru(), t = Js({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = _d({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = _({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !ln(o) && (r.current.running = !0);
  const a = Pd({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = iu(), u = Rd(e.jobId, !e.sourceOnly), d = Tu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: p, onZoomChange: y } = Mu(e.mode, s, d);
  Ku(i, p, y);
  const h = cu(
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
    { userZoom: p, shellWidth: l, identityKey: f }
  ), {
    beginModeSwitch: g,
    goToPage: v,
    repinIfRestoring: w
  } = ld(s, {
    primaryPane: h.primaryPane,
    mode: e.mode,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: h.primaryNumPages > 0
  });
  O(() => {
    w();
  }, [l, w]);
  const b = ed(
    s,
    h.compareMode,
    h.rowSyncRevision,
    w
  ), S = Xu(
    s,
    h.primaryNumPages,
    !e.boot.loading,
    `${e.mode}-${p}-${h.metricsTick}`,
    h.primaryPane
  ), k = x((U, te) => {
    var ae, de;
    const re = Math.max(
      Number(h.hudNumPages) || 0,
      Number(h.primaryNumPages) || 0,
      Number((ae = h.numPagesByPane) == null ? void 0 : ae.source) || 0,
      Number((de = h.numPagesByPane) == null ? void 0 : de.translated) || 0
    );
    v(U, re, te);
  }, [v, h.hudNumPages, h.primaryNumPages, h.numPagesByPane]), [P, I] = N(null), $ = _(null), A = x((U) => {
    $.current && clearTimeout($.current), I(U), U && ($.current = setTimeout(() => I(null), Md));
  }, []);
  O(() => () => {
    $.current && clearTimeout($.current);
  }, []);
  const D = x((U) => {
    const te = Kn(e.regions, U);
    return te ? So(te, h.primaryPane).page : null;
  }, [e.regions, h.primaryPane]), E = x((U, te) => {
    const re = te || h.primaryPane, ae = typeof U == "object" && U ? `${U.block_id || ""}`.trim() : "", de = typeof U == "object" && U ? `${U.image_url || ""}`.trim() : "", ne = typeof U == "object" && U ? U.page_idx != null ? Number(U.page_idx) + 1 : U.page != null ? Number(U.page) : null : typeof U == "number" ? U + 1 : null, be = wl(e.regions, de, ne) || Kn(e.regions, ae) || (typeof U == "object" ? Sl(e.regions, U) : null);
    let ue = be ? So(be, re).page : null;
    ue == null && (ue = Nd(U)), !(ue == null || ue < 1) && (A(be), k(ue, re));
  }, [A, k, h.primaryPane, e.regions]);
  gd({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: h.hudNumPages || 0,
    currentPage: S,
    goToPage: k,
    resolveBlockPage: D,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (U) => {
      A(Kn(e.regions, U.blockId));
    }
  });
  const { setModeKeepingPage: T } = qu({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: g
  });
  O(() => {
    A(null);
  }, [f, A]);
  const R = !e.boot.loading && !e.boot.failed, C = W(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), B = W(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), q = W(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: p,
    onZoomChange: y,
    shell: C,
    panes: h,
    sessionFiles: B,
    rowHeights: b,
    goToPage: k,
    activeRegion: P,
    jumpToAnchor: E,
    setModeKeepingPage: T,
    download: e.download,
    showHud: R,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, C, h, B, b, k, P, E, T, R, p, y, d, a, n, u]);
  return W(() => ({
    ...q,
    currentPage: S
  }), [q, S]);
}
const Ld = [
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
], $d = [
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
function Cd(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Ld)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Dd(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Od = ".reader-notes-panel";
function zd(e) {
  return e instanceof Element ? !!e.closest(Od) : !1;
}
function Fd(e) {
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
  O(() => {
    if (!u)
      return;
    const d = (f) => {
      if (f.defaultPrevented || f.metaKey || f.ctrlKey || f.altKey || Dd(f.target) || zd(f.target))
        return;
      const p = f.key, y = Cd(p);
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
              a(cn(o, 1));
              return;
            case "zoom-out":
              a(cn(o, -1));
              return;
            case "zoom-reset":
              a($t(t, Dt()));
              return;
            case "next-page":
              l(Fn(s + 1, i));
              return;
            case "prev-page":
              l(Fn(s - 1, i));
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
const Me = { size: 16, strokeWidth: 1.75 }, Bo = { size: 12, strokeWidth: 1.75 }, Bd = "retainpdf:soft-reader-close";
function Hd() {
  return new URL("./index.html", window.location.href).href;
}
function jd() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Bd },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Ud(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Wd() {
  if (!(typeof window > "u") && !jd()) {
    if (Ud(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Hd());
  }
}
function Kd({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function qd({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ M(Kd, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Wd();
  }, children: [
    /* @__PURE__ */ m(ns, { className: "reader-close-home-icon", ...Me, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Vd = 3e3, Jd = 8;
async function Xd(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Gd(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Yd(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Vd;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Gd(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = l ? `${l}.${u}` : `${u}`, y = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), c.push(y), i < Jd && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, p));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Xd(e, i);
  })), a;
}
function Xs(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Zd(e, t) {
  let n = null;
  for (const r of Xs(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const mt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Qd = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, ef = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, tf = {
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
}, Ho = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function nf(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Ho(o ?? a ?? "", Qd)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Ho(o ?? a ?? "", ef)).replace(/\\([a-zA-Z]+)/gu, (r, o) => tf[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function rf(e) {
  return mt(e.translatedBlockText) || mt(e.translated.text) || mt(e.source.text);
}
const of = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function af(e) {
  const t = [];
  for (const n of e) {
    if (!of(n)) continue;
    const r = nf(rf(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const sf = 24, lf = 60;
function jo(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - sf), o = Math.min(e.length, n + t.length + lf), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function cf(e, t, n = 200) {
  const r = mt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = mt(a.translatedBlockText) || mt(a.translated.text), l = i ? jo(i, r) : null, c = l ?? jo(mt(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function wn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function en(e, t) {
  const n = mt(t).toLowerCase();
  if (!n || !e) return wn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${wn(e.slice(a, s))}<mark class="reader-find-mark">${wn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + wn(e.slice(a));
}
function uf(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const df = /^data-[a-z0-9-]+$/;
function Uo(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function ff(e, t, n = "") {
  if (!t.length) return en(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += en(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => df.test(l)).map(([l, c]) => ` ${l}="${Uo(c)}"`).join("");
    o += `<mark class="${Uo(s.className)}"${i}>${en(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + en(e.slice(a), n);
}
function Te(e) {
  return typeof e == "string" ? e : "";
}
function mf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function hf(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function pf(e) {
  return {
    source: Te(e == null ? void 0 : e.source_text) || Te(e == null ? void 0 : e.unit_source_text),
    translated: Te(e == null ? void 0 : e.protected_translated_text) || Te(e == null ? void 0 : e.translated_text)
  };
}
const gf = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Gs(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function yf(e) {
  const t = Gs(e).sort((r, o) => Te(r.ts).localeCompare(Te(o.ts)));
  return t.length ? [
    { text: Te(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Te(r.new_text),
      label: gf[Te(r.source)] || Te(r.source) || "修订",
      ts: Te(r.ts),
      reason: Te(r.reason)
    }))
  ].reverse() : [];
}
function bf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function vf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Te(r.finished_at) || Te(n.finished_at) || "";
}
function wf(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Gs(e).sort((a, s) => Te(a.ts).localeCompare(Te(s.ts)));
  for (const a of o) {
    const s = new Date(Te(a.ts)).getTime(), i = Te(a.reader_item_id) || Te(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Te(a.new_text));
  }
  return n;
}
const Sf = {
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
function kf(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Sf[Te(n.kind)] || Te(n.kind) || "问题", o = Te(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Tf = /* @__PURE__ */ new Set(["text", "formula"]);
function Ur(e) {
  return Tf.has(e);
}
function Ys(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Ur(He(n));
}
function Ef(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Ur(He(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Pf = 300, If = 72;
function Rf(e, t) {
  if (e.width >= Pf && e.height >= If)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Mf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Nf(e, t, n) {
  return e.flatMap((r) => {
    if (!Mf.has(He(r.region))) return [];
    const o = gt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Wo(e, t, n) {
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
async function xf(e) {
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
const _f = "reader-text-hover-copy", Af = "reader-text-hover-edit", Lf = "reader-text-hover-zoom", $f = "reader-text-hover-id";
function Cf(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Zs = "reader-text-hover-tools";
function Sn({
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
const Df = 26, Of = 220;
function zf(e, t = Of) {
  return e.height < Df * 2 || e.width < t;
}
function Ff({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? Ar : e === "failed" ? et : rs, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Bf({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = N("idle"), [u, d] = N("idle"), [f] = N(() => Cf()), p = _([]), y = (e == null ? void 0 : e.itemId) || "";
  if (O(() => {
    c("idle"), d("idle");
    const k = p.current;
    return () => {
      k.forEach((P) => window.clearTimeout(P)), p.current = [];
    };
  }, [y]), !e) return null;
  const h = kl(e.highlight.region, t), g = He(e.highlight.region), v = (k, P) => async (I) => {
    I.preventDefault(), I.stopPropagation();
    const $ = await xf(k);
    P($ ? "copied" : "failed"), p.current.push(window.setTimeout(() => P("idle"), 1200));
  }, w = g === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, S = s || (zf(b) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": g,
      style: b,
      children: /* @__PURE__ */ M(
        "div",
        {
          className: Zs,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              Sn,
              {
                className: $f,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: v(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Ur(g) ? /* @__PURE__ */ m(
              Sn,
              {
                className: Af,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(An, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            h ? /* @__PURE__ */ m(
              Sn,
              {
                className: _f,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: v(h, c),
                children: /* @__PURE__ */ m(Ff, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              Sn,
              {
                className: Lf,
                state: "idle",
                label: "放大看这一块",
                title: g === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m(Ml, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Hf(e, t) {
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
function jf(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = gt(
      Hf(e, a),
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
const Uf = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Wf = 256, Gt = /* @__PURE__ */ new Map();
function Kf(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Qs(e) {
  const t = `${e || ""}`, { text: n, slots: r } = ys(t, { bareLatex: !0 }), o = Kf(n), a = ec(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Gt.get(t);
  if (!s && (s = bs(o, r), Gt.set(t, s), Gt.size > Wf)) {
    const i = Gt.keys().next().value;
    i !== void 0 && Gt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Xn(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function at(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function qf(e, t) {
  const n = e.typography, r = at(t) || 1, o = at(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Xn(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = at(n == null ? void 0 : n.fit_min_font_size_pt), u = at(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), p = o ? o * r : l, y = at(n == null ? void 0 : n.leading_em), h = [
    at(n == null ? void 0 : n.padding_top_pt) || 0,
    at(n == null ? void 0 : n.padding_right_pt) || 0,
    at(n == null ? void 0 : n.padding_bottom_pt) || 0,
    at(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((g) => g * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Uf,
    fontSizePx: Math.max(d, Math.min(f, p)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Xn(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Xn(e.kind) ? "center" : "justify",
    padding: h,
    exact: !!o
  };
}
function Vf(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: p, height: y } = e(d), h = p <= t + 0.5 && y <= n + 0.5;
    return s.set(d, h), h;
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
const Jf = 512, Yt = /* @__PURE__ */ new Map();
let gr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  gr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  gr += 1;
}));
function Xf(e, t, n, r) {
  return [
    gr,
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
function Wr({ item: e, pageScale: t }) {
  const n = _(null), r = W(
    () => Qs(e.translatedText),
    [e.translatedText]
  ), [o, a] = N(r.fallbackHtml), s = W(
    () => qf(e, t),
    [e, t]
  );
  O(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), $e(() => {
    const d = n.current;
    if (!d) return;
    const [f, p, y, h] = s.padding, g = Math.max(1, e.rect.width - h - p), v = Math.max(1, e.rect.height - f - y), w = Xf(o, g, v, s);
    let b = Yt.get(w);
    if (b === void 0 && (b = Vf(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      g,
      v,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), Yt.set(w, b), Yt.size > Jf)) {
      const S = Yt.keys().next().value;
      S !== void 0 && Yt.delete(S);
    }
    d.style.fontSize = `${b.toFixed(2)}px`;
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
function Gf({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => jf(e, t, n, r),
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
        Wr,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Yf = hn(Gf);
function Zf({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ M("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ m(
        Wr,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: He(a.highlight.region),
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
const Qf = hn(Zf), ei = 24, dt = ei * 2 + 4, st = 24, em = 4, tm = 6, Tt = (e) => e.left + e.width, pt = (e) => e.top + e.height;
function tn(e, t) {
  const n = Math.min(Tt(e), Tt(t)) - Math.max(e.left, t.left), r = Math.min(pt(e), pt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ko = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Tt(t) && r >= t.top && r <= pt(t);
}, nm = (e) => e.height > 40 && e.height > e.width * 2.5;
function rm(e, t, n) {
  if (!t.length || e.height < st || e.width < n + 8) return null;
  const r = Math.max(...t.map(pt)), o = Tt(e) - 4 - n;
  for (const a of [r, pt(e) - 2]) {
    const s = Math.max(e.top, a - st), i = { left: o, top: s, width: n, height: st };
    if (!t.some((l) => tn(i, l) > 0)) return s - e.top;
  }
  return null;
}
function om(e, t) {
  const n = [], r = (a) => {
    const s = ei + em, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Tt(e), top: i, width: s, height: dt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: dt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - st - 3, width: dt, height: st + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: pt(e), width: dt, height: st + 3 } }), r(!0);
  const o = rm(e, t, dt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Tt(e) - 4 - dt, top: e.top + o, width: dt, height: st } }), n;
}
function am(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !nm(w)), i = s.filter((w) => Ko(w, t)), l = s.filter((w) => !Ko(w, t)), c = n.filter((w) => w !== t && tn(w, t) < t.width * t.height * 0.5), u = om(t, i).filter(({ box: w, overhang: b }) => {
    const S = b ? tm : 0;
    return w.left >= -S && Tt(w) <= r + S && w.top >= 0 && pt(w) <= o;
  }), d = ({ placement: w, tailTop: b }) => b === void 0 ? { placement: w } : { placement: w, tailTop: b }, f = ({ box: w }) => !l.some((b) => tn(w, b) > 0), p = u.filter((w) => w.placement !== "tail"), y = p.find((w) => f(w) && !c.some((b) => tn(w.box, b) > 0));
  if (y) return d(y);
  const h = p.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (h) return d(h);
  let g = null, v = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const b = l.reduce((S, k) => S + tn(w.box, k), 0);
    b < v && (g = w, v = b);
  }
  return g ? d(g) : { placement: "outside" };
}
function sm(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - st - 3 : pt(r);
  return t >= r.left - 4 && t <= r.left + dt + 4 && n >= a && n <= a + st + 3;
}
const Gn = (e) => e.left + e.width, Yn = (e) => e.top + e.height;
function im(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > Gn(e) || d < e.top || d > Yn(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, Gn(c)), i = Math.max(i, Yn(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(Gn(e) + r, s + n) - l.left, l.height = Math.min(Yn(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function lm(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function cm(e, t, n, r) {
  const [o, a] = N(null);
  return $e(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? lm(s) : [], l = He(t.highlight.region) === "figure", c = i.length && !l ? im(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...am({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function um({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = N(null), [i, l] = N(!1), [c, u] = N([]), [d, f] = N(""), [p, y] = N(""), [h, g] = N(!1), [v, w] = N(null), [b, S] = N([]), k = r.drafts, P = r.generation, I = x(async (E, T) => {
    if (e)
      try {
        u(yf(await e.fetchRevisions(E, T)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (s(null), u([]), w(null), S([]), y(""), !e || !t || !n) return;
    let E = !1;
    return l(!0), e.loadItem(t, n).then((T) => {
      if (E) return;
      const R = T == null ? void 0 : T.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const C = `${(T == null ? void 0 : T.item_id) || n}`, { source: B, translated: q } = pf(R);
      s({ readerItemId: n, itemId: C, source: B, current: q }), f(k.get(n) ?? q);
    }).catch((T) => {
      E || w({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || l(!1);
    }), I(t, n), () => {
      E = !0;
    };
  }, [e, t, n, I]);
  const $ = x((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), A = x(async (E, T) => {
    if (!e || !a || h) return !1;
    const R = E ?? d;
    if (!R.trim()) return !1;
    g(!0), w(null), S([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: R,
        source: "user",
        reason: (T ?? p).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), B = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(B) && (P.current = B), k.delete(a.readerItemId), s({ ...a, current: R }), f(R), y(""), (C == null ? void 0 : C.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, R), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), I(t, a.readerItemId), !0;
    } catch (C) {
      const B = C;
      return (B == null ? void 0 : B.reason) === "generation_mismatch" && (P.current = null), w({ tone: "error", message: (B == null ? void 0 : B.message) || "保存失败，请稍后再试。" }), S(kf(B == null ? void 0 : B.issues)), !1;
    } finally {
      g(!1);
    }
  }, [e, a, h, d, p, t, o, I, k, P]), D = x(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: $,
    reason: p,
    setReason: y,
    saving: h,
    status: v,
    issues: b,
    save: A,
    discardDraft: D
  };
}
const ti = "reader-inline-edit";
function dm({ text: e }) {
  const [t, n] = N("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Qs(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ M("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ m("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ m("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function fm({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var D;
  const s = e.itemId, i = um({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = N(!1), [u, d] = N(!1), f = _(null), p = Rf(e.rect, t), y = W(() => Ef(o), [o]), h = y.indexOf(s), { loaded: g } = i, v = i.saving || i.loading, w = n.blockedReason, b = !g || i.draft === g.current, { close: S, select: k } = n, P = x((E) => {
    const T = y[h + E];
    T && (k(T), a == null || a(T));
  }, [y, h, k, a]), I = x(() => {
    i.discardDraft(), S();
  }, [i, S]), $ = x(async (E, T) => {
    await i.save(E, T) && S();
  }, [i, S]);
  O(() => {
    const E = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), P(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [P]), $e(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const T = p.mode === "inline" ? p.minHeight : 0;
    E.style.height = `${Math.max(T, E.scrollHeight + 2)}px`;
  }, [i.draft, g, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const A = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ M(ve, { children: [
    p.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ M(
      "div",
      {
        className: `${ti} is-${p.mode}`,
        style: A,
        role: "group",
        "aria-label": `改第 ${((D = n.target) == null ? void 0 : D.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (g != null && g.source) ? /* @__PURE__ */ m(
            X,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((E) => !E),
              children: g.source
            }
          ) : null,
          w ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          g ? /* @__PURE__ */ m(
            gs,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: v || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), b || $()) : E.key === "Escape" && (E.preventDefault(), I());
              }
            }
          ) : null,
          g ? /* @__PURE__ */ m(dm, { text: i.draft }) : null,
          /* @__PURE__ */ M("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m(vt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: h <= 0, onClick: () => P(-1), children: /* @__PURE__ */ m(Nl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(vt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: h < 0 || h >= y.length - 1, onClick: () => P(1), children: /* @__PURE__ */ m(Ln, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              $r,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: v || !!w || !g,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  E.key === "Enter" ? (E.preventDefault(), b || $()) : E.key === "Escape" && (E.preventDefault(), I());
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ M(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ m(xl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ m(X, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: I, children: "取消" }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: v || !!w || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  $();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ m("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ m("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ m("li", { children: E }, E)) }) : null,
          u && g && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, T) => {
            const R = E.text === g.current, C = [bf(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ M("li", { "data-block-edit-history": E.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ M("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ M("span", { children: [
                  C,
                  R ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                R ? null : /* @__PURE__ */ m(
                  X,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: v || !!w,
                    onClick: () => {
                      $(E.text, `回到「${C.replace(" · ", " ")}」那一版`);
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
const qo = 6e3;
function ni(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function ri(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > qo && (s *= qo / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function jn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = _(null), [i, l] = N({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const p = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), h = ri(n, p, r, y), g = s.current, v = g == null ? void 0 : g.getContext("2d");
        if (!g || !v) return;
        g.width = h.canvasWidth, g.height = h.canvasHeight, l({ status: "loading", cssHeight: h.cssHeight });
        const w = f.getViewport({ scale: h.scale, offsetX: h.offsetX, offsetY: h.offsetY }), b = f.render({ canvasContext: v, viewport: w });
        d = b, await b.promise, u || l({ status: "ready", cssHeight: h.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((p) => ({ status: "error", cssHeight: p.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ M(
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
const mm = 1600, Un = { left: 0, top: 0, width: 1, height: 1 };
function oi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function hm(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function pm(e, t, n = Un, r = mm) {
  const o = await e.getPage(t), a = ri(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, oi(s);
}
async function gm(e, t = Un) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), oi(s);
}
function ym(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function ai(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Zt = /* @__PURE__ */ new Map(), bm = 512;
function Vo(e) {
  let t = Zt.get(e);
  if (!t && (t = tc(e, !1).then(ai), Zt.set(e, t), Zt.size > bm)) {
    const n = Zt.keys().next().value;
    n !== void 0 && Zt.delete(n);
  }
  return t;
}
function vm(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Jo = "rgb(40, 110, 215)", wm = 70, Sm = 1400, km = 520, Tm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Em(e) {
  if (Tm() || typeof e.animate != "function") return;
  const t = vm(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Jo }, { color: Jo, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Pm(e, t, n) {
  return !t || !n ? Vo(e) : n(t).then((r) => ai(r) ?? Vo(e));
}
function Im({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = W(() => {
    const g = /* @__PURE__ */ new Map(), v = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of v) for (const b of w.lines) for (const S of b.items) "tex" in S && g.set(S.tex, S.svg);
    return [...g];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  O(() => {
    let g = !0;
    return Promise.all(u.map(async ([v, w]) => [v, await Pm(v, w, s)])).then((v) => {
      g && f(new Map(v));
    }), () => {
      g = !1;
    };
  }, [u, s]);
  const p = Date.now() - o < 1500, y = _(null);
  O(() => {
    const g = y.current;
    if (!a || !g || typeof IntersectionObserver > "u") return;
    const v = [...g.querySelectorAll(".reader-layout-block")];
    for (const S of v) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), b = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const P = k.target;
        P.setAttribute("data-risen", "run"), b.unobserve(P);
        const I = P.querySelectorAll(".reader-layout-line").length, $ = setTimeout(() => {
          w.delete($), P.setAttribute("data-risen", "done");
        }, Math.min(I * wm, Sm) + km + 100);
        w.add($);
      }
    }, { threshold: 0.2 });
    for (const S of v) b.observe(S);
    return () => {
      b.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const h = (g) => {
    var v;
    `${((v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) || ""}`.trim() || Em(g.currentTarget);
  };
  return /* @__PURE__ */ M(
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
        e.erase.map((g, v) => /* @__PURE__ */ m("rect", { x: g.rect[0], y: g.rect[1], width: g.rect[2] - g.rect[0], height: g.rect[3] - g.rect[1], fill: Vt(g.fill) }, `erase:${v}`)),
        e.covers.map((g, v) => /* @__PURE__ */ m(
          "rect",
          {
            x: g.rect[0],
            y: g.rect[1],
            width: g.rect[2] - g.rect[0],
            height: g.rect[3] - g.rect[1],
            fill: Vt(g.fill)
          },
          `${g.block}:${v}`
        )),
        e.tables.flatMap((g) => [
          ...(g.cover ? [g.cover] : []).map((v) => /* @__PURE__ */ m("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Vt(v.fill) }, `${g.id}:cover`)),
          ...g.rules.map((v, w) => /* @__PURE__ */ m("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Vt(v.fill) }, `${g.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((g) => g.blocks)].map((g, v) => {
          const w = Vt(g.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": g.id,
              fill: w,
              fontSize: g.fontSize,
              fontWeight: g.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": v, color: w },
              children: g.lines.map((b, S) => /* @__PURE__ */ M("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? Rm(b, l).map(([k, P], I) => /* @__PURE__ */ m(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: b.baseline - g.fontSize * 0.9,
                    width: P - k,
                    height: g.fontSize * 1.2,
                    rx: g.fontSize * 0.15
                  },
                  `find:${I}`
                )) : null,
                b.items.map((k, P) => {
                  const I = `${S}:${P}`;
                  if ("tex" in k) {
                    const $ = d.get(k.tex), A = g.fontSize;
                    return $ ? /* @__PURE__ */ m(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: b.baseline - k.h * A,
                        width: Math.max(0.01, k.w * A),
                        height: Math.max(0.01, (k.h + k.d) * A),
                        viewBox: $.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": b.baseline,
                        onClick: h,
                        dangerouslySetInnerHTML: { __html: $.inner }
                      },
                      I
                    ) : null;
                  }
                  return /* @__PURE__ */ m(
                    "text",
                    {
                      x: k.x,
                      y: b.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    I
                  );
                }),
                c ? Mm(b, c).map(({ mark: k, x0: P, x1: I }, $) => /* @__PURE__ */ M(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x: P, y: b.baseline - g.fontSize * 0.9, width: I - P, height: g.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: P, x2: I, y1: b.baseline + g.fontSize * 0.18, y2: b.baseline + g.fontSize * 0.18 })
                    ]
                  },
                  `mark:${$}`
                )) : null
              ] }, S))
            },
            `${g.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Rm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Kr(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(si(e, s, s + n.length));
  return a;
}
function Kr(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function si(e, t, n) {
  const { starts: r } = Kr(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Mm(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Kr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = si(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function qr({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = N(null), p = e.pages.has(t);
  O(() => {
    if (!p) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, p]);
  const y = W(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), h = W(() => (S) => e.loadMath(S), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const v = d.data;
  if (!v) return null;
  const w = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ M(ve, { children: [
    i && w ? /* @__PURE__ */ m(jn, { pdf: i, page: w, region: Un, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ m(
      Im,
      {
        page: v,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: h,
        fontByKey: y,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const ii = pn(null), li = pn(null);
function Nm({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(ii.Provider, { value: e, children: /* @__PURE__ */ m(li.Provider, { value: t, children: n }) });
}
function Je() {
  return wt(ii);
}
function Vr() {
  return wt(li);
}
const ci = 1.414;
function xm({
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
  hoveredRegionId: p,
  onHoverRegion: y,
  liveTranslationLayout: h,
  liveTranslationPage: g,
  showLiveTranslation: v = r === "source",
  liveTranslationMissing: w = !1
}) {
  var he, Se;
  const b = Je(), S = b == null ? void 0 : b.revisedBlocks, k = b == null ? void 0 : b.blockEdit, P = k == null ? void 0 : k.pendingEdits, I = b == null ? void 0 : b.editBlock, $ = (b == null ? void 0 : b.findTerm) || "", A = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", D = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, E = !!(D != null && D.source.pages.has(e)), T = b == null ? void 0 : b.textMarks, R = W(
    () => T ? ({ str: j }) => ff(j, T(j), $) : $ ? ({ str: j }) => en(j, $) : void 0,
    [$, T]
  ), C = _(l ?? ci), [B, q] = N(C.current);
  O(() => {
    l != null && Math.abs(l - C.current) >= 1e-3 && (C.current = l, q(l));
  }, [l]);
  const U = _(u);
  U.current = u;
  const te = _(null), re = _((j) => {
    var oe;
    te.current = j, (oe = U.current) == null || oe.call(U, j);
  }).current, ae = _(null), de = _(`${t}@${n}`);
  $e(() => {
    const j = `${t}@${n}`;
    de.current !== j && (de.current = j, o && Am(te.current, ae.current));
  }, [o, n, t]), O(() => {
    o || Zn(ae.current);
  }, [o]), O(() => () => Zn(ae.current), []);
  const ne = Math.max(120, Math.floor(t * B)), be = Math.max(ne, Math.ceil(s || 0)), ue = gt(d, t, ne), fe = W(
    () => Nf(f, t, ne),
    [ne, f, t]
  ), [me, Ne] = N(null), se = typeof y == "function", z = se ? p ?? null : me, G = (j) => {
    se ? j !== (p ?? null) && (y == null || y(j)) : Ne((oe) => oe === j ? oe : j);
  }, J = W(
    () => fe.find((j) => j.itemId === z) || null,
    [z, fe]
  ), pe = r === "translated" && ((he = k == null ? void 0 : k.target) == null ? void 0 : he.itemId) || "", ie = W(
    () => pe && fe.find((j) => j.itemId === pe) || null,
    [pe, fe]
  ), ee = cm(te, o ? J : null, fe, t), we = (j) => {
    var Ce, Xe, Fe, _e;
    if (j.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      G(null);
      return;
    }
    if (j.buttons !== 0) {
      G(null);
      return;
    }
    if ((Xe = (Ce = j.target) == null ? void 0 : Ce.closest) != null && Xe.call(Ce, `.${Zs}`) || (_e = (Fe = j.target) == null ? void 0 : Fe.closest) != null && _e.call(Fe, `.${ti}`)) return;
    const oe = j.currentTarget.getBoundingClientRect(), ce = j.clientX - oe.left, Re = j.clientY - oe.top;
    if (sm(ee, ce, Re)) return;
    const xe = Wo(fe, ce, Re);
    G((xe == null ? void 0 : xe.itemId) || null);
  }, Pe = (j) => {
    if (j.pointerType === "mouse") return;
    const oe = j.currentTarget.getBoundingClientRect(), ce = Wo(
      fe,
      j.clientX - oe.left,
      j.clientY - oe.top
    );
    G((ce == null ? void 0 : ce.itemId) || null);
  }, Y = (j) => {
    !Number.isFinite(j) || j <= 0 || Math.abs(C.current - j) < 1e-3 || (C.current = j, q(j), c == null || c(e, j));
  };
  return /* @__PURE__ */ M(
    "div",
    {
      ref: re,
      [Ie]: e,
      [Ee]: r,
      [zr]: ne,
      className: Fr,
      onPointerMoveCapture: we,
      onPointerDown: Pe,
      onDoubleClick: (j) => {
        const oe = b == null ? void 0 : b.zoomBlock;
        !oe || b != null && b.pointerTaken || !J || He(J.highlight.region) === "figure" && (j.preventDefault(), oe(J.itemId));
      },
      onPointerLeave: (j) => {
        j.pointerType === "mouse" && G(null);
      },
      style: {
        width: t,
        height: be,
        minHeight: be
      },
      children: [
        o ? /* @__PURE__ */ m(
          dl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !E,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: Ls,
            loading: /* @__PURE__ */ m(
              "div",
              {
                className: Cn,
                style: { width: t, height: ne }
              }
            ),
            onLoadSuccess: (j) => {
              try {
                const oe = j.getViewport({ scale: 1 });
                if (oe.width > 0) {
                  const ce = oe.height / oe.width;
                  Y(ce);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Zn(ae.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ m(
          "div",
          {
            className: Cn,
            style: { width: t, height: ne },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: ae, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ue ? /* @__PURE__ */ m(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ue,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && v ? /* @__PURE__ */ m(
          Yf,
          {
            layoutPage: h,
            pageState: g,
            width: t,
            height: ne
          }
        ) : null,
        o && v && w ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ m(Qf, { targets: fe, edits: P, width: t, excludeId: ie == null ? void 0 : ie.itemId }) : null,
        o && ie && k ? /* @__PURE__ */ m(
          fm,
          {
            target: ie,
            page: { width: t, height: ne },
            edit: k,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: fe.filter((j) => S.has(j.itemId)).map((j) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": j.itemId,
            style: { left: j.rect.left, top: j.rect.top, height: j.rect.height }
          },
          j.itemId
        )) }) : null,
        o && D && E ? /* @__PURE__ */ m(
          qr,
          {
            source: D.source,
            page: e,
            width: t,
            height: ne,
            fontFamily: D.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: $,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (Se = b == null ? void 0 : b.pageLayers) == null ? void 0 : Se.map((j) => /* @__PURE__ */ m(Bn, { children: j.render({ page: e, width: t, height: ne, pane: A, active: o }) }, j.id)),
        /* @__PURE__ */ m(
          Bf,
          {
            target: o && !(b != null && b.pointerTaken) && (J == null ? void 0 : J.itemId) !== (ie == null ? void 0 : ie.itemId) ? J : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: J && (S == null ? void 0 : S.get(J.itemId)) || 0,
            onEdit: I,
            onZoom: b == null ? void 0 : b.zoomBlock,
            frameRect: ee == null ? void 0 : ee.rect,
            placement: ee == null ? void 0 : ee.placement,
            tailTop: ee == null ? void 0 : ee.tailTop
          }
        )
      ]
    }
  );
}
const _m = hn(xm);
function Am(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Zn(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Qn = 5, Lm = "120% 0px", $m = 120, Cm = "25% 0px";
let Xo = 1;
const Go = /* @__PURE__ */ new WeakMap();
function Dm(e) {
  if (!e) return 0;
  const t = Go.get(e);
  if (t) return t;
  const n = Xo;
  return Xo += 1, Go.set(e, n), n;
}
function Om() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const zm = cl(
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
    onDocument: p,
    onLoadError: y,
    onNumPagesChange: h,
    activeRegion: g = null,
    regions: v = [],
    readerMetadata: w = null,
    hoveredRegionId: b = null,
    onHoverRegion: S,
    liveTranslation: k,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: I = "",
    paneAction: $
  }, A) {
    Es();
    const { file: D, loading: E, error: T } = vc(n, r), R = `${n}\0${Dm(D)}`, C = _(R);
    C.current = R;
    const B = W(() => {
      const H = mc(D);
      return H ? "ranged" in H ? { range: Ts(H.ranged) } : H : null;
    }, [D, n]), [q, U] = N(0), [te, re] = N(""), [ae, de] = N(null), [ne, be] = N(480), ue = _(null), fe = _(0), me = W(() => Om(), []), Ne = W(() => ({
      cMapUrl: Ht().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Ht().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: ks,
      disableAutoFetch: !0
    }), []);
    _r(A, () => ae, [ae]), O(() => {
      const H = (K) => {
        fe.current = K, be(K);
      }, Z = (K) => {
        const Q = bu(K, fe.current);
        if (Q !== "ignore") {
          if (ue.current && clearTimeout(ue.current), Q === "immediate") {
            H(K);
            return;
          }
          ue.current = setTimeout(() => H(K), zs);
        }
      }, L = !!(l && l >= 80);
      Z(L ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const V = !L && i && typeof ResizeObserver < "u" ? new ResizeObserver((K) => {
        var Q, ge;
        Z(((ge = (Q = K[0]) == null ? void 0 : Q.contentRect) == null ? void 0 : ge.width) ?? i.clientWidth);
      }) : null;
      return V && i && V.observe(i), () => {
        V == null || V.disconnect(), ue.current && clearTimeout(ue.current);
      };
    }, [l, i, a]);
    const se = W(
      () => pu(ne, o),
      [ne, o]
    ), [z, G] = N(() => /* @__PURE__ */ new Map()), [J, pe] = N(() => /* @__PURE__ */ new Set()), [ie, ee] = N(() => /* @__PURE__ */ new Set()), we = _(/* @__PURE__ */ new Map()), Pe = _(null), Y = _(null), [he, Se] = N(() => /* @__PURE__ */ new Set()), j = _(/* @__PURE__ */ new Map()), oe = x((H, Z) => {
      G((L) => {
        if (L.get(H) === Z) return L;
        const F = new Map(L);
        return F.set(H, Z), F;
      });
    }, []), ce = x((H, Z) => {
      const L = we.current, F = L.get(H), V = [Pe.current, Y.current];
      if (F)
        for (const K of V)
          try {
            K == null || K.unobserve(F);
          } catch {
          }
      if (Z) {
        L.set(H, Z);
        for (const K of V)
          try {
            K == null || K.observe(Z);
          } catch {
          }
      } else
        L.delete(H);
    }, []), Re = _(/* @__PURE__ */ new Map()), xe = x((H) => {
      const Z = Re.current;
      let L = Z.get(H);
      return L || (L = (F) => ce(H, F), Z.set(H, L)), L;
    }, [ce]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = j.current, Z = new IntersectionObserver(
        (L) => {
          const F = [], V = [];
          for (const K of L) {
            const Q = K.target, ge = On(Q);
            Number.isFinite(ge) && (K.isIntersecting ? F : V).push(ge);
          }
          if ((F.length || V.length) && pe((K) => {
            let Q = null;
            for (const ge of F)
              K.has(ge) || (Q = Q || new Set(K), Q.add(ge));
            for (const ge of V)
              K.has(ge) && (Q = Q || new Set(K), Q.delete(ge));
            return Q || K;
          }), F.length) {
            for (const K of F) {
              const Q = H.get(K);
              Q && (clearTimeout(Q), H.delete(K));
            }
            ee((K) => {
              let Q = null;
              for (const ge of F)
                K.has(ge) || (Q = Q || new Set(K), Q.add(ge));
              return Q || K;
            });
          }
          for (const K of V)
            H.has(K) || H.set(K, setTimeout(() => {
              H.delete(K), ee((Q) => {
                if (!Q.has(K)) return Q;
                const ge = new Set(Q);
                return ge.delete(K), ge;
              });
            }, $m));
        },
        { root: i, rootMargin: Lm, threshold: 0 }
      );
      Pe.current = Z;
      for (const L of we.current.values())
        try {
          Z.observe(L);
        } catch {
        }
      return () => {
        Z.disconnect(), Pe.current === Z && (Pe.current = null);
        for (const L of H.values()) clearTimeout(L);
        H.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = new IntersectionObserver(
        (Z) => {
          Se((L) => {
            let F = null;
            for (const V of Z) {
              const K = On(V.target);
              !Number.isFinite(K) || V.isIntersecting === L.has(K) || (F = F || new Set(L), V.isIntersecting ? F.add(K) : F.delete(K));
            }
            return F || L;
          });
        },
        { root: i, rootMargin: Cm, threshold: 0 }
      );
      Y.current = H;
      for (const Z of we.current.values())
        try {
          H.observe(Z);
        } catch {
        }
      return () => {
        H.disconnect(), Y.current === H && (Y.current = null);
      };
    }, [i]);
    const Ce = !!i && typeof IntersectionObserver < "u";
    $e(() => {
      U(0), re(""), pe(/* @__PURE__ */ new Set()), ee(/* @__PURE__ */ new Set()), G(/* @__PURE__ */ new Map()), we.current.clear();
      const H = j.current;
      for (const Z of H.values()) clearTimeout(Z);
      H.clear(), h == null || h(0, t);
    }, [R, h, t]);
    const Xe = x(
      (H) => {
        if (C.current !== R) return;
        const Z = H.numPages;
        U(Z), re(""), h == null || h(Z, t), d == null || d({ numPages: Z, pane: t }), p && typeof H.getPage == "function" && p(H, t), f && typeof H.getOutline == "function" && Yd(H).then((L) => {
          C.current === R && f(L, t);
        }, () => {
        });
      },
      [R, d, f, p, h, t]
    ), Fe = x(
      (H) => {
        if (C.current !== R) return;
        const Z = (H == null ? void 0 : H.message) || "PDF 解析失败";
        re(Z), U(0), h == null || h(0, t), y == null || y(H, t);
      },
      [R, y, h, t]
    ), _e = W(
      () => q > 0 ? Array.from({ length: q }, (H, Z) => Z + 1) : [],
      [q]
    );
    O(() => {
      typeof IntersectionObserver < "u" || ee(new Set(_e));
    }, [_e]);
    const Be = W(
      () => St(g, w, t),
      [g, w, t]
    ), De = W(() => {
      const H = /* @__PURE__ */ new Map();
      for (const Z of v) {
        const L = St(Z, w, t);
        if (!L) continue;
        const F = H.get(L.box.page) || [];
        F.push(L), H.set(L.box.page, F);
      }
      return H;
    }, [t, w, v]), nt = W(() => {
      const H = /* @__PURE__ */ new Set();
      if (!b) return H;
      for (const [Z, L] of De)
        L.some((F) => F.itemId === b) && H.add(Z);
      return H;
    }, [b, De]), je = W(() => {
      if (q === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(_e);
      if (J.size === 0) {
        const L = Math.min(q, Qn * 2 + 1);
        return new Set(Array.from({ length: L }, (F, V) => V + 1));
      }
      const Z = /* @__PURE__ */ new Set();
      for (const L of J)
        for (let F = -Qn; F <= Qn; F++) {
          const V = L + F;
          V >= 1 && V <= q && Z.add(V);
        }
      return Z;
    }, [q, _e, i, a, J]), Ue = !n || !!T || !!te, Ae = n && (T || te) || s;
    return /* @__PURE__ */ M(
      "section",
      {
        ref: de,
        className: `reader-panel ${gn}${a ? "" : " is-hidden"}`,
        [Ee]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (k == null ? void 0 : k.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          $ ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: $ }) : null,
          I ? /* @__PURE__ */ M("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: I })
          ] }) : null,
          Ue && !E ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: Ae }) : null,
          E ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          B && !T ? /* @__PURE__ */ m("div", { className: "reader-viewer-wrap reader-react-pdf-wrap", children: /* @__PURE__ */ m(
            fl,
            {
              file: B,
              loading: null,
              error: null,
              options: Ne,
              onLoadSuccess: Xe,
              onLoadError: Fe,
              className: "reader-react-pdf-document",
              children: _e.map((H) => {
                if (je.has(H))
                  return /* @__PURE__ */ m(
                    _m,
                    {
                      pane: t,
                      pageNumber: H,
                      width: se,
                      devicePixelRatio: me,
                      active: ie.has(H),
                      textLayer: !Ce || he.has(H),
                      syncedMinHeight: (c == null ? void 0 : c.get(H)) || 0,
                      onMetrics: u,
                      cachedAspect: z.get(H),
                      onAspectChange: oe,
                      sentinelRef: xe(H),
                      regionHighlight: (Be == null ? void 0 : Be.box.page) === H ? Be : null,
                      regionTargets: De.get(H),
                      hoveredRegionId: b && nt.has(H) ? b : null,
                      onHoverRegion: S,
                      liveTranslationLayout: k == null ? void 0 : k.layoutByPage.get(H - 1),
                      liveTranslationPage: k == null ? void 0 : k.pagesByPage.get(H - 1),
                      showLiveTranslation: P,
                      liveTranslationMissing: Sd(k, H - 1)
                    },
                    `${t}-${H}`
                  );
                const L = z.get(H) ?? ci, F = Math.max(120, Math.floor(se * L)), V = Math.max(F, Math.ceil((c == null ? void 0 : c.get(H)) || 0));
                return /* @__PURE__ */ m(
                  "div",
                  {
                    ref: xe(H),
                    [Ie]: H,
                    [Ee]: t,
                    [zr]: F,
                    className: `${Fr} is-placeholder`,
                    style: {
                      width: se,
                      height: V,
                      minHeight: V
                    },
                    children: /* @__PURE__ */ m(
                      "div",
                      {
                        className: Cn,
                        style: { width: se, height: F },
                        "aria-hidden": !0
                      }
                    )
                  },
                  `${t}-${H}`
                );
              })
            },
            R
          ) }) : null
        ]
      }
    );
  }
), Yo = hn(zm), Fm = 2e3, Bm = 6, Hm = 500, Zo = "reader-react-resizing";
function jm(e, t) {
  const n = _(null), r = _(null);
  $e(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = Um(e), k = Ot(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, p = f, y = 0, h = c;
    const g = /* @__PURE__ */ new WeakMap(), v = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const P of S) {
        const I = Math.round(P.contentRect.height);
        g.has(P.target) && g.get(P.target) !== I && (k = !0), g.set(P.target, I);
      }
      k && kt(e, l, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), v == null || v.disconnect(), e.classList.remove(Zo);
      for (const k of Qo) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, b = () => {
      kt(e, l, "auto", i);
      const S = e.scrollHeight;
      y = S === p ? y + 1 : 0, p = S;
      const k = performance.now() - h;
      y >= Bm && (S !== f || k > Hm) || k > Fm ? w() : u = requestAnimationFrame(b);
    };
    for (const S of Qo) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) v == null || v.observe(S);
    e.classList.add(Zo), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, h = performance.now(), f = e.scrollHeight, p = f, y = 0, u = requestAnimationFrame(b);
    }, zs);
  }, [e, t]), O(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Um(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ie}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ee) || null;
  }
  return null;
}
const Qo = ["wheel", "touchstart", "keydown", "pointerdown"];
function Wm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Km(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(gn)) && ((n = e.hasAttribute) != null && n.call(e, Ee)));
}
function qm(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Km(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${gn}[${Ee}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = Wm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Vm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function Jm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const ea = 12;
function Jr(e) {
  return Array.from(e.querySelectorAll(`.${gn}[${Ee}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Xm(e) {
  const t = e.getBoundingClientRect();
  return Jr(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Ee) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Gm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Ym(e, t) {
  return e ? Jr(e).find((n) => n.getAttribute(Ee) === t) ?? null : null;
}
function Zm({ shellEl: e }) {
  const [t, n] = N([]), r = _(0), o = x(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Xm(e);
      n((i) => Gm(i, s) ? i : s);
    }));
  }, [e]);
  O(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Jr(e))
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
  return a.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ m(Qm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function Qm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - ea * 2), r = Vm(e, n), o = _(null);
  if (!r) return null;
  const a = (f) => {
    const p = Ym(t, e.pane);
    p && (p.scrollLeft = f);
  }, s = (f) => {
    var p, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (p = f.currentTarget).setPointerCapture) == null || y.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || a(p.startScroll + Jm(e, n, r.size, f.clientX - p.startX));
  }, l = (f) => {
    var p, y, h;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (h = (y = f.currentTarget).releasePointerCapture) == null || h.call(y, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), y = f.clientX - p.left, h = e.width * 0.8;
    a(e.scrollLeft + (y < r.offset ? -h : h));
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
      style: { left: e.left + ea, width: n },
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
function ui(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function eh(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function th({ compare: e, onDone: t }) {
  return /* @__PURE__ */ M("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ M(
        X,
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
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: ui(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(Ar, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ m(_l, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ M("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ M(
        X,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ m(os, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ M(
        X,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ m(Al, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ta({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = eh(t), a = [e === "compare" ? "对比" : "正在读", r, ui(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ M("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: a })
  ] });
}
function nh({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return $e(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Ee}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Ee}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ M("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(ta, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(ta, { role: "reading", ...n }) }) : null
  ] });
}
const rh = () => () => {
}, na = () => null;
function oh({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function ah(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function sh(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function ih(e) {
  const t = Je(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, p = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? yn, y = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, h = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, b = (t == null ? void 0 : t.compareVersion) ?? null, S = (b == null ? void 0 : b.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", k = (t == null ? void 0 : t.translatedLayout) ?? null, P = k ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", I = b ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, $ = k ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, A = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), D = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), E = t == null ? void 0 : t.onPdfOutline, T = t == null ? void 0 : t.onPdfDocument, R = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), C = e.regions ?? (t == null ? void 0 : t.regions) ?? [], B = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), q = (t == null ? void 0 : t.regionHover) ?? null, [U, te] = N(null), re = Rt(
    q ? q.subscribe : rh,
    q ? () => q.get().itemId : na,
    q ? () => q.get().itemId : na
  ), ae = q ? re : U, de = x((fe) => {
    q ? q.set(fe, "pdf") : te(fe);
  }, [q]), ne = oh({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), ue = Number.isFinite(y) && y > 0 ? ah(
    y,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    (n || r) && !ne.compareMode,
    typeof document > "u" ? y * 2 : document.documentElement.clientWidth
  ) : null;
  return jm(f, ue), qm(f, ne.compareMode), /* @__PURE__ */ M(
    "div",
    {
      ref: d,
      className: As,
      "data-reader-region-count": C.length,
      "data-reader-structured-region-count": C.filter(Tl).length,
      "data-reader-metadata-ready": B ? "true" : "false",
      children: [
        /* @__PURE__ */ M(
          "main",
          {
            className: `${_s} reader-mode-${ne.mode}`,
            "data-reader-mode": ne.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              g ? /* @__PURE__ */ m(
                Yo,
                {
                  pane: "source",
                  url: S,
                  preloadedFile: I,
                  userZoom: p,
                  visible: ne.showSource,
                  scrollRoot: f,
                  pageWidthOverride: ue,
                  rowHeights: ne.compareMode ? h : void 0,
                  onMetrics: A,
                  emptyLabel: w ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: D,
                  onOutline: b ? void 0 : E,
                  onDocument: b ? void 0 : T,
                  activeRegion: R,
                  regions: (b == null ? void 0 : b.regions) ?? C,
                  readerMetadata: B,
                  hoveredRegionId: ae,
                  onHoverRegion: de,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? sh(o) : "",
                  paneAction: u && ne.showTranslated ? /* @__PURE__ */ M(ve, { children: [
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
                b ? `compare:${b.url}` : "source"
              ) : null,
              v ? /* @__PURE__ */ m(
                Yo,
                {
                  pane: "translated",
                  url: P,
                  preloadedFile: $,
                  userZoom: p,
                  visible: ne.showTranslated,
                  scrollRoot: f,
                  pageWidthOverride: ue,
                  rowHeights: ne.compareMode ? h : void 0,
                  onMetrics: A,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: D,
                  onOutline: k ? void 0 : E,
                  onDocument: k ? void 0 : T,
                  activeRegion: R,
                  regions: C,
                  readerMetadata: B,
                  hoveredRegionId: ae,
                  onHoverRegion: de,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                k ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ m(Zm, { shellEl: f }),
        b ? /* @__PURE__ */ m(nh, { shellEl: f, left: b.left, right: b.right }) : null
      ]
    }
  );
}
const lh = 72, kn = 1500, ch = 2e3, uh = 1200;
function dh(e, t) {
  return e - t < lh;
}
function fh(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function mh(e, t) {
  const [n, r] = N(!0), o = _(null), a = _(!1), s = _(!1), i = x(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = x((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  O(() => {
    var S;
    const u = (S = e.current) == null ? void 0 : S.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, p = (k) => {
      k.pointerType !== "touch" && (dh(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(kn)));
    }, y = () => {
      a.current && (a.current = !1, l(kn));
    }, h = (k) => {
      s.current = k.target instanceof Element && fh(k.target), s.current && (i(), r(!0));
    }, g = (k) => {
      var $;
      const P = k.relatedTarget;
      if (P instanceof Node && (($ = e.current) != null && $.contains(P))) return;
      const I = s.current;
      s.current = !1, I && !a.current && l(kn);
    }, v = () => {
      a.current || (r(!0), l(kn));
    }, w = () => {
      s.current = !1;
    }, b = e.current;
    return l(ch), b == null || b.addEventListener("focusin", h), b == null || b.addEventListener("focusout", g), b == null || b.addEventListener("pointerdown", w), u.addEventListener("scroll", v, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", h), b == null || b.removeEventListener("focusout", g), b == null || b.removeEventListener("pointerdown", w), u.removeEventListener("scroll", v, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = _(t);
  return O(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(uh)));
  }, [t, l]), n;
}
const hh = [
  { id: "source", label: "原文", Icon: as },
  { id: "compare", label: "对照", Icon: ss },
  { id: "translated", label: "译文", Icon: is }
];
function ph(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function gh(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function yh(e) {
  const t = Je(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? ph(a.state) : "", c = _(null), u = mh(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ M("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ M("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: hh.map(({ id: d, label: f, Icon: p }) => {
          const y = n === d, h = gh({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ M(Bn, { children: [
            /* @__PURE__ */ m(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${y ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": y,
                "aria-label": f,
                title: h ? `${f} 需要文档任务` : f,
                disabled: h,
                onClick: () => o(d),
                children: /* @__PURE__ */ m(p, { ...Me, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ M("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ M(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${l}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ m(Ll, { ...Me, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ M(
            X,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ m($l, { ...Me, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ M(
          X,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ m(Cl, { ...Me, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const di = [];
function bh() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = di;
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
function ra(e, t) {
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
function vh(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function wh(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Sh(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function kh(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Th(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Eh(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Ph(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Wn = pn(null), fi = pn(null);
function Ih({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(Wn.Provider, { value: r, children: n });
}
function Mt() {
  const e = wt(Wn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Rh = () => () => {
}, oa = () => di;
function Mh(e) {
  return Rt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function mi() {
  var t;
  const e = (t = wt(Wn)) == null ? void 0 : t.store;
  return Rt((e == null ? void 0 : e.subscribe) ?? Rh, (e == null ? void 0 : e.getSnapshot) ?? oa, (e == null ? void 0 : e.getSnapshot) ?? oa);
}
function Wt(e) {
  var a;
  const t = (a = wt(Wn)) == null ? void 0 : a.store, n = wt(fi);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Nh extends ul {
  constructor() {
    super(...arguments);
    yo(this, "state", { failed: !1 });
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
const xh = hn(function({ extensions: t }) {
  return /* @__PURE__ */ m(ve, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(Nh, { id: n, children: /* @__PURE__ */ m(_h, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function _h({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(fi.Provider, { value: r, children: n });
}
function Ah({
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
      X,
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
const aa = 5e4, Lh = 2e4;
function er(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function xw(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function $h(e, t = null) {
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
function Ch(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function hi(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function _w(e, t) {
  var r;
  const n = hi(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function Aw(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Dh(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Oh(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Oh(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function zh(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Dh(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Ch(o.selection, n),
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
function Fh(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: er(e.question.text, aa), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: er(e.answer.text, aa),
      thought: e.answer.thought ? er(e.answer.thought, Lh) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Bh(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Hh(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function jh(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Uh(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const on = "draft";
function tr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function un(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Wh({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [a, s] = N(null), [i, l] = N(null), [c, u] = N(""), d = _(t);
  d.current = t, O(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let w = !0;
    return e.list(t).then(
      (b) => {
        w && o(tr(b));
      },
      (b) => {
        w && u(b instanceof Error ? b.message : String(b));
      }
    ), () => {
      w = !1;
    };
  }, [e, t, n]);
  const f = (w) => {
    throw u(w instanceof Error ? w.message : String(w)), w;
  }, p = x(async (w, b, S) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const k = await e.create({ documentId: d.current, anchor: w, body: b, ...S ? { source: S } : {} }).catch(f);
    return o((P) => tr([...P.filter((I) => I.id !== k.id), k])), k;
  }, [e]), y = x(async (w, b) => {
    if (!e) return;
    if (w === on) {
      if (!i) return;
      const k = await p(i, b);
      l(null), s({ id: k.id, editing: !1 });
      return;
    }
    u("");
    const S = await e.update(d.current, w, { body: b }).catch(f);
    o((k) => tr(k.map((P) => P.id === S.id ? S : P))), s({ id: S.id, editing: !1 });
  }, [e, i, p]), h = x(async (w) => {
    if (w === on) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, w).catch(f), o((b) => b.filter((S) => S.id !== w)), s((b) => (b == null ? void 0 : b.id) === w ? null : b));
  }, [e]), g = x((w) => {
    l(w), s({ id: on, editing: !0 });
  }, []), v = x(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: p, save: y, remove: h, startDraft: g, close: v };
}
function Kh(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function qh(e, t, n) {
  var o;
  const r = hi(e);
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
function Vh({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(Lr, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Jh({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ M(ve, { children: [
    /* @__PURE__ */ m(Lr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ M("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(X, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ M("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
function Xh({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ m("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ M(X, { className: "reader-notes-row", "data-reader-peek": "", onClick: () => t(n), title: un(n.body, 120), children: [
    /* @__PURE__ */ m("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ m("span", { className: "reader-notes-title", children: un(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ m("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let Tn = null;
function Gh() {
  return Tn || (Tn = import("marked").catch((e) => {
    throw Tn = null, e;
  })), Tn;
}
function Yh(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Zh(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Yh(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Qh({ body: e }) {
  const t = _(null);
  return O(() => {
    const n = t.current;
    if (!n) return;
    let r = !0;
    return n.textContent = e, (async () => {
      try {
        const { marked: o } = await Gh(), { text: a, slots: s } = ys(e, { bareLatex: !0 }), i = String(o.parse(a, { async: !1 })), l = s.length ? await bs(i, s) : i;
        r && Zh(n, l, "");
      } catch {
      }
    })(), () => {
      r = !1;
    };
  }, [e]), /* @__PURE__ */ m("div", { ref: t, className: "reader-note-body" });
}
function ep({ note: e, anchor: t, editing: n, notes: r, onBack: o }) {
  const a = (e == null ? void 0 : e.id) ?? on, [s, i] = N((e == null ? void 0 : e.body) ?? ""), [l, c] = N(!1), [u, d] = N(!1);
  O(() => i((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const f = async (p) => {
    c(!0);
    try {
      await p();
    } catch {
    } finally {
      c(!1);
    }
  };
  return /* @__PURE__ */ M(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${un(e.body)}` : "记一笔",
      onPointerDown: (p) => p.stopPropagation(),
      onKeyDown: (p) => {
        p.key === "Escape" && (p.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ M("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ m(ls, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(et, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ M("form", { className: "reader-note-edit", onSubmit: (p) => {
          p.preventDefault(), s.trim() && f(() => r.save(a, s.trim()));
        }, children: [
          /* @__PURE__ */ m(
            gs,
            {
              autoFocus: !0,
              rows: 5,
              value: s,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (p) => i(p.target.value),
              onKeyDown: (p) => {
                p.key === "Enter" && (p.metaKey || p.ctrlKey) && (p.preventDefault(), s.trim() && f(() => r.save(a, s.trim())));
              }
            }
          ),
          /* @__PURE__ */ M("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ m(X, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(X, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !s.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ M(ve, { children: [
          /* @__PURE__ */ m(Qh, { body: e.body }),
          /* @__PURE__ */ M("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ M(X, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(Dl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            u ? /* @__PURE__ */ M(ve, { children: [
              /* @__PURE__ */ m("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ m(X, { variant: "ghost", size: "sm", onClick: () => d(!1), children: "不删" }),
              /* @__PURE__ */ m(X, { variant: "danger", size: "sm", pending: l, onClick: () => void f(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ M(ve, { children: [
              /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => d(!0), children: /* @__PURE__ */ m(cs, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(Ol, { size: 13, "aria-hidden": !0 }) })
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function tp({ notes: e, page: t, height: n, onBack: r, pane: o, single: a = !0 }) {
  const s = e.notes.filter((u) => u.anchor.page === t), i = e.draft && e.draft.page === t ? e.draft : null;
  if (!s.length && !i) return null;
  const l = (u) => {
    var d;
    return Math.round((((d = u.point) == null ? void 0 : d.y) ?? 0.04) * n);
  }, c = [
    ...s.map((u) => ({ note: u, anchor: u.anchor, id: u.id })),
    ...i ? [{ note: null, anchor: i, id: on }] : []
  ];
  return /* @__PURE__ */ m("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: c.map(({ note: u, anchor: d, id: f }) => {
    var y, h;
    const p = ((y = e.open) == null ? void 0 : y.id) === f;
    return /* @__PURE__ */ M("div", { className: "reader-note-pin-slot", style: { top: l(d) }, "data-open": p ? "true" : void 0, children: [
      /* @__PURE__ */ m(
        X,
        {
          className: "reader-note-pin",
          "data-draft": u ? void 0 : "true",
          "aria-expanded": p,
          "aria-label": u ? `笔记：${un(u.body)}` : "正在记的这一笔",
          title: u ? un(u.body, 80) : "正在记的这一笔",
          onPointerDown: (g) => g.stopPropagation(),
          onClick: () => p ? e.close() : e.setOpen({ id: f, editing: !u }),
          children: /* @__PURE__ */ m(ls, { size: 12, "aria-hidden": !0 })
        }
      ),
      p && (a || !o || o === d.pane) ? /* @__PURE__ */ m(ep, { note: u, anchor: d, editing: ((h = e.open) == null ? void 0 : h.editing) ?? !1, notes: e, onBack: r }) : null
    ] }, f);
  }) });
}
const np = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, sa = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function rp(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(np, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => op(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function op(e) {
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
    t += sa.test(o) || sa.test(a) ? r : ` ${r}`;
  }
  return t;
}
const ap = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function ia(e) {
  return ap.test(e);
}
function sp(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function ip(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (ia(l.text) || sp(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) ia(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function lp(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? la(s) : null;
    i && cp(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = la(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function la(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function cp(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const yr = ".textLayer, .reader-layout-page, .reader-html-page", En = ".reader-layout-page", ca = "svg.reader-layout-math";
function br(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function up(e) {
  var t, n;
  return ((t = br(e.startContainer)) == null ? void 0 : t.closest(yr)) ?? ((n = br(e.endContainer)) == null ? void 0 : n.closest(yr)) ?? null;
}
const dp = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, fp = /^[\p{Script=Latin}\p{N}(\[$]/u;
function mp(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${ca}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, p;
    if (c.matches(ca))
      u = `$${c.getAttribute("data-tex") || ""}$`, p = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const h = c.textContent || "", g = c.firstChild;
      let v = 0, w = h.length;
      g && g === e.startContainer && (v = e.startOffset), g && g === e.endContainer && (w = e.endOffset), u = h.slice(v, w), p = c.getAttribute("y");
      let b = 0;
      try {
        b = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, v > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const y = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && y !== o) n += `

`;
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const h = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > h * 0.2 && dp.test(n) && fp.test(u) && (n += " ");
    }
    n += u, r = p, o = y, a = f;
  }
  return n;
}
function hp(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = br(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(En)) ?? (n != null && n.querySelector(En) ? n : null);
  if (r) {
    const o = r.matches(En) ? [r] : [...r.querySelectorAll(En)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => mp(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function pi(e) {
  return rp(hp(e));
}
const pp = 4e3;
function gp(e, t, n) {
  if (e.length) {
    const o = Zd(e, n), a = o ? Xs(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ua(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ie}]`)) ?? null;
  return r ? { text: pi(e).slice(0, pp), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function yp(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = St(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = gt(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function bp({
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
  const l = Number(e.getAttribute(Ie)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Ee) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? yp(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: gp(s, a, (p == null ? void 0 : p.source.page) ?? l),
    point: d
  };
}
function vp(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ie}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ie)) || 0, i = (o.closest(`[${Ee}]`) ?? o).getAttribute(Ee) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function wp({ onDone: e, onCancel: t }) {
  const [n, r] = N(null), o = _(null), a = _(null);
  O(() => {
    const l = (c) => {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const s = (l, c) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return vp(l, c);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ M(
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
        const d = hm(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ m("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ m("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Sp = 50, gi = 2, nr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function kp() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function da(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Tp({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = N(!1), [i, l] = N(nr), [c, u] = N(!1), [d, f] = N(""), [p, y] = N("idle"), [h, g] = N(null), [v, w] = N([]), b = x((z) => {
    g(z), w([]);
  }, []), S = x((z) => w((G) => [...G, z].slice(-gi)), []), [k, P] = N(() => /* @__PURE__ */ new Map()), I = _(/* @__PURE__ */ new Set()), $ = _(/* @__PURE__ */ new Map()), A = (z) => {
    if (!z) return null;
    const G = $.current.get(z);
    return G || (D.current.records.some((J) => J.message_id === z) ? z : null);
  }, D = _(i);
  D.current = i;
  const E = _(t);
  E.current = t;
  const T = _(0), R = x(async (z, G, J, pe = []) => {
    if (!r) return;
    const ie = await r.messages(z.conversation_id, { limit: Sp, ...J ? { beforeSeq: J } : {} }), ee = [...ie.messages, ...pe];
    T.current += 1;
    const we = {
      conversation: z,
      main: G ?? z,
      records: ee,
      compactions: ie.compactions || [],
      hasMore: ie.has_more,
      key: `${z.conversation_id}:${T.current}`,
      initial: zh(ee, ie.compactions || [], E.current.documentId)
    };
    D.current = we, l(we);
  }, [r]), C = x(async () => {
    s(!0);
    const z = D.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const G = await r.main(E.current.documentId || void 0);
        await R(G, G);
      } catch (G) {
        f(G instanceof Error ? G.message : String(G));
      } finally {
        u(!1);
      }
    }
  }, [r, R]), B = x((z) => {
    b(z), C();
  }, [C]), q = _(t.documentId);
  O(() => {
    q.current !== t.documentId && (q.current = t.documentId, D.current = nr, l(nr), b(null), P(/* @__PURE__ */ new Map()), $.current.clear(), a && C());
  }, [t.documentId, a, C]);
  const U = x(async () => {
    const z = D.current, G = z.records[0];
    if (!(!z.conversation || !G || !z.hasMore)) {
      u(!0);
      try {
        await R(z.conversation, z.main, G.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [R]), te = x(async (z) => {
    const G = () => D.current.records.some((J) => J.message_id === z);
    for (let J = 0; J < 20 && !G() && D.current.hasMore; J += 1) await U();
    for (const [J, pe] of $.current) if (pe === z) return J;
    return G() ? z : null;
  }, [U]), re = x(async (z) => {
    const J = D.current.conversation;
    if (!r || !J) return;
    for (const Y of z.memoryIds) I.current.add(Y);
    let pe = z.memoryIds;
    if (!pe.length && o && z.startedAt) {
      const Y = Hh(
        await o.list({ source_conversation_id: J.conversation_id, created_after: Bh(z.startedAt) }).catch(() => []),
        I.current
      );
      for (const Se of Y) I.current.add(Se.id);
      pe = Y.map((Se) => Se.id);
      const he = z.answerId;
      Y.length && he && P((Se) => new Map(Se).set(he, Y));
    }
    const ie = Fh({ ...z, memoryIds: pe }, E.current.documentId, kp(), A(z.editedFrom));
    let ee;
    try {
      ee = await r.append(J.conversation_id, ie);
    } catch (Y) {
      if (J.kind !== "side" || !/ask_conversation_not_open/.test(da(Y))) throw Y;
      await r.reopen(J.conversation_id), ee = await r.append(J.conversation_id, ie);
    }
    const [we, Pe] = ee.messages;
    z.questionId && we && $.current.set(z.questionId, we.message_id), z.answerId && Pe && $.current.set(z.answerId, Pe.message_id), l((Y) => {
      var he;
      return ((he = Y.conversation) == null ? void 0 : he.conversation_id) === J.conversation_id ? { ...Y, conversation: ee.conversation, records: [...Y.records, ...ee.messages] } : Y;
    }), n == null || n(ee.messages), ee.compaction_due && J.kind === "main" && r.compact(J.conversation_id).catch(() => {
    });
  }, [r, o, n]), ae = x(async (z) => {
    const G = D.current.conversation, J = A(z);
    if (!r || !G || !J) return null;
    try {
      await r.supersede(G.conversation_id, J);
    } catch (ee) {
      if (!/ask_message_superseded/.test(da(ee))) throw ee;
    }
    const pe = D.current.records.find((ee) => ee.message_id === J), ie = D.current.records.findIndex((ee) => ee.message_id === J);
    return l((ee) => ({ ...ee, records: ee.records.map((we, Pe) => Pe >= ie && ie >= 0 && !we.superseded_at ? { ...we, superseded_at: "now" } : we) })), (pe == null ? void 0 : pe.selection) ?? null;
  }, [r]), de = x((z) => {
    re(z).catch((G) => f(`这一轮没存上：${G instanceof Error ? G.message : String(G)}`));
  }, [re]), ne = x(async (z) => {
    var pe;
    const G = D.current, J = G.main;
    if (!(!r || !J || ((pe = G.conversation) == null ? void 0 : pe.kind) !== "main")) {
      f("");
      try {
        const ie = jh(G.records, z), ee = await r.fork({
          parent_id: J.conversation_id,
          ...ie ? { forked_from_message_id: ie } : {},
          title: Uh(z.text),
          ...E.current.documentId ? { document_id: E.current.documentId } : {}
        });
        await R(ee, J);
      } catch (ie) {
        f(`开不了副对话：${ie instanceof Error ? ie.message : String(ie)}`);
      }
    }
  }, [r, R]), be = x(async (z) => {
    const G = D.current.main;
    if (r)
      try {
        await R(await r.get(z), G);
      } catch (J) {
        f(`打不开副对话：${J instanceof Error ? J.message : String(J)}`);
      }
  }, [r, R]), ue = x(async () => {
    const z = D.current.main;
    z && await R(z, z).catch(() => {
    });
  }, [R]), fe = x(async () => {
    const z = D.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      y("busy");
      try {
        await r.close(z.conversation_id), y("idle"), await ue();
      } catch {
        y("failed");
      }
    }
  }, [r, ue]), me = x(async () => r != null && r.archived ? r.archived(E.current.documentId) : [], [r]), Ne = x(async (z) => {
    f(""), b(null);
    try {
      await R(z, D.current.main);
    } catch (G) {
      f(`打不开这个对话：${G instanceof Error ? G.message : String(G)}`);
    }
  }, [R, b]), se = x(async () => {
    const z = D.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const G = await r.main(E.current.documentId || void 0);
    await R(G, G);
  }, [r, R]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: h,
    setPending: b,
    extras: v,
    addExtra: S,
    closingSide: p,
    notices: k,
    persistent: !!r,
    openMain: C,
    ask: B,
    close: x(() => s(!1), []),
    loadEarlier: U,
    locate: te,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: A,
    onTurn: de,
    rewrite: ae,
    fork: ne,
    openSide: be,
    backToMain: ue,
    closeSide: fe,
    archiveMain: se,
    listArchived: me,
    viewArchived: Ne,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function fa(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = $h({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Ep({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = N([]), s = _(0), i = _(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  O(() => {
    var p, y;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (h) => {
      !d && h.length && a((g) => [...g, ...h]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (h) => f(h.map((g) => ({ key: l(), anchor: g.anchor, threadId: g.threadId, title: g.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (h) => f(h.map((g) => fa(g, l(), i.current)).filter((g) => !!g)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = x((d) => {
    const f = d.filter((p) => !p.document_id || p.document_id === t).map((p) => fa(p, l(), i.current)).filter((p) => !!p);
    f.length && a((p) => [...p.filter((y) => !f.some((h) => h.messageId === y.messageId)), ...f]);
  }, [t]), u = x((d) => a((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
const Pp = Qa(() => import("./ReaderAskPanel-BdiDxjHw.js"));
function Ip({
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
  pdfDocuments: p,
  loadTranslatedPdf: y,
  currentPage: h,
  visibleMode: g,
  activePanel: v = null,
  panelHost: w = null
}) {
  const b = W(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = x((L, F, V) => {
    const K = L ? o.find((yt) => yt.itemId === L) : null, Q = K ? St(K, a, F) : null, ge = Q && Q.box.page === V ? gt(Q, 1, 1) : null;
    return ge ? { x: ge.left, y: ge.top } : null;
  }, [o, a]), k = Ep({ port: e, documentId: t, resetKey: l, pointOf: S }), P = Tp({ port: e, book: b, onAppended: k.addRecords }), I = Wh({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), [$, A] = N(null), [D, E] = N(null), T = x(
    (L, F, V, K) => bp({
      pageElement: (L == null ? void 0 : L.closest(`[${Ie}]`)) ?? null,
      clientX: F,
      clientY: V,
      itemId: i(),
      selection: K,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), R = x(() => {
    var F;
    const L = ua(((F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) ?? null);
    return !L.text || !L.element || !L.rect ? null : T(L.element, L.rect.left + L.rect.width / 2, L.rect.top + L.rect.height / 2, L.text);
  }, [T]), [C, B] = N(null), [q, U] = N(null), te = _({ visible: P.visible, pending: P.pending, legacy: D });
  te.current = { visible: P.visible, pending: P.pending, legacy: D };
  const re = x((L) => {
    const { visible: F, pending: V, legacy: K } = te.current;
    if (F && !K && V && !Rp(V, L)) {
      B(L);
      return;
    }
    B(null), E(null), P.ask(L);
  }, [P.ask]);
  O(() => {
    (!P.pending || !P.visible) && B(null);
  }, [P.pending, P.visible]);
  const ae = W(() => C ? {
    label: Mp(C),
    replace: () => {
      B(null), P.setPending(C);
    },
    ...P.extras.length < gi ? {
      add: () => {
        B(null), P.addExtra(C);
      }
    } : {},
    dismiss: () => B(null)
  } : null, [C, P.extras.length, P.setPending, P.addExtra]);
  O(() => {
    if (!e) return;
    const L = (F) => {
      var Q;
      if (F.key !== "?" || F.metaKey || F.ctrlKey || F.altKey || F.defaultPrevented) return;
      const V = F.target;
      if ((Q = V == null ? void 0 : V.closest) != null && Q.call(V, "input, textarea, select, [contenteditable='true']")) return;
      const K = R();
      K && (F.preventDefault(), F.stopImmediatePropagation(), re(K));
    };
    return window.addEventListener("keydown", L, !0), () => window.removeEventListener("keydown", L, !0);
  }, [e, R, re]);
  const de = _(p);
  de.current = p;
  const ne = _(y);
  ne.current = y;
  const be = x(async ({ page: L, pane: F, region: V, canvas: K }) => {
    var yt;
    const Q = de.current[F] ?? (F === "translated" ? await ((yt = ne.current) == null ? void 0 : yt.call(ne)) ?? null : null);
    let ge;
    if (Q)
      ge = await pm(Q, L, V);
    else {
      const Kt = K ?? document.querySelector(`[${Ee}="${F}"] [${Ie}="${L}"] canvas`);
      if (!Kt) throw new Error(`第 ${L} 页还没画出来，翻到那一页再试`);
      ge = await gm(Kt, V);
    }
    return new File([ge], ym(L, V), { type: "image/png" });
  }, []), [ue, fe] = N(null), me = _(P.pending);
  me.current = P.pending;
  const Ne = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(zl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const L = me.current, F = (L == null ? void 0 : L.pane) || (g === "translated" ? "translated" : "source");
      return be({ page: (L == null ? void 0 : L.page) || h() || 1, pane: F, region: Un });
    }
  }], [be, h, g]), [se, z] = N(!1), [G, J] = N(""), pe = x(async (L) => {
    z(!1), J("");
    try {
      const F = await be(L), V = T(L.point.target, L.point.x, L.point.y, "");
      fe((K) => ({ id: ((K == null ? void 0 : K.id) || 0) + 1, files: [F] })), V ? re({ ...V, itemId: null, sourceText: "", translatedText: "" }) : P.openMain();
    } catch (F) {
      J(F instanceof Error ? F.message : String(F));
    }
  }, [be, T, re]), ie = x(() => z(!1), []), ee = x(() => {
    J(""), z((L) => !L);
  }, []), we = x(async (L) => {
    if (L.threadId && (e != null && e.threads) && t) {
      try {
        const F = await e.threads.get(t, L.threadId);
        E({ anchor: F.anchor || L.anchor, messages: F.messages || [], mark: L });
      } catch {
        E({ anchor: L.anchor, messages: [], mark: L });
      }
      return;
    }
    await Pe(L.messageId);
  }, [e, t]), Pe = async (L) => {
    E(null), await P.openMain();
    const F = L ? await P.locate(L) : null;
    F && U((V) => ({ id: F, serial: ((V == null ? void 0 : V.serial) || 0) + 1 }));
  }, Y = _(Pe);
  Y.current = Pe;
  const he = x((L) => {
    var F;
    return void Y.current((F = L.source) == null ? void 0 : F.messageId);
  }, []), Se = W(() => I.enabled ? Vh({
    anchorOf: (L) => qh(L, S, g === "translated" ? "translated" : "source"),
    sourceOf: (L) => {
      var K;
      const F = (K = P.view.conversation) == null ? void 0 : K.conversation_id, V = L ? P.storedIdOf(L) : null;
      return F && V ? { conversationId: F, messageId: V } : null;
    },
    save: (L, F, V) => {
      I.create(L, F, V).then(
        (K) => A((Q) => ({ note: K, error: "", serial: ((Q == null ? void 0 : Q.serial) || 0) + 1 })),
        (K) => A((Q) => ({ note: null, error: K instanceof Error ? K.message : String(K), serial: ((Q == null ? void 0 : Q.serial) || 0) + 1 }))
      );
    }
  }) : null, [I.enabled, I.create, S, g, P.view.conversation, P.storedIdOf]), j = x((L) => {
    c(L.anchor.page, L.anchor.pane, "笔记"), I.setOpen({ id: L.id, editing: !1 }), A(null);
  }, [c, I.setOpen]), oe = x((L) => {
    var K;
    if (!e) return [];
    const F = ua(((K = globalThis.getSelection) == null ? void 0 : K.call(globalThis)) ?? null), V = T(L.target, L.clientX, L.clientY, F.element ? F.text : "");
    return V ? [{
      key: "ask",
      label: V.selection ? "问这段" : "在这里提问",
      hint: V.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: V.selection ? "提问" : void 0,
      onSelect: () => re(V)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        J(""), z(!0);
      }
    }, ...I.enabled ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => I.startDraft(Kh(V, r))
    }] : []] : [];
  }, [e, T, re, I.enabled, I.startDraft, r]), ce = D ? {
    anchor: D.anchor,
    messages: D.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && D.mark.threadId ? () => {
      e.threads.remove(t, D.mark.threadId).catch(() => {
      }), k.removeMark(D.mark.key), E(null);
    } : void 0
  } : null, Re = W(() => d ? (L, F) => {
    d(L, F ?? void 0), requestAnimationFrame(() => f(L, "translated"));
  } : null, [d, f]), xe = x((L) => Ys(o, L), [o]), [Ce, Xe] = N(0), Fe = x(({ mode: L, width: F }) => {
    Xe(L === "dock" ? Math.round(F) : 0);
  }, []), _e = !P.persistent || !!P.view.conversation || !!P.error, [Be, De] = N(0);
  O(() => {
    if (!P.visible) return;
    De(h());
    let L = 0;
    const F = () => {
      window.clearTimeout(L), L = window.setTimeout(() => De(h()), 200);
    };
    return document.addEventListener("scroll", F, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", F, { capture: !0 }), window.clearTimeout(L);
    };
  }, [P.visible, h]);
  const nt = e && (P.visible && _e || D) ? /* @__PURE__ */ m(Za, { fallback: null, children: /* @__PURE__ */ m(
    Pp,
    {
      port: e,
      jobId: n,
      book: b,
      ask: P,
      legacy: ce,
      onShowSelection: ({ page: L, pane: F }) => c(L, F, "提问"),
      onJumpToPage: (L) => c(L, void 0, "提问"),
      pageCount: u,
      onLayout: Fe,
      dockTaken: v !== null,
      dockHost: w,
      onEditBlock: Re,
      canEditBlock: xe,
      attachTools: Ne,
      attachRequest: ue,
      reading: Be > 0 ? { page: Be, pane: g === "translated" ? "translated" : "source" } : null,
      contextOffer: ae,
      focusMessage: q,
      extraAnswerActions: Se ? [Se] : void 0
    }
  ) }) : null, je = x(() => A(null), []), Ue = se || G || $ ? /* @__PURE__ */ M(ve, { children: [
    se ? /* @__PURE__ */ m(wp, { onDone: (L) => void pe(L), onCancel: ie }) : null,
    G ? /* @__PURE__ */ M("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => J(""), children: [
      "截图没成：",
      G
    ] }) : null,
    /* @__PURE__ */ m(Jh, { saved: $, onShow: j, onDone: je })
  ] }) : null, Ae = P.visible && _e || !!D, H = P.close, Z = x(() => {
    if (Ae) {
      E(null), H();
      return;
    }
    P.openMain();
  }, [Ae, H, P.openMain]);
  return { marks: k.marks, onMark: we, menuItems: oe, panel: nt, overlay: Ue, cropping: se, toggleCrop: ee, open: P.openMain, toggle: Z, showing: Ae, reserveRight: Ae ? Ce : 0, enabled: !!e, notes: I, showNote: j, backToConversation: he };
}
function Rp(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Mp(e) {
  const t = [...e.selection].length;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : "这一块"}`;
}
const Np = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function xp() {
  const e = Mt(), t = W(() => {
    try {
      return tt().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = Ip({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: p, notes: y, showNote: h, backToConversation: g } = n, v = y.enabled, w = W(() => u ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: us,
      pressed: f,
      onClick: d
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Fl,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...v ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: y.notes.length ? `笔记（${y.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: Lr,
      place: "bottom",
      popup: (b) => /* @__PURE__ */ m(Xh, { notes: y, onPick: (S) => {
        b(), h(S);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: r.length || y.notes.length || y.draft ? ({ page: b, height: S, pane: k }) => /* @__PURE__ */ M(ve, { children: [
      r.length ? /* @__PURE__ */ m(Ah, { marks: r, page: b, height: S, onOpen: o }) : null,
      v ? /* @__PURE__ */ m(tp, { notes: y, page: b, height: S, onBack: g, pane: k, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: Np,
    reserveRight: p,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, p, l, c, v, y, h, g, e.visibleMode]);
  return Wt(w), /* @__PURE__ */ M(ve, { children: [
    s,
    i
  ] });
}
const _p = { id: "ask", title: "提问", Component: xp };
function vr() {
  try {
    return tt().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Ap(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Lp(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function $p(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Cp({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, a] = N(null);
  O(() => {
    r([]);
    const i = vr();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const s = Lp(n, t, o);
  return W(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Dp({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = N(null), [s, i] = N(""), [l, c] = N(""), u = _(0);
  O(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = x((y) => {
    const h = vr(), g = n.find((w) => w.versionId === y);
    if (!h || !g || !e) return;
    const v = ++u.current;
    i(y), c(""), (async () => {
      const w = tt(), b = await h.resolveJob(e, y);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: g.name, jobId: b, url: k, regions: Ap(ts(S.regionsPayload)) };
    })().then((w) => {
      v === u.current && a(w);
    }).catch((w) => {
      v === u.current && c((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      v === u.current && i("");
    });
  }, [e, n]), f = x(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), p = x(async () => {
    var g, v;
    const y = vr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const h = (g = globalThis.location) == null ? void 0 : g.href;
    h && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", $p(h, o.jobId))), a(null);
  }, [o, e]);
  return W(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: s,
    error: l,
    choose: d,
    clear: f,
    adopt: p
  }), [n, r, o, s, l, d, f, p]);
}
function Op(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Bl,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(th, { compare: e, onDone: t })
  } : null;
}
function zp(e) {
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
function Fp() {
  var i;
  const e = Mt(), t = Dp({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  O(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const a = t.clear;
  O(() => {
    n !== "compare" && a();
  }, [n, a]);
  const s = W(() => {
    const l = Op(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: zp(t) };
  }, [t]);
  return Wt(s), null;
}
const Bp = { id: "compare", title: "对比版本", Component: Fp }, Hp = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Pn = 1.5;
function jp(e, t) {
  const n = He(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Up(e) {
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
function Wp({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = W(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((p, y) => (p.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const p of d) {
      const y = jp(p, a);
      if (!y) continue;
      const h = St(p, o, "source");
      if (!h || h.box.page !== e) continue;
      const g = gt(h, t, n);
      !g || g.width < 2 || g.height < 2 || (!u && ((f = h.pageSize) != null && f.width) && (u = t / h.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: p.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: p.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: Hp } : void 0,
          rect: {
            left: g.left - Pn,
            top: g.top - Pn,
            width: g.width + Pn * 2,
            height: g.height + Pn * 2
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
      children: /* @__PURE__ */ m(Wr, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const Kp = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ma = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function qp() {
  var P;
  const e = Mt(), [t, n] = N(null), [r, o] = N(0), [a, s] = N(!1), i = W(() => Up(e.regions), [e.regions]), l = Gc(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", p = ((P = c == null ? void 0 : c.source.background) == null ? void 0 : P.url) || "", [y, h] = N(null);
  O(() => {
    if (h(null), !p) return;
    const I = new AbortController();
    return Ps(p, I.signal).then(($) => {
      !I.signal.aborted && $ && h($);
    }).catch(($) => {
      I.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", $);
    }), () => I.abort();
  }, [p]);
  const g = !e.sourceOnly, { metadata: v, visibleMode: w, setWorkspace: b, translatedPane: S } = e, k = W(() => {
    const I = ($) => {
      n($), o(Date.now()), $ && w === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Hl,
        pressed: !!t,
        popup: ($) => /* @__PURE__ */ M("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Kp.filter((A) => A.value !== "translated" || g).map((A) => /* @__PURE__ */ m(
            X,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === A.value,
              title: A.hint,
              onClick: () => {
                I(A.value), $();
              },
              children: A.label
            },
            A.label
          )),
          t === "translated" && d ? /* @__PURE__ */ M(ve, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ M("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ma[d.reason] || ma.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ m(
              X,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), $();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ M(ve, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ M(ve, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": S.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  S.setUsePdf(!S.usePdf), $();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ M(ve, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((A) => !A), t || I("translated"), $();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: $, width: A, height: D, pane: E, active: T }) => !T || E !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ m(
        qr,
        {
          source: c.source,
          page: $,
          width: A,
          height: D,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ m(
        Wp,
        {
          page: $,
          width: A,
          height: D,
          regions: i.get($) ?? [],
          metadata: v,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, v, g, w, b, c, a, d, f, u, y, S]);
  return Wt(k), null;
}
const Vp = { id: "html-page", title: "HTML 页", Component: qp }, yi = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], ha = { pen: 35e-4, highlighter: 0.018 }, pa = 0.015, wr = "retainpdf.reader.ink.v1:";
function ga(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(wr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Jp(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(wr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(wr + e);
    } catch {
    }
}
function Xp(e, t, n, r, o, a) {
  const s = pa * pa;
  return e.filter((i) => bi(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function bi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Gp(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Yp(e) {
  const [t, n] = N(null), [r, o] = N(yi[0].key), [a, s] = N(() => ga(e)), i = _(a), l = _([]);
  O(() => {
    const h = ga(e);
    i.current = h, s(h), l.current = [];
  }, [e]);
  const c = x((h) => {
    i.current = h, s(h), Jp(e, h);
  }, [e]), u = x((h) => {
    const g = i.current, v = h(g);
    v !== g && (l.current = [...l.current.slice(-49), g], c(v));
  }, [c]), d = x((h) => {
    h.points.length < 1 || u((g) => [...g, { ...h, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = x((h) => {
    h.length && u((g) => g.filter((v) => !h.includes(v.id)));
  }, [u]), p = x((h) => {
    u((g) => g.some((v) => v.page === h) ? g.filter((v) => v.page !== h) : g);
  }, [u]), y = x(() => {
    const h = l.current.pop();
    h && c(h);
  }, [c]);
  return W(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: p }),
    [t, r, a, d, f, y, p]
  );
}
const Zp = [
  { tool: "pen", label: "画笔", Icon: An },
  { tool: "highlighter", label: "荧光笔", Icon: jl },
  { tool: "eraser", label: "橡皮", Icon: Ul }
];
function Qp(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function eg({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ M(ve, { children: [
    Zp.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ m(
      X,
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
    yi.map((o) => /* @__PURE__ */ m(
      X,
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
    /* @__PURE__ */ m(X, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m(Wl, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      X,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(cs, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ m(
      X,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ m(et, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ya({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(eg, { ink: e, page: t, onPick: n }) });
}
function tg(e) {
  const t = _(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (Qp(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const ng = "reader-ink-layer";
function rg(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function ba({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: rg(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function og({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = N(null), i = _(!1), l = o.strokes.filter((h) => bi(h, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (h) => {
    const g = h.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (h.clientX - g.left) / Math.max(1, g.width))),
      Math.min(1, Math.max(0, (h.clientY - g.top) / Math.max(1, g.height)))
    ];
  }, d = (h, g) => o.erase(Xp(o.strokes, e, t, h, g, r / Math.max(1, n))), f = (h) => {
    if (!o.tool || h.button !== 0) return;
    h.preventDefault(), h.stopPropagation(), h.currentTarget.setPointerCapture(h.pointerId), i.current = !0;
    const [g, v] = u(h);
    o.tool === "eraser" ? d(g, v) : s([[g, v]]);
  }, p = (h) => {
    if (!i.current || !o.tool) return;
    h.stopPropagation();
    const [g, v] = u(h);
    o.tool === "eraser" ? d(g, v) : s((w) => w ? Gp(w, g, v) : [[g, v]]);
  }, y = (h) => {
    i.current && (i.current = !1, h.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: ha[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ M(
    "svg",
    {
      className: ng,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: p,
      onPointerUp: y,
      onPointerCancel: y,
      children: [
        l.map((h) => /* @__PURE__ */ m(ba, { stroke: h, width: n, height: r }, h.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(ba, { stroke: { tool: o.tool, color: o.color, width: ha[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const ag = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function sg(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: An,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ M("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(An, { ...Me }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ m(ya, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ m(ya, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ m(og, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: ag
  };
}
function ig() {
  const e = Mt(), t = Yp(e.resetKey);
  tg(t);
  const n = W(() => sg(t), [t]);
  return Wt(n), null;
}
const lg = { id: "ink", title: "画笔", Component: ig };
function cg(e) {
  const t = _(!1);
  return e && (t.current = !0), t.current;
}
const ug = Qa(() => import("./ReaderMarkdownPanel-DYvpe9dA.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), vi = { id: "markdown", label: "Markdown", short: "MD", Icon: Kl, needsJob: !0 };
function dg() {
  const e = Mt(), t = e.activePanel === vi.id;
  if (!cg(t)) return null;
  const r = /* @__PURE__ */ m(Za, { fallback: null, children: /* @__PURE__ */ m(ug, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? vs(r, e.panelHost) : r;
}
const fg = {
  id: "markdown",
  title: "Markdown",
  Component: dg,
  panels: [vi]
}, wi = "reader-xref", Sr = "data-xref", nn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, mg = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${nn})`), hg = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function kr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function pg(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function gg(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function yg(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = He(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function bg(e, t, n) {
  return (e.find((o) => He(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function vg(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = He(r), s = gg(r);
    if (a === "formula") {
      for (const y of s.matchAll(hg)) {
        const h = kr(y[1]);
        h && n({ key: `equation:${h}`, kind: "equation", label: h, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = mg.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = pg(i[1]), u = kr(i[2]), d = yg(e, o, c), f = [...d.map((y) => y.itemId), r.itemId], p = new Map(e.map((y, h) => [y.itemId, h]));
    f.sort((y, h) => (p.get(y) ?? 0) - (p.get(h) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: bg(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const wg = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${nn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${nn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${nn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${nn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Sg(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of wg) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = kr(s[s.length - 1]), c = `${a(i)}:${l}`;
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
function kg(e, t) {
  return Sg(e, t).map((n) => ({ start: n.start, end: n.end, className: wi, attrs: { [Sr]: n.key } }));
}
const Tg = { figure: "图", table: "表", equation: "式" };
function va(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Tg[e.kind]} ${e.label}`;
}
const wa = { figure: "图", table: "表", formula: "公式", text: "文字" }, ut = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Eg(e, t, n) {
  const r = St(e, t, n), o = r ? gt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = ni({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Pg(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = St(u, t, n), f = d ? gt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = ni({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function Ig(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Rg(e, t) {
  const n = (o) => {
    const a = He(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Mg({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var D;
  const l = t.find((E) => E.itemId === e) ?? null, c = W(() => l ? Rg(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = N(ut.indexOf(1)), p = ut[d], y = _(null), [h, g] = N(0);
  $e(() => {
    const E = y.current;
    if (!E) return;
    const T = () => g(E.clientWidth);
    T();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return R == null || R.observe(E), () => R == null ? void 0 : R.disconnect();
  }, []);
  const v = x((E) => {
    const T = c[u + E];
    T && s(T.itemId);
  }, [c, u, s]);
  O(() => {
    const E = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), v(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), v(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((R) => Math.min(ut.length - 1, R + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (T.key === "0")
        T.preventDefault(), f(ut.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, v]), O(() => {
    const E = y.current;
    if (!E) return;
    const T = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f((C) => Math.max(0, Math.min(ut.length - 1, C + (R.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", T, { passive: !1 }), () => E.removeEventListener("wheel", T);
  }, []);
  const w = _(null);
  if (!l) return null;
  const b = He(l), S = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && a ? r.source : r[E]) ?? null,
    where: Eg(l, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, P = typeof window > "u" ? 800 : window.innerHeight, I = Math.min(880, P * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), $ = S.length ? Ig(Math.max(120, (h - k * (S.length - 1) - 32) / S.length), I, S.map((E) => E.where.aspect)) : 0, A = ((D = S[0]) == null ? void 0 : D.where.page) ?? l.source.page;
  return /* @__PURE__ */ M("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${wa[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ M("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ M("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ M("span", { className: "reader-zoom-title", children: [
          wa[b] ?? "这一块",
          " · 第 ",
          A,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ M("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m(vt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => v(-1), children: /* @__PURE__ */ m(ns, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(vt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => v(1), children: /* @__PURE__ */ m(ds, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(vt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ m(fs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ M(X, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(ut.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ m(vt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === ut.length - 1, onClick: () => f((E) => Math.min(ut.length - 1, E + 1)), children: /* @__PURE__ */ m(ms, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(vt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(et, { size: 16, "aria-hidden": !0 }) })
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
            const T = y.current, R = w.current;
            !T || !R || (T.scrollLeft = R.left - (E.clientX - R.x), T.scrollTop = R.top - (E.clientY - R.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && h ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: E, pdf: T, where: R }) => /* @__PURE__ */ M("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ m("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && a ? /* @__PURE__ */ m(Si, { layout: a, pdf: T, where: R, cssWidth: $ * p }) : /* @__PURE__ */ m(
              jn,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: R.page,
                region: R.fraction,
                cssWidth: $ * p,
                label: `${E === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: h ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Si({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ M("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(jn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ m(
          qr,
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
const Ng = 380, xg = 320, _t = 8;
function _g(e, t, n) {
  const r = Math.max(_t, Math.min(e.left, n.width - t.width - _t)), o = e.bottom + _t, a = o + t.height <= n.height - _t ? o : Math.max(_t, e.top - _t - t.height);
  return { left: r, top: a };
}
function Ag({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((p) => t.find((y) => y.itemId === p)).filter((p) => !!p);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const p of s) {
    const y = p === "translated" && !r.translated ? o : null, h = y ? r.source : r[p], g = h ? Pg(a, n, p) : null;
    if (h && g) {
      i = { pdf: h, where: g, layout: y };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(Ng, xg / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = _g(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ M("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ M("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: va(e.target) }),
      /* @__PURE__ */ M("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(Si, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ m(jn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: va(e.target) })
  ] });
}
const Lg = 250;
function $g(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Cg(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function Dg({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = N(null), [s, i] = N({ back: [], forward: [] }), l = _(s);
  l.current = s;
  const c = _(null), u = _({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = x(() => {
    const { shellEl: p, primaryPane: y } = u.current;
    return Ot(p, y);
  }, []);
  O(() => {
    if (!e) return;
    const p = (b) => {
      var S, k;
      return (k = (S = b.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${wi}`);
    }, y = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, h = (b) => {
      var I;
      const S = p(b);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(Sr) || "");
      if (!k) return;
      const P = ((I = S.closest("[data-reader-pane]")) == null ? void 0 : I.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), c.current = window.setTimeout(() => {
        const $ = S.getBoundingClientRect();
        a({ target: k, pane: P, anchor: { left: $.left, top: $.top, right: $.right, bottom: $.bottom } });
      }, Lg);
    }, g = (b) => {
      const S = p(b);
      !S || S.contains(b.relatedTarget) || (y(), a(null));
    }, v = (b) => {
      var $, A;
      const S = p(b);
      if (!S || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${(($ = window.getSelection) == null ? void 0 : $.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(Sr) || "");
      if (!k) return;
      b.preventDefault(), b.stopPropagation(), y(), a(null);
      const P = ((A = S.closest("[data-reader-pane]")) == null ? void 0 : A.getAttribute("data-reader-pane")) || u.current.primaryPane, I = d();
      I && i((D) => $g(D, I)), u.current.follow(k, P);
    }, w = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", h), e.addEventListener("pointerout", g), e.addEventListener("click", v, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", h), e.removeEventListener("pointerout", g), e.removeEventListener("click", v, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = x((p) => {
    const y = d();
    if (!y) return !1;
    const h = Cg(l.current, y, p);
    if (!h) return !1;
    const { shellEl: g, primaryPane: v } = u.current;
    return kt(g, h.to, "auto", v) ? (i(h.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: x(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: x(() => f("back"), [f])
  };
}
const Og = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function zg() {
  const e = Mt(), t = W(() => vg(e.regions), [e.regions]), { jumpToBlock: n } = e, r = x((s, i) => n(s.itemId, i, "引用"), [n]), o = Dg({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => kg(s, t) : void 0,
    shortcuts: Og
  }), [t]);
  return Wt(a), /* @__PURE__ */ M(ve, { children: [
    o.preview ? /* @__PURE__ */ m(Ag, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ M(X, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(ql, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Fg = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: zg }, Sa = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), ki = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Bg = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Hg(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function rr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Ve(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Hg(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function Ge(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function ka(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function jg(e) {
  return e.role === "reviewer" ? `审校${rr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${rr(e.range)}` : `翻译${rr(e.range)}`;
}
function Ug(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${ki[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Ve(c, r, u.map((d) => d.id), (d) => Ge(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Ve(l, r, [c], (d) => Ge(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Ve({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: jg(c) }, r, o, (p) => Ge(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Ve(a, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Ve(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => Ge(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Ve(a, r, t.ok_ids, (f) => Ge(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Ve(u, r, d, (f) => Ge(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Ve(a, r, o, (u) => Ge(u, n, `${Bg[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Ve(a, r, o.slice(0, 1), (c) => Ge(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? ka(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Ve(a, r, o.slice(0, 1), (c) => Ge(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? ka(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Ve(a, r, o.slice(0, 1), (c) => Ge(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function Wg(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Kg(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const qg = ki, Vg = 1800;
function Jg() {
  let e = Sa, t = [];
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
      s && t.push(a), e = Ug(e, a), o();
    },
    finish() {
      e = Wg(e), o();
    },
    reset(a = !0) {
      e = Sa, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Xg(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), Vg) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Ti(e, t) {
  return Rt(e.subscribe, () => e.get().pages[t]);
}
function Gg(e) {
  return Rt(e.subscribe, e.get);
}
function Yg({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => Jg(), [r]), a = Rt(o.subscribe, () => o.get().started), [s, i] = N(!0), [l, c] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = _(null), [p, y] = N("");
  O(() => {
    n && y(r);
  }, [n, r]);
  const h = p === r;
  O(() => {
    if (!e || !t || !h) return;
    const v = new AbortController();
    return e.stream(t, { signal: v.signal, onEvent: (w) => o.push(w) }).then(() => {
      v.signal.aborted || o.finish();
    }, () => {
    }), () => v.abort();
  }, [e, t, h, o]), O(() => {
    if (!a || !t) return;
    const v = Ss();
    if (!v) return;
    const w = new AbortController();
    return v.fetchLayout(t, { signal: w.signal }).then(
      (b) => c(new Map(b.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), O(() => () => {
    var v;
    return (v = f.current) == null ? void 0 : v.call(f);
  }, [o]);
  const g = x((v) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = Xg(o, v, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: g };
}
const Zg = 58;
function Qg(e) {
  const [t, n] = N(null);
  return $e(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + Zg, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function ey({ trace: e, shellEl: t, total: n }) {
  const r = Gg(e.store), o = Qg(t), [a, s] = N(0);
  if (O(() => {
    r.counts.terms && s((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const y of Object.values(p.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return vs(
    /* @__PURE__ */ M(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ M("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ m("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ m("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ m("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ M("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
            ] }, `terms-${a}`),
            /* @__PURE__ */ M("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ M("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ M("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ M(ve, { children: [
              /* @__PURE__ */ M(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(Vl, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ m(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(X, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(et, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const ty = 45, ny = 0.9;
function ry() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function oy(e, t = !0) {
  const n = [...e], r = !t || ry() || typeof requestAnimationFrame != "function", [o, a] = N(r ? n.length : 0), s = _(e), i = _(o);
  return O(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const l = [...e].length;
    if (r) {
      i.current = l, a(l);
      return;
    }
    let c = 0, u = performance.now();
    const d = (f) => {
      const p = (f - u) / 1e3;
      u = f;
      const y = l - i.current, h = Math.max(ty, y / ny);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(h * p))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : a(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Ta = {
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
function ay(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function sy({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = oy(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ M("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ m("del", { children: n.before }),
      /* @__PURE__ */ m("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ m("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ M("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ m("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function iy({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ M("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ M("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(X, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(et, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ M("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, a)) })
  ] });
}
function ly({ store: e, pageIdx: t }) {
  const n = Ti(e, t);
  if (!n) return null;
  const { done: r, active: o } = Kg(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${qg[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ M("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function cy({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ M("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && ay(t) ? /* @__PURE__ */ m(sy, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ m(X, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${Ta.skipped} · ${t.note}` : Ta[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m(iy, { item: t, onClose: () => o(null) }) : null
  ] });
}
function uy({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Ti(e, o), [s, i] = N(null), l = _(e.get().fxSeq);
  if (O(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ M("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(cy, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(ly, { store: e, pageIdx: o })
  ] });
}
function dy() {
  const e = Mt(), t = W(() => {
    try {
      return tt().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Yg({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Jl,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ m(uy, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Wt(c), o && a ? /* @__PURE__ */ m(ey, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const fy = { id: "translation-trace", title: "翻译过程", Component: dy }, Xr = [lg, fg, Bp, Fg, _p, fy, Vp];
function Gr(e = Xr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function my(e) {
  const t = Je(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ m(ve, { children: (e.tabs ?? Gr()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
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
        children: /* @__PURE__ */ m(l, { className: "reader-close-home-icon", ...Me, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function hy(e) {
  const t = Je(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Gr().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => a(l)
  }));
  return n ? /* @__PURE__ */ M("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: p, onClick: y }) => /* @__PURE__ */ M(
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
          p ? /* @__PURE__ */ m("span", { className: "reader-assistant-dock-badge", children: p }) : null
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
        children: /* @__PURE__ */ m(et, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function py(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function gy(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function yy(e) {
  return e / 100 * window.innerHeight;
}
function by(e) {
  return e / 100 * window.innerWidth;
}
function vy(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function rn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = vy(n);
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
      r = gy(t, o);
      break;
    }
    case "em": {
      r = py(t, o);
      break;
    }
    case "vh": {
      r = yy(o);
      break;
    }
    case "vw": {
      r = by(o);
      break;
    }
  }
  return r;
}
function Oe(e) {
  return parseFloat(e.toFixed(3));
}
function jt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Tr(e) {
  const { panels: t } = e, n = jt({ group: e });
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
      const u = rn({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Oe(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = rn({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Oe(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = rn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = Oe(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = rn({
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
function ye(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Er(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? wy : Sy
  );
}
function wy(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Sy(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Ei(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Pi(e, t) {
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
function ky({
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
    const { x: i, y: l } = Pi(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return ye(o, "No rect found"), o;
}
let In;
function Ty() {
  return In === void 0 && (typeof matchMedia == "function" ? In = !!matchMedia("(pointer:coarse)").matches : In = !1), In;
}
function Ii(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Er(
    n,
    Array.from(t.children).filter(Ei).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, p = [];
  {
    let y = -1;
    for (const h of a)
      h.hasAttribute("data-panel") && (y++, h.hasAttribute("data-disabled") || (d++, c === -1 && (c = y), u = y));
  }
  if (d > 1) {
    let y = -1;
    for (const h of a)
      if (h.hasAttribute("data-panel")) {
        y++;
        const g = r.find(
          (v) => v.element === h
        );
        if (g) {
          if (f) {
            const v = f.element.getBoundingClientRect(), w = h.getBoundingClientRect();
            let b;
            if (l) {
              const S = n === "horizontal" ? new DOMRect(
                v.right,
                v.top,
                0,
                v.height
              ) : new DOMRect(
                v.left,
                v.bottom,
                v.width,
                0
              ), k = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (p.length) {
                case 0: {
                  b = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const P = p[0], I = ky({
                    orientation: n,
                    rects: [v, w],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  b = [
                    P,
                    I === v ? k : S
                  ];
                  break;
                }
                default: {
                  b = p;
                  break;
                }
              }
            } else
              p.length ? b = p : b = [
                n === "horizontal" ? new DOMRect(
                  v.right,
                  w.top,
                  w.left - v.right,
                  w.height
                ) : new DOMRect(
                  w.left,
                  v.bottom,
                  w.width,
                  w.top - v.bottom
                )
              ];
            for (const S of b) {
              let k = "width" in S ? S : S.element.getBoundingClientRect();
              const P = Ty() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < P) {
                const $ = P - k.width;
                k = new DOMRect(
                  k.x - $ / 2,
                  k.y,
                  k.width + $,
                  k.height
                );
              }
              if (k.height < P) {
                const $ = P - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - $ / 2,
                  k.width,
                  k.height + $
                );
              }
              const I = y <= c || y > u;
              !i && !I && s.push({
                group: e,
                groupSize: jt({ group: e }),
                panels: [f, g],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = g, p = [];
        }
      } else if (h.hasAttribute("data-separator")) {
        h.ariaDisabled !== null && (i = !0);
        const g = o.find(
          (v) => v.element === h
        );
        g ? p.push(g) : (f = void 0, p = []);
      } else
        l = !0;
  }
  return s;
}
var ft;
class Ri {
  constructor() {
    vo(this, ft, {});
  }
  addListener(t, n) {
    const r = qt(this, ft)[t];
    return r === void 0 ? qt(this, ft)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = qt(this, ft)[t];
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
    wo(this, ft, {});
  }
  removeListener(t, n) {
    const r = qt(this, ft)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
ft = new WeakMap();
let zt = {
  cursorFlags: 0,
  state: "inactive"
};
const Yr = new Ri();
function Et() {
  return zt;
}
function Ey(e) {
  return Yr.addListener("change", e);
}
function Py(e) {
  const t = zt, n = { ...zt };
  n.cursorFlags = e, zt = n, Yr.emit("change", {
    prev: t,
    next: n
  });
}
function Ft(e) {
  const t = zt;
  zt = e, Yr.emit("change", {
    prev: t,
    next: e
  });
}
const Iy = (e) => e, or = () => {
}, Mi = 1, Ni = 2, xi = 4, _i = 8, Ea = 3, Pa = 12;
let Rn;
function Ia() {
  return Rn === void 0 && (Rn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Rn = !0)), Rn;
}
function Ry({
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
        if (e && Ia()) {
          const a = (e & Mi) !== 0, s = (e & Ni) !== 0, i = (e & xi) !== 0, l = (e & _i) !== 0;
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
    return Ia() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ra = /* @__PURE__ */ new WeakMap();
function Zr(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ra.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Et();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Ry({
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
  Ra.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let Ze = /* @__PURE__ */ new Map();
const Ai = new Ri();
function My(e) {
  Ze = new Map(Ze), Ze.delete(e);
}
function Ma(e, t) {
  for (const [n] of Ze)
    if (n.id === e)
      return n;
}
function ht(e, t) {
  for (const [n, r] of Ze)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Nt() {
  return Ze;
}
function Qr(e, t) {
  return Ai.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function lt(e, t, n) {
  const r = Ze.get(e);
  Ze = new Map(Ze), Ze.set(e, t), Ai.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Li(e) {
  const t = Et();
  let n = !1;
  switch (t.state) {
    case "active":
      Ft({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Zr(e), n = !0, t.hitRegions.forEach((r) => {
        const o = ht(r.group.id, !0);
        lt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Na(e) {
  e.defaultPrevented || Li(e.currentTarget);
}
function Ny(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Pi(n, a.rect);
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
function xy(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function _y(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Aa(e),
    b: Aa(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  ye(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: _a(xa(n.a)),
    b: _a(xa(n.b))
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
const Ay = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Ly(e) {
  const t = getComputedStyle($i(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function $y(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Ly(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Ay.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function xa(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (ye(n, "Missing node"), $y(n)) return n;
  }
  return null;
}
function _a(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Aa(e) {
  const t = [];
  for (; e; )
    t.push(e), e = $i(e);
  return t;
}
function $i(e) {
  const { parentNode: t } = e;
  return xy(t) ? t.host : t;
}
function Cy(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Dy({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Ei(n) || n.contains(e) || e.contains(n))
    return !0;
  if (_y(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Cy(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function eo(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Ii(o), s = Ny(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Dy({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function Oy(e, t) {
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
function Ye(e, t) {
  return Le(e, t) ? 0 : e > t ? 1 : -1;
}
function Ct({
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
  if (Ye(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      Ye(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = Oe(r), r;
}
function dn({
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
  ye(u != null, "Invalid first pivot index"), ye(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const h = e < 0 ? d : u, g = n[h];
        ye(
          g,
          `Panel constraints not found for index ${h}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: b = 0
        } = g;
        if (w) {
          const S = i[h];
          if (ye(
            S != null,
            `Previous layout not found for panel index ${h}`
          ), Le(S, v)) {
            const k = b - S;
            Ye(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const h = e < 0 ? u : d, g = n[h];
        ye(
          g,
          `No panel constraints found for index ${h}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: b = 0
        } = g;
        if (w) {
          const S = i[h];
          if (ye(
            S != null,
            `Previous layout not found for panel index ${h}`
          ), Le(S, b)) {
            const k = S - v;
            Ye(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const h = e < 0 ? d : u, g = n[h];
      ye(
        g,
        `Panel constraints not found for index ${h}`
      );
      const v = i[h], { collapsible: w, collapsedSize: b, minSize: S } = g;
      if (w && Ye(v, S) < 0)
        if (e > 0) {
          const k = S - b, P = k / 2, I = v + e;
          Ye(I, S) < 0 && (e = Ye(e, P) <= 0 ? 0 : k);
        } else {
          const k = S - b, P = 100 - k / 2, I = v - e;
          Ye(I, S) < 0 && (e = Ye(100 + e, P) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const h = e < 0 ? 1 : -1;
    let g = e < 0 ? d : u, v = 0;
    for (; ; ) {
      const b = i[g];
      ye(
        b != null,
        `Previous layout not found for panel index ${g}`
      );
      const S = Ct({
        overrideDisabledPanels: s,
        panelConstraints: n[g],
        prevSize: b,
        size: 100
      }) - b;
      if (v += S, g += h, g < 0 || g >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(v));
    e = e < 0 ? 0 - w : w;
  }
  {
    let h = e < 0 ? u : d;
    for (; h >= 0 && h < n.length; ) {
      const g = Math.abs(e) - Math.abs(f), v = i[h];
      ye(
        v != null,
        `Previous layout not found for panel index ${h}`
      );
      const w = v - g, b = Ct({
        overrideDisabledPanels: s,
        panelConstraints: n[h],
        prevSize: v,
        size: w
      });
      if (!Le(v, b) && (f += v - b, c[h] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? h-- : h++;
    }
  }
  if (Oy(l, c))
    return o;
  {
    const h = e < 0 ? d : u, g = i[h];
    ye(
      g != null,
      `Previous layout not found for panel index ${h}`
    );
    const v = g + f, w = Ct({
      overrideDisabledPanels: s,
      panelConstraints: n[h],
      prevSize: g,
      size: v
    });
    if (c[h] = w, !Le(w, v)) {
      let b = v - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
        ye(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const P = k + b, I = Ct({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: P
        });
        if (Le(k, I) || (b -= I - k, c[S] = I), Le(b, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const p = Object.values(c).reduce(
    (h, g) => g + h,
    0
  );
  if (!Le(p, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return c.reduce((h, g, v) => (h[y[v]] = g, h), {});
}
function Pt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || Ye(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function It({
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
      ye(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    ye(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    ye(c != null, `No layout data found for index ${i}`);
    const u = Ct({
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
      ye(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Ct({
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
function Ci({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = Nt();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: p,
        separatorToPanels: y
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: p,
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
    const f = a(), p = c.findIndex((g) => g.id === t), y = p === 0, h = p === c.length - 1;
    if (h && l < f && (y || c.slice(0, p).every((g, v) => {
      const w = d[v];
      return (w == null ? void 0 : w.collapsible) && Le(w.collapsedSize, u[w.panelId]);
    }))) {
      const g = c.slice(0, p).reduce((v, w) => v + u[w.id], 0);
      return {
        ...u,
        [t]: Oe(100 - g)
      };
    }
    return dn({
      delta: h ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: h ? [p - 1, p] : [p, p + 1],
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
      groupSize: p,
      layout: y,
      separatorToPanels: h
    } = n(), g = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), v = It({
      layout: g,
      panelConstraints: d
    });
    Pt(y, v) || lt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
      layout: v,
      separatorToPanels: h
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
        let p = d.expandToSize ?? u;
        p === 0 && (p = 1), i(p);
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
      const { group: c } = n(), { element: u } = o(), d = jt({ group: c }), f = rn({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), p = Oe(f / d * 100);
      i(p);
    }
  };
}
function La(e) {
  if (e.defaultPrevented)
    return;
  const t = Nt();
  eo(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Ci({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Mn(e) {
  const t = Nt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Di({
  groupId: e
}) {
  const t = () => {
    const n = Nt();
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
      } = t(), c = It({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Pt(i, c) || lt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function bt(e, t) {
  const n = Mn(e), r = ht(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  ye(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ye(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Di({ groupId: n.id }).getLayout(), l = dn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = It({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  Pt(i, c) || lt(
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
function $a(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Mn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && bt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && bt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && bt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && bt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), bt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Mn(t), o = ht(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        ye(l, "Matching separator not found");
        const c = i.get(l);
        ye(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (ye(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          bt(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Mn(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        ye(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), bt(t, -100);
        break;
      }
    }
}
function Ca(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Nt(), n = eo(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), Ft({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Oi({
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
    const { group: u, groupSize: d } = c, { orientation: f, panels: p } = u, { disableCursor: y } = u.mutableState;
    let h = 0;
    a ? f === "horizontal" ? h = (t.clientX - a.x) / d * 100 : h = (t.clientY - a.y) / d * 100 : f === "horizontal" ? h = t.clientX < 0 ? -100 : 100 : h = t.clientY < 0 ? -100 : 100;
    const g = r.get(u), v = o.get(u);
    if (!g || !v)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: b,
      groupSize: S,
      layout: k,
      separatorToPanels: P
    } = v;
    if (b && k && P) {
      const I = dn({
        delta: h,
        initialLayout: g,
        panelConstraints: b,
        pivotIndices: c.panels.map(($) => p.indexOf($)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (Pt(I, k)) {
        if (h !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= h < 0 ? Mi : Ni;
              break;
            }
            case "vertical": {
              i |= h < 0 ? xi : _i;
              break;
            }
          }
      } else
        lt(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: b,
          groupSize: S,
          layout: I,
          separatorToPanels: P
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & Ea : l |= i & Ea, t.movementY === 0 ? l |= s & Pa : l |= i & Pa, Py(l), Zr(e);
}
function Da(e) {
  const t = Nt(), n = Et();
  switch (n.state) {
    case "active":
      Oi({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Oa(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Et(), n = Nt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Ft({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = ht(a.group.id, !0);
          lt(a.group, s, {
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
      Oi({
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
      const a = eo(e, n);
      a.length === 0 ? t.state !== "inactive" && Ft({
        cursorFlags: 0,
        state: "inactive"
      }) : Ft({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Zr(e.currentTarget);
      break;
    }
  }
}
function za(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Et().state) {
      case "hover":
        Ft({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Fa(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Li(e.currentTarget) && e.preventDefault();
}
function Ba(e) {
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
function zy(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = jt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Oe(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function Fy(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function By({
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
        const p = f / 100 * n, y = Oe(
          p / t * 100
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
function Hy(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const At = /* @__PURE__ */ new Map();
function jy(e) {
  let t = !0;
  ye(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const h of y) {
      const { borderBoxSize: g, target: v } = h;
      if (v === e.element) {
        if (t) {
          const w = jt({ group: e });
          if (w === 0)
            return;
          const b = ht(e.id);
          if (!b)
            return;
          const S = Tr(e), k = b.defaultLayoutDeferred ? Ba(S) : b.layout, P = By({
            group: e,
            nextGroupSize: w,
            prevGroupSize: b.groupSize,
            prevLayout: k
          }), I = It({
            layout: P,
            panelConstraints: S
          });
          if (!b.defaultLayoutDeferred && Pt(b.layout, I) && Fy(
            b.derivedPanelConstraints,
            S
          ) && b.groupSize === w)
            return;
          lt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: I,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        zy(e, v, g);
    }
  });
  a.observe(e.element), e.panels.forEach((y) => {
    ye(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && a.observe(y.element);
  });
  const s = jt({ group: e }), i = Tr(e), l = e.panels.map(({ id: y }) => y).join(",");
  let c = e.mutableState.defaultLayout;
  c && (Hy(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Ba(i), d = It({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  At.set(
    f,
    (At.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return Ii(e).forEach((y) => {
    y.separator && p.set(y.separator, y.panels);
  }), lt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: p
  }), e.separators.forEach((y) => {
    ye(
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", $a);
  }), At.get(f) === 1 && (f.addEventListener("contextmenu", Na, !0), f.addEventListener("dblclick", La, !0), f.addEventListener("pointerdown", Ca, !0), f.addEventListener("pointerleave", Da), f.addEventListener("pointermove", Oa), f.addEventListener("pointerout", za), f.addEventListener("pointerup", Fa, !0)), function() {
    t = !1, At.set(
      f,
      Math.max(0, (At.get(f) ?? 0) - 1)
    ), My(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", $a);
    }), At.get(f) || (f.removeEventListener(
      "contextmenu",
      Na,
      !0
    ), f.removeEventListener(
      "dblclick",
      La,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Ca,
      !0
    ), f.removeEventListener("pointerleave", Da), f.removeEventListener("pointermove", Oa), f.removeEventListener("pointerout", za), f.removeEventListener("pointerup", Fa, !0)), a.disconnect();
  };
}
function Uy() {
  const [e, t] = N({}), n = x(() => t({}), []);
  return [e, n];
}
function to(e) {
  const t = es();
  return `${e ?? t}`;
}
const xt = typeof window < "u" ? $e : O;
function an(e) {
  const t = _(e);
  return xt(() => {
    t.current = e;
  }, [e]), x(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function no(...e) {
  return an((t) => {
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
function ro(e) {
  const t = _({ ...e });
  return xt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const zi = pn(null);
function Wy(e, t) {
  const n = _({
    getLayout: () => ({}),
    setLayout: Iy
  });
  _r(t, () => n.current, []), xt(() => {
    Object.assign(
      n.current,
      Di({ groupId: e })
    );
  });
}
function Fi({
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
  ...p
}) {
  const y = _({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), h = an((E) => {
    Pt(y.current.onLayoutChange, E) || (y.current.onLayoutChange = E, l == null || l(E));
  }), g = an(
    (E, T) => {
      Pt(y.current.onLayoutChanged, E) || (y.current.onLayoutChanged = E, c == null || c(E, { isUserInteraction: T }));
    }
  ), v = to(i), w = _(null), [b, S] = Uy(), k = _({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = no(w, a);
  Wy(v, s);
  const I = an(
    (E, T) => {
      const R = Et(), C = Ma(E), B = ht(E);
      if (B) {
        let q = !1;
        switch (R.state) {
          case "active": {
            q = R.hitRegions.some(
              (U) => U.group === C
            );
            break;
          }
        }
        return {
          flexGrow: B.layout[T] ?? 1,
          pointerEvents: q ? "none" : void 0
        };
      }
      if (n != null && n[T])
        return {
          flexGrow: n == null ? void 0 : n[T]
        };
    }
  ), $ = ro({
    defaultLayout: n,
    disableCursor: r
  }), A = W(
    () => ({
      get disableCursor() {
        return !!$.disableCursor;
      },
      getPanelStyles: I,
      id: v,
      orientation: u,
      registerPanel: (E) => {
        const T = k.current;
        return T.panels = Er(u, [
          ...T.panels,
          E
        ]), S(), () => {
          T.panels = T.panels.filter(
            (R) => R !== E
          ), S();
        };
      },
      registerSeparator: (E) => {
        const T = k.current;
        return T.separators = Er(u, [
          ...T.separators,
          E
        ]), S(), () => {
          T.separators = T.separators.filter(
            (R) => R !== E
          ), S();
        };
      },
      updatePanelProps: (E, { disabled: T }) => {
        const R = k.current.panels.find(
          (q) => q.id === E
        );
        R && (R.panelConstraints.disabled = T);
        const C = Ma(v), B = ht(v);
        C && B && lt(C, {
          ...B,
          derivedPanelConstraints: Tr(C)
        });
      },
      updateSeparatorProps: (E, {
        disabled: T,
        disableDoubleClick: R
      }) => {
        const C = k.current.separators.find(
          (B) => B.id === E
        );
        C && (C.disabled = T, C.disableDoubleClick = R);
      }
    }),
    [I, v, S, u, $]
  ), D = _(null);
  return xt(() => {
    const E = w.current;
    if (E === null)
      return;
    const T = k.current;
    let R;
    if ($.defaultLayout !== void 0 && Object.keys($.defaultLayout).length === T.panels.length) {
      R = {};
      for (const ae of T.panels) {
        const de = $.defaultLayout[ae.id];
        de !== void 0 && (R[ae.id] = de);
      }
    }
    const C = {
      disabled: !!o,
      element: E,
      id: v,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!$.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    D.current = C;
    const B = jy(C), { defaultLayoutDeferred: q, derivedPanelConstraints: U, layout: te } = ht(C.id, !0);
    !q && U.length > 0 && (h(te), g(te, !1));
    const re = Qr(v, (ae) => {
      const { defaultLayoutDeferred: de, derivedPanelConstraints: ne, layout: be } = ae.next;
      if (de || ne.length === 0)
        return;
      const ue = C.panels.map(({ id: me }) => me).join(",");
      C.mutableState.layouts[ue] = be, ne.forEach((me) => {
        if (me.collapsible) {
          const { layout: Ne } = ae.prev ?? {};
          if (Ne) {
            const se = Le(
              me.collapsedSize,
              be[me.panelId]
            ), z = Le(
              me.collapsedSize,
              Ne[me.panelId]
            );
            se && !z && (C.mutableState.expandedPanelSizes[me.panelId] = Ne[me.panelId]);
          }
        }
      });
      const fe = Et().state !== "active";
      h(be), fe && g(be, ae.isUserInteraction);
    });
    return () => {
      D.current = null, B(), re();
    };
  }, [
    o,
    v,
    g,
    h,
    u,
    b,
    $
  ]), O(() => {
    const E = D.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m(zi.Provider, { value: A, children: /* @__PURE__ */ m(
    "div",
    {
      ...p,
      className: t,
      "data-group": !0,
      "data-testid": v,
      id: v,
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
Fi.displayName = "Group";
function oo() {
  const e = wt(zi);
  return ye(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Ky(e, t) {
  const { id: n } = oo(), r = _({
    collapse: or,
    expand: or,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: or
  });
  _r(t, () => r.current, []), xt(() => {
    Object.assign(
      r.current,
      Ci({ groupId: n, panelId: e })
    );
  });
}
function Pr({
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
  style: p,
  ...y
}) {
  const h = !!l, g = to(l), v = ro({
    disabled: a
  }), w = _(null), b = no(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: P,
    registerPanel: I,
    updatePanelProps: $
  } = oo(), A = d !== null, D = an(
    (C, B, q) => {
      d == null || d(C, l, q);
    }
  );
  xt(() => {
    const C = w.current;
    if (C !== null) {
      const B = {
        element: C,
        id: g,
        idIsStable: h,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: A ? D : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: v.disabled,
          maxSize: c,
          minSize: u
        }
      };
      return I(B);
    }
  }, [
    i,
    n,
    r,
    o,
    A,
    g,
    h,
    c,
    u,
    D,
    I,
    v
  ]), O(() => {
    $(g, { disabled: a });
  }, [a, g, $]), Ky(g, f);
  const E = () => {
    const C = S(k, g);
    if (C)
      return JSON.stringify(C);
  }, T = Rt(
    (C) => Qr(k, C),
    E,
    E
  );
  let R;
  return T ? R = JSON.parse(T) : o !== void 0 ? R = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : R = { flexGrow: 1 }, /* @__PURE__ */ m(
    "div",
    {
      ...y,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": g,
      id: g,
      ref: b,
      style: {
        ...qy,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...R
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
            ...p,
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
Pr.displayName = "Panel";
const qy = {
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
function Vy({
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
    a = It({
      layout: dn({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = It({
      layout: dn({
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
function Bi({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = to(a), c = ro({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, p] = N("inactive"), [y, h] = N(!1), g = _(null), v = no(g, o), {
    disableCursor: w,
    id: b,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: P
  } = oo(), I = S === "horizontal" ? "vertical" : "horizontal";
  xt(() => {
    const D = g.current;
    if (D !== null) {
      const E = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: D,
        id: l
      }, T = k(E), R = Ey(
        (B) => {
          p(
            B.next.state !== "inactive" && B.next.hitRegions.some(
              (q) => q.separator === E
            ) ? B.next.state : "inactive"
          );
        }
      ), C = Qr(
        b,
        (B) => {
          const { derivedPanelConstraints: q, layout: U, separatorToPanels: te } = B.next, re = te.get(E);
          if (re) {
            const ae = re[0], de = re.indexOf(ae);
            d(
              Vy({
                layout: U,
                panelConstraints: q,
                panelId: ae.id,
                panelIndex: de
              })
            );
          }
        }
      );
      return () => {
        R(), C(), T();
      };
    }
  }, [b, l, k, c]), O(() => {
    P(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, P]);
  let $;
  n && !w && ($ = "not-allowed");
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
      onBlur: () => h(!1),
      onFocus: () => h(!0),
      ref: v,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: $,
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
Bi.displayName = "Separator";
const ao = 30, so = 65, fn = 50, Jy = 100 - so, Xy = 100 - ao;
function Gy(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(so, Math.max(ao, t)) : fn;
}
function io(e) {
  return 100 - e;
}
function Lt(e) {
  return `${e}%`;
}
const lo = "reader-document", mn = "reader-assistant", Hi = "retainpdf.reader.ai-split-layout.v1", Yy = {
  [lo]: io(fn),
  [mn]: fn
};
function co(e) {
  const t = Gy(e == null ? void 0 : e[mn]);
  return {
    [lo]: io(t),
    [mn]: t
  };
}
function Zy() {
  try {
    const e = JSON.parse(localStorage.getItem(Hi) || "null");
    return co(e);
  } catch {
    return Yy;
  }
}
function Qy(e) {
  try {
    localStorage.setItem(Hi, JSON.stringify(co(e)));
  } catch {
  }
}
function ar(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = co(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[mn]}vw`
  );
}
function eb() {
  const e = _(null), [t] = N(Zy);
  $e(() => {
    const o = e.current;
    return ar(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = x((o) => {
    ar(e.current, o);
  }, []), r = x((o, a) => {
    ar(e.current, o), a.isUserInteraction && Qy(o);
  }, []);
  return /* @__PURE__ */ M(
    Fi,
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
          Pr,
          {
            id: lo,
            defaultSize: Lt(io(fn)),
            minSize: Lt(Jy),
            maxSize: Lt(Xy)
          }
        ),
        /* @__PURE__ */ m(
          Bi,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
          Pr,
          {
            id: mn,
            defaultSize: Lt(fn),
            minSize: Lt(ao),
            maxSize: Lt(so)
          }
        )
      ]
    }
  );
}
function tb({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = N(!1);
  if (O(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ M("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ M("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ m(X, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function nb({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ m(tb, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ M(ve, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ M("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ m(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ M("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ m("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ m(X, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function rb(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ob() {
  const [e, t] = N(!1), n = es(), r = _(null), o = mi(), a = W(() => [...$d, ...Ph(o)], [o]);
  return O(() => {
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
  }, [e]), O(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || rb(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ M("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ m(Xl, { ...Me, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ M(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ M("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ m("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ M("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ m("h3", { children: s.title }),
            /* @__PURE__ */ m("ul", { children: s.items.map((i) => /* @__PURE__ */ M("li", { children: [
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
const ab = ["source", "sideBySide", "translated"], sb = { source: "", translated: "", sideBySide: "" };
function ib(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = _n(e.sourceUrl), n = _n(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return cc({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function lb(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? ib(e) : sb,
    [e]
  ), o = W(
    () => ab.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = x(async (s) => {
    if (!e) return;
    const i = _n(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? lc(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await uc(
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
        dc(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const cb = {
  source: as,
  sideBySide: ss,
  translated: is
}, ub = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function db(e) {
  const t = Je(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = lb(n), i = _(null);
  return O(() => {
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
  }, []), /* @__PURE__ */ M("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ M("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ m(Gl, { ...Me, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = pl[l], u = _n(r[l]), d = a.has(l), f = !!u && !d, p = f ? "" : gl(l, r), y = cb[l];
      return /* @__PURE__ */ M(
        "button",
        {
          type: "button",
          id: `reader-download-${l}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${c.label}` : p,
          onClick: () => {
            i.current && (i.current.open = !1), s(l);
          },
          children: [
            /* @__PURE__ */ m(y, { ...Me, "aria-hidden": !0 }),
            /* @__PURE__ */ M("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ M("span", { className: "reader-download-action-label", children: [
                ub[l],
                " PDF"
              ] }),
              p ? /* @__PURE__ */ m("span", { className: "reader-download-action-reason", children: p }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const fb = "retainpdf:reader:bookmarks:v1:", mb = 200;
function uo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ji(e) {
  const t = `${e || ""}`.trim();
  return t ? `${fb}${t}` : "";
}
function hb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function sn(e, t = uo()) {
  const n = ji(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = hb(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Ir = /* @__PURE__ */ new Set();
function pb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ir.add(n), () => {
    Ir.delete(n);
  };
}
function Rr(e, t, n) {
  const r = ji(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, mb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Ir]) a(e);
  return o;
}
function gb(e, t, n = "", { storage: r = uo(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = sn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Rr(e, a.filter((i) => i.page !== s), r) : Rr(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function yb(e, t, n = uo()) {
  return Rr(e, sn(e, n).filter((r) => r.page !== t), n);
}
function bb(e, t) {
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
function Ui(e, t) {
  const [n, r] = N(() => sn(e));
  O(() => (r(sn(e)), pb(e, () => r(sn(e)))), [e]);
  const o = x((s) => {
    r(gb(e, s, bb(t, s)));
  }, [e, t]), a = x((s) => r(yb(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
const vb = "retainpdf:reader:favorites:v1:", wb = 500, fo = 2e3;
function mo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Wi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${vb}${t}` : "";
}
function Sb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, fo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Bt(e, t = mo()) {
  const n = Wi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Sb(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Mr = /* @__PURE__ */ new Set();
function kb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Mr.add(n), () => {
    Mr.delete(n);
  };
}
function Ki(e, t, n) {
  const r = Wi(e), o = t.slice(0, wb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Mr]) a(e);
  return o;
}
function ho(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, fo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function qi(e, t, { storage: n = mo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Eb } = {}) {
  const a = Bt(e, n), s = `${t.text || ""}`.trim().slice(0, fo), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || ho(a, s, i) ? a : Ki(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Tb(e, t, n = mo()) {
  return Ki(e, Bt(e, n).filter((r) => r.id !== t), n);
}
function Eb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Vi(e) {
  const [t, n] = N(() => Bt(e));
  O(() => (n(Bt(e)), kb(e, () => n(Bt(e)))), [e]);
  const r = x(
    (a) => n(qi(e, a)),
    [e]
  ), o = x((a) => n(Tb(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function Pb({ filled: e }) {
  return /* @__PURE__ */ m(Yl, { ...Me, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function Ib({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = Ui(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ M("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
        "aria-pressed": i,
        "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
        title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
        onClick: () => a(s),
        children: /* @__PURE__ */ m(Pb, { filled: i })
      }
    ),
    /* @__PURE__ */ m(Rb, { scope: e })
  ] });
}
function Rb({ scope: e }) {
  var l;
  const [t, n] = N(!1), r = _(null), { favorites: o, remove: a } = Vi(e), s = (l = Je()) == null ? void 0 : l.goToPage;
  O(() => {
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
  return /* @__PURE__ */ M("span", { className: "reader-favorites", ref: r, children: [
    /* @__PURE__ */ m(
      X,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ m(hs, { ...Me, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ M("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ M("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ m("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ m("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ M("li", { children: [
        /* @__PURE__ */ M(
          X,
          {
            className: "reader-favorites-jump",
            "data-reader-peek": "",
            title: `翻到第 ${c.page} 页`,
            onClick: () => {
              s == null || s(c.page, c.pane), n(!1);
            },
            children: [
              /* @__PURE__ */ m("span", { className: "reader-favorites-text", children: c.text }),
              /* @__PURE__ */ M("span", { className: "reader-favorites-page", children: [
                "p.",
                c.page,
                c.pane === "translated" ? " · 译文" : ""
              ] })
            ]
          }
        ),
        /* @__PURE__ */ m(
          X,
          {
            className: "reader-favorites-remove",
            "aria-label": `删掉第 ${c.page} 页这段收藏`,
            title: "删掉",
            onClick: () => a(c.id),
            children: /* @__PURE__ */ m(et, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ m("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function Mb(e) {
  const t = Je(), n = Vr(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? yn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = hu(a), d = a > $s + 1e-3, f = a < zn - 1e-3, p = $t(r, Dt()), y = p >= zn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [h, g] = N(!1), [v, w] = N(`${i}`);
  O(() => {
    h || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, h]);
  const b = () => {
    if (g(!1), !c || l <= 0)
      return;
    const S = Number(`${v}`.trim());
    c(Fn(S, l));
  };
  return /* @__PURE__ */ M("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ M("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        Ib,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: l,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ M("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "页码", children: h ? /* @__PURE__ */ M(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (S) => {
            S.preventDefault(), b();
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
                value: v,
                autoFocus: !0,
                onChange: (S) => w(S.target.value.replace(/[^\d]/g, "")),
                onBlur: b,
                onKeyDown: (S) => {
                  S.key === "Escape" && (S.preventDefault(), g(!1), w(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ M("span", { className: "reader-react-hud-page-suffix", children: [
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
            !c || l <= 0 || (w(`${i}`), g(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "显示", children: /* @__PURE__ */ m(
        X,
        {
          className: "reader-react-hud-btn reader-react-hud-doc-dark",
          "aria-pressed": t.docDark ? "true" : "false",
          "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
          title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
          onClick: t.toggleDocDark,
          children: /* @__PURE__ */ m(Zl, { ...Me, "aria-hidden": !0 })
        }
      ) }) : null,
      /* @__PURE__ */ M("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(cn(a, -1)),
            children: /* @__PURE__ */ m(fs, { ...Me, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ M(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${u}%，点击${y}`,
            title: y,
            onClick: () => s(p),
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
            onClick: () => s(cn(a, 1)),
            children: /* @__PURE__ */ m(ms, { ...Me, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ M("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ m(ob, {}) })
    ] })
  ] });
}
function Ha(e) {
  var t, n;
  return Fs(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Nb(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Ha(Qe(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ha(Qe(e))
    });
  }, [e]), O(() => {
    t.scope === e && Hn(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = x((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Nr = "download-toast";
function xb({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ M("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ M("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ m("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ m("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ m("div", { className: "download-toast-track", children: /* @__PURE__ */ m("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ m("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function _b(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    ir.dismiss(Nr);
    return;
  }
  ir.custom(
    () => /* @__PURE__ */ m(xb, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Nr, duration: 1 / 0 }
  );
}
function Ab() {
  const e = x((t) => {
    t && (t.setState = _b, t.hide = () => ir.dismiss(Nr));
  }, []);
  return /* @__PURE__ */ M(ve, { children: [
    /* @__PURE__ */ m(Rl, { position: "bottom-right" }),
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const ja = { itemId: null, origin: null };
function Lb() {
  let e = ja;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? ja : { itemId: n, origin: r };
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
const Ua = ["ask"];
function $b(e) {
  const t = (n) => {
    const r = Ua.indexOf(n.id);
    return r < 0 ? Ua.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function xr({
  place: e,
  active: t = null,
  extensions: n = Xr
}) {
  const r = e === "side" ? $b(n) : n, [o, a] = N(null), s = mi(), i = (f) => {
    var p;
    return (((p = s.find((y) => y.id === f)) == null ? void 0 : p.contribution.toolbarItems) ?? []).filter((y) => (y.place ?? "side") === e);
  }, l = () => a(null), c = (() => {
    if (!o) return null;
    for (const { id: f } of r)
      for (const p of i(f)) {
        if (`${f}:${p.key}:popup` === o && p.popup) return p.popup(l);
        if (`${f}:${p.key}:dropdown` === o && p.dropdown) return p.dropdown(l);
      }
    return null;
  })(), u = _(null);
  O(() => {
    if (!o) return;
    const f = (y) => {
      var h;
      (h = u.current) != null && h.contains(y.target) || l();
    }, p = (y) => {
      y.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", p), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", p);
    };
  }, [o]);
  const d = r.map((f) => {
    const p = i(f.id), y = e === "side" ? Gr([f]) : [];
    return !p.length && !y.length ? null : /* @__PURE__ */ M(Bn, { children: [
      p.map((h) => {
        const g = `${f.id}:${h.key}`, v = h.Icon;
        return /* @__PURE__ */ M("span", { className: "reader-bar-tool-group", "data-has-dropdown": h.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            X,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": h.label,
              title: h.title || h.label,
              "aria-pressed": !!h.pressed || o === `${g}:popup`,
              "aria-expanded": h.popup ? o === `${g}:popup` : void 0,
              "data-bar-tool": h.key,
              onClick: () => {
                var w;
                if (h.popup) {
                  a((b) => b === `${g}:popup` ? null : `${g}:popup`);
                  return;
                }
                (w = h.onClick) == null || w.call(h), l();
              },
              children: e === "compare" ? /* @__PURE__ */ m(Ln, { ...Bo, "aria-hidden": !0 }) : h.mark ?? /* @__PURE__ */ m(v, { ...Me, "aria-hidden": !0 })
            }
          ),
          h.dropdown ? /* @__PURE__ */ m(
            X,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${h.label}：选项`,
              title: `${h.label}的选项`,
              "aria-expanded": o === `${g}:dropdown`,
              "data-bar-tool-caret": h.key,
              onClick: () => a((w) => w === `${g}:dropdown` ? null : `${g}:dropdown`),
              children: /* @__PURE__ */ m(Ln, { ...Bo, "aria-hidden": !0 })
            }
          ) : null
        ] }, g);
      }),
      y.length ? /* @__PURE__ */ m(my, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ M("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const Wa = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, Cb = [];
function Db({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ M("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ M(X, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(ps, { ...Me, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Ob({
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
  var $;
  const p = (($ = Je()) == null ? void 0 : $.regions) ?? Cb, y = W(() => cf(p, s), [p, s]), [h, g] = N(-1);
  O(() => g(-1), [s]);
  const v = _(null), w = _(null), b = _(n);
  b.current = n, O(() => {
    if (l) return;
    const A = (E) => {
      var R, C;
      const T = E.target;
      !T || (R = w.current) != null && R.contains(T) || (C = T.closest) != null && C.call(T, ".reader-finder-toggles, [data-finder-toggle]") || b.current();
    }, D = (E) => {
      E.key === "Escape" && b.current();
    };
    return document.addEventListener("pointerdown", A, !0), document.addEventListener("keydown", D), () => {
      document.removeEventListener("pointerdown", A, !0), document.removeEventListener("keydown", D);
    };
  }, [l]);
  const S = _(null);
  O(() => {
    var A;
    e === "search" && ((A = v.current) == null || A.focus());
  }, [e, i]), O(() => {
    var A, D, E;
    e === "search" && h >= 0 && ((E = (D = (A = S.current) == null ? void 0 : A.querySelector('[aria-current="true"]')) == null ? void 0 : D.scrollIntoView) == null || E.call(D, { block: "nearest" }));
  }, [e, h]);
  const k = (A) => {
    const D = y[A];
    D && (g(A), r(D.itemId));
  }, P = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], I = P.includes(e) ? e : "search";
  return /* @__PURE__ */ M("aside", { ref: w, className: "reader-finder", "data-finder-tab": I, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Wa[I]}`, children: [
    /* @__PURE__ */ M("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: P.map((A) => /* @__PURE__ */ M(X, { className: "reader-finder-tab", role: "tab", "aria-selected": I === A, onClick: () => t(A), children: [
        Wa[A],
        A === "issues" && f ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, A)) }),
      /* @__PURE__ */ m(X, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(et, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    I === "bookmarks" ? c : I === "visited" ? u : I === "issues" ? d : null,
    I !== "search" ? null : /* @__PURE__ */ M(ve, { children: [
      /* @__PURE__ */ M("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ m(
          $r,
          {
            ref: v,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (A) => a(A.target.value),
            onKeyDown: (A) => {
              A.key === "Enter" ? (A.preventDefault(), k(uf(h, y.length, A.shiftKey))) : A.key === "Escape" && (A.preventDefault(), l ? A.currentTarget.blur() : n()), A.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${h >= 0 ? `第 ${h + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${h < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: S, className: "reader-finder-list", children: y.map((A, D) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ M(X, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": D === h ? "true" : void 0, onClick: () => k(D), children: [
        /* @__PURE__ */ M("span", { className: "reader-finder-entry-text", children: [
          A.snippet.slice(0, A.at),
          /* @__PURE__ */ m("mark", { children: A.snippet.slice(A.at, A.at + A.length) }),
          A.snippet.slice(A.at + A.length)
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: A.page })
      ] }) }, A.itemId)) })
    ] })
  ] });
}
function Ji(e, t = []) {
  for (const n of e)
    t.push(n), Ji(n.children, t);
  return t;
}
const zb = 24, Qt = 28, Ka = 15;
function Xi(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Fb(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Ji(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Bb(e, t) {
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
function Hb(e, t) {
  const n = Xi(e) > zb, r = Math.max(1, Math.ceil(e.length / Qt)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Qt) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Qt / 2)), o.length - Qt);
  return o.slice(s, s + Qt);
}
function jb(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Ub = [];
function qa({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var D, E;
  const s = ((D = Je()) == null ? void 0 : D.regions) ?? Ub, i = ((E = Vr()) == null ? void 0 : E.currentPage) ?? 1, l = W(() => Fb(e, af(s)), [e, s]), c = W(() => Bb(l, i), [l, i]), u = W(() => Hb(l, c), [l, c]), d = Xi(l), [f, p] = N(""), y = W(() => jb(l, f), [l, f]), [h, g] = N(() => /* @__PURE__ */ new Set()), v = _(null), w = _(!1), b = () => {
    c.chapterId && !h.has(c.chapterId) && g((T) => new Set(T).add(c.chapterId)), w.current = !0;
  };
  if (O(() => {
    (r || o) && b();
  }, [r, o]), $e(() => {
    var T, R, C;
    w.current && (w.current = !1, (C = (R = (T = v.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || C.call(R, { block: "center" }));
  }), !l.length) return null;
  const S = (T) => g((R) => {
    const C = new Set(R);
    return C.has(T) ? C.delete(T) : C.add(T), C;
  }), k = (T, R) => {
    g((C) => C.has(R) ? C : new Set(C).add(R)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, P = !!f.trim(), I = (T, R) => /* @__PURE__ */ M(
    X,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === c.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => k(T, R),
      children: [
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ M("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), $ = r ? "取消固定" : "固定在左边", A = /* @__PURE__ */ M(ve, { children: [
    /* @__PURE__ */ M("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(X, { className: "reader-toc-pin", "aria-label": $, title: $, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ m(Ql, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(os, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Ka ? /* @__PURE__ */ M("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(ps, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        $r,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (T) => p(T.target.value),
          onKeyDown: (T) => {
            T.stopPropagation(), T.key === "Escape" && (f ? p("") : (T.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ m(X, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => p(""), children: /* @__PURE__ */ m(et, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: v, children: y.length ? y.map((T) => {
      const R = P || h.has(T.id);
      return /* @__PURE__ */ M("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ M("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ m(
            X,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${T.title}」`,
              onClick: () => S(T.id),
              children: R ? /* @__PURE__ */ m(Ln, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ m(ds, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          I(T, T.id)
        ] }),
        R ? T.children.map((C) => /* @__PURE__ */ m("div", { children: I(C, T.id) }, C.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: A }) : /* @__PURE__ */ M(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : b,
      onKeyDown: (T) => {
        r && T.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (T) => {
        !r && !T.currentTarget.contains(T.relatedTarget) && b();
      },
      children: [
        /* @__PURE__ */ m("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ m("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": d <= Ka ? "true" : void 0, children: A })
      ]
    }
  );
}
function Wb({ active: e }) {
  return /* @__PURE__ */ M("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ m(xr, { place: "side", active: e }),
    /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(db, {})
  ] });
}
const Kb = ".textLayer", Va = 8, qb = 34, Vb = 56;
function Jb(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Nn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = up(n);
  if (!r) return null;
  const o = pi(e);
  if (!o) return null;
  const a = r.closest(`[${Ie}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ie)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Ee)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Gi(e) {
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
const Yi = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Xb(e) {
  const t = Nn();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: Yi ? "⌘C" : "Ctrl+C", onSelect: () => {
    Gi(t.text);
  } }];
  if (e) {
    const r = ho(Bt(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        qi(e, t);
      }
    });
  }
  return n;
}
function Gb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Yb(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Zb(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Ja(e, t) {
  const n = Jb(e), r = n == null ? void 0 : n.closest(Kb), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Gb(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = ip(Yb(l), s - i);
  if (!c) return null;
  const u = Zb(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Qb(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Ja(t.startContainer, "start"), r = Ja(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function ev(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(yr);
    if (!c) continue;
    const u = c.closest(`.${gn}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const p of f.getClientRects()) {
        const y = Math.max(p.left, d.left), h = Math.min(p.right, d.right);
        h - y > 0.5 && o.push({ left: y, top: p.top, right: h, bottom: p.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return lp(o);
}
function tv({ scope: e, menuItemsAt: t }) {
  const n = _(null), r = _(!1), o = _(!1), a = _(0), s = _(t);
  s.current = t;
  const [i, l] = N(null), c = _(null), u = x(() => {
    var P;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const p = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, y = ev(p), h = f.getBoundingClientRect();
    for (; f.children.length > y.length; ) f.lastElementChild.remove();
    if (y.forEach((I, $) => {
      const A = f.children[$] ?? f.appendChild(document.createElement("div"));
      A.className = "reader-selection-band", A.style.left = `${I.left - h.left}px`, A.style.top = `${I.top - h.top}px`, A.style.width = `${I.right - I.left}px`, A.style.height = `${I.bottom - I.top}px`;
    }), !r.current) return;
    const g = Nn(p);
    if (!g || !y.length) {
      r.current = !1, l(null);
      return;
    }
    const v = y[0], w = y[y.length - 1], b = (Math.min(...y.map((I) => I.left)) + Math.max(...y.map((I) => I.right))) / 2 - h.left, S = v.top - h.top - Va - qb, k = S >= Vb ? S : w.bottom - h.top + Va;
    l((I) => {
      var E;
      const $ = I && I.text === g.text ? I.actions : s.current({
        target: g.layer,
        clientX: (v.left + v.right) / 2,
        clientY: (v.top + v.bottom) / 2,
        page: g.page
      }).filter((T) => T.inSelectionBar), A = ((E = c.current) == null ? void 0 : E.offsetWidth) || 220, D = Math.min(Math.max(b, A / 2 + 8), h.width - A / 2 - 8);
      return I && I.text === g.text && Math.abs(I.left - D) < 0.5 && Math.abs(I.top - k) < 0.5 ? I : { left: D, top: k, text: g.text, page: g.page, pane: g.pane, actions: $ };
    });
  }, []), d = x(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return O(() => {
    const f = n.current, p = f == null ? void 0 : f.parentElement, y = f == null ? void 0 : f.closest(`.${xs}`);
    if (!f || !p) return;
    const h = () => {
      y && delete y.dataset.selectPane;
    }, g = (S) => {
      var I, $, A;
      const k = S.target;
      if (k && ((I = c.current) != null && I.contains(k))) return;
      r.current = !1, l(null);
      const P = (A = ($ = k == null ? void 0 : k.closest) == null ? void 0 : $.call(k, `[${Ie}][${Ee}]`)) == null ? void 0 : A.getAttribute(Ee);
      o.current = !!P && S.button === 0, y && P && S.button === 0 && (y.dataset.selectPane = P);
    }, v = (S) => {
      var I;
      h();
      const k = o.current;
      if (o.current = !1, S.button !== 0 || !k) return;
      const P = ((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) ?? null;
      Nn(P) && (Qb(P), r.current = !0, d());
    }, w = (S) => {
      const k = Nn();
      !k || !S.clipboardData || (S.clipboardData.setData("text/plain", k.text), S.preventDefault());
    }, b = (S) => {
      S.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return p.addEventListener("pointerdown", g, !0), window.addEventListener("pointerup", v), window.addEventListener("pointercancel", h), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", b), p.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      h(), a.current && cancelAnimationFrame(a.current), p.removeEventListener("pointerdown", g, !0), window.removeEventListener("pointerup", v), window.removeEventListener("pointercancel", h), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", b), p.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ M(ve, { children: [
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ m(
      nv,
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
function nv({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = Vi(t), s = !!t && !!ho(o, e.text, e.page), [i, l] = N(!1);
  return O(() => {
    if (!i) return;
    const c = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(c);
  }, [i]), /* @__PURE__ */ M(
    "div",
    {
      ref: r,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        /* @__PURE__ */ M(
          X,
          {
            className: "reader-selection-action",
            title: Yi ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Gi(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ m(Ar, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(rs, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: i ? "已复制" : "复制" })
            ]
          }
        ),
        t ? /* @__PURE__ */ M(
          X,
          {
            className: "reader-selection-action",
            "aria-pressed": s,
            title: s ? "已收藏，在左下角「收藏」（星）里" : "收藏这段，在左下角「收藏」（星）里翻回来",
            onClick: () => {
              s || a({ text: e.text, page: e.page, pane: e.pane });
            },
            children: [
              /* @__PURE__ */ m(hs, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: s ? "已收藏" : "收藏" })
            ]
          }
        ) : null,
        e.actions.map((c) => /* @__PURE__ */ M(
          X,
          {
            className: "reader-selection-action",
            title: c.hint ? `${c.label}（${c.hint}）` : c.label,
            onClick: () => {
              n(), c.onSelect();
            },
            children: [
              /* @__PURE__ */ m(us, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: c.inSelectionBar })
            ]
          },
          c.key
        ))
      ]
    }
  );
}
function rv(e) {
  const [t, n] = N([]);
  return O(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = tt().loadIssues;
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
function ov(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const av = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, sv = ["failed", "content", "layout"];
function iv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function lv(e, t, n) {
  const r = rv(e), [o, a] = N(-1);
  O(() => a(-1), [r]);
  const s = x((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = _({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, O(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || iv(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, y = ov(u, d, f, c.shiftKey);
      y < 0 || (c.preventDefault(), p(y));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function cv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function uv(e) {
  var r;
  if (e.shiftKey || cv(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${As}`))) return null;
  const n = Number((r = t.closest(`[${Ie}]`)) == null ? void 0 : r.getAttribute(Ie)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function dv({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = _(null);
  if (O(() => {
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
  return /* @__PURE__ */ M("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ M(
      X,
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
    r.map((l) => /* @__PURE__ */ m(Bn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function fv({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ M("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ m("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ m(
      X,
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
const Zi = "retainpdf:reader:doc-theme:v1", Xa = "data-reader-doc";
function Qi() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function mv(e = Qi()) {
  try {
    return (e == null ? void 0 : e.getItem(Zi)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function hv(e, t = Qi()) {
  try {
    t == null || t.setItem(Zi, e);
  } catch {
  }
}
function Ga(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Xa, "dark") : t.removeAttribute(Xa));
}
function pv() {
  const [e, t] = N(() => mv());
  O(() => {
    Ga(e);
  }, [e]), O(() => () => Ga("light"), []);
  const n = x(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return hv(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function gv({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Ui(e, t);
  return a.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ M("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ M(
      X,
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
    /* @__PURE__ */ m(X, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function yv({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ M("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    sv.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ M("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ M("h4", { children: [
          av[o],
          /* @__PURE__ */ m("span", { children: a.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ M(X, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ m("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ M("span", { className: "reader-issues-page", children: [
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
function bv(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function vv(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function wv({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ M("div", { className: "reader-visited", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = bv(t, a.page);
      return /* @__PURE__ */ m("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ M(
        X,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ M("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ M("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                vv(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function Sv({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, y = Je(), h = Vr(), g = (h == null ? void 0 : h.currentPage) ?? 1, v = n.issues.length;
  return /* @__PURE__ */ m(ve, { children: a ? /* @__PURE__ */ m(
    Ob,
    {
      tab: a,
      onTab: s,
      onClose: () => s(null),
      onJump: d,
      query: i,
      onQuery: l,
      term: c,
      focusSignal: u,
      pinned: p,
      bookmarkPane: t ? /* @__PURE__ */ m(
        gv,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: g,
          numPages: (h == null ? void 0 : h.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ m(
        wv,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: g,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: v ? /* @__PURE__ */ m(yv, { nav: n }) : void 0,
      issueCount: v
    }
  ) : null });
}
function kv({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ m(ve, { children: n ? /* @__PURE__ */ m(
    Mg,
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
function Tv(e) {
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
const Ev = 720;
function Pv(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Ev;
}
function Iv(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Rv(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = N(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Tv({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = vd({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  O(() => {
    a(!1);
  }, [e.viewStateKey]), O(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = _(null);
  return O(() => {
    d.current !== e.viewStateKey && kd({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function Mv(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = wd(e.liveTranslation), i = x(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = N(null);
  O(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && Td({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = W(() => r.sourcePaneToggle ? /* @__PURE__ */ m(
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
function Nv() {
  const [e] = N(bh), t = Mh(e), n = Th(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function xv(e, t, n) {
  const r = _(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function _v(e, t, {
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
  panelHost: p = null,
  goToPage: y
}) {
  const { session: h, panes: g } = e, v = _(e.currentPage);
  v.current = e.currentPage;
  const w = x(() => v.current, []), b = W(() => ({
    documentId: h.documentId || "",
    jobId: h.jobId,
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: h.regions,
    metadata: h.readerMetadata,
    bookmarks: r,
    pageCount: g.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    panelHost: p,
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
    h.documentId,
    h.jobId,
    n,
    h.regions,
    h.readerMetadata,
    r,
    g.hudNumPages,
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
    p,
    f
  ]), { contributionStore: S, contributions: k, reserveRight: P } = t, I = W(() => vh(k), [k]), $ = W(() => Eh(k), [k]), A = W(() => kh(k), [k]), D = W(() => wh(k), [k]), E = Sh(k);
  return { readerApi: b, contributionStore: S, contributions: k, pageLayers: I, compareVersion: $, textMarks: A, menuSections: D, pointerTakenId: E, reserveRight: P };
}
function Av() {
  try {
    return tt().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Lv = "这本书正在处理（翻译或排版），处理完才能改。", $v = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function Cv({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = Av(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = mf(s), c = !t || ln(t), u = vf(n), [d, f] = N(""), [p, y] = N(null), [h, g] = N(() => /* @__PURE__ */ new Map()), [v, w] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, S] = N(() => /* @__PURE__ */ new Map()), [k, P] = N({ phase: "idle" }), I = _({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    y(null), I.drafts.clear(), I.generation.current = null, S(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [s]), O(() => {
    if (f(""), !i || l || !a) return;
    let B = !1;
    return a.resolveOwnerJobId(s).then((q) => {
      B || f(`${q || s}`.trim() || s);
    }).catch(() => {
      B || f(s);
    }), () => {
      B = !0;
    };
  }, [i, l, a, s]), O(() => {
    if (g(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let B = !1;
    return a.fetchRevisions(d).then((q) => {
      B || g(wf(q, u));
    }).catch(() => {
    }), () => {
      B = !0;
    };
  }, [a, d, u, c]);
  const $ = k.phase === "running" && k.seenActive;
  O(() => {
    if (k.phase === "running") {
      if (!c) {
        $ || P({ phase: "running", seenActive: !0 });
        return;
      }
      $ && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, $, c, t]);
  const A = W(() => {
    const B = new Map(h);
    if (v.renderedAt === u)
      for (const [q, U] of v.edits) B.set(q, U);
    return B;
  }, [h, v, u]), D = x((B) => {
    const q = `${B || ""}`.trim();
    q && y({ itemId: q, page: hf(q) });
  }, []), E = x(() => y(null), []), T = x((B, q) => {
    w((U) => {
      const te = new Map(U.renderedAt === u ? U.edits : []);
      return te.set(B, q), { renderedAt: u, edits: te };
    }), S((U) => new Map(U).set(B, (U.get(B) || 0) + 1));
  }, [u]), R = x(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await a.rerender(s), P({ phase: "running", seenActive: !1 }), await o();
      } catch (B) {
        P({ phase: "failed", message: (B == null ? void 0 : B.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), C = l ? $v : !c || k.phase === "running" || k.phase === "submitting" ? Lv : "";
  return W(() => ({
    available: i,
    blockedReason: C,
    port: a,
    ownerJobId: d,
    target: p,
    select: D,
    close: E,
    memory: I,
    pendingEdits: A,
    savedCounts: b,
    markSaved: T,
    rerender: k,
    startRerender: R
  }), [i, C, a, d, p, D, E, I, A, b, T, k, R]);
}
function Dv(e, t) {
  O(() => {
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
function Ov(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = Cv({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = x((f, p) => {
    Ys(l, f) && (t === "source" && i("compare"), p != null && p.trim() && c.set(f, p), s(f));
  }, [l, s, t, i, c]);
  Dv(a.available ? u : null, n);
  const d = W(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, y] of a.savedCounts) f.set(p, (f.get(p) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const zv = "reader-finder-input";
function Fv(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Bv(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!Fv(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(zv) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const el = "retainpdf.reader.sidebar.v1", Hv = ["search", "bookmarks", "visited", "issues"], jv = 900;
function Uv() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(el)) || "{}");
    return { tab: Hv.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Wv(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(el, JSON.stringify(e));
  } catch {
  }
}
function Kv() {
  const e = `(min-width: ${jv}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return O(() => {
    var a;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (a = r.addEventListener) == null || a.call(r, "change", o), () => {
      var s;
      return (s = r.removeEventListener) == null ? void 0 : s.call(r, "change", o);
    };
  }, [e]), t;
}
function qv(e, t) {
  const [n] = N(Uv), [r, o] = N(null), [a, s] = N(n.tab), l = Kv(), c = x((P) => {
    o(P), P && s(P);
  }, []);
  O(() => {
    Wv({ tab: r || a });
  }, [r, a]);
  const u = x(() => o((P) => P ? null : a), [a]), d = x((P) => {
    o((I) => I === P ? null : P), s(P);
  }, []), [f, p] = N(""), [y, h] = N("");
  O(() => {
    const P = f.replace(/\s+/gu, " ").trim(), I = window.setTimeout(() => h(P), P ? 150 : 0);
    return () => window.clearTimeout(I);
  }, [f]);
  const [g, v] = N(0), w = x(() => {
    c("search"), v((P) => P + 1);
  }, [c]);
  Bv(w);
  const b = x(() => {
    l || o(null);
  }, [l]), S = x((P) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: P }), b();
  }, [e.jumpToAnchor, b, t]), k = x((P) => {
    t == null || t("书签"), e.goToPage(P), b();
  }, [e.goToPage, b, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: p,
    findTerm: y,
    findFocus: g,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const Vv = 1500, Jv = 30, Xv = 450, Ya = { back: [], forward: [], visited: [] };
function tl(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Jv);
}
function Gv(e, t, n) {
  const r = tl(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Yv(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function Zv(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Qv({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(Ya), a = _({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = _(0), i = _(0), l = _(null);
  O(() => {
    o(Ya), s.current = 0;
  }, [n]), O(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = x(() => Ot(a.current.shellEl, a.current.pane), []), u = x((h) => kt(a.current.shellEl, h, "auto", a.current.pane), []), d = x((h) => {
    if (i.current) return;
    const g = c();
    if (!g) return;
    const v = Date.now(), w = v - s.current < Vv;
    s.current = v, o((b) => Gv(b, { ...g, at: v, source: "跳走前" }, w)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const b = c();
      b && !i.current && o((S) => ({ ...S, visited: tl(S.visited, { ...b, at: Date.now(), source: h }) }));
    }, Xv);
  }, [c]), f = x((h, g) => (...v) => {
    d(h), g(...v);
  }, [d]), p = x((h) => {
    const g = c();
    if (!g) return !1;
    const v = Yv(a.current.history, { ...g, at: Date.now(), source: "跳走前" }, h);
    return !v || !u(v.to) ? !1 : (s.current = 0, o(v.history), !0);
  }, [c, u]);
  O(() => {
    const h = (g) => {
      !g.altKey || g.metaKey || g.ctrlKey || g.shiftKey || g.defaultPrevented || g.key !== "ArrowLeft" && g.key !== "ArrowRight" || Zv(g.target) || p(g.key === "ArrowLeft" ? "back" : "forward") && g.preventDefault();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [p]);
  const y = x(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: c, restore: u, pause: y };
}
const ew = 250, tw = 6, nw = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function rw(e) {
  const [t, n] = N(null), r = _(e);
  return r.current = e, O(() => {
    let o = null, a = null, s = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), a = null, !s) return;
      const { from: g, release: v } = s;
      s = null;
      let w = 0;
      const b = () => {
        if (!r.current.restore(g) && w < 6) {
          w += 1, requestAnimationFrame(b);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(g), v();
        });
      };
      b(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (g) => {
      var w, b;
      if (g.button !== 0 || g.pointerType === "touch" || g.metaKey || g.ctrlKey || g.shiftKey || g.altKey) return;
      const v = (b = (w = g.target) == null ? void 0 : w.closest) == null ? void 0 : b.call(w, nw);
      v && (v.classList.contains("reader-xref") && g.preventDefault(), a = { x: g.clientX, y: g.clientY, target: v }, c(), o = window.setTimeout(() => {
        var P, I;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (I = (P = window.getSelection) == null ? void 0 : P.call(window)) == null || I.removeAllRanges(), a.target.click();
      }, ew));
    }, f = (g) => {
      !a || s || Math.hypot(g.clientX - a.x, g.clientY - a.y) > tw && (c(), a = null);
    }, p = () => {
      s ? u() : (c(), a = null);
    }, y = (g) => {
      i && (i = !1, g.preventDefault(), g.stopPropagation());
    }, h = (g) => {
      g.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", y, !0), window.addEventListener("keydown", h, !0), () => {
      c(), l != null && window.clearTimeout(l), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", h, !0);
    };
  }, []), { peekingFrom: t };
}
function ow({ page: e }) {
  return e ? /* @__PURE__ */ M("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function aw(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Ds(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function sw(e, t) {
  return t === null || e !== t;
}
function iw(e, t) {
  const { boot: n } = e, r = _(null), o = _(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Qe(e.viewStateKey), s = aw({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Dt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      sw(e.mode, o.current) && (o.current = null, Hn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const lw = [];
function cw(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = _({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = x((g, v) => {
    r((w) => ({ ...w, [v]: { url: o.current[v], nodes: g } }));
  }, []), s = W(() => {
    const g = n.source;
    if (g && g.url === t.sourceUrl && g.nodes.length) return g.nodes;
    const v = n.translated;
    return v && v.url === t.translatedUrl && v.nodes.length ? v.nodes : lw;
  }, [n, t.sourceUrl, t.translatedUrl]), i = _({}), [l, c] = N(0), u = x((g, v) => {
    i.current[v] = { url: o.current[v], pdf: g }, c((w) => w + 1);
  }, []), [d, f] = N(null), p = x((g) => f(g), []), y = x(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const h = W(() => {
    const g = (v, w) => {
      const b = i.current[v];
      return b && b.url === w ? b.pdf : null;
    };
    return { source: g("source", t.sourceUrl), translated: g("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: y, zoomDocuments: h };
}
function uw() {
  const e = Ad(), { boot: t, panes: n, session: r } = e, o = Qv({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = rw(o), i = x((le, ze, ct = "跳转") => {
    a(ct), e.goToPage(le, ze);
  }, [a, e.goToPage]), l = x((le, ze, ct = "跳转") => {
    a(ct), e.jumpToAnchor({ block_id: le }, ze);
  }, [a, e.jumpToAnchor]), c = x((le) => i(le, void 0, "目录"), [i]), u = x((le) => l(le, void 0, "目录"), [l]), d = x((le) => i(le, void 0, "页码"), [i]), f = x((le, ze) => i(le, ze, "收藏"), [i]), p = Nb(e.viewStateKey), y = p.panel, h = p.setPanel, g = y !== null, v = Nv(), { reserveRight: w } = v, b = g || w > 0, S = qv(e, a), { finder: k, findTerm: P } = S, I = !!k && S.pinned, [$, A] = N(!1), D = $ && S.pinned, E = x(() => {
    h(null);
  }, []);
  xv(w, y, E);
  const { liveTranslationVisible: T, setLiveTranslationVisible: R, paneComposition: C, liveToggles: B, sourceViewOnly: q, visiblePdfMode: U } = Rv(
    e,
    g,
    Pv(e.shell.shellWidth, b || I || D)
  );
  iw(e, q);
  const te = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: re, toggleDocDark: ae } = pv();
  Fd({
    toggleDocDark: ae,
    mode: U,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: d,
    enabled: e.showHud
  });
  const { latestLivePage: de, jumpToLatestLivePage: ne, offerCompletion: be, setCompletionDismissedKey: ue, sourcePaneAction: fe } = Mv(e, {
    liveTranslationVisible: T,
    setLiveTranslationVisible: R,
    liveToggles: B,
    sourceViewOnly: q,
    visiblePdfMode: U
  }), me = x((le) => {
    const ze = Iv(le, e.liveTranslationAvailable);
    ze !== null && R(ze), e.setModeKeepingPage(le);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), Ne = x((le) => {
    h(le);
  }, []), [se] = N(Lb), z = x((le) => e.jumpToAnchor({ block_id: le }), [e.jumpToAnchor]), G = x((le) => l(le, void 0, "待改"), [l]), J = lv(e.sourceOnly ? "" : r.jobId, e.currentPage, G), [pe, ie] = N(null), ee = l, { bookmarks: we, onPdfOutline: Pe, onPdfDocument: Y, zoomItem: he, setZoomItem: Se, zoomBlock: j, closeZoom: oe, zoomDocuments: ce } = cw(e), { blockEdit: Re, editBlock: xe, revisedBlocks: Ce } = Ov(e, U, se), [Xe, Fe] = N(null), _e = x(() => Fe(null), []), Be = Cp({ documentId: r.documentId, jobId: r.jobId }), [De, nt] = N(!1), je = De ? null : r.translatedLayout, Ue = e.sessionFiles.translatedUrl, Ae = _(null), H = x(() => {
    var le;
    if (!Ue) return Promise.resolve(null);
    if (((le = Ae.current) == null ? void 0 : le.url) !== Ue) {
      const ze = Ps(Ue).catch((ct) => (console.warn("[reader] 译文 PDF 没读到：", ct), Ae.current = null, null));
      Ae.current = { url: Ue, promise: ze };
    }
    return Ae.current.promise;
  }, [Ue]), Z = W(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: De,
      setUsePdf: nt,
      layout: je,
      loadPdf: H
    }),
    [r.translatedLayout, De, je, H]
  ), {
    readerApi: L,
    contributionStore: F,
    contributions: V,
    pageLayers: K,
    compareVersion: Q,
    textMarks: ge,
    menuSections: yt,
    pointerTakenId: Kt
  } = _v(e, v, {
    translationVersions: Be,
    bookmarks: we,
    regionHover: se,
    assistantPanel: y,
    closeAssistant: E,
    visiblePdfMode: U,
    changeWorkspace: me,
    jumpToBlockIn: ee,
    zoomDocuments: ce,
    editBlock: Re.available && !Re.blockedReason ? xe : null,
    translatedPane: Z,
    panelHost: pe,
    goToPage: i
  }), po = !!Kt, [nl, rl] = N([]), ol = W(() => ({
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
    regionHover: se,
    jumpToBlock: z,
    revisedBlocks: Ce,
    onPdfOutline: Pe,
    onPdfDocument: Y,
    zoomBlock: j,
    textMarks: ge,
    pageLayers: K,
    editBlock: Re.available ? xe : void 0,
    blockEdit: Re,
    editShowsSource: U !== "compare",
    findTerm: k === "search" ? P : "",
    compareVersion: Q,
    translatedLayout: je,
    pointerTaken: po,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: q,
    download: e.download,
    goToPage: f,
    assistant: { select: Ne, close: E },
    docDark: re,
    toggleDocDark: ae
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
    se,
    z,
    Ce,
    Pe,
    Y,
    j,
    ge,
    K,
    Re,
    xe,
    U,
    k,
    P,
    Q,
    je,
    po,
    e.sourceOnly,
    q,
    e.download,
    f,
    Ne,
    E,
    re,
    ae
  ]), al = W(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), sl = [
    xs,
    `is-workspace-${te}`,
    g ? "is-assistant-open" : "",
    k ? "is-finder-open" : "",
    I ? "is-sidebar-pinned" : "",
    D ? "is-toc-docked" : "",
    C.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ m(Ih, { api: L, store: F, children: /* @__PURE__ */ m(Nm, { value: ol, hud: al, children: /* @__PURE__ */ M(
    "div",
    {
      className: sl,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": te,
      "data-pointer-taken": Kt || void 0,
      onContextMenu: (le) => {
        const ze = uv(le);
        if (!ze) return;
        const ct = [
          ...Xb(e.viewStateKey),
          ...ra(V, { target: le.target, clientX: le.clientX, clientY: le.clientY, page: ze.page })
        ];
        !ct.length && !yt.length || (le.preventDefault(), rl(ct), Fe(ze));
      },
      children: [
        /* @__PURE__ */ M("div", { className: "reader-workspace", children: [
          D ? /* @__PURE__ */ m(qa, { bookmarks: we, onJumpPage: c, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: A }) : null,
          /* @__PURE__ */ m(Sv, { state: S, bookmarkScope: e.viewStateKey, issues: J, journal: o, outline: we }),
          /* @__PURE__ */ M("div", { className: "reader-stage", children: [
            /* @__PURE__ */ m(
              yh,
              {
                mode: U,
                documentReady: !!r.jobId,
                sourceViewOnly: q,
                onModeChange: me,
                compareExtra: /* @__PURE__ */ m(xr, { place: "compare" }),
                liveTranslation: B.topBarPill ? {
                  visible: T,
                  state: e.liveTranslation,
                  onToggle: () => R((le) => !le),
                  latestPage: T ? de : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: ne
                } : null,
                completion: be ? {
                  onOpenCompare: () => {
                    ue(e.viewStateKey), me("compare");
                  }
                } : null,
                start: /* @__PURE__ */ m(qd, { onBeforeClose: r.prepareClose })
              }
            ),
            D ? null : /* @__PURE__ */ m(qa, { bookmarks: we, onJumpPage: c, onJumpBlock: u, pinned: $, onPinChange: A }),
            /* @__PURE__ */ m(Wb, { active: y }),
            /* @__PURE__ */ m(tv, { scope: e.viewStateKey, menuItemsAt: (le) => ra(V, le) }),
            /* @__PURE__ */ m(ih, { paneComposition: C, markdownSplit: g, assistantSplit: b, liveTranslation: e.liveTranslation, sourcePaneAction: fe }),
            /* @__PURE__ */ m(nb, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ m(
              Mb,
              {
                mode: U,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(Db, { open: k, onToggle: S.toggleSidebar, issueCount: J.issues.length }),
                leftSlot: /* @__PURE__ */ m(fv, { edit: Re }),
                toolsSlot: /* @__PURE__ */ m(xr, { place: "bottom" })
              }
            )
          ] }),
          /* @__PURE__ */ M(
            "aside",
            {
              className: "reader-dock",
              hidden: !b,
              "data-dock": g ? "panel" : w ? "extension" : void 0,
              style: !g && w ? { "--reader-dock-width": `${w}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ m(hy, { active: y }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: ie })
              ]
            }
          )
        ] }),
        g ? /* @__PURE__ */ m(eb, {}) : null,
        /* @__PURE__ */ m(
          kv,
          {
            session: r,
            zoomDocuments: ce,
            translatedLayout: je,
            zoomItem: he,
            setZoomItem: Se,
            closeZoom: oe,
            visiblePdfMode: U
          }
        ),
        /* @__PURE__ */ m(dv, { menu: Xe, onClose: _e, actions: nl, sections: yt }),
        /* @__PURE__ */ m(xh, { extensions: Xr }),
        /* @__PURE__ */ m(Ab, {}),
        /* @__PURE__ */ m(ow, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function Lw() {
  return /* @__PURE__ */ m(uw, {});
}
export {
  Lw as R,
  uw as a,
  xw as b,
  _w as c,
  $h as d,
  hi as e,
  To as f,
  Nw as g,
  Rw as h,
  Gh as l,
  Zh as m,
  Mw as r,
  Aw as s,
  Je as u
};
//# sourceMappingURL=ReaderApp-DeRpwT7A.js.map

var Zi = Object.defineProperty;
var mo = (e) => {
  throw TypeError(e);
};
var Qi = (e, t, n) => t in e ? Zi(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ho = (e, t, n) => Qi(e, typeof t != "symbol" ? t + "" : t, n), po = (e, t, n) => t.has(e) || mo("Cannot " + n);
var Ht = (e, t, n) => (po(e, t, "read from private field"), n ? n.call(e) : t.get(e)), go = (e, t, n) => t.has(e) ? mo("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), yo = (e, t, n, r) => (po(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as N, jsx as m, Fragment as be } from "react/jsx-runtime";
import { useState as x, useEffect as C, useMemo as K, useCallback as _, useRef as A, useLayoutEffect as Ae, memo as un, createContext as dn, useContext as bt, Fragment as zn, forwardRef as el, useImperativeHandle as Mr, useSyncExternalStore as Tt, Component as tl, Suspense as Ja, lazy as Ga, useId as Xa } from "react";
import { pdfjs as Mn, Page as nl, Document as rl } from "react-pdf";
import { getReaderAdapters as He, requireAdapter as Ft } from "./adapters.js";
import { resolveReaderDownloadName as ol, resolveReaderDownloadUrls as al, READER_PROGRESS_COPY as nt, trimString as xn, READER_DOWNLOAD_ACTIONS as sl, disabledReason as il } from "./runtime/state.js";
import { r as ll, b as cl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as rr, isFinishedJobStatus as rn } from "@retainpdf/domain/job";
import { n as Ya, d as ul, f as Un, k as bo, b as dl, c as fl, j as Oe, p as pt, g as ml, l as mt, i as hl } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as pl } from "@retainpdf/api/documents";
import { isReaderTransportError as gl, createReaderTransportError as yl } from "./contracts.js";
import { toast as or, Toaster as bl } from "sonner";
import { ChevronLeft as Za, PenLine as Nn, ZoomIn as vl, Check as xr, X as Ze, Copy as Qa, ChevronUp as wl, ChevronDown as An, History as Sl, LoaderCircle as kl, Pin as es, LogOut as Tl, FileText as ts, Columns2 as ns, Languages as rs, Radio as El, ArrowDownToLine as Pl, CheckCircle2 as Rl, NotebookPen as Nr, StickyNote as os, MessageSquareText as Il, Trash2 as as, Pencil as Ml, FileImage as xl, MessageCircle as ss, Scan as Nl, GitCompareArrows as Al, CodeXml as _l, Highlighter as Ll, Eraser as Cl, Undo2 as $l, BookText as Dl, ChevronRight as is, Minus as ls, Plus as cs, ArrowLeft as Ol, Play as zl, Activity as Fl, CircleHelp as Bl, Download as Hl, Bookmark as Ul, Star as us, Contrast as jl, Search as ds, PinOff as Wl } from "lucide-react";
import { Button as J, Textarea as fs, IconButton as yt, Input as Ar } from "@retainpdf/ui";
import { e as ms, m as Kl, a as hs, c as ql } from "./markdown-math-B8jhIfTG.js";
import { createPortal as ps } from "react-dom";
const Vl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Jl = "", Gl = Object.freeze({
  progress: "retainpdf-reader-progress"
}), _r = (e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, pw = (...e) => {
  var n;
  return (((n = He()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, gw = () => {
  var e, t;
  return ((t = (e = He()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, rt = () => Ft("defaultReaderDataPort"), vo = () => Ft("defaultReaderPageConfigPort"), wo = {
  get apiPrefix() {
    return rt().apiPrefix;
  },
  fetchProtected: (...e) => rt().fetchProtected(...e),
  loadMarkdownPayload: (e) => rt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => rt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => rt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => rt().loadJobPayload(e),
  loadReaderPayload: (e, t) => rt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => rt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return rt().liveTranslation;
  }
}, gs = {
  messageTargetOrigin: () => vo().messageTargetOrigin(),
  readerJobId: () => vo().readerJobId()
}, ys = () => {
  var e;
  return ((e = He()) == null ? void 0 : e.liveTranslation) ?? null;
}, Dt = () => {
  var t;
  const e = He();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Qe = () => {
  const e = He();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => Ft("fetchDocumentByJobId")(...n),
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
}, Xl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Yl = () => {
  var e, t;
  return ((t = (e = He()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Zl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Ql = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? ol(...e);
}, ec = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? al(...e);
}, tc = (...e) => Ft("downloadProtectedResource")(...e), nc = (...e) => Ft("failDownloadToast")(...e), yw = (e, t) => Ft("resolveMarkdownAssetUrl")(e, t), So = "/api/v1", bs = 2 * 1024 * 1024;
function vs(e) {
  const t = new Mn.PDFDataRangeTransport(e.length, null);
  return t.requestDataRange = (n, r) => {
    e.fetchRange(n, r).then(
      (o) => t.onDataRange(n, o),
      () => {
        t.abort();
      }
    );
  }, t;
}
let ko = !1;
function ws() {
  if (ko)
    return;
  const e = Dt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Mn.GlobalWorkerOptions.workerSrc = e, ko = !0);
}
const rc = 48 * 1024 * 1024;
function oc(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const ac = 2, Be = /* @__PURE__ */ new Map();
function ar(e, t) {
  Be.delete(e), Be.set(e, t);
}
function To(e) {
  if (Be.size < ac) return;
  const t = Be.keys().next().value;
  t && Be.delete(t);
}
async function sc(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Lr(e, t = Dt().fetchProtected, n = {}) {
  var u, d, f, h, g, p, y, v, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Be.has(r)) {
    const b = Be.get(r);
    return ar(r, b), b;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (g = (h = n.signal) == null ? void 0 : h.removeEventListener) == null || g.call(h, "abort", a);
  }
  if (!s.ok) {
    const b = new Error(`读取 PDF 失败 (${s.status})`);
    b.status = s.status;
    const S = await sc(s);
    throw S && (b.reason = S), b;
  }
  const i = ic(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return To(), Be.set(r, b), b;
  }
  (y = (p = n.signal) == null ? void 0 : p.addEventListener) == null || y.call(p, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (v = n.signal) == null ? void 0 : v.removeEventListener) == null || w.call(v, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Be.has(r) ? ar(r, c) : (To(), Be.set(r, c)), c;
}
function ic(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < rc ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const lc = { file: null, loading: !1, error: "" }, cc = { file: null, loading: !0, error: "" };
function uc(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = x(null);
  if (C(() => {
    if (t || !n) return;
    const s = Be.get(n);
    if (s) {
      ar(n, s);
      return;
    }
    const i = new AbortController();
    return Lr(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return lc;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Be.get(n);
  return a ? { file: a, loading: !1, error: "" } : cc;
}
async function Ss(e, t) {
  ws();
  const n = await Lr(_r(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Dt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: bs,
    disableAutoFetch: !0
  };
  return await ("ranged" in n ? Mn.getDocument({ ...o, range: vs(n.ranged) }) : Mn.getDocument({ ...o, data: n.data })).promise;
}
function dc() {
  const e = () => {
    var r;
    return ll(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = x(e);
  return C(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), a = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...h) {
          const g = f.apply(this, h);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), g;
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
function fc() {
  const e = dc(), t = K(() => Zl(gs), [e]), n = K(() => Yl(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function mc(e) {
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
  }), f = l.documentId === t ? l.jobId : "", h = u.documentId === t ? u.jobId : "", g = n || f, [p, y] = x({
    jobId: "",
    documentId: ""
  }), v = p.jobId === g ? p.documentId : "", w = t || v, b = !!t && !g, [S, k] = x(null), P = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, M = b || !!P, R = _((O) => {
    const T = `${O.documentId || ""}`.trim();
    if (!T || a.current && a.current !== T) return;
    if (!a.current && s.current)
      y({
        jobId: s.current,
        documentId: T
      });
    else if (!a.current)
      return;
    const E = `${O.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: T,
      revision: E,
      sessionIdentity: o.current
    }), i();
  }, []);
  C(() => {
    k((O) => O && O.sessionIdentity !== r ? null : O);
  }, [r]);
  const D = _((O) => {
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
        y((T) => T.jobId === O.jobId && T.documentId === O.documentId ? T : { jobId: O.jobId, documentId: O.documentId });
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
    rejectedDocumentJobId: h,
    sessionJobId: g,
    resolvedJobDocument: p,
    setResolvedJobDocument: y,
    jobDocumentId: v,
    documentId: w,
    sourceOnly: b,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: P,
    sourceViewOnly: M,
    refreshCommittedDocument: R,
    applyIdentityEvent: D
  };
}
function Eo(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function hc(e) {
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
function Po(e, t) {
  return _r(rr(e, t));
}
function pc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function gc(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !pc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function sr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Gl.progress,
        stage: n,
        percent: e,
        text: t
      },
      gs.messageTargetOrigin()
    );
  } catch {
  }
}
function _n(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), sr({ percent: t, text: n, stage: r });
}
function yc(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = x(null), [c, u] = x(null), [d, f] = x(""), [h, g] = x(0), p = d === n ? i : null, y = d === n ? c : null, v = Eo(p), w = rn(v), b = _(() => {
    g((D) => D + 1);
  }, []), S = _((D) => {
    l(D.jobPayload), u(D.manifestPayload), f(D.sessionIdentity);
  }, []), k = _((D) => {
    l(null), u(null), f(D);
  }, []), P = A(""), M = A(""), R = _(async () => {
    const D = o.current;
    if (!D || P.current === D) return;
    const O = Qe().loadJobPayload;
    if (typeof O != "function") return;
    const T = a.current.value;
    P.current = D;
    try {
      const E = await O(D);
      if (s.current || a.current.value !== T || o.current !== D || !E || typeof E != "object")
        return;
      const I = Eo(E);
      l(E), f(r.current), !rn(I) && M.current === D && (M.current = ""), I === "succeeded" && M.current !== D && (M.current = D, g(($) => $ + 1));
    } catch {
    } finally {
      P.current === D && (P.current = "");
    }
  }, []);
  return C(() => {
    M.current = "";
  }, [n]), C(() => {
    if (!t || w || !p) return;
    const D = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(D);
  }, [w, R, p, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: p,
    scopedManifestPayload: y,
    jobStatus: v,
    jobTerminal: w,
    jobRefreshRevision: h,
    refreshJobArtifacts: b,
    refreshJobStatus: R,
    publishPayload: S,
    clearPayload: k
  };
}
function ir(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function bc(e, t) {
  e(t), ir(t);
}
function vc(e) {
  const [t, n] = x(e ? "source" : "compare"), r = _((a) => {
    e && a !== "source" || (n(a), ir(a));
  }, [e]), o = _((a) => {
    bc(n, a);
  }, []);
  return C(() => (e && document.documentElement.classList.add("reader-source-only"), ir(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ro(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function wc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ro(n.active_job_id),
    activeVersionId: Ro(n.active_version_id)
  };
}
function Sc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function kc(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Tc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Ec = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Pc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Ec.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Rc(e) {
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
async function lr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  _n(s, r, n, "download");
  const i = await Lr(t, Dt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (_n(s, o, n, "download"), i);
}
async function Ic(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  _n(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    lr({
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
    lr({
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
function Mc(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function xc({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = pl,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Mc(o.href, t, a)), !0);
}
const Se = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Cr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Se(t[0]), Se(t[1]), Se(t[2])];
};
function Ut([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function ks(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Se(t.index));
  if (n < 0 || !(Se(t.width) > 0) || !(Se(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Se) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Cr(l.fill) }] : [];
  }), o = Io(t.blocks), a = jn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: jn([l.cover])[0] ?? null, rules: jn(l.rules), blocks: Io(l.blocks) }] : [];
  });
  return { index: n, width: Se(t.width), height: Se(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function jn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Se) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Cr(n.fill) }] : [];
  });
}
function Io(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Se(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Se(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Se(c.w),
          h: Se(c.h),
          d: Se(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Se(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Se(s.x), baseline: Se(s.baseline), width: Se(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Cr(n.color), lines: o }];
  });
}
function Nc(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = ks(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Ac(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Se(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Nc(a, o);
}
const _c = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Lc = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Cc(e) {
  const t = `${e || ""}`.trim();
  return _c.has(t) ? t : "not_kept";
}
const Mo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, $c = (e) => `RPR ${e}`;
async function cr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Mo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Cc(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const v of Array.isArray(a.pages) ? a.pages : []) {
    const w = v, b = Math.floor(Se(w.index));
    b >= 0 && l.set(b + 1, `${w.url || `${r}/pages/${b}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((v) => {
    const w = v;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: $c(`${w.family}`), weight: Se(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((v) => `${v}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((v) => Math.floor(Se(v))) : [], h = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(v) {
      const w = f.indexOf(v - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, g = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), y = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: h,
    loadPage(v) {
      const w = l.get(v);
      if (!w) return Promise.resolve(null);
      let b = g.get(v);
      return b || (b = n(w).then(async (S) => S.ok ? ks(Mo(await S.json())) : null).catch(() => null), g.set(v, b)), b;
    },
    loadMath(v) {
      let w = p.get(v);
      return w || (w = n(`${r}/${v.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), p.set(v, w)), w;
    },
    async loadFont(v) {
      const w = await n(v.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: y };
}
function Dc(e, t = fetch) {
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
function Ts(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const xo = /* @__PURE__ */ new Set();
async function Oc(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (xo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), xo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Es(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Oc(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function zc() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Fc = 5e3, Bc = 360;
function Ps() {
  try {
    const e = wo.fetchProtected;
    return {
      apiPrefix: wo.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? _r(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Hc(e, t) {
  const [n, r] = x({ status: "idle" }), [o, a] = x(0), s = A(zc()).current, i = A(Ps()).current;
  C(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const g = await Ac(s);
        d = g ? Dc(g) : null;
      } else {
        const g = await cr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!g.source) {
          if (u) {
            const p = Lc.has(g.reason || "");
            r((y) => y.status === "generating" || p ? { status: "generating" } : { status: "unavailable", reason: g.reason || "not_kept", generate: g.generate });
          }
          return;
        }
        d = g.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, h = await Es(f.fonts, (g) => f.loadFont(g));
      if (u) {
        if (!h) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Ts(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const l = n.status === "unavailable" ? n.generate : null, c = _(() => {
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
  return C(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Bc) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      cr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((h) => h + 1));
      }).catch(() => {
      });
    }, Fc);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const Uc = 3e3, jc = ["erase", "tables"];
function Wc(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Kc(e) {
  return !!(e && e.fonts.length && jc.every((t) => e.features.has(t)));
}
async function qc(e, { signal: t, waitMs: n = Uc } = {}) {
  const r = Ps();
  if (!e || !r || Wc()) return null;
  const o = (async () => {
    const l = (await cr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Kc(l) || t != null && t.aborted ? null : await Es(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: Ts(l.fonts) } : null;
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
const gn = {
  regions: null,
  metadata: null
};
function Vc(e) {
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
    switchSessionMode: h,
    jobRefreshRevision: g,
    sessionEpochRef: p,
    closingRef: y,
    activeLoadAbortRef: v
  } = e, [w, b] = x(""), [S, k] = x(""), [P, M] = x(null), [R, D] = x(null), [O, T] = x(null), [E, I] = x(!1), [$, F] = x(""), [q, V] = x([]), [re, ie] = x(!1), [ne, he] = x(() => ({
    source: null,
    translated: null
  })), [se, ye] = x(
    gn
  ), [ce, de] = x({
    loading: !0,
    percent: 4,
    text: nt.boot,
    stage: "progress",
    failed: !1
  });
  return C(() => {
    const ge = new AbortController(), Pe = p.current.value, fe = Rc({
      sessionEpochRef: p,
      closingRef: y,
      abort: ge,
      sessionEpoch: Pe
    });
    v.current = ge;
    const z = Qe();
    if (y.current)
      return ge.abort(), () => {
        v.current === ge && (v.current = null);
      };
    let X = !1;
    function G(Y, me) {
      fe.markFailed(), ie(!0), de({
        loading: !1,
        percent: 100,
        text: Y,
        stage: "failed",
        failed: !0
      }), sr({ percent: 100, text: me, stage: "failed" });
    }
    function ue() {
      I(!0), X || ie(!0), de({
        loading: !1,
        percent: 100,
        text: nt.ready,
        stage: "ready",
        failed: !1
      }), sr({ percent: 100, text: nt.ready, stage: "ready" });
    }
    function ae() {
      return c != null && c.documentId ? Po(
        c.documentId,
        c.revision
      ) : Vl() ? Jl : z.resolveResourceUrl(rr(r));
    }
    async function ee() {
      var oe;
      let Y = { activeJobId: "", activeVersionId: "" };
      try {
        const le = await ((oe = z.fetchDocument) == null ? void 0 : oe.call(z, r));
        le && (Y = wc(le));
      } catch {
      }
      const me = Sc({
        link: Y,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (me.kind === "follow-active-job") {
        if (fe.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: me.jobId
        }), me.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: me.activeVersionId,
          sessionIdentity: l
        }), h("source")) : h("compare");
        return;
      }
      if (me.kind === "open-committed-source") {
        if (fe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: me.revision,
          sessionIdentity: l
        }), h("source");
        return;
      }
      const ve = ae();
      if (fe.isInactive()) return;
      b(ve), k(""), F(""), f(l);
      const U = await lr({
        url: ve,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: fe,
        setBoot: de
      });
      if (!fe.isInactive()) {
        if (!U) {
          G("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(U), ue();
      }
    }
    async function we() {
      var Q;
      const Y = !c, me = !!(Y && z.loadSessionSnapshot && z.loadReaderOptionalArtifacts), ve = me ? z.loadReaderOptionalArtifacts(t) : null, U = await ((Q = z.loadSessionSnapshot) == null ? void 0 : Q.call(z, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: Y && !me
      })), oe = U ? {
        jobPayload: U.sourcePayload,
        manifestPayload: U.manifestPayload,
        readerMetadata: U.readerMetadata,
        regionsPayload: U.regions,
        readerErrors: U.readerErrors
      } : await z.loadReaderPayload(t, {
        includeOptionalArtifacts: Y
      });
      if (fe.isInactive()) return;
      let le = null;
      if (n && !r)
        if (U && U.linkedDocument !== void 0)
          le = U.linkedDocument;
        else {
          try {
            le = await z.fetchDocumentByJobId(So, t);
          } catch {
          }
          if (fe.isInactive()) return;
        }
      const Ie = hc(oe.jobPayload) || `${(le == null ? void 0 : le.document_id) || ""}`.trim();
      Ie && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ie
      });
      const Me = kc({
        payloadDocumentId: Ie,
        linkedActiveJobId: `${(le == null ? void 0 : le.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(le == null ? void 0 : le.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Me.kind === "restore-committed-source") {
        if (fe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Me.documentId,
          revision: Me.revision,
          sessionIdentity: l
        }), h("source");
        return;
      }
      const _e = z.resolveReaderSourcePdf(oe.manifestPayload), Ve = z.resolveReaderTranslatedPdfUrl(oe.jobPayload, oe.manifestPayload), ze = typeof _e == "string" ? _e : z.resolveReaderArtifactUrl(_e), Le = r || Ie, $e = c != null && c.documentId ? Po(
        c.documentId,
        c.revision
      ) : ze || (Le ? z.resolveResourceUrl(rr(Le)) : ""), De = c ? "" : Ve || "";
      b($e || ""), k(De), F(gc(oe.jobPayload, t)), d({
        jobPayload: oe.jobPayload || null,
        manifestPayload: oe.manifestPayload || null,
        sessionIdentity: l
      });
      let Ue = null;
      const et = () => (Ue = De ? qc(t, { signal: fe.signal }) : Promise.resolve(null), Ic({
        sourceFinal: $e || "",
        translatedFinal: Ue.then((L) => L ? "" : De),
        fence: fe,
        setBoot: de
      })), tt = !!($e || De), je = ve && tt ? et() : null;
      je == null || je.catch(() => {
      });
      const B = (L) => {
        fe.isInactive() || (V(c ? [] : Ya(L.regionsPayload)), he(c ? { source: null, translated: null } : ul(L.readerMetadata)), ye(c ? gn : L.readerErrors ?? gn), ie(!0));
      };
      if (ve ? (X = !0, ve.then(B)) : B(oe), !tt) {
        G(nt.failed, nt.failed);
        return;
      }
      const Z = await (je ?? et());
      if (Z.status !== "inactive") {
        if (Z.status === "incomplete") {
          G("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Z.sourceBytes), D(Z.translatedBytes), T(await Ue ?? null), ue();
      }
    }
    async function Re() {
      I(!1), M(null), D(null), T(null), V([]), ie(!1), he({ source: null, translated: null }), ye(gn), _n(de, 8, nt.metadata, "metadata");
      try {
        if (s) {
          await ee();
          return;
        }
        if (!t) {
          G(nt.failed, nt.failed);
          return;
        }
        await we();
      } catch (Y) {
        if (fe.isClosedOrStale() || (Y == null ? void 0 : Y.name) === "AbortError") return;
        fe.markFailed();
        const me = Number(Y == null ? void 0 : Y.status), ve = `${(Y == null ? void 0 : Y.reason) || ""}`, U = Pc({ status: me, reason: ve, sessionJobId: t });
        if (U && (await xc({
          apiPrefix: So,
          documentId: U,
          expiredJobId: t
        }) || fe.isClosedOrStale()))
          return;
        if (Tc({
          status: me,
          reason: ve,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), h("source");
          return;
        }
        const oe = Y instanceof Error ? Y.message : nt.failed;
        G(oe, oe);
      }
    }
    return Re(), () => {
      ge.abort(), v.current === ge && (v.current = null);
    };
  }, [t, r, o, a, s, i, c, g, n, l, u, d, f, h]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: P,
    translatedFile: R,
    translatedLayout: O,
    assetsReady: E,
    title: $,
    regions: q,
    regionsSettled: re,
    readerMetadata: ne,
    readerErrors: se,
    boot: ce
  };
}
function Jc() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = fc(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), l = A(""), c = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = mc({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: h,
    documentId: g,
    sourceOnly: p,
    sourceViewOnly: y
  } = f, { mode: v, setMode: w, switchSessionMode: b } = vc(y);
  u.current = () => {
    b("source");
  }, i.current = a, l.current = g, c.current = h;
  const S = yc({
    sessionJobId: h,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: P,
    jobStatus: M,
    jobTerminal: R,
    jobRefreshRevision: D,
    refreshJobArtifacts: O,
    refreshJobStatus: T
  } = S, E = Vc({
    sessionJobId: h,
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
    switchSessionMode: b,
    jobRefreshRevision: D,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), I = _(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), $ = K(
    () => ({
      fetchProtected: Qe().fetchProtected,
      jobId: h,
      jobPayload: k,
      manifestPayload: P,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: y
    }),
    [h, k, P, E.sourceUrl, E.translatedUrl, y]
  );
  return {
    jobId: h,
    jobStatus: M,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: g,
    sessionIdentity: a,
    sourceOnly: p,
    mode: v,
    setMode: w,
    sourceUrl: E.sourceUrl,
    translatedUrl: E.translatedUrl,
    sourceFile: E.sourceFile,
    translatedFile: E.translatedFile,
    translatedLayout: E.translatedLayout,
    assetsReady: E.assetsReady,
    boot: E.boot,
    title: E.title,
    regions: E.regions,
    regionsSettled: E.regionsSettled,
    readerMetadata: E.readerMetadata,
    readerErrors: E.readerErrors,
    download: $,
    refreshJobArtifacts: O,
    refreshJobStatus: T,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: I
  };
}
const Gc = 160, Xc = 8, Yc = 0;
function Zc() {
  const e = A(null), [t, n] = x(null), [r, o] = x(Yc), a = _((s) => {
    e.current = s, n(s);
  }, []);
  return C(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < Gc || o((u) => Math.abs(u - c) < Xc ? u : c);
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
function Qc(e) {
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
const Wn = { source: 0, translated: 0 };
function eu(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = A(c);
  u.current = c;
  const [d, f] = x(() => ({
    identity: c,
    pages: Wn
  })), [h, g] = x(() => ({ identity: c, tick: 0 })), p = d.identity === c ? d.pages : Wn, y = h.identity === c ? h.tick : 0, v = Qc({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = v, b = _((T, E) => {
    u.current === c && f((I) => {
      const $ = I.identity === c ? I.pages : Wn;
      return $[E] === T && I.identity === c ? I : {
        identity: c,
        pages: { ...$, [E]: T }
      };
    });
  }, [c]), S = A(null), k = _(() => {
    S.current && clearTimeout(S.current);
    const T = c;
    S.current = setTimeout(() => {
      S.current = null, u.current === T && g((E) => ({
        identity: T,
        tick: E.identity === T ? E.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  C(() => (S.current && (clearTimeout(S.current), S.current = null), f((T) => T.identity === c && T.pages.source === 0 && T.pages.translated === 0 ? T : { identity: c, pages: { source: 0, translated: 0 } }), g((T) => T.identity === c && T.tick === 0 ? T : { identity: c, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [c]);
  const P = K(
    () => Math.max(p.source, p.translated),
    [p]
  ), M = w === "translated" ? p.translated : p.source || p.translated, R = t == null ? void 0 : t.userZoom, D = t == null ? void 0 : t.shellWidth, O = `${c}-${y}-${R}-${n}-${p.source}-${p.translated}-${D}`;
  return {
    ...v,
    numPagesByPane: p,
    hudNumPages: P,
    primaryNumPages: M,
    metricsTick: y,
    onNumPages: b,
    onMetrics: k,
    rowSyncRevision: O
  };
}
const Ee = "data-reader-page", Te = "data-reader-pane", $r = "data-natural-height", Rs = "reader-react-root", Is = "reader-react-grid", Ms = "reader-react-scroll-shell", fn = "reader-react-pdf-pane", xs = "reader-react-pdf-page", Ln = "reader-react-pdf-page-placeholder", Dr = "reader-react-pdf-page-slot";
function Cn(e, t) {
  const n = e != null ? `[${Ee}="${e}"]` : `[${Ee}]`;
  return t ? `${n}[${Te}="${t}"]` : n;
}
function Or() {
  return `.${Dr}[${Ee}]`;
}
function $n(e) {
  return Number(e.getAttribute(Ee));
}
const Ns = 0.25, Dn = 1, tu = 0.05, mn = 0.5, nu = 16, ru = 8, As = nu + ru, ou = 720;
function _t() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function _s(e) {
  return Number.isFinite(e) && e < ou;
}
function Nt(e, t = Number.POSITIVE_INFINITY) {
  return _s(t) && (e === "source" || e === "translated") ? Dn : mn;
}
function st(e) {
  return Number.isFinite(e) ? Math.min(Dn, Math.max(Ns, e)) : mn;
}
function on(e, t) {
  const n = st(Number(e) + t * tu);
  return Math.round(n * 100) / 100;
}
function au(e) {
  return Math.round(st(e) * 100);
}
function Ls(e) {
  const n = (Number(e) || 0) - As;
  return Math.max(160, Math.floor(n));
}
function su(e, t = mn) {
  const n = st(t);
  return Ls((Number(e) || 0) * n);
}
function iu(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Te}]`)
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
const lu = 8;
function cu(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < lu ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Cs = 200, uu = [
  "markdown"
], du = uu;
function $s(e) {
  return du.includes(e);
}
const fu = "retainpdf:reader:view:v1:", No = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), mu = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Ds() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ur(e) {
  return `${e || ""}`.trim();
}
function hu({
  documentId: e,
  jobId: t
}) {
  const n = ur(e);
  if (n) return `document:${n}`;
  const r = ur(t);
  return r ? `job:${r}` : "";
}
function Os(e) {
  const t = ur(e);
  return t ? `${fu}${t}` : "";
}
function pu(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function gu(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!No.has(t) || !No.has(n) || t === n))
    return { left: t, right: n };
}
function yu(e) {
  return e === null ? null : $s(e) ? e : void 0;
}
function bu(e) {
  return mu.has(e) ? e : void 0;
}
function zs(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = pu(t.anchor), r = Number(t.zoom), o = bu(t.mode), a = gu(t.splitLayout), s = yu(t.assistantPanel);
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
function Ye(e, t = Ds()) {
  const n = Os(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? zs(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Fn(e, t, n = Ds()) {
  const r = Os(e);
  if (!r || !n) return null;
  const o = Ye(e, n), a = zs({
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
function vu(e, t, n = "") {
  var f;
  const [r, o] = x(() => {
    var h;
    return ((h = Ye(n)) == null ? void 0 : h.zoom) ?? Nt(e, _t());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), l = A(((f = Ye(n)) == null ? void 0 : f.zoom) !== void 0);
  C(() => {
    var p;
    if (s.current === n) return;
    s.current = n;
    const h = (p = Ye(n)) == null ? void 0 : p.zoom;
    l.current = h !== void 0;
    const g = h ?? Nt(e, _t());
    i.current = 1, a.current = g, o(g);
  }, [e, n]), C(() => {
    if (l.current) return;
    const h = Nt(e, _t()), g = a.current;
    Math.abs(h - g) < 5e-4 || (i.current = 1, a.current = h, o(h));
  }, [e]);
  const c = _((h, g) => {
    const p = st(h), y = a.current;
    Math.abs(p - y) < 5e-4 || (i.current = (g == null ? void 0 : g.keepScroll) === !1 ? 1 : p / (y || 1), a.current = p, l.current = !0, Fn(s.current, { zoom: p }), o(p));
  }, []), u = _((h) => {
    c(on(a.current, h));
  }, [c]), d = _((h) => {
    c(Nt(h));
  }, [c]);
  return Ae(() => {
    const h = i.current;
    Math.abs(h - 1) < 1e-3 || (i.current = 1, iu(t == null ? void 0 : t.current, h));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
const wu = 160, Su = 3e-3, Ao = 50, ku = 16, Tu = 800;
function Eu(e, t = 0) {
  const n = t === 1 ? ku : t === 2 ? Tu : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ao, Math.min(Ao, r));
  return Math.exp(-o * Su);
}
function Pu(e, t, n = 0) {
  return st(e * Eu(t, n));
}
function Ru(e) {
  return Math.round(st(e) * 100) / 100;
}
function Iu(e, t, n) {
  const r = st(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return st(t) / r;
  const a = (o + As) / r;
  return Ls(a * st(t)) / o;
}
function Mu(e) {
  return Array.from(e.querySelectorAll(Or()));
}
function xu(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Nu(e, t, n) {
  let r = null;
  for (const s of Mu(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = xu(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Ee) || "",
    pane: o.getAttribute(Te) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Au(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Fs(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Or()}[${Ee}="${t.page}"][${Te}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Au(n, e).scrollLeft += a);
}
function _u(e, t, n, r) {
  const o = e.querySelector(`.${Is}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function jt(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Lu = 600, Cu = 1e3;
function $u(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Fs(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), Cu);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function Du(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const a = A(null), s = A(null), i = A(null);
  C(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Ru(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        jt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, jt(f.grid));
      }, Lu), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var h, g;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (h = i.current) == null || h.call(i), i.current = null;
        const p = s.current;
        p && (p.fallback && clearTimeout(p.fallback), s.current = null, jt(p.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Nu(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Pu(d.target, u.deltaY, u.deltaMode);
      const f = Iu(d.start, d.target, ((g = d.anchor) == null ? void 0 : g.pageWidth) ?? 0);
      d.grid = _u(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, wu);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), jt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ae(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), jt(l.grid), !(!e || !l.anchor) && (Fs(e, l.anchor), (c = i.current) == null || c.call(i), i.current = $u(e, l.anchor)));
  }, [t, e]);
}
function Ou(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: _((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const zr = 56;
function Bs(e, t = zr) {
  return e.getBoundingClientRect().top + t;
}
function Hs(e, t) {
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
  const o = $n(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Qt(e, t, n = zr) {
  if (!e)
    return null;
  const r = Cn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Bs(e, n), i = Hs(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Ot(e, t, n = "auto", r, o = zr) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Cn(a, r))), i || (i = e.querySelector(Cn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function zu(e, t, n = "smooth", r) {
  return Ot(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function dr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], l = () => {
    var u;
    if (a) return;
    Ot(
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
function Fu(e, t, n) {
  return dr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function On(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function We(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Bu(e, t, n = !0, r = "", o) {
  const [a, s] = x(1);
  return C(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = Cn(void 0, o), f = () => {
      if (l) return;
      const p = Array.from(i.querySelectorAll(d));
      if (!p.length)
        return;
      const y = Bs(i), v = Hs(p, y);
      v && s(v.page);
    }, h = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, g = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(g, 120);
        return;
      }
      f(), i.addEventListener("scroll", h, { passive: !0 });
    };
    return g(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", h);
    };
  }, [e, t, n, r, o]), a;
}
const Hu = `canvas, .react-pdf__Page, .${xs}, .${Ln}`, _o = /* @__PURE__ */ new WeakMap();
function Uu(e) {
  const t = Number(e.getAttribute($r));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = _o.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Hu), _o.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function ju(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Wu(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Or()).forEach((r) => {
    const o = $n(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Uu(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Ku(e, t, n = "", r) {
  const [o, a] = x(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
  return i.current = r, Ae(() => {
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
      const S = Wu(b);
      ju(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, h = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    h();
    const g = window.setTimeout(h, 100), p = window.setTimeout(() => {
      u = !0, h();
    }, 300), y = window.setTimeout(h, 700), v = e.current;
    let w = null;
    return v && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => h()), w.observe(v)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(g), window.clearTimeout(p), window.clearTimeout(y), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const qu = [0, 48, 140, 320, 560], Vu = 700, Ju = [80, 200, 400], Gu = 500, Xu = 50, Yu = /* @__PURE__ */ new Set([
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
]), Zu = 180, Lo = [0, 48, 140, 320, 700, 1200];
function Qu(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((E = Ye(a)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), h = A(null), g = A(null), p = A(a), y = A(""), v = A(n);
  v.current = n;
  const w = _(() => {
    var I;
    (I = d.current) == null || I.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = _(() => {
    !c.current && l.current == null || (w(), h.current != null && (clearTimeout(h.current), h.current = null), l.current = null, c.current = !1);
  }, [w]), S = _((I = !1) => {
    g.current != null && (clearTimeout(g.current), g.current = null);
    const $ = () => {
      g.current = null, Fn(p.current, {
        anchor: We(i.current)
      });
    };
    I ? $() : g.current = setTimeout($, Zu);
  }, []), k = _((I) => {
    i.current = We(I), l.current = null, h.current != null && clearTimeout(h.current), h.current = setTimeout(() => {
      h.current = null, c.current = !1;
    }, Xu);
  }, []);
  C(() => {
    if (!o)
      return;
    let I = !1, $ = null, F = null, q = null;
    const V = () => {
      if (I) return;
      const re = e.current;
      if (!re) {
        q = setTimeout(V, 50);
        return;
      }
      $ = re, F = () => {
        if (c.current)
          return;
        const ie = Qt($, v.current);
        ie && (i.current = ie, S());
      }, $.addEventListener("scroll", F, { passive: !0 }), c.current || F();
    };
    return V(), () => {
      I = !0, q != null && clearTimeout(q), $ && F && $.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, S]), C(() => {
    if (!o) return;
    const I = e.current;
    if (!I) return;
    const $ = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || Yu.has(F.key) && b();
    };
    return I.addEventListener("wheel", b, { passive: !0 }), I.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", $), () => {
      I.removeEventListener("wheel", b), I.removeEventListener("touchmove", b), window.removeEventListener("keydown", $);
    };
  }, [o, e, b]), Ae(() => {
    var $;
    if (p.current === a) return;
    S(!0), w(), h.current != null && (clearTimeout(h.current), h.current = null), p.current = a, y.current = "";
    const I = ($ = Ye(a)) == null ? void 0 : $.anchor;
    i.current = I ? We(I) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, w]), C(() => {
    var $;
    if (!o || !s || !a || y.current === a) return;
    y.current = a;
    const I = We(
      (($ = Ye(a)) == null ? void 0 : $.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = I, l.current = I, c.current = !0, w(), d.current = dr(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: v.current,
        delaysMs: Lo,
        onDone: () => k(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(I);
    }, Math.max(...Lo) + 160), () => w();
  }, [o, s, a, e, k, w]), C(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, w();
      return;
    }
    const I = l.current ? We(l.current) : We(i.current);
    return c.current = !0, l.current = I, i.current = I, w(), d.current = dr(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: qu,
        onDone: () => k(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(I);
    }, Vu), () => {
      w();
    };
  }, [r, o, n, e, k, w]), C(() => () => {
    w(), h.current != null && (clearTimeout(h.current), h.current = null), S(!0);
  }, [w, S]);
  const P = _(() => {
    const I = Qt(
      e.current,
      v.current
    );
    return We(I || i.current);
  }, [e]), M = _(() => {
    c.current = !0;
    const I = Qt(
      e.current,
      v.current
    ), $ = We(I ?? i.current);
    return i.current = $, l.current = $, S(), $;
  }, [e, S]), R = _((I, $, F) => {
    const q = F || v.current, V = On(I, $ || 1), re = { page: V, fraction: 0 };
    i.current = re, c.current = !0, l.current = re, S(), w(), zu(e.current, V, "smooth", q), d.current = Fu(
      () => e.current,
      V,
      {
        behavior: "auto",
        pane: q,
        delaysMs: Ju,
        onDone: () => k(re)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(re);
    }, Gu);
  }, [e, k, w, S]), D = _(() => We(i.current), []), O = _(() => c.current, []), T = _(() => {
    if (!c.current || !l.current)
      return;
    const I = We(l.current);
    Ot(
      e.current,
      I,
      "auto",
      v.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: M,
    goToPage: R,
    getAnchor: D,
    isRestoring: O,
    repinIfRestoring: T
  };
}
function ed(e, t) {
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
function Us(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const td = [0, 80, 200, 400, 800], nd = 120, rd = 400;
function od(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const h = A(i);
  h.current = i;
  const g = A(n);
  g.current = n, C(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const p = Xl(), y = ed(p, f.current);
    if (y == null && (p != null && p.blockId) && !u) return;
    const v = Us(p, y, { jobId: l, documentId: c });
    if (t.current === v)
      return;
    if (y == null) {
      t.current = v, (S = g.current) == null || S.call(g);
      return;
    }
    t.current = v, p && ((k = h.current) == null || k.call(h, p, y));
    const w = [];
    let b = 0;
    for (const P of td)
      b = Math.max(b, P), w.push(
        setTimeout(() => {
          d.current(y);
        }, P)
      );
    return w.push(
      setTimeout(() => {
        var P;
        (P = g.current) == null || P.call(g);
      }, b + nd)
    ), () => {
      for (const P of w) clearTimeout(P);
    };
  }, [r, o, l, c, t, u]);
}
function ad(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function sd(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = rd,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = A(a);
  u.current = a;
  const d = A(c);
  d.current = c;
  const f = A(0);
  C(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const h = setTimeout(() => {
      var v;
      const g = ((v = globalThis.location) == null ? void 0 : v.search) || "", p = cl(g, o, u.current);
      if (f.current = o, p === null) return;
      const y = `${new URLSearchParams(p).get("block_id") || ""}`.trim();
      t.current = Us(
        { blockId: y },
        o,
        { jobId: i, documentId: l }
      ), (d.current || ad)(p);
    }, s);
    return () => clearTimeout(h);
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
function id(e) {
  const t = A(""), [n, r] = x(!1), o = _(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  od(a, t, o), sd(e, t, n);
}
const Wt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function ld(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Co(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function js(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Co(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Co(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function cd(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = js(r, t, n);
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
function ud(e) {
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
function dd(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function fd(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function md(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function hd(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const $o = [250, 500, 1e3, 2e3, 4e3], Kn = [80, 160, 320, 640, 1e3, 1500], Do = [250, 500, 1e3, 2e3, 4e3, 5e3];
function fr(e, t) {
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
function Fr(e) {
  return gl(e) ? `${e.code || ""}`.trim() : "";
}
function yn(e, t) {
  const n = Fr(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function pd(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (js(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = yl(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = Fr(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = Kn[Math.min(s, Kn.length - 1)];
    if (await fr(i, r), s >= Kn.length + 2) throw a;
  }
}
function gd({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = x(Wt), s = A(o), i = A("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = rn(c) ? c : "";
  return C(() => {
    if (!n || !l) {
      i.current = "", s.current = Wt, a(Wt);
      return;
    }
    const d = r === void 0 ? ys() : r, f = i.current === l;
    if (i.current = l, !d) {
      const b = {
        ...f ? s.current : Wt,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = b, a(b);
      return;
    }
    const h = new AbortController();
    let g = !1;
    const p = {
      ...f ? s.current : Wt,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = p, a(p);
    const y = (b) => {
      h.signal.aborted || a((S) => {
        const k = b(S);
        return s.current = k, k;
      });
    }, v = async () => {
      let b = 0;
      for (; !h.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: h.signal });
          g = !0, y((k) => ({
            ...k,
            layoutByPage: ld(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = Fr(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            y((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: yn(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            y((M) => ({
              ...M,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          y((M) => ({
            ...M,
            connection: "connecting",
            jobStatus: c,
            error: yn(S, "正在等待 OCR 版面数据")
          })), await fr($o[Math.min(b, $o.length - 1)], h.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await v(), !g || h.signal.aborted) return;
      let b = 0;
      for (; !h.signal.aborted; ) {
        u || y((S) => ({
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
            signal: h.signal,
            onEvent: async (S) => {
              if (S.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await pd(
                  l,
                  S,
                  s.current,
                  h.signal,
                  d
                );
              } catch (P) {
                if ((P == null ? void 0 : P.name) === "AbortError" || h.signal.aborted) throw P;
                y((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, S.seq),
                  error: yn(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              y((P) => {
                const M = cd(P, S, k);
                return u ? {
                  ...M,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...M,
                  jobStatus: c
                };
              }), b = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || h.signal.aborted) return;
          y((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: yn(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (h.signal.aborted) return;
        if (u) {
          y((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await fr(Do[Math.min(b, Do.length - 1)], h.signal).catch(() => {
        }), b += 1;
      }
    })(), () => h.abort();
  }, [n, r, l, u]), o;
}
function yd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function bd(e, t = !0) {
  const [n, r] = x(() => /* @__PURE__ */ new Map());
  return C(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Qe().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(yd(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const vd = 4500;
function wd(e) {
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
const Sd = /* @__PURE__ */ new Set(["book", "translate"]);
function Ws(e) {
  return !!(e.jobId && e.sourceUrl && Sd.has(e.workflow));
}
function kd(e) {
  return !!(Ws(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Td() {
  const e = Jc(), t = Ws({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = kd({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !rn(o) && (r.current.running = !0);
  const a = gd({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = Zc(), u = bd(e.jobId, !e.sourceOnly), d = hu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: h, onZoomChange: g } = vu(e.mode, s, d);
  Du(i, h, g);
  const p = eu(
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
    { userZoom: h, shellWidth: l, identityKey: f }
  ), {
    beginModeSwitch: y,
    goToPage: v,
    repinIfRestoring: w
  } = Qu(s, {
    primaryPane: p.primaryPane,
    mode: e.mode,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: p.primaryNumPages > 0
  });
  C(() => {
    w();
  }, [l, w]);
  const b = Ku(
    s,
    p.compareMode,
    p.rowSyncRevision,
    w
  ), S = Bu(
    s,
    p.primaryNumPages,
    !e.boot.loading,
    `${e.mode}-${h}-${p.metricsTick}`,
    p.primaryPane
  ), k = _((V, re) => {
    var ne, he;
    const ie = Math.max(
      Number(p.hudNumPages) || 0,
      Number(p.primaryNumPages) || 0,
      Number((ne = p.numPagesByPane) == null ? void 0 : ne.source) || 0,
      Number((he = p.numPagesByPane) == null ? void 0 : he.translated) || 0
    );
    v(V, ie, re);
  }, [v, p.hudNumPages, p.primaryNumPages, p.numPagesByPane]), [P, M] = x(null), R = A(null), D = _((V) => {
    R.current && clearTimeout(R.current), M(V), V && (R.current = setTimeout(() => M(null), vd));
  }, []);
  C(() => () => {
    R.current && clearTimeout(R.current);
  }, []);
  const O = _((V) => {
    const re = Un(e.regions, V);
    return re ? bo(re, p.primaryPane).page : null;
  }, [e.regions, p.primaryPane]), T = _((V, re) => {
    const ie = re || p.primaryPane, ne = typeof V == "object" && V ? `${V.block_id || ""}`.trim() : "", he = typeof V == "object" && V ? `${V.image_url || ""}`.trim() : "", se = typeof V == "object" && V ? V.page_idx != null ? Number(V.page_idx) + 1 : V.page != null ? Number(V.page) : null : typeof V == "number" ? V + 1 : null, ye = dl(e.regions, he, se) || Un(e.regions, ne) || (typeof V == "object" ? fl(e.regions, V) : null);
    let ce = ye ? bo(ye, ie).page : null;
    ce == null && (ce = wd(V)), !(ce == null || ce < 1) && (D(ye), k(ce, ie));
  }, [D, k, p.primaryPane, e.regions]);
  id({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: p.hudNumPages || 0,
    currentPage: S,
    goToPage: k,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (V) => {
      D(Un(e.regions, V.blockId));
    }
  });
  const { setModeKeepingPage: E } = Ou({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: y
  });
  C(() => {
    D(null);
  }, [f, D]);
  const I = !e.boot.loading && !e.boot.failed, $ = K(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), F = K(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), q = K(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: h,
    onZoomChange: g,
    shell: $,
    panes: p,
    sessionFiles: F,
    rowHeights: b,
    goToPage: k,
    activeRegion: P,
    jumpToAnchor: T,
    setModeKeepingPage: E,
    download: e.download,
    showHud: I,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, $, p, F, b, k, P, T, E, I, h, g, d, a, n, u]);
  return K(() => ({
    ...q,
    currentPage: S
  }), [q, S]);
}
const Ed = [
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
], Pd = [
  {
    title: "翻页",
    items: [
      { actions: ["next-page"], keys: "J · ↓ · PgDn", desc: "下一页" },
      { actions: ["prev-page"], keys: "K · ↑ · PgUp", desc: "上一页" },
      { actions: ["first-page", "last-page"], keys: "Home / End", desc: "首页 / 末页" },
      { actions: [], keys: "点底下的页码", desc: "输入页码跳转" }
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
function Rd(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Ed)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Id(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Md = ".reader-notes-panel";
function xd(e) {
  return e instanceof Element ? !!e.closest(Md) : !1;
}
function Nd(e) {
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
  C(() => {
    if (!u)
      return;
    const d = (f) => {
      if (f.defaultPrevented || f.metaKey || f.ctrlKey || f.altKey || Id(f.target) || xd(f.target))
        return;
      const h = f.key, g = Rd(h);
      if (g) {
        if (g.mode) {
          if (n && g.mode !== "source")
            return;
          f.preventDefault(), r(g.mode);
          return;
        }
        if (g.action === "doc-dark") {
          if (!c || f.repeat) return;
          f.preventDefault(), c();
          return;
        }
        if (!(g.requiresPages && i <= 0))
          switch (f.preventDefault(), g.action) {
            case "zoom-in":
              a(on(o, 1));
              return;
            case "zoom-out":
              a(on(o, -1));
              return;
            case "zoom-reset":
              a(Nt(t, _t()));
              return;
            case "next-page":
              l(On(s + 1, i));
              return;
            case "prev-page":
              l(On(s - 1, i));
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
const xe = { size: 16, strokeWidth: 1.75 }, Oo = { size: 12, strokeWidth: 1.75 }, Ad = "retainpdf:soft-reader-close";
function _d() {
  return new URL("./index.html", window.location.href).href;
}
function Ld() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Ad },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Cd(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function $d() {
  if (!(typeof window > "u") && !Ld()) {
    if (Cd(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(_d());
  }
}
function Dd({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function Od({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ N(Dd, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), $d();
  }, children: [
    /* @__PURE__ */ m(Za, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const zd = 3e3, Fd = 8;
async function Bd(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Hd(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Ud(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = zd;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Hd(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const h = l ? `${l}.${u}` : `${u}`, g = { id: h, title: f, page: null, level: i, children: [] };
      r.push({ node: g, dest: d.dest }), c.push(g), i < Fd && Array.isArray(d.items) && d.items.length && (g.children = o(d.items, i + 1, h));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Bd(e, i);
  })), a;
}
function Ks(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function jd(e, t) {
  let n = null;
  for (const r of Ks(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const dt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Wd = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Kd = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, qd = {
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
}, zo = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Vd(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => zo(o ?? a ?? "", Wd)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => zo(o ?? a ?? "", Kd)).replace(/\\([a-zA-Z]+)/gu, (r, o) => qd[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Jd(e) {
  return dt(e.translatedBlockText) || dt(e.translated.text) || dt(e.source.text);
}
const Gd = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Xd(e) {
  const t = [];
  for (const n of e) {
    if (!Gd(n)) continue;
    const r = Vd(Jd(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Yd = 24, Zd = 60;
function Fo(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Yd), o = Math.min(e.length, n + t.length + Zd), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Qd(e, t, n = 200) {
  const r = dt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = dt(a.translatedBlockText) || dt(a.translated.text), l = i ? Fo(i, r) : null, c = l ?? Fo(dt(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function bn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Gt(e, t) {
  const n = dt(t).toLowerCase();
  if (!n || !e) return bn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${bn(e.slice(a, s))}<mark class="reader-find-mark">${bn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + bn(e.slice(a));
}
function ef(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const tf = /^data-[a-z0-9-]+$/;
function Bo(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function nf(e, t, n = "") {
  if (!t.length) return Gt(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += Gt(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => tf.test(l)).map(([l, c]) => ` ${l}="${Bo(c)}"`).join("");
    o += `<mark class="${Bo(s.className)}"${i}>${Gt(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + Gt(e.slice(a), n);
}
function ke(e) {
  return typeof e == "string" ? e : "";
}
function rf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function of(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function af(e) {
  return {
    source: ke(e == null ? void 0 : e.source_text) || ke(e == null ? void 0 : e.unit_source_text),
    translated: ke(e == null ? void 0 : e.protected_translated_text) || ke(e == null ? void 0 : e.translated_text)
  };
}
const sf = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function qs(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function lf(e) {
  const t = qs(e).sort((r, o) => ke(r.ts).localeCompare(ke(o.ts)));
  return t.length ? [
    { text: ke(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ke(r.new_text),
      label: sf[ke(r.source)] || ke(r.source) || "修订",
      ts: ke(r.ts),
      reason: ke(r.reason)
    }))
  ].reverse() : [];
}
function cf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function uf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ke(r.finished_at) || ke(n.finished_at) || "";
}
function df(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = qs(e).sort((a, s) => ke(a.ts).localeCompare(ke(s.ts)));
  for (const a of o) {
    const s = new Date(ke(a.ts)).getTime(), i = ke(a.reader_item_id) || ke(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, ke(a.new_text));
  }
  return n;
}
const ff = {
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
function mf(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = ff[ke(n.kind)] || ke(n.kind) || "问题", o = ke(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const hf = /* @__PURE__ */ new Set(["text", "formula"]);
function Br(e) {
  return hf.has(e);
}
function Vs(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Br(Oe(n));
}
function pf(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Br(Oe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const gf = 300, yf = 72;
function bf(e, t) {
  if (e.width >= gf && e.height >= yf)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const vf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function wf(e, t, n) {
  return e.flatMap((r) => {
    if (!vf.has(Oe(r.region))) return [];
    const o = pt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Ho(e, t, n) {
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
async function Sf(e) {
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
const kf = "reader-text-hover-copy", Tf = "reader-text-hover-edit", Ef = "reader-text-hover-zoom", Pf = "reader-text-hover-id";
function Rf(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Js = "reader-text-hover-tools";
function vn({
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
const If = 26, Mf = 220;
function xf(e, t = Mf) {
  return e.height < If * 2 || e.width < t;
}
function Nf({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? xr : e === "failed" ? Ze : Qa, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Af({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = x("idle"), [u, d] = x("idle"), [f] = x(() => Rf()), h = A([]), g = (e == null ? void 0 : e.itemId) || "";
  if (C(() => {
    c("idle"), d("idle");
    const k = h.current;
    return () => {
      k.forEach((P) => window.clearTimeout(P)), h.current = [];
    };
  }, [g]), !e) return null;
  const p = ml(e.highlight.region, t), y = Oe(e.highlight.region), v = (k, P) => async (M) => {
    M.preventDefault(), M.stopPropagation();
    const R = await Sf(k);
    P(R ? "copied" : "failed"), h.current.push(window.setTimeout(() => P("idle"), 1200));
  }, w = y === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, S = s || (xf(b) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": y,
      style: b,
      children: /* @__PURE__ */ N(
        "div",
        {
          className: Js,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              vn,
              {
                className: Pf,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: v(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Br(y) ? /* @__PURE__ */ m(
              vn,
              {
                className: Tf,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(Nn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            p ? /* @__PURE__ */ m(
              vn,
              {
                className: kf,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: v(p, c),
                children: /* @__PURE__ */ m(Nf, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              vn,
              {
                className: Ef,
                state: "idle",
                label: "放大看这一块",
                title: y === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m(vl, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function _f(e, t) {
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
function Lf(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = pt(
      _f(e, a),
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
const Cf = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', $f = 256, Kt = /* @__PURE__ */ new Map();
function Df(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Gs(e) {
  const t = `${e || ""}`, { text: n, slots: r } = ms(t, { bareLatex: !0 }), o = Df(n), a = Kl(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Kt.get(t);
  if (!s && (s = hs(o, r), Kt.set(t, s), Kt.size > $f)) {
    const i = Kt.keys().next().value;
    i !== void 0 && Kt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function qn(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ot(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Of(e, t) {
  const n = e.typography, r = ot(t) || 1, o = ot(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = qn(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = ot(n == null ? void 0 : n.fit_min_font_size_pt), u = ot(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), h = o ? o * r : l, g = ot(n == null ? void 0 : n.leading_em), p = [
    ot(n == null ? void 0 : n.padding_top_pt) || 0,
    ot(n == null ? void 0 : n.padding_right_pt) || 0,
    ot(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ot(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((y) => y * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Cf,
    fontSizePx: Math.max(d, Math.min(f, h)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: g ? 1 + g : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (qn(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : qn(e.kind) ? "center" : "justify",
    padding: p,
    exact: !!o
  };
}
function zf(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: h, height: g } = e(d), p = h <= t + 0.5 && g <= n + 0.5;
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
const Ff = 512, qt = /* @__PURE__ */ new Map();
let mr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  mr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  mr += 1;
}));
function Bf(e, t, n, r) {
  return [
    mr,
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
function Hr({ item: e, pageScale: t }) {
  const n = A(null), r = K(
    () => Gs(e.translatedText),
    [e.translatedText]
  ), [o, a] = x(r.fallbackHtml), s = K(
    () => Of(e, t),
    [e, t]
  );
  C(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ae(() => {
    const d = n.current;
    if (!d) return;
    const [f, h, g, p] = s.padding, y = Math.max(1, e.rect.width - p - h), v = Math.max(1, e.rect.height - f - g), w = Bf(o, y, v, s);
    let b = qt.get(w);
    if (b === void 0 && (b = zf(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      y,
      v,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), qt.set(w, b), qt.size > Ff)) {
      const S = qt.keys().next().value;
      S !== void 0 && qt.delete(S);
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
function Hf({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = K(
    () => Lf(e, t, n, r),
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
        Hr,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Uf = un(Hf);
function jf({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ N("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ m(
        Hr,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: Oe(a.highlight.region),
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
const Wf = un(jf), Xs = 24, ct = Xs * 2 + 4, at = 24, Kf = 4, qf = 6, vt = (e) => e.left + e.width, ht = (e) => e.top + e.height;
function Xt(e, t) {
  const n = Math.min(vt(e), vt(t)) - Math.max(e.left, t.left), r = Math.min(ht(e), ht(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Uo = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= vt(t) && r >= t.top && r <= ht(t);
}, Vf = (e) => e.height > 40 && e.height > e.width * 2.5;
function Jf(e, t, n) {
  if (!t.length || e.height < at || e.width < n + 8) return null;
  const r = Math.max(...t.map(ht)), o = vt(e) - 4 - n;
  for (const a of [r, ht(e) - 2]) {
    const s = Math.max(e.top, a - at), i = { left: o, top: s, width: n, height: at };
    if (!t.some((l) => Xt(i, l) > 0)) return s - e.top;
  }
  return null;
}
function Gf(e, t) {
  const n = [], r = (a) => {
    const s = Xs + Kf, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: vt(e), top: i, width: s, height: ct } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: ct } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - at - 3, width: ct, height: at + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: ht(e), width: ct, height: at + 3 } }), r(!0);
  const o = Jf(e, t, ct);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: vt(e) - 4 - ct, top: e.top + o, width: ct, height: at } }), n;
}
function Xf(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !Vf(w)), i = s.filter((w) => Uo(w, t)), l = s.filter((w) => !Uo(w, t)), c = n.filter((w) => w !== t && Xt(w, t) < t.width * t.height * 0.5), u = Gf(t, i).filter(({ box: w, overhang: b }) => {
    const S = b ? qf : 0;
    return w.left >= -S && vt(w) <= r + S && w.top >= 0 && ht(w) <= o;
  }), d = ({ placement: w, tailTop: b }) => b === void 0 ? { placement: w } : { placement: w, tailTop: b }, f = ({ box: w }) => !l.some((b) => Xt(w, b) > 0), h = u.filter((w) => w.placement !== "tail"), g = h.find((w) => f(w) && !c.some((b) => Xt(w.box, b) > 0));
  if (g) return d(g);
  const p = h.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (p) return d(p);
  let y = null, v = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const b = l.reduce((S, k) => S + Xt(w.box, k), 0);
    b < v && (y = w, v = b);
  }
  return y ? d(y) : { placement: "outside" };
}
function Yf(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - at - 3 : ht(r);
  return t >= r.left - 4 && t <= r.left + ct + 4 && n >= a && n <= a + at + 3;
}
const Vn = (e) => e.left + e.width, Jn = (e) => e.top + e.height;
function Zf(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > Vn(e) || d < e.top || d > Jn(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, Vn(c)), i = Math.max(i, Jn(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(Vn(e) + r, s + n) - l.left, l.height = Math.min(Jn(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function Qf(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function em(e, t, n, r) {
  const [o, a] = x(null);
  return Ae(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Qf(s) : [], l = Oe(t.highlight.region) === "figure", c = i.length && !l ? Zf(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...Xf({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function tm({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = x(null), [i, l] = x(!1), [c, u] = x([]), [d, f] = x(""), [h, g] = x(""), [p, y] = x(!1), [v, w] = x(null), [b, S] = x([]), k = r.drafts, P = r.generation, M = _(async (T, E) => {
    if (e)
      try {
        u(lf(await e.fetchRevisions(T, E)));
      } catch {
        u([]);
      }
  }, [e]);
  C(() => {
    if (s(null), u([]), w(null), S([]), g(""), !e || !t || !n) return;
    let T = !1;
    return l(!0), e.loadItem(t, n).then((E) => {
      if (T) return;
      const I = E == null ? void 0 : E.item;
      if (!I) throw new Error("找不到这一段的译文。");
      const $ = `${(E == null ? void 0 : E.item_id) || n}`, { source: F, translated: q } = af(I);
      s({ readerItemId: n, itemId: $, source: F, current: q }), f(k.get(n) ?? q);
    }).catch((E) => {
      T || w({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      T || l(!1);
    }), M(t, n), () => {
      T = !0;
    };
  }, [e, t, n, M]);
  const R = _((T) => {
    f(T), n && k.set(n, T);
  }, [n, k]), D = _(async (T, E) => {
    if (!e || !a || p) return !1;
    const I = T ?? d;
    if (!I.trim()) return !1;
    y(!0), w(null), S([]);
    try {
      const $ = await e.revise(t, a.itemId, {
        translated_text: I,
        source: "user",
        reason: (E ?? h).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), F = Number($ == null ? void 0 : $.generation);
      return Number.isFinite(F) && (P.current = F), k.delete(a.readerItemId), s({ ...a, current: I }), f(I), g(""), ($ == null ? void 0 : $.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, I), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, a.readerItemId), !0;
    } catch ($) {
      const F = $;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (P.current = null), w({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), S(mf(F == null ? void 0 : F.issues)), !1;
    } finally {
      y(!1);
    }
  }, [e, a, p, d, h, t, o, M, k, P]), O = _(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: R,
    reason: h,
    setReason: g,
    saving: p,
    status: v,
    issues: b,
    save: D,
    discardDraft: O
  };
}
const Ys = "reader-inline-edit";
function nm({ text: e }) {
  const [t, n] = x("");
  return C(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Gs(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ N("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ m("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ m("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function rm({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var O;
  const s = e.itemId, i = tm({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = x(!1), [u, d] = x(!1), f = A(null), h = bf(e.rect, t), g = K(() => pf(o), [o]), p = g.indexOf(s), { loaded: y } = i, v = i.saving || i.loading, w = n.blockedReason, b = !y || i.draft === y.current, { close: S, select: k } = n, P = _((T) => {
    const E = g[p + T];
    E && (k(E), a == null || a(E));
  }, [g, p, k, a]), M = _(() => {
    i.discardDraft(), S();
  }, [i, S]), R = _(async (T, E) => {
    await i.save(T, E) && S();
  }, [i, S]);
  C(() => {
    const T = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), P(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", T), () => window.removeEventListener("keydown", T);
  }, [P]), Ae(() => {
    const T = f.current;
    if (!T) return;
    T.style.height = "auto";
    const E = h.mode === "inline" ? h.minHeight : 0;
    T.style.height = `${Math.max(E, T.scrollHeight + 2)}px`;
  }, [i.draft, y, h.mode, h.mode === "inline" ? h.minHeight : 0]);
  const D = h.mode === "inline" ? { left: h.left, top: h.top, width: h.width } : { left: h.left, width: h.width, top: h.top, bottom: h.bottom };
  return /* @__PURE__ */ N(be, { children: [
    h.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ N(
      "div",
      {
        className: `${Ys} is-${h.mode}`,
        style: D,
        role: "group",
        "aria-label": `改第 ${((O = n.target) == null ? void 0 : O.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": h.mode,
        onPointerDown: (T) => T.stopPropagation(),
        children: [
          r && (y != null && y.source) ? /* @__PURE__ */ m(
            J,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((T) => !T),
              children: y.source
            }
          ) : null,
          w ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          y ? /* @__PURE__ */ m(
            fs,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: v || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (T) => i.setDraft(T.target.value),
              onKeyDown: (T) => {
                T.key === "Enter" && (T.metaKey || T.ctrlKey) ? (T.preventDefault(), b || R()) : T.key === "Escape" && (T.preventDefault(), M());
              }
            }
          ) : null,
          y ? /* @__PURE__ */ m(nm, { text: i.draft }) : null,
          /* @__PURE__ */ N("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m(yt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: p <= 0, onClick: () => P(-1), children: /* @__PURE__ */ m(wl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(yt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: p < 0 || p >= g.length - 1, onClick: () => P(1), children: /* @__PURE__ */ m(An, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              Ar,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: v || !!w || !y,
                onChange: (T) => i.setReason(T.target.value),
                onKeyDown: (T) => {
                  T.key === "Enter" ? (T.preventDefault(), b || R()) : T.key === "Escape" && (T.preventDefault(), M());
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ N(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((T) => !T),
                children: [
                  /* @__PURE__ */ m(Sl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ m(J, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ m(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: v || !!w || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ m("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ m("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((T) => /* @__PURE__ */ m("li", { children: T }, T)) }) : null,
          u && y && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((T, E) => {
            const I = T.text === y.current, $ = [cf(T.ts), T.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ N("li", { "data-block-edit-history": T.label, "data-current": I ? "true" : void 0, children: [
              /* @__PURE__ */ N("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ N("span", { children: [
                  $,
                  I ? "（现在用的）" : "",
                  T.reason ? ` · ${T.reason}` : ""
                ] }),
                I ? null : /* @__PURE__ */ m(
                  J,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: v || !!w,
                    onClick: () => {
                      R(T.text, `回到「${$.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ m("p", { className: "reader-inline-edit-history-text", children: T.text })
            ] }, `${T.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const jo = 6e3;
function Zs(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Qs(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > jo && (s *= jo / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function hn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = A(null), [i, l] = x({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return C(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const h = f.getViewport({ scale: 1 }), g = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), p = Qs(n, h, r, g), y = s.current, v = y == null ? void 0 : y.getContext("2d");
        if (!y || !v) return;
        y.width = p.canvasWidth, y.height = p.canvasHeight, l({ status: "loading", cssHeight: p.cssHeight });
        const w = f.getViewport({ scale: p.scale, offsetX: p.offsetX, offsetY: p.offsetY }), b = f.render({ canvasContext: v, viewport: w });
        d = b, await b.promise, u || l({ status: "ready", cssHeight: p.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((h) => ({ status: "error", cssHeight: h.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ N(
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
const om = 1600, Bn = { left: 0, top: 0, width: 1, height: 1 };
function ei(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function am(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function sm(e, t, n = Bn, r = om) {
  const o = await e.getPage(t), a = Qs(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, ei(s);
}
async function im(e, t = Bn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), ei(s);
}
function lm(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function ti(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Vt = /* @__PURE__ */ new Map(), cm = 512;
function Wo(e) {
  let t = Vt.get(e);
  if (!t && (t = ql(e, !1).then(ti), Vt.set(e, t), Vt.size > cm)) {
    const n = Vt.keys().next().value;
    n !== void 0 && Vt.delete(n);
  }
  return t;
}
function um(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Ko = "rgb(40, 110, 215)", dm = 70, fm = 1400, mm = 520, hm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function pm(e) {
  if (hm() || typeof e.animate != "function") return;
  const t = um(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Ko }, { color: Ko, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function gm(e, t, n) {
  return !t || !n ? Wo(e) : n(t).then((r) => ti(r) ?? Wo(e));
}
function ym({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = K(() => {
    const y = /* @__PURE__ */ new Map(), v = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of v) for (const b of w.lines) for (const S of b.items) "tex" in S && y.set(S.tex, S.svg);
    return [...y];
  }, [e]), [d, f] = x(() => /* @__PURE__ */ new Map());
  C(() => {
    let y = !0;
    return Promise.all(u.map(async ([v, w]) => [v, await gm(v, w, s)])).then((v) => {
      y && f(new Map(v));
    }), () => {
      y = !1;
    };
  }, [u, s]);
  const h = Date.now() - o < 1500, g = A(null);
  C(() => {
    const y = g.current;
    if (!a || !y || typeof IntersectionObserver > "u") return;
    const v = [...y.querySelectorAll(".reader-layout-block")];
    for (const S of v) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), b = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const P = k.target;
        P.setAttribute("data-risen", "run"), b.unobserve(P);
        const M = P.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          w.delete(R), P.setAttribute("data-risen", "done");
        }, Math.min(M * dm, fm) + mm + 100);
        w.add(R);
      }
    }, { threshold: 0.2 });
    for (const S of v) b.observe(S);
    return () => {
      b.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const p = (y) => {
    var v;
    `${((v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) || ""}`.trim() || pm(y.currentTarget);
  };
  return /* @__PURE__ */ N(
    "svg",
    {
      ref: g,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((y, v) => /* @__PURE__ */ m("rect", { x: y.rect[0], y: y.rect[1], width: y.rect[2] - y.rect[0], height: y.rect[3] - y.rect[1], fill: Ut(y.fill) }, `erase:${v}`)),
        e.covers.map((y, v) => /* @__PURE__ */ m(
          "rect",
          {
            x: y.rect[0],
            y: y.rect[1],
            width: y.rect[2] - y.rect[0],
            height: y.rect[3] - y.rect[1],
            fill: Ut(y.fill)
          },
          `${y.block}:${v}`
        )),
        e.tables.flatMap((y) => [
          ...(y.cover ? [y.cover] : []).map((v) => /* @__PURE__ */ m("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Ut(v.fill) }, `${y.id}:cover`)),
          ...y.rules.map((v, w) => /* @__PURE__ */ m("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Ut(v.fill) }, `${y.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((y) => y.blocks)].map((y, v) => {
          const w = Ut(y.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${h ? " is-arriving" : ""}`,
              "data-html-block": y.id,
              fill: w,
              fontSize: y.fontSize,
              fontWeight: y.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": v, color: w },
              children: y.lines.map((b, S) => /* @__PURE__ */ N("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? bm(b, l).map(([k, P], M) => /* @__PURE__ */ m(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: b.baseline - y.fontSize * 0.9,
                    width: P - k,
                    height: y.fontSize * 1.2,
                    rx: y.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                b.items.map((k, P) => {
                  const M = `${S}:${P}`;
                  if ("tex" in k) {
                    const R = d.get(k.tex), D = y.fontSize;
                    return R ? /* @__PURE__ */ m(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: b.baseline - k.h * D,
                        width: Math.max(0.01, k.w * D),
                        height: Math.max(0.01, (k.h + k.d) * D),
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": b.baseline,
                        onClick: p,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      M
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
                    M
                  );
                }),
                c ? vm(b, c).map(({ mark: k, x0: P, x1: M }, R) => /* @__PURE__ */ N(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x: P, y: b.baseline - y.fontSize * 0.9, width: M - P, height: y.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: P, x2: M, y1: b.baseline + y.fontSize * 0.18, y2: b.baseline + y.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, S))
            },
            `${y.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function bm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Ur(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(ni(e, s, s + n.length));
  return a;
}
function Ur(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function ni(e, t, n) {
  const { starts: r } = Ur(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function vm(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Ur(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = ni(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function jr({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = x(null), h = e.pages.has(t);
  C(() => {
    if (!h) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, h]);
  const g = K(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), p = K(() => (S) => e.loadMath(S), [e]);
  if (!h) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const v = d.data;
  if (!v) return null;
  const w = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ N(be, { children: [
    i && w ? /* @__PURE__ */ m(hn, { pdf: i, page: w, region: Bn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ m(
      ym,
      {
        page: v,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: p,
        fontByKey: g,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const ri = dn(null), oi = dn(null);
function wm({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(ri.Provider, { value: e, children: /* @__PURE__ */ m(oi.Provider, { value: t, children: n }) });
}
function qe() {
  return bt(ri);
}
function Wr() {
  return bt(oi);
}
const ai = 1.414;
function Sm({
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
  hoveredRegionId: h,
  onHoverRegion: g,
  liveTranslationLayout: p,
  liveTranslationPage: y,
  showLiveTranslation: v = r === "source",
  liveTranslationMissing: w = !1
}) {
  var me, ve;
  const b = qe(), S = b == null ? void 0 : b.revisedBlocks, k = b == null ? void 0 : b.blockEdit, P = k == null ? void 0 : k.pendingEdits, M = b == null ? void 0 : b.editBlock, R = (b == null ? void 0 : b.findTerm) || "", D = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", O = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, T = !!(O != null && O.source.pages.has(e)), E = b == null ? void 0 : b.textMarks, I = K(
    () => E ? ({ str: U }) => nf(U, E(U), R) : R ? ({ str: U }) => Gt(U, R) : void 0,
    [R, E]
  ), $ = A(l ?? ai), [F, q] = x($.current);
  C(() => {
    l != null && Math.abs(l - $.current) >= 1e-3 && ($.current = l, q(l));
  }, [l]);
  const V = A(u);
  V.current = u;
  const re = A(null), ie = A((U) => {
    var oe;
    re.current = U, (oe = V.current) == null || oe.call(V, U);
  }).current, ne = A(null), he = A(`${t}@${n}`);
  Ae(() => {
    const U = `${t}@${n}`;
    he.current !== U && (he.current = U, o && Tm(re.current, ne.current));
  }, [o, n, t]), C(() => {
    o || Gn(ne.current);
  }, [o]), C(() => () => Gn(ne.current), []);
  const se = Math.max(120, Math.floor(t * F)), ye = Math.max(se, Math.ceil(s || 0)), ce = pt(d, t, se), de = K(
    () => wf(f, t, se),
    [se, f, t]
  ), [ge, Pe] = x(null), fe = typeof g == "function", z = fe ? h ?? null : ge, X = (U) => {
    fe ? U !== (h ?? null) && (g == null || g(U)) : Pe((oe) => oe === U ? oe : U);
  }, G = K(
    () => de.find((U) => U.itemId === z) || null,
    [z, de]
  ), ue = r === "translated" && ((me = k == null ? void 0 : k.target) == null ? void 0 : me.itemId) || "", ae = K(
    () => ue && de.find((U) => U.itemId === ue) || null,
    [ue, de]
  ), ee = em(re, o ? G : null, de, t), we = (U) => {
    var _e, Ve, ze, Le;
    if (U.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      X(null);
      return;
    }
    if (U.buttons !== 0) {
      X(null);
      return;
    }
    if ((Ve = (_e = U.target) == null ? void 0 : _e.closest) != null && Ve.call(_e, `.${Js}`) || (Le = (ze = U.target) == null ? void 0 : ze.closest) != null && Le.call(ze, `.${Ys}`)) return;
    const oe = U.currentTarget.getBoundingClientRect(), le = U.clientX - oe.left, Ie = U.clientY - oe.top;
    if (Yf(ee, le, Ie)) return;
    const Me = Ho(de, le, Ie);
    X((Me == null ? void 0 : Me.itemId) || null);
  }, Re = (U) => {
    if (U.pointerType === "mouse") return;
    const oe = U.currentTarget.getBoundingClientRect(), le = Ho(
      de,
      U.clientX - oe.left,
      U.clientY - oe.top
    );
    X((le == null ? void 0 : le.itemId) || null);
  }, Y = (U) => {
    !Number.isFinite(U) || U <= 0 || Math.abs($.current - U) < 1e-3 || ($.current = U, q(U), c == null || c(e, U));
  };
  return /* @__PURE__ */ N(
    "div",
    {
      ref: ie,
      [Ee]: e,
      [Te]: r,
      [$r]: se,
      className: Dr,
      onPointerMoveCapture: we,
      onPointerDown: Re,
      onDoubleClick: (U) => {
        const oe = b == null ? void 0 : b.zoomBlock;
        !oe || b != null && b.pointerTaken || !G || Oe(G.highlight.region) === "figure" && (U.preventDefault(), oe(G.itemId));
      },
      onPointerLeave: (U) => {
        U.pointerType === "mouse" && X(null);
      },
      style: {
        width: t,
        height: ye,
        minHeight: ye
      },
      children: [
        o ? /* @__PURE__ */ m(
          nl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !T,
            customTextRenderer: I,
            renderAnnotationLayer: !1,
            className: xs,
            loading: /* @__PURE__ */ m(
              "div",
              {
                className: Ln,
                style: { width: t, height: se }
              }
            ),
            onLoadSuccess: (U) => {
              try {
                const oe = U.getViewport({ scale: 1 });
                if (oe.width > 0) {
                  const le = oe.height / oe.width;
                  Y(le);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Gn(ne.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ m(
          "div",
          {
            className: Ln,
            style: { width: t, height: se },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: ne, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ce ? /* @__PURE__ */ m(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ce,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && v ? /* @__PURE__ */ m(
          Uf,
          {
            layoutPage: p,
            pageState: y,
            width: t,
            height: se
          }
        ) : null,
        o && v && w ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ m(Wf, { targets: de, edits: P, width: t, excludeId: ae == null ? void 0 : ae.itemId }) : null,
        o && ae && k ? /* @__PURE__ */ m(
          rm,
          {
            target: ae,
            page: { width: t, height: se },
            edit: k,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: de.filter((U) => S.has(U.itemId)).map((U) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": U.itemId,
            style: { left: U.rect.left, top: U.rect.top, height: U.rect.height }
          },
          U.itemId
        )) }) : null,
        o && O && T ? /* @__PURE__ */ m(
          jr,
          {
            source: O.source,
            page: e,
            width: t,
            height: se,
            fontFamily: O.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (ve = b == null ? void 0 : b.pageLayers) == null ? void 0 : ve.map((U) => /* @__PURE__ */ m(zn, { children: U.render({ page: e, width: t, height: se, pane: D, active: o }) }, U.id)),
        /* @__PURE__ */ m(
          Af,
          {
            target: o && !(b != null && b.pointerTaken) && (G == null ? void 0 : G.itemId) !== (ae == null ? void 0 : ae.itemId) ? G : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: G && (S == null ? void 0 : S.get(G.itemId)) || 0,
            onEdit: M,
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
const km = un(Sm);
function Tm(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Gn(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Xn = 5, Em = "120% 0px", Pm = 120, Rm = "25% 0px";
let qo = 1;
const Vo = /* @__PURE__ */ new WeakMap();
function Im(e) {
  if (!e) return 0;
  const t = Vo.get(e);
  if (t) return t;
  const n = qo;
  return qo += 1, Vo.set(e, n), n;
}
function Mm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const xm = el(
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
    onDocument: h,
    onLoadError: g,
    onNumPagesChange: p,
    activeRegion: y = null,
    regions: v = [],
    readerMetadata: w = null,
    hoveredRegionId: b = null,
    onHoverRegion: S,
    liveTranslation: k,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: R
  }, D) {
    ws();
    const { file: O, loading: T, error: E } = uc(n, r), I = `${n}\0${Im(O)}`, $ = A(I);
    $.current = I;
    const F = K(() => {
      const B = oc(O);
      return B ? "ranged" in B ? { range: vs(B.ranged) } : B : null;
    }, [O, n]), [q, V] = x(0), [re, ie] = x(""), [ne, he] = x(null), [se, ye] = x(480), ce = A(null), de = A(0), ge = K(() => Mm(), []), Pe = K(() => ({
      cMapUrl: Dt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Dt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: bs,
      disableAutoFetch: !0
    }), []);
    Mr(D, () => ne, [ne]), C(() => {
      const B = (j) => {
        de.current = j, ye(j);
      }, Z = (j) => {
        const W = cu(j, de.current);
        if (W !== "ignore") {
          if (ce.current && clearTimeout(ce.current), W === "immediate") {
            B(j);
            return;
          }
          ce.current = setTimeout(() => B(j), Cs);
        }
      }, Q = !!(l && l >= 80);
      Z(Q ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const H = !Q && i && typeof ResizeObserver < "u" ? new ResizeObserver((j) => {
        var W, te;
        Z(((te = (W = j[0]) == null ? void 0 : W.contentRect) == null ? void 0 : te.width) ?? i.clientWidth);
      }) : null;
      return H && i && H.observe(i), () => {
        H == null || H.disconnect(), ce.current && clearTimeout(ce.current);
      };
    }, [l, i, a]);
    const fe = K(
      () => su(se, o),
      [se, o]
    ), [z, X] = x(() => /* @__PURE__ */ new Map()), [G, ue] = x(() => /* @__PURE__ */ new Set()), [ae, ee] = x(() => /* @__PURE__ */ new Set()), we = A(/* @__PURE__ */ new Map()), Re = A(null), Y = A(null), [me, ve] = x(() => /* @__PURE__ */ new Set()), U = A(/* @__PURE__ */ new Map()), oe = _((B, Z) => {
      X((Q) => {
        if (Q.get(B) === Z) return Q;
        const L = new Map(Q);
        return L.set(B, Z), L;
      });
    }, []), le = _((B, Z) => {
      const Q = we.current, L = Q.get(B), H = [Re.current, Y.current];
      if (L)
        for (const j of H)
          try {
            j == null || j.unobserve(L);
          } catch {
          }
      if (Z) {
        Q.set(B, Z);
        for (const j of H)
          try {
            j == null || j.observe(Z);
          } catch {
          }
      } else
        Q.delete(B);
    }, []), Ie = A(/* @__PURE__ */ new Map()), Me = _((B) => {
      const Z = Ie.current;
      let Q = Z.get(B);
      return Q || (Q = (L) => le(B, L), Z.set(B, Q)), Q;
    }, [le]);
    C(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = U.current, Z = new IntersectionObserver(
        (Q) => {
          const L = [], H = [];
          for (const j of Q) {
            const W = j.target, te = $n(W);
            Number.isFinite(te) && (j.isIntersecting ? L : H).push(te);
          }
          if ((L.length || H.length) && ue((j) => {
            let W = null;
            for (const te of L)
              j.has(te) || (W = W || new Set(j), W.add(te));
            for (const te of H)
              j.has(te) && (W = W || new Set(j), W.delete(te));
            return W || j;
          }), L.length) {
            for (const j of L) {
              const W = B.get(j);
              W && (clearTimeout(W), B.delete(j));
            }
            ee((j) => {
              let W = null;
              for (const te of L)
                j.has(te) || (W = W || new Set(j), W.add(te));
              return W || j;
            });
          }
          for (const j of H)
            B.has(j) || B.set(j, setTimeout(() => {
              B.delete(j), ee((W) => {
                if (!W.has(j)) return W;
                const te = new Set(W);
                return te.delete(j), te;
              });
            }, Pm));
        },
        { root: i, rootMargin: Em, threshold: 0 }
      );
      Re.current = Z;
      for (const Q of we.current.values())
        try {
          Z.observe(Q);
        } catch {
        }
      return () => {
        Z.disconnect(), Re.current === Z && (Re.current = null);
        for (const Q of B.values()) clearTimeout(Q);
        B.clear();
      };
    }, [i]), C(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = new IntersectionObserver(
        (Z) => {
          ve((Q) => {
            let L = null;
            for (const H of Z) {
              const j = $n(H.target);
              !Number.isFinite(j) || H.isIntersecting === Q.has(j) || (L = L || new Set(Q), H.isIntersecting ? L.add(j) : L.delete(j));
            }
            return L || Q;
          });
        },
        { root: i, rootMargin: Rm, threshold: 0 }
      );
      Y.current = B;
      for (const Z of we.current.values())
        try {
          B.observe(Z);
        } catch {
        }
      return () => {
        B.disconnect(), Y.current === B && (Y.current = null);
      };
    }, [i]);
    const _e = !!i && typeof IntersectionObserver < "u";
    Ae(() => {
      V(0), ie(""), ue(/* @__PURE__ */ new Set()), ee(/* @__PURE__ */ new Set()), X(/* @__PURE__ */ new Map()), we.current.clear();
      const B = U.current;
      for (const Z of B.values()) clearTimeout(Z);
      B.clear(), p == null || p(0, t);
    }, [I, p, t]);
    const Ve = _(
      (B) => {
        if ($.current !== I) return;
        const Z = B.numPages;
        V(Z), ie(""), p == null || p(Z, t), d == null || d({ numPages: Z, pane: t }), h && typeof B.getPage == "function" && h(B, t), f && typeof B.getOutline == "function" && Ud(B).then((Q) => {
          $.current === I && f(Q, t);
        }, () => {
        });
      },
      [I, d, f, h, p, t]
    ), ze = _(
      (B) => {
        if ($.current !== I) return;
        const Z = (B == null ? void 0 : B.message) || "PDF 解析失败";
        ie(Z), V(0), p == null || p(0, t), g == null || g(B, t);
      },
      [I, g, p, t]
    ), Le = K(
      () => q > 0 ? Array.from({ length: q }, (B, Z) => Z + 1) : [],
      [q]
    );
    C(() => {
      typeof IntersectionObserver < "u" || ee(new Set(Le));
    }, [Le]);
    const $e = K(
      () => mt(y, w, t),
      [y, w, t]
    ), De = K(() => {
      const B = /* @__PURE__ */ new Map();
      for (const Z of v) {
        const Q = mt(Z, w, t);
        if (!Q) continue;
        const L = B.get(Q.box.page) || [];
        L.push(Q), B.set(Q.box.page, L);
      }
      return B;
    }, [t, w, v]), Ue = K(() => {
      const B = /* @__PURE__ */ new Set();
      if (!b) return B;
      for (const [Z, Q] of De)
        Q.some((L) => L.itemId === b) && B.add(Z);
      return B;
    }, [b, De]), et = K(() => {
      if (q === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Le);
      if (G.size === 0) {
        const Q = Math.min(q, Xn * 2 + 1);
        return new Set(Array.from({ length: Q }, (L, H) => H + 1));
      }
      const Z = /* @__PURE__ */ new Set();
      for (const Q of G)
        for (let L = -Xn; L <= Xn; L++) {
          const H = Q + L;
          H >= 1 && H <= q && Z.add(H);
        }
      return Z;
    }, [q, Le, i, a, G]), tt = !n || !!E || !!re, je = n && (E || re) || s;
    return /* @__PURE__ */ N(
      "section",
      {
        ref: he,
        className: `reader-panel ${fn}${a ? "" : " is-hidden"}`,
        [Te]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (k == null ? void 0 : k.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          R ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: R }) : null,
          M ? /* @__PURE__ */ N("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: M })
          ] }) : null,
          tt && !T ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: je }) : null,
          T ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          F && !E ? /* @__PURE__ */ m("div", { className: "reader-viewer-wrap reader-react-pdf-wrap", children: /* @__PURE__ */ m(
            rl,
            {
              file: F,
              loading: null,
              error: null,
              options: Pe,
              onLoadSuccess: Ve,
              onLoadError: ze,
              className: "reader-react-pdf-document",
              children: Le.map((B) => {
                if (et.has(B))
                  return /* @__PURE__ */ m(
                    km,
                    {
                      pane: t,
                      pageNumber: B,
                      width: fe,
                      devicePixelRatio: ge,
                      active: ae.has(B),
                      textLayer: !_e || me.has(B),
                      syncedMinHeight: (c == null ? void 0 : c.get(B)) || 0,
                      onMetrics: u,
                      cachedAspect: z.get(B),
                      onAspectChange: oe,
                      sentinelRef: Me(B),
                      regionHighlight: ($e == null ? void 0 : $e.box.page) === B ? $e : null,
                      regionTargets: De.get(B),
                      hoveredRegionId: b && Ue.has(B) ? b : null,
                      onHoverRegion: S,
                      liveTranslationLayout: k == null ? void 0 : k.layoutByPage.get(B - 1),
                      liveTranslationPage: k == null ? void 0 : k.pagesByPage.get(B - 1),
                      showLiveTranslation: P,
                      liveTranslationMissing: fd(k, B - 1)
                    },
                    `${t}-${B}`
                  );
                const Q = z.get(B) ?? ai, L = Math.max(120, Math.floor(fe * Q)), H = Math.max(L, Math.ceil((c == null ? void 0 : c.get(B)) || 0));
                return /* @__PURE__ */ m(
                  "div",
                  {
                    ref: Me(B),
                    [Ee]: B,
                    [Te]: t,
                    [$r]: L,
                    className: `${Dr} is-placeholder`,
                    style: {
                      width: fe,
                      height: H,
                      minHeight: H
                    },
                    children: /* @__PURE__ */ m(
                      "div",
                      {
                        className: Ln,
                        style: { width: fe, height: L },
                        "aria-hidden": !0
                      }
                    )
                  },
                  `${t}-${B}`
                );
              })
            },
            I
          ) }) : null
        ]
      }
    );
  }
), Jo = un(xm), Nm = 2e3, Am = 6, _m = 500, Go = "reader-react-resizing";
function Lm(e, t) {
  const n = A(null), r = A(null);
  Ae(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = Cm(e), k = Qt(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, h = f, g = 0, p = c;
    const y = /* @__PURE__ */ new WeakMap(), v = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const P of S) {
        const M = Math.round(P.contentRect.height);
        y.has(P.target) && y.get(P.target) !== M && (k = !0), y.set(P.target, M);
      }
      k && Ot(e, l, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), v == null || v.disconnect(), e.classList.remove(Go);
      for (const k of Xo) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, b = () => {
      Ot(e, l, "auto", i);
      const S = e.scrollHeight;
      g = S === h ? g + 1 : 0, h = S;
      const k = performance.now() - p;
      g >= Am && (S !== f || k > _m) || k > Nm ? w() : u = requestAnimationFrame(b);
    };
    for (const S of Xo) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) v == null || v.observe(S);
    e.classList.add(Go), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, p = performance.now(), f = e.scrollHeight, h = f, g = 0, u = requestAnimationFrame(b);
    }, Cs);
  }, [e, t]), C(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Cm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ee}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Te) || null;
  }
  return null;
}
const Xo = ["wheel", "touchstart", "keydown", "pointerdown"];
function $m(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Dm(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(fn)) && ((n = e.hasAttribute) != null && n.call(e, Te)));
}
function Om(e, t) {
  C(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Dm(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${fn}[${Te}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = $m(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function zm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function Fm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const Yo = 12;
function Kr(e) {
  return Array.from(e.querySelectorAll(`.${fn}[${Te}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Bm(e) {
  const t = e.getBoundingClientRect();
  return Kr(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Te) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Hm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Um(e, t) {
  return e ? Kr(e).find((n) => n.getAttribute(Te) === t) ?? null : null;
}
function jm({ shellEl: e }) {
  const [t, n] = x([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Bm(e);
      n((i) => Hm(i, s) ? i : s);
    }));
  }, [e]);
  C(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Kr(e))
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
  return a.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ m(Wm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function Wm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Yo * 2), r = zm(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const h = Um(t, e.pane);
    h && (h.scrollLeft = f);
  }, s = (f) => {
    var h, g;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (g = (h = f.currentTarget).setPointerCapture) == null || g.call(h, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const h = o.current;
    !h || h.pointerId !== f.pointerId || a(h.startScroll + Fm(e, n, r.size, f.clientX - h.startX));
  }, l = (f) => {
    var h, g, p;
    ((h = o.current) == null ? void 0 : h.pointerId) === f.pointerId && (o.current = null, (p = (g = f.currentTarget).releasePointerCapture) == null || p.call(g, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const h = f.currentTarget.getBoundingClientRect(), g = f.clientX - h.left, p = e.width * 0.8;
    a(e.scrollLeft + (g < r.offset ? -p : p));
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
      style: { left: e.left + Yo, width: n },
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
function si(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Km(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function qm({ compare: e, onDone: t }) {
  return /* @__PURE__ */ N("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ N(
        J,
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
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: si(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(xr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ m(kl, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ N("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ N(
        J,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ m(es, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ N(
        J,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ m(Tl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Zo({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Km(t), a = [e === "compare" ? "对比" : "正在读", r, si(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ N("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: a })
  ] });
}
function Vm({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = x({ source: null, translated: null });
  return Ae(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Te}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Te}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ N("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(Zo, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(Zo, { role: "reading", ...n }) }) : null
  ] });
}
const Jm = () => () => {
}, Qo = () => null;
function Gm({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Xm(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function Ym(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Zm(e) {
  const t = qe(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, h = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? mn, g = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, p = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), y = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, b = (t == null ? void 0 : t.compareVersion) ?? null, S = (b == null ? void 0 : b.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", k = (t == null ? void 0 : t.translatedLayout) ?? null, P = k ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = b ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, R = k ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, D = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), O = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), T = t == null ? void 0 : t.onPdfOutline, E = t == null ? void 0 : t.onPdfDocument, I = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), $ = e.regions ?? (t == null ? void 0 : t.regions) ?? [], F = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), q = (t == null ? void 0 : t.regionHover) ?? null, [V, re] = x(null), ie = Tt(
    q ? q.subscribe : Jm,
    q ? () => q.get().itemId : Qo,
    q ? () => q.get().itemId : Qo
  ), ne = q ? ie : V, he = _((de) => {
    q ? q.set(de, "pdf") : re(de);
  }, [q]), se = Gm({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), ce = Number.isFinite(g) && g > 0 ? Xm(
    g,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    (n || r) && !se.compareMode,
    typeof document > "u" ? g * 2 : document.documentElement.clientWidth
  ) : null;
  return Lm(f, ce), Om(f, se.compareMode), /* @__PURE__ */ N(
    "div",
    {
      ref: d,
      className: Ms,
      "data-reader-region-count": $.length,
      "data-reader-structured-region-count": $.filter(hl).length,
      "data-reader-metadata-ready": F ? "true" : "false",
      children: [
        /* @__PURE__ */ N(
          "main",
          {
            className: `${Is} reader-mode-${se.mode}`,
            "data-reader-mode": se.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              y ? /* @__PURE__ */ m(
                Jo,
                {
                  pane: "source",
                  url: S,
                  preloadedFile: M,
                  userZoom: h,
                  visible: se.showSource,
                  scrollRoot: f,
                  pageWidthOverride: ce,
                  rowHeights: se.compareMode ? p : void 0,
                  onMetrics: D,
                  emptyLabel: w ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: O,
                  onOutline: b ? void 0 : T,
                  onDocument: b ? void 0 : E,
                  activeRegion: I,
                  regions: (b == null ? void 0 : b.regions) ?? $,
                  readerMetadata: F,
                  hoveredRegionId: ne,
                  onHoverRegion: he,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? Ym(o) : "",
                  paneAction: u && se.showTranslated ? /* @__PURE__ */ N(be, { children: [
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
                Jo,
                {
                  pane: "translated",
                  url: P,
                  preloadedFile: R,
                  userZoom: h,
                  visible: se.showTranslated,
                  scrollRoot: f,
                  pageWidthOverride: ce,
                  rowHeights: se.compareMode ? p : void 0,
                  onMetrics: D,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: O,
                  onOutline: k ? void 0 : T,
                  onDocument: k ? void 0 : E,
                  activeRegion: I,
                  regions: $,
                  readerMetadata: F,
                  hoveredRegionId: ne,
                  onHoverRegion: he,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                k ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ m(jm, { shellEl: f }),
        b ? /* @__PURE__ */ m(Vm, { shellEl: f, left: b.left, right: b.right }) : null
      ]
    }
  );
}
const Qm = 72, wn = 1500, eh = 2e3, th = 1200;
function nh(e, t) {
  return e - t < Qm;
}
function rh(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function oh(e, t) {
  const [n, r] = x(!0), o = A(null), a = A(!1), s = A(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  C(() => {
    var S;
    const u = (S = e.current) == null ? void 0 : S.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, h = (k) => {
      k.pointerType !== "touch" && (nh(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(wn)));
    }, g = () => {
      a.current && (a.current = !1, l(wn));
    }, p = (k) => {
      s.current = k.target instanceof Element && rh(k.target), s.current && (i(), r(!0));
    }, y = (k) => {
      var R;
      const P = k.relatedTarget;
      if (P instanceof Node && ((R = e.current) != null && R.contains(P))) return;
      const M = s.current;
      s.current = !1, M && !a.current && l(wn);
    }, v = () => {
      a.current || (r(!0), l(wn));
    }, w = () => {
      s.current = !1;
    }, b = e.current;
    return l(eh), b == null || b.addEventListener("focusin", p), b == null || b.addEventListener("focusout", y), b == null || b.addEventListener("pointerdown", w), u.addEventListener("scroll", v, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", h, { passive: !0 }), u.addEventListener("pointerleave", g), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", p), b == null || b.removeEventListener("focusout", y), b == null || b.removeEventListener("pointerdown", w), u.removeEventListener("scroll", v, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", h), u.removeEventListener("pointerleave", g), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return C(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(th)));
  }, [t, l]), n;
}
const ah = [
  { id: "source", label: "原文", Icon: ts },
  { id: "compare", label: "对照", Icon: ns },
  { id: "translated", label: "译文", Icon: rs }
];
function sh(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function ih(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function lh(e) {
  const t = qe(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? sh(a.state) : "", c = A(null), u = oh(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ N("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ N("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: ah.map(({ id: d, label: f, Icon: h }) => {
          const g = n === d, p = ih({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ N(zn, { children: [
            /* @__PURE__ */ m(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${g ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": g,
                "aria-label": f,
                title: p ? `${f} 需要文档任务` : f,
                disabled: p,
                onClick: () => o(d),
                children: /* @__PURE__ */ m(h, { ...xe, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ N("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ N(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${l}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ m(El, { ...xe, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ N(
            J,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ m(Pl, { ...xe, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ N(
          J,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ m(Rl, { ...xe, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const ii = [];
function ch() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = ii;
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
function ea(e, t) {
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
function uh(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function dh(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function fh(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function mh(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function hh(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function ph(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function gh(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Hn = dn(null), li = dn(null);
function yh({ api: e, store: t, children: n }) {
  const r = K(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(Hn.Provider, { value: r, children: n });
}
function Et() {
  const e = bt(Hn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const bh = () => () => {
}, ta = () => ii;
function vh(e) {
  return Tt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function ci() {
  var t;
  const e = (t = bt(Hn)) == null ? void 0 : t.store;
  return Tt((e == null ? void 0 : e.subscribe) ?? bh, (e == null ? void 0 : e.getSnapshot) ?? ta, (e == null ? void 0 : e.getSnapshot) ?? ta);
}
function Bt(e) {
  var a;
  const t = (a = bt(Hn)) == null ? void 0 : a.store, n = bt(li);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  C(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), C(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class wh extends tl {
  constructor() {
    super(...arguments);
    ho(this, "state", { failed: !1 });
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
const Sh = un(function({ extensions: t }) {
  return /* @__PURE__ */ m(be, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(wh, { id: n, children: /* @__PURE__ */ m(kh, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function kh({ id: e, title: t, children: n }) {
  const r = K(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(li.Provider, { value: r, children: n });
}
function Th({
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
      J,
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
const na = 5e4, Eh = 2e4;
function Yn(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function bw(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Ph(e, t = null) {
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
function Rh(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function ui(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function vw(e, t) {
  var r;
  const n = ui(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function ww(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Ih(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Mh(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Mh(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function xh(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Ih(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Rh(o.selection, n),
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
function Nh(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Yn(e.question.text, na), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Yn(e.answer.text, na),
      thought: e.answer.thought ? Yn(e.answer.thought, Eh) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Ah(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function _h(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Lh(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Ch(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const en = "draft";
function Zn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function an(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function $h({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = x([]), [a, s] = x(null), [i, l] = x(null), [c, u] = x(""), d = A(t);
  d.current = t, C(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let w = !0;
    return e.list(t).then(
      (b) => {
        w && o(Zn(b));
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
  }, h = _(async (w, b, S) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const k = await e.create({ documentId: d.current, anchor: w, body: b, ...S ? { source: S } : {} }).catch(f);
    return o((P) => Zn([...P.filter((M) => M.id !== k.id), k])), k;
  }, [e]), g = _(async (w, b) => {
    if (!e) return;
    if (w === en) {
      if (!i) return;
      const k = await h(i, b);
      l(null), s({ id: k.id, editing: !1 });
      return;
    }
    u("");
    const S = await e.update(d.current, w, { body: b }).catch(f);
    o((k) => Zn(k.map((P) => P.id === S.id ? S : P))), s({ id: S.id, editing: !1 });
  }, [e, i, h]), p = _(async (w) => {
    if (w === en) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, w).catch(f), o((b) => b.filter((S) => S.id !== w)), s((b) => (b == null ? void 0 : b.id) === w ? null : b));
  }, [e]), y = _((w) => {
    l(w), s({ id: en, editing: !0 });
  }, []), v = _(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: h, save: g, remove: p, startDraft: y, close: v };
}
function Dh(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Oh(e, t, n) {
  var o;
  const r = ui(e);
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
function zh({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(Nr, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Fh({ saved: e, onShow: t, onDone: n }) {
  return C(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ N(be, { children: [
    /* @__PURE__ */ m(Nr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ N("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(J, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ N("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
function Bh({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ m("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ N(J, { className: "reader-notes-row", onClick: () => t(n), title: an(n.body, 120), children: [
    /* @__PURE__ */ m("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ m("span", { className: "reader-notes-title", children: an(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ m("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let Sn = null;
function Hh() {
  return Sn || (Sn = import("marked").catch((e) => {
    throw Sn = null, e;
  })), Sn;
}
function Uh(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function jh(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Uh(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Wh = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Kh(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Wh, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function qh({ body: e, onCite: t }) {
  const n = A(null);
  return C(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await Hh(), { text: s, slots: i } = ms(Kh(e), { bareLatex: !0 }), l = String(a.parse(s, { async: !1 })), c = i.length ? await hs(l, i) : l;
        o && jh(r, c, "");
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
function Vh({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? en, [i, l] = x((e == null ? void 0 : e.body) ?? ""), [c, u] = x(!1), [d, f] = x(!1);
  C(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const h = async (g) => {
    u(!0);
    try {
      await g();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ N(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${an(e.body)}` : "记一笔",
      onPointerDown: (g) => g.stopPropagation(),
      onKeyDown: (g) => {
        g.key === "Escape" && (g.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ N("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ m(os, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(J, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(Ze, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ N("form", { className: "reader-note-edit", onSubmit: (g) => {
          g.preventDefault(), i.trim() && h(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ m(
            fs,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (g) => l(g.target.value),
              onKeyDown: (g) => {
                g.key === "Enter" && (g.metaKey || g.ctrlKey) && (g.preventDefault(), i.trim() && h(() => r.save(s, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ N("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ m(J, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(J, { type: "submit", variant: "primary", size: "sm", pending: c, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ N(be, { children: [
          /* @__PURE__ */ m(qh, { body: e.body, onCite: a }),
          /* @__PURE__ */ N("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ N(J, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(Il, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            d ? /* @__PURE__ */ N(be, { children: [
              /* @__PURE__ */ m("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ m(J, { variant: "ghost", size: "sm", onClick: () => f(!1), children: "不删" }),
              /* @__PURE__ */ m(J, { variant: "danger", size: "sm", pending: c, onClick: () => void h(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ N(be, { children: [
              /* @__PURE__ */ m(J, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => f(!0), children: /* @__PURE__ */ m(as, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ m(J, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(Ml, { size: 13, "aria-hidden": !0 }) })
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Jh({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = e.notes.filter((d) => d.anchor.page === t), l = e.draft && e.draft.page === t ? e.draft : null;
  if (!i.length && !l) return null;
  const c = (d) => {
    var f;
    return Math.round((((f = d.point) == null ? void 0 : f.y) ?? 0.04) * n);
  }, u = [
    ...i.map((d) => ({ note: d, anchor: d.anchor, id: d.id })),
    ...l ? [{ note: null, anchor: l, id: en }] : []
  ];
  return /* @__PURE__ */ m("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: u.map(({ note: d, anchor: f, id: h }) => {
    var p, y;
    const g = ((p = e.open) == null ? void 0 : p.id) === h;
    return /* @__PURE__ */ N("div", { className: "reader-note-pin-slot", style: { top: c(f) }, "data-open": g ? "true" : void 0, children: [
      /* @__PURE__ */ m(
        J,
        {
          className: "reader-note-pin",
          "data-draft": d ? void 0 : "true",
          "aria-expanded": g,
          "aria-label": d ? `笔记：${an(d.body)}` : "正在记的这一笔",
          title: d ? an(d.body, 80) : "正在记的这一笔",
          onPointerDown: (v) => v.stopPropagation(),
          onClick: () => g ? e.close() : e.setOpen({ id: h, editing: !d }),
          children: /* @__PURE__ */ m(os, { size: 12, "aria-hidden": !0 })
        }
      ),
      g && (s || !a || a === f.pane) ? /* @__PURE__ */ m(Vh, { note: d, anchor: f, editing: ((y = e.open) == null ? void 0 : y.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, h);
  }) });
}
function Gh([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function di(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Gh(o, t));
}
function Xh(e, t, n = 0.06) {
  if (!(t != null && t.width) || !t.height) return null;
  const r = [...e.blockBox ? [e.blockBox] : [], ...e.sentenceBoxes ?? []];
  if (!r.length) return null;
  const o = Math.min(...r.map((d) => d[0])) / t.width, a = Math.max(...r.map((d) => d[2])) / t.width;
  let s = Math.min(...r.map((d) => d[1])) / t.height, i = Math.max(...r.map((d) => d[3])) / t.height;
  if (i - s < n) {
    const d = (n - (i - s)) / 2;
    s = Math.max(0, s - d), i = Math.min(1, i + d);
  }
  const l = 0.015, c = Math.max(0, o - l), u = Math.max(0, s - l);
  return { left: c, top: u, width: Math.min(1, a + l) - c, height: Math.min(1, i + l) - u };
}
function Yh(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Zh = 4200, Qh = 314;
function ep(e) {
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
function tp({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = x(null);
  C(() => {
    let s = !0;
    return n(t).then((i) => {
      s && o(i);
    }), () => {
      s = !1;
    };
  }, [t, n]);
  const a = r ? Xh(t, r) : null;
  return !t.page || !a ? null : /* @__PURE__ */ N("div", { className: "reader-cite-preview", children: [
    /* @__PURE__ */ m(hn, { pdf: e, page: t.page, region: a, cssWidth: Qh, label: `第 ${t.page} 页上的出处` }),
    di(t, r).map((s, i) => /* @__PURE__ */ m("span", { className: "reader-cite-preview-box", style: Yh(s, a) }, i))
  ] });
}
function np({ flash: e, page: t, width: n, height: r }) {
  return !e || e.page !== t ? null : /* @__PURE__ */ m("div", { className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((o, a) => /* @__PURE__ */ m("span", { style: { left: o.left * n, top: o.top * r, width: o.width * n, height: o.height * r } }, a)) }, e.serial);
}
function rp({ port: e, jobId: t, regions: n, metadata: r, jumpToBlock: o, goToPage: a, pdf: s }) {
  const i = A(/* @__PURE__ */ new Map()), [l, c] = x(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (v) => {
    var b, S;
    const w = v.itemId ? n.find((k) => k.itemId === v.itemId) : null;
    return ((b = mt(w, r, "source")) == null ? void 0 : b.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((k) => k.page === v.page)) ?? null;
  };
  const h = _(async (v) => {
    const w = f.current(v);
    if (w || !v.page || !s) return w;
    const b = v.page;
    return d.current.has(b) || d.current.set(b, s.getPage(b).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(b);
  }, [s]);
  C(() => {
    if (!l) return;
    const v = setTimeout(() => c(null), Zh);
    return () => clearTimeout(v);
  }, [l]), C(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const g = _((v) => {
    if (!v.found || !v.page) return;
    v.itemId ? o(v.itemId, "source") : a(v.page, "source");
    const w = v.page;
    h(v).then((b) => c({ page: w, boxes: di(v, b), serial: Date.now() }));
  }, [o, a, h]), p = _(async (v) => {
    let w = i.current.get(v);
    !w && u && t && ([w] = await u(t, [v]).catch(() => []), w && i.current.set(v, w)), w && g(w);
  }, [u, t, g]);
  return { citations: K(() => u && t ? {
    resolve: async (v) => {
      const w = await u(t, v);
      for (const b of w) i.current.set(b.ref, b);
      return w.map(ep);
    },
    open: (v) => {
      const w = i.current.get(v.ref);
      w && g(w);
    },
    preview: s ? (v) => {
      const w = i.current.get(v.ref);
      return w != null && w.page ? /* @__PURE__ */ m(tp, { pdf: s, citation: w, sizeOf: h }) : null;
    } : void 0
  } : void 0, [u, t, g, s, h]), flash: l, openRef: u && t ? p : null };
}
const op = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ra = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function ap(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(op, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => sp(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function sp(e) {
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
    t += ra.test(o) || ra.test(a) ? r : ` ${r}`;
  }
  return t;
}
const ip = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function oa(e) {
  return ip.test(e);
}
function lp(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function cp(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (oa(l.text) || lp(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) oa(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function up(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? aa(s) : null;
    i && dp(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = aa(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function aa(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function dp(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const hr = ".textLayer, .reader-layout-page, .reader-html-page", kn = ".reader-layout-page", sa = "svg.reader-layout-math";
function pr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function fp(e) {
  var t, n;
  return ((t = pr(e.startContainer)) == null ? void 0 : t.closest(hr)) ?? ((n = pr(e.endContainer)) == null ? void 0 : n.closest(hr)) ?? null;
}
const mp = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, hp = /^[\p{Script=Latin}\p{N}(\[$]/u;
function pp(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${sa}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, h;
    if (c.matches(sa))
      u = `$${c.getAttribute("data-tex") || ""}$`, h = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const p = c.textContent || "", y = c.firstChild;
      let v = 0, w = p.length;
      y && y === e.startContainer && (v = e.startOffset), y && y === e.endContainer && (w = e.endOffset), u = p.slice(v, w), h = c.getAttribute("y");
      let b = 0;
      try {
        b = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, v > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const g = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && g !== o) n += `

`;
    else if (r !== null && h !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const p = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > p * 0.2 && mp.test(n) && hp.test(u) && (n += " ");
    }
    n += u, r = h, o = g, a = f;
  }
  return n;
}
function gp(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = pr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(kn)) ?? (n != null && n.querySelector(kn) ? n : null);
  if (r) {
    const o = r.matches(kn) ? [r] : [...r.querySelectorAll(kn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => pp(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function fi(e) {
  return ap(gp(e));
}
const yp = 4e3;
function bp(e, t, n) {
  if (e.length) {
    const o = jd(e, n), a = o ? Ks(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ia(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ee}]`)) ?? null;
  return r ? { text: fi(e).slice(0, yp), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function vp(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = mt(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = pt(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function wp({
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
  const l = Number(e.getAttribute(Ee)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Te) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, h = (r ? a.find((g) => g.itemId === r) ?? null : null) ?? (d ? vp(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (h == null ? void 0 : h.itemId) ?? null,
    selection: o,
    sourceText: `${(h == null ? void 0 : h.source.text) || (h == null ? void 0 : h.markdown) || ""}`.trim(),
    translatedText: `${(h == null ? void 0 : h.translatedBlockText) || (h == null ? void 0 : h.translated.text) || ""}`.trim(),
    section: bp(s, a, (h == null ? void 0 : h.source.page) ?? l),
    point: d
  };
}
function Sp(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ee}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ee)) || 0, i = (o.closest(`[${Te}]`) ?? o).getAttribute(Te) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function kp({ onDone: e, onCancel: t }) {
  const [n, r] = x(null), o = A(null), a = A(null);
  C(() => {
    const l = (c) => {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const s = (l, c) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return Sp(l, c);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ N(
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
        const d = am(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ m("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ m("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Tp = 50, mi = 2, Qn = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Ep() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function la(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Pp({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = x(!1), [i, l] = x(Qn), [c, u] = x(!1), [d, f] = x(""), [h, g] = x("idle"), [p, y] = x(null), [v, w] = x([]), b = _((z) => {
    y(z), w([]);
  }, []), S = _((z) => w((X) => [...X, z].slice(-mi)), []), [k, P] = x(() => /* @__PURE__ */ new Map()), M = A(/* @__PURE__ */ new Set()), R = A(/* @__PURE__ */ new Map()), D = (z) => {
    if (!z) return null;
    const X = R.current.get(z);
    return X || (O.current.records.some((G) => G.message_id === z) ? z : null);
  }, O = A(i);
  O.current = i;
  const T = A(t);
  T.current = t;
  const E = A(0), I = _(async (z, X, G, ue = []) => {
    if (!r) return;
    const ae = await r.messages(z.conversation_id, { limit: Tp, ...G ? { beforeSeq: G } : {} }), ee = [...ae.messages, ...ue];
    E.current += 1;
    const we = {
      conversation: z,
      main: X ?? z,
      records: ee,
      compactions: ae.compactions || [],
      hasMore: ae.has_more,
      key: `${z.conversation_id}:${E.current}`,
      initial: xh(ee, ae.compactions || [], T.current.documentId)
    };
    O.current = we, l(we);
  }, [r]), $ = _(async () => {
    s(!0);
    const z = O.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const X = await r.main(T.current.documentId || void 0);
        await I(X, X);
      } catch (X) {
        f(X instanceof Error ? X.message : String(X));
      } finally {
        u(!1);
      }
    }
  }, [r, I]), F = _((z) => {
    b(z), $();
  }, [$]), q = A(t.documentId);
  C(() => {
    q.current !== t.documentId && (q.current = t.documentId, O.current = Qn, l(Qn), b(null), P(/* @__PURE__ */ new Map()), R.current.clear(), a && $());
  }, [t.documentId, a, $]);
  const V = _(async () => {
    const z = O.current, X = z.records[0];
    if (!(!z.conversation || !X || !z.hasMore)) {
      u(!0);
      try {
        await I(z.conversation, z.main, X.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [I]), re = _(async (z) => {
    const X = () => O.current.records.some((G) => G.message_id === z);
    for (let G = 0; G < 20 && !X() && O.current.hasMore; G += 1) await V();
    for (const [G, ue] of R.current) if (ue === z) return G;
    return X() ? z : null;
  }, [V]), ie = _(async (z) => {
    const G = O.current.conversation;
    if (!r || !G) return;
    for (const Y of z.memoryIds) M.current.add(Y);
    let ue = z.memoryIds;
    if (!ue.length && o && z.startedAt) {
      const Y = _h(
        await o.list({ source_conversation_id: G.conversation_id, created_after: Ah(z.startedAt) }).catch(() => []),
        M.current
      );
      for (const ve of Y) M.current.add(ve.id);
      ue = Y.map((ve) => ve.id);
      const me = z.answerId;
      Y.length && me && P((ve) => new Map(ve).set(me, Y));
    }
    const ae = Nh({ ...z, memoryIds: ue }, T.current.documentId, Ep(), D(z.editedFrom));
    let ee;
    try {
      ee = await r.append(G.conversation_id, ae);
    } catch (Y) {
      if (G.kind !== "side" || !/ask_conversation_not_open/.test(la(Y))) throw Y;
      await r.reopen(G.conversation_id), ee = await r.append(G.conversation_id, ae);
    }
    const [we, Re] = ee.messages;
    z.questionId && we && R.current.set(z.questionId, we.message_id), z.answerId && Re && R.current.set(z.answerId, Re.message_id), l((Y) => {
      var me;
      return ((me = Y.conversation) == null ? void 0 : me.conversation_id) === G.conversation_id ? { ...Y, conversation: ee.conversation, records: [...Y.records, ...ee.messages] } : Y;
    }), n == null || n(ee.messages), ee.compaction_due && G.kind === "main" && r.compact(G.conversation_id).catch(() => {
    });
  }, [r, o, n]), ne = _(async (z) => {
    const X = O.current.conversation, G = D(z);
    if (!r || !X || !G) return null;
    try {
      await r.supersede(X.conversation_id, G);
    } catch (ee) {
      if (!/ask_message_superseded/.test(la(ee))) throw ee;
    }
    const ue = O.current.records.find((ee) => ee.message_id === G), ae = O.current.records.findIndex((ee) => ee.message_id === G);
    return l((ee) => ({ ...ee, records: ee.records.map((we, Re) => Re >= ae && ae >= 0 && !we.superseded_at ? { ...we, superseded_at: "now" } : we) })), (ue == null ? void 0 : ue.selection) ?? null;
  }, [r]), he = _((z) => {
    ie(z).catch((X) => f(`这一轮没存上：${X instanceof Error ? X.message : String(X)}`));
  }, [ie]), se = _(async (z) => {
    var ue;
    const X = O.current, G = X.main;
    if (!(!r || !G || ((ue = X.conversation) == null ? void 0 : ue.kind) !== "main")) {
      f("");
      try {
        const ae = Lh(X.records, z), ee = await r.fork({
          parent_id: G.conversation_id,
          ...ae ? { forked_from_message_id: ae } : {},
          title: Ch(z.text),
          ...T.current.documentId ? { document_id: T.current.documentId } : {}
        });
        await I(ee, G);
      } catch (ae) {
        f(`开不了副对话：${ae instanceof Error ? ae.message : String(ae)}`);
      }
    }
  }, [r, I]), ye = _(async (z) => {
    const X = O.current.main;
    if (r)
      try {
        await I(await r.get(z), X);
      } catch (G) {
        f(`打不开副对话：${G instanceof Error ? G.message : String(G)}`);
      }
  }, [r, I]), ce = _(async () => {
    const z = O.current.main;
    z && await I(z, z).catch(() => {
    });
  }, [I]), de = _(async () => {
    const z = O.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      g("busy");
      try {
        await r.close(z.conversation_id), g("idle"), await ce();
      } catch {
        g("failed");
      }
    }
  }, [r, ce]), ge = _(async () => r != null && r.archived ? r.archived(T.current.documentId) : [], [r]), Pe = _(async (z) => {
    f(""), b(null);
    try {
      await I(z, O.current.main);
    } catch (X) {
      f(`打不开这个对话：${X instanceof Error ? X.message : String(X)}`);
    }
  }, [I, b]), fe = _(async () => {
    const z = O.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const X = await r.main(T.current.documentId || void 0);
    await I(X, X);
  }, [r, I]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: p,
    setPending: b,
    extras: v,
    addExtra: S,
    closingSide: h,
    notices: k,
    persistent: !!r,
    openMain: $,
    ask: F,
    close: _(() => s(!1), []),
    loadEarlier: V,
    locate: re,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: D,
    onTurn: he,
    rewrite: ne,
    fork: se,
    openSide: ye,
    backToMain: ce,
    closeSide: de,
    archiveMain: fe,
    listArchived: ge,
    viewArchived: Pe,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ca(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Ph({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Rp({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = x([]), s = A(0), i = A(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  C(() => {
    var h, g;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (p) => {
      !d && p.length && a((y) => [...y, ...p]);
    };
    return (h = e.threads) == null || h.list(t).then(
      (p) => f(p.map((y) => ({ key: l(), anchor: y.anchor, threadId: y.threadId, title: y.title }))),
      () => {
      }
    ), (g = e.conversations) == null || g.bookMessages(t).then(
      (p) => f(p.map((y) => ca(y, l(), i.current)).filter((y) => !!y)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = _((d) => {
    const f = d.filter((h) => !h.document_id || h.document_id === t).map((h) => ca(h, l(), i.current)).filter((h) => !!h);
    f.length && a((h) => [...h.filter((g) => !f.some((p) => p.messageId === g.messageId)), ...f]);
  }, [t]), u = _((d) => a((f) => f.filter((h) => h.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
const Ip = Ga(() => import("./ReaderAskPanel-yq9OFWJT.js"));
function Mp({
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
  pdfDocuments: h,
  loadTranslatedPdf: g,
  currentPage: p,
  visibleMode: y,
  activePanel: v = null,
  panelHost: w = null
}) {
  const b = K(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = _((L, H, j) => {
    const W = L ? o.find((pn) => pn.itemId === L) : null, te = W ? mt(W, a, H) : null, Fe = te && te.box.page === j ? pt(te, 1, 1) : null;
    return Fe ? { x: Fe.left, y: Fe.top } : null;
  }, [o, a]), k = Rp({ port: e, documentId: t, resetKey: l, pointOf: S }), P = Pp({ port: e, book: b, onAppended: k.addRecords }), M = $h({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), R = rp({ port: e, jobId: n, regions: o, metadata: a, jumpToBlock: f, goToPage: c, pdf: h.source }), [D, O] = x(null), [T, E] = x(null), I = _(
    (L, H, j, W) => wp({
      pageElement: (L == null ? void 0 : L.closest(`[${Ee}]`)) ?? null,
      clientX: H,
      clientY: j,
      itemId: i(),
      selection: W,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), $ = _(() => {
    var H;
    const L = ia(((H = globalThis.getSelection) == null ? void 0 : H.call(globalThis)) ?? null);
    return !L.text || !L.element || !L.rect ? null : I(L.element, L.rect.left + L.rect.width / 2, L.rect.top + L.rect.height / 2, L.text);
  }, [I]), [F, q] = x(null), [V, re] = x(null), ie = A({ visible: P.visible, pending: P.pending, legacy: T });
  ie.current = { visible: P.visible, pending: P.pending, legacy: T };
  const ne = _((L) => {
    const { visible: H, pending: j, legacy: W } = ie.current;
    if (H && !W && j && !xp(j, L)) {
      q(L);
      return;
    }
    q(null), E(null), P.ask(L);
  }, [P.ask]);
  C(() => {
    (!P.pending || !P.visible) && q(null);
  }, [P.pending, P.visible]);
  const he = K(() => F ? {
    label: Np(F),
    replace: () => {
      q(null), P.setPending(F);
    },
    ...P.extras.length < mi ? {
      add: () => {
        q(null), P.addExtra(F);
      }
    } : {},
    dismiss: () => q(null)
  } : null, [F, P.extras.length, P.setPending, P.addExtra]);
  C(() => {
    if (!e) return;
    const L = (H) => {
      var te;
      if (H.key !== "?" || H.metaKey || H.ctrlKey || H.altKey || H.defaultPrevented) return;
      const j = H.target;
      if ((te = j == null ? void 0 : j.closest) != null && te.call(j, "input, textarea, select, [contenteditable='true']")) return;
      const W = $();
      W && (H.preventDefault(), H.stopImmediatePropagation(), ne(W));
    };
    return window.addEventListener("keydown", L, !0), () => window.removeEventListener("keydown", L, !0);
  }, [e, $, ne]);
  const se = A(h);
  se.current = h;
  const ye = A(g);
  ye.current = g;
  const ce = _(async ({ page: L, pane: H, region: j, canvas: W }) => {
    var pn;
    const te = se.current[H] ?? (H === "translated" ? await ((pn = ye.current) == null ? void 0 : pn.call(ye)) ?? null : null);
    let Fe;
    if (te)
      Fe = await sm(te, L, j);
    else {
      const fo = W ?? document.querySelector(`[${Te}="${H}"] [${Ee}="${L}"] canvas`);
      if (!fo) throw new Error(`第 ${L} 页还没画出来，翻到那一页再试`);
      Fe = await im(fo, j);
    }
    return new File([Fe], lm(L, j), { type: "image/png" });
  }, []), [de, ge] = x(null), Pe = A(P.pending);
  Pe.current = P.pending;
  const fe = K(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(xl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const L = Pe.current, H = (L == null ? void 0 : L.pane) || (y === "translated" ? "translated" : "source");
      return ce({ page: (L == null ? void 0 : L.page) || p() || 1, pane: H, region: Bn });
    }
  }], [ce, p, y]), [z, X] = x(!1), [G, ue] = x(""), ae = _(async (L) => {
    X(!1), ue("");
    try {
      const H = await ce(L), j = I(L.point.target, L.point.x, L.point.y, "");
      ge((W) => ({ id: ((W == null ? void 0 : W.id) || 0) + 1, files: [H] })), j ? ne({ ...j, itemId: null, sourceText: "", translatedText: "" }) : P.openMain();
    } catch (H) {
      ue(H instanceof Error ? H.message : String(H));
    }
  }, [ce, I, ne]), ee = _(() => X(!1), []), we = _(() => {
    ue(""), X((L) => !L);
  }, []), Re = _(async (L) => {
    if (L.threadId && (e != null && e.threads) && t) {
      try {
        const H = await e.threads.get(t, L.threadId);
        E({ anchor: H.anchor || L.anchor, messages: H.messages || [], mark: L });
      } catch {
        E({ anchor: L.anchor, messages: [], mark: L });
      }
      return;
    }
    await Y(L.messageId);
  }, [e, t]), Y = async (L) => {
    E(null), await P.openMain();
    const H = L ? await P.locate(L) : null;
    H && re((j) => ({ id: H, serial: ((j == null ? void 0 : j.serial) || 0) + 1 }));
  }, me = A(Y);
  me.current = Y;
  const ve = _((L) => {
    var H;
    return void me.current((H = L.source) == null ? void 0 : H.messageId);
  }, []), U = K(() => M.enabled ? zh({
    anchorOf: (L) => Oh(L, S, y === "translated" ? "translated" : "source"),
    sourceOf: (L) => {
      var W;
      const H = (W = P.view.conversation) == null ? void 0 : W.conversation_id, j = L ? P.storedIdOf(L) : null;
      return H && j ? { conversationId: H, messageId: j } : null;
    },
    save: (L, H, j) => {
      M.create(L, H, j).then(
        (W) => O((te) => ({ note: W, error: "", serial: ((te == null ? void 0 : te.serial) || 0) + 1 })),
        (W) => O((te) => ({ note: null, error: W instanceof Error ? W.message : String(W), serial: ((te == null ? void 0 : te.serial) || 0) + 1 }))
      );
    }
  }) : null, [M.enabled, M.create, S, y, P.view.conversation, P.storedIdOf]), oe = _((L) => {
    c(L.anchor.page, L.anchor.pane), M.setOpen({ id: L.id, editing: !1 }), O(null);
  }, [c, M.setOpen]), le = _((L) => {
    var W;
    if (!e) return [];
    const H = ia(((W = globalThis.getSelection) == null ? void 0 : W.call(globalThis)) ?? null), j = I(L.target, L.clientX, L.clientY, H.element ? H.text : "");
    return j ? [{
      key: "ask",
      label: j.selection ? "问这段" : "在这里提问",
      hint: j.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: j.selection ? "提问" : void 0,
      onSelect: () => ne(j)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ue(""), X(!0);
      }
    }, ...M.enabled ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => M.startDraft(Dh(j, r))
    }] : []] : [];
  }, [e, I, ne, M.enabled, M.startDraft, r]), Ie = T ? {
    anchor: T.anchor,
    messages: T.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && T.mark.threadId ? () => {
      e.threads.remove(t, T.mark.threadId).catch(() => {
      }), k.removeMark(T.mark.key), E(null);
    } : void 0
  } : null, Me = K(() => d ? (L, H) => {
    d(L, H ?? void 0), requestAnimationFrame(() => f(L, "translated"));
  } : null, [d, f]), _e = _((L) => Vs(o, L), [o]), [Ve, ze] = x(0), Le = _(({ mode: L, width: H }) => {
    ze(L === "dock" ? Math.round(H) : 0);
  }, []), $e = !P.persistent || !!P.view.conversation || !!P.error, [De, Ue] = x(0);
  C(() => {
    if (!P.visible) return;
    Ue(p());
    let L = 0;
    const H = () => {
      window.clearTimeout(L), L = window.setTimeout(() => Ue(p()), 200);
    };
    return document.addEventListener("scroll", H, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", H, { capture: !0 }), window.clearTimeout(L);
    };
  }, [P.visible, p]);
  const et = e && (P.visible && $e || T) ? /* @__PURE__ */ m(Ja, { fallback: null, children: /* @__PURE__ */ m(
    Ip,
    {
      port: e,
      jobId: n,
      book: b,
      ask: P,
      legacy: Ie,
      onShowSelection: ({ page: L, pane: H }) => c(L, H),
      onJumpToPage: (L) => c(L),
      pageCount: u,
      onLayout: Le,
      dockTaken: v !== null,
      dockHost: w,
      onEditBlock: Me,
      canEditBlock: _e,
      attachTools: fe,
      attachRequest: de,
      reading: De > 0 ? { page: De, pane: y === "translated" ? "translated" : "source" } : null,
      contextOffer: he,
      focusMessage: V,
      extraAnswerActions: U ? [U] : void 0,
      citations: R.citations
    }
  ) }) : null, tt = _(() => O(null), []), je = z || G || D ? /* @__PURE__ */ N(be, { children: [
    z ? /* @__PURE__ */ m(kp, { onDone: (L) => void ae(L), onCancel: ee }) : null,
    G ? /* @__PURE__ */ N("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ue(""), children: [
      "截图没成：",
      G
    ] }) : null,
    /* @__PURE__ */ m(Fh, { saved: D, onShow: oe, onDone: tt })
  ] }) : null, B = P.visible && $e || !!T, Z = P.close, Q = _(() => {
    if (B) {
      E(null), Z();
      return;
    }
    P.openMain();
  }, [B, Z, P.openMain]);
  return { marks: k.marks, onMark: Re, menuItems: le, panel: et, overlay: je, cropping: z, toggleCrop: we, open: P.openMain, toggle: Q, showing: B, reserveRight: B ? Ve : 0, enabled: !!e, notes: M, showNote: oe, backToConversation: ve, citationFlash: R.flash, openCitation: R.openRef };
}
function xp(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Np(e) {
  const t = [...e.selection].length;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : "这一块"}`;
}
const Ap = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function _p() {
  const e = Et(), t = K(() => {
    try {
      return Qe().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = Mp({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: h, notes: g, showNote: p, backToConversation: y, citationFlash: v, openCitation: w } = n, b = g.enabled, S = K(() => u ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: ss,
      pressed: f,
      onClick: d
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Nl,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...b ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: g.notes.length ? `笔记（${g.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: Nr,
      place: "bottom",
      popup: (k) => /* @__PURE__ */ m(Bh, { notes: g, onPick: (P) => {
        k(), p(P);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: r.length || g.notes.length || g.draft || v ? ({ page: k, width: P, height: M, pane: R }) => /* @__PURE__ */ N(be, { children: [
      R === "source" ? /* @__PURE__ */ m(np, { flash: v, page: k, width: P, height: M }) : null,
      r.length ? /* @__PURE__ */ m(Th, { marks: r, page: k, height: M, onOpen: o }) : null,
      b ? /* @__PURE__ */ m(Jh, { notes: g, page: k, height: M, onBack: y, onCite: w, pane: R, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: Ap,
    reserveRight: h,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, h, l, c, b, g, p, y, e.visibleMode, v, w]);
  return Bt(S), /* @__PURE__ */ N(be, { children: [
    s,
    i
  ] });
}
const Lp = { id: "ask", title: "提问", Component: _p };
function gr() {
  try {
    return Qe().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Cp(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function $p(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Dp(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Op({ documentId: e, jobId: t }) {
  const [n, r] = x([]), [o, a] = x(null);
  C(() => {
    r([]);
    const i = gr();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const s = $p(n, t, o);
  return K(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function zp({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = x(null), [s, i] = x(""), [l, c] = x(""), u = A(0);
  C(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = _((g) => {
    const p = gr(), y = n.find((w) => w.versionId === g);
    if (!p || !y || !e) return;
    const v = ++u.current;
    i(g), c(""), (async () => {
      const w = Qe(), b = await p.resolveJob(e, g);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: g, name: y.name, jobId: b, url: k, regions: Cp(Ya(S.regionsPayload)) };
    })().then((w) => {
      v === u.current && a(w);
    }).catch((w) => {
      v === u.current && c((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      v === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), h = _(async () => {
    var y, v;
    const g = gr();
    if (!g || !o || !e) return;
    try {
      await g.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const p = (y = globalThis.location) == null ? void 0 : y.href;
    p && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", Dp(p, o.jobId))), a(null);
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
    adopt: h
  }), [n, r, o, s, l, d, f, h]);
}
function Fp(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Al,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(qm, { compare: e, onDone: t })
  } : null;
}
function Bp(e) {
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
function Hp() {
  var i;
  const e = Et(), t = zp({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  C(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const a = t.clear;
  C(() => {
    n !== "compare" && a();
  }, [n, a]);
  const s = K(() => {
    const l = Fp(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: Bp(t) };
  }, [t]);
  return Bt(s), null;
}
const Up = { id: "compare", title: "对比版本", Component: Hp }, jp = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Tn = 1.5;
function Wp(e, t) {
  const n = Oe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Kp(e) {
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
function qp({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = K(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((h, g) => (h.readingOrder ?? 0) - (g.readingOrder ?? 0));
    for (const h of d) {
      const g = Wp(h, a);
      if (!g) continue;
      const p = mt(h, o, "source");
      if (!p || p.box.page !== e) continue;
      const y = pt(p, t, n);
      !y || y.width < 2 || y.height < 2 || (!u && ((f = p.pageSize) != null && f.width) && (u = t / p.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: h.itemId,
          translatedText: g.content,
          status: "html",
          kind: g.kind,
          sourceText: h.source.text || "",
          typography: a === "source" && g.kind !== "display_formula" ? { font_family: jp } : void 0,
          rect: {
            left: y.left - Tn,
            top: y.top - Tn,
            width: y.width + Tn * 2,
            height: y.height + Tn * 2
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
      children: /* @__PURE__ */ m(Hr, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const Vp = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ua = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Jp() {
  var P;
  const e = Et(), [t, n] = x(null), [r, o] = x(0), [a, s] = x(!1), i = K(() => Kp(e.regions), [e.regions]), l = Hc(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", h = ((P = c == null ? void 0 : c.source.background) == null ? void 0 : P.url) || "", [g, p] = x(null);
  C(() => {
    if (p(null), !h) return;
    const M = new AbortController();
    return Ss(h, M.signal).then((R) => {
      !M.signal.aborted && R && p(R);
    }).catch((R) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => M.abort();
  }, [h]);
  const y = !e.sourceOnly, { metadata: v, visibleMode: w, setWorkspace: b, translatedPane: S } = e, k = K(() => {
    const M = (R) => {
      n(R), o(Date.now()), R && w === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: _l,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ N("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Vp.filter((D) => D.value !== "translated" || y).map((D) => /* @__PURE__ */ m(
            J,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === D.value,
              title: D.hint,
              onClick: () => {
                M(D.value), R();
              },
              children: D.label
            },
            D.label
          )),
          t === "translated" && d ? /* @__PURE__ */ N(be, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ N("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ua[d.reason] || ua.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ m(
              J,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), R();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ N(be, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ N(be, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": S.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  S.setUsePdf(!S.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ N(be, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((D) => !D), t || M("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: D, height: O, pane: T, active: E }) => !E || T !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ m(
        jr,
        {
          source: c.source,
          page: R,
          width: D,
          height: O,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: g
        }
      ) : /* @__PURE__ */ m(
        qp,
        {
          page: R,
          width: D,
          height: O,
          regions: i.get(R) ?? [],
          metadata: v,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, v, y, w, b, c, a, d, f, u, g, S]);
  return Bt(k), null;
}
const Gp = { id: "html-page", title: "HTML 页", Component: Jp }, hi = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], da = { pen: 35e-4, highlighter: 0.018 }, fa = 0.015, yr = "retainpdf.reader.ink.v1:";
function ma(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(yr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Xp(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(yr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(yr + e);
    } catch {
    }
}
function Yp(e, t, n, r, o, a) {
  const s = fa * fa;
  return e.filter((i) => pi(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function pi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Zp(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Qp(e) {
  const [t, n] = x(null), [r, o] = x(hi[0].key), [a, s] = x(() => ma(e)), i = A(a), l = A([]);
  C(() => {
    const p = ma(e);
    i.current = p, s(p), l.current = [];
  }, [e]);
  const c = _((p) => {
    i.current = p, s(p), Xp(e, p);
  }, [e]), u = _((p) => {
    const y = i.current, v = p(y);
    v !== y && (l.current = [...l.current.slice(-49), y], c(v));
  }, [c]), d = _((p) => {
    p.points.length < 1 || u((y) => [...y, { ...p, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = _((p) => {
    p.length && u((y) => y.filter((v) => !p.includes(v.id)));
  }, [u]), h = _((p) => {
    u((y) => y.some((v) => v.page === p) ? y.filter((v) => v.page !== p) : y);
  }, [u]), g = _(() => {
    const p = l.current.pop();
    p && c(p);
  }, [c]);
  return K(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: g, clearPage: h }),
    [t, r, a, d, f, g, h]
  );
}
const eg = [
  { tool: "pen", label: "画笔", Icon: Nn },
  { tool: "highlighter", label: "荧光笔", Icon: Ll },
  { tool: "eraser", label: "橡皮", Icon: Cl }
];
function tg(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ng({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ N(be, { children: [
    eg.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ m(
      J,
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
    hi.map((o) => /* @__PURE__ */ m(
      J,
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
    /* @__PURE__ */ m(J, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m($l, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(as, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ m(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ m(Ze, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ha({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(ng, { ink: e, page: t, onPick: n }) });
}
function rg(e) {
  const t = A(e);
  t.current = e, C(() => {
    const n = (r) => {
      if (tg(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const og = "reader-ink-layer";
function ag(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function pa({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: ag(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function sg({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = x(null), i = A(!1), l = o.strokes.filter((p) => pi(p, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (p) => {
    const y = p.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (p.clientX - y.left) / Math.max(1, y.width))),
      Math.min(1, Math.max(0, (p.clientY - y.top) / Math.max(1, y.height)))
    ];
  }, d = (p, y) => o.erase(Yp(o.strokes, e, t, p, y, r / Math.max(1, n))), f = (p) => {
    if (!o.tool || p.button !== 0) return;
    p.preventDefault(), p.stopPropagation(), p.currentTarget.setPointerCapture(p.pointerId), i.current = !0;
    const [y, v] = u(p);
    o.tool === "eraser" ? d(y, v) : s([[y, v]]);
  }, h = (p) => {
    if (!i.current || !o.tool) return;
    p.stopPropagation();
    const [y, v] = u(p);
    o.tool === "eraser" ? d(y, v) : s((w) => w ? Zp(w, y, v) : [[y, v]]);
  }, g = (p) => {
    i.current && (i.current = !1, p.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: da[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ N(
    "svg",
    {
      className: og,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: h,
      onPointerUp: g,
      onPointerCancel: g,
      children: [
        l.map((p) => /* @__PURE__ */ m(pa, { stroke: p, width: n, height: r }, p.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(pa, { stroke: { tool: o.tool, color: o.color, width: da[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const ig = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function lg(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Nn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ N("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(Nn, { ...xe }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ m(ha, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ m(ha, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ m(sg, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: ig
  };
}
function cg() {
  const e = Et(), t = Qp(e.resetKey);
  rg(t);
  const n = K(() => lg(t), [t]);
  return Bt(n), null;
}
const ug = { id: "ink", title: "画笔", Component: cg };
function dg(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const fg = Ga(() => import("./ReaderMarkdownPanel-CiADGXzC.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), gi = { id: "markdown", label: "Markdown", short: "MD", Icon: Dl, needsJob: !0 };
function mg() {
  const e = Et(), t = e.activePanel === gi.id;
  if (!dg(t)) return null;
  const r = /* @__PURE__ */ m(Ja, { fallback: null, children: /* @__PURE__ */ m(fg, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? ps(r, e.panelHost) : r;
}
const hg = {
  id: "markdown",
  title: "Markdown",
  Component: mg,
  panels: [gi]
}, yi = "reader-xref", br = "data-xref", Yt = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, pg = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Yt})`), gg = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function vr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function yg(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function bg(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function vg(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = Oe(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function wg(e, t, n) {
  return (e.find((o) => Oe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Sg(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Oe(r), s = bg(r);
    if (a === "formula") {
      for (const g of s.matchAll(gg)) {
        const p = vr(g[1]);
        p && n({ key: `equation:${p}`, kind: "equation", label: p, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = pg.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = yg(i[1]), u = vr(i[2]), d = vg(e, o, c), f = [...d.map((g) => g.itemId), r.itemId], h = new Map(e.map((g, p) => [g.itemId, p]));
    f.sort((g, p) => (h.get(g) ?? 0) - (h.get(p) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: wg(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const kg = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Yt})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Yt})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Yt})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Yt})\s*[）)]`, "g"), kind: () => "equation" }
];
function Tg(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of kg) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = vr(s[s.length - 1]), c = `${a(i)}:${l}`;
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
function Eg(e, t) {
  return Tg(e, t).map((n) => ({ start: n.start, end: n.end, className: yi, attrs: { [br]: n.key } }));
}
const Pg = { figure: "图", table: "表", equation: "式" };
function ga(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Pg[e.kind]} ${e.label}`;
}
const ya = { figure: "图", table: "表", formula: "公式", text: "文字" }, lt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Rg(e, t, n) {
  const r = mt(e, t, n), o = r ? pt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = Zs({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Ig(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = mt(u, t, n), f = d ? pt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = Zs({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function Mg(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function xg(e, t) {
  const n = (o) => {
    const a = Oe(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Ng({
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
  const l = t.find((T) => T.itemId === e) ?? null, c = K(() => l ? xg(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = x(lt.indexOf(1)), h = lt[d], g = A(null), [p, y] = x(0);
  Ae(() => {
    const T = g.current;
    if (!T) return;
    const E = () => y(T.clientWidth);
    E();
    const I = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return I == null || I.observe(T), () => I == null ? void 0 : I.disconnect();
  }, []);
  const v = _((T) => {
    const E = c[u + T];
    E && s(E.itemId);
  }, [c, u, s]);
  C(() => {
    const T = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), v(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), v(1);
      else if (E.key === "+" || E.key === "=")
        E.preventDefault(), f((I) => Math.min(lt.length - 1, I + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((I) => Math.max(0, I - 1));
      else if (E.key === "0")
        E.preventDefault(), f(lt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", T, !0), () => window.removeEventListener("keydown", T, !0);
  }, [i, v]), C(() => {
    const T = g.current;
    if (!T) return;
    const E = (I) => {
      !I.ctrlKey && !I.metaKey || (I.preventDefault(), f(($) => Math.max(0, Math.min(lt.length - 1, $ + (I.deltaY < 0 ? 1 : -1)))));
    };
    return T.addEventListener("wheel", E, { passive: !1 }), () => T.removeEventListener("wheel", E);
  }, []);
  const w = A(null);
  if (!l) return null;
  const b = Oe(l), S = o.map((T) => ({
    pane: T,
    pdf: (T === "translated" && a ? r.source : r[T]) ?? null,
    where: Rg(l, n, T)
  })).filter((T) => !!(T.pdf && T.where)), k = 16, P = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, P * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), R = S.length ? Mg(Math.max(120, (p - k * (S.length - 1) - 32) / S.length), M, S.map((T) => T.where.aspect)) : 0, D = ((O = S[0]) == null ? void 0 : O.where.page) ?? l.source.page;
  return /* @__PURE__ */ N("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ya[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ N("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ N("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ N("span", { className: "reader-zoom-title", children: [
          ya[b] ?? "这一块",
          " · 第 ",
          D,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ N("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m(yt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => v(-1), children: /* @__PURE__ */ m(Za, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(yt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => v(1), children: /* @__PURE__ */ m(is, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(yt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((T) => Math.max(0, T - 1)), children: /* @__PURE__ */ m(ls, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ N(J, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(lt.indexOf(1)), children: [
            Math.round(h * 100),
            "%"
          ] }),
          /* @__PURE__ */ m(yt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === lt.length - 1, onClick: () => f((T) => Math.min(lt.length - 1, T + 1)), children: /* @__PURE__ */ m(cs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(yt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(Ze, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ m(
        "div",
        {
          ref: g,
          className: "reader-zoom-body",
          onPointerDown: (T) => {
            const E = g.current;
            !E || T.button !== 0 || (w.current = { x: T.clientX, y: T.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(T.pointerId));
          },
          onPointerMove: (T) => {
            const E = g.current, I = w.current;
            !E || !I || (E.scrollLeft = I.left - (T.clientX - I.x), E.scrollTop = I.top - (T.clientY - I.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && p ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: T, pdf: E, where: I }) => /* @__PURE__ */ N("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ m("figcaption", { children: T === "source" ? "原文" : "译文" }) : null,
            T === "translated" && a ? /* @__PURE__ */ m(bi, { layout: a, pdf: E, where: I, cssWidth: R * h }) : /* @__PURE__ */ m(
              hn,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: I.page,
                region: I.fraction,
                cssWidth: R * h,
                label: `${T === "source" ? "原文" : "译文"}第 ${I.page} 页`
              }
            )
          ] }, T)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: p ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function bi({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ N("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(hn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ m(
          jr,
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
const Ag = 380, _g = 320, It = 8;
function Lg(e, t, n) {
  const r = Math.max(It, Math.min(e.left, n.width - t.width - It)), o = e.bottom + It, a = o + t.height <= n.height - It ? o : Math.max(It, e.top - It - t.height);
  return { left: r, top: a };
}
function Cg({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((h) => t.find((g) => g.itemId === h)).filter((h) => !!h);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const h of s) {
    const g = h === "translated" && !r.translated ? o : null, p = g ? r.source : r[h], y = p ? Ig(a, n, h) : null;
    if (p && y) {
      i = { pdf: p, where: y, layout: g };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(Ag, _g / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Lg(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ N("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ N("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: ga(e.target) }),
      /* @__PURE__ */ N("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(bi, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ m(hn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: ga(e.target) })
  ] });
}
const $g = 250;
function Dg(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Og(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function zg(e) {
  var n;
  const t = e;
  return !!((n = t == null ? void 0 : t.closest) != null && n.call(t, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Fg({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = x(null), [s, i] = x({ back: [], forward: [] }), l = A(s);
  l.current = s;
  const c = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = _(() => {
    const { shellEl: h, primaryPane: g } = u.current;
    return Qt(h, g);
  }, []);
  C(() => {
    if (!e) return;
    const h = (b) => {
      var S, k;
      return (k = (S = b.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${yi}`);
    }, g = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, p = (b) => {
      var M;
      const S = h(b);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(br) || "");
      if (!k) return;
      const P = ((M = S.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      g(), c.current = window.setTimeout(() => {
        const R = S.getBoundingClientRect();
        a({ target: k, pane: P, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, $g);
    }, y = (b) => {
      const S = h(b);
      !S || S.contains(b.relatedTarget) || (g(), a(null));
    }, v = (b) => {
      var R, D;
      const S = h(b);
      if (!S || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(br) || "");
      if (!k) return;
      b.preventDefault(), b.stopPropagation(), g(), a(null);
      const P = ((D = S.closest("[data-reader-pane]")) == null ? void 0 : D.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((O) => Dg(O, M)), u.current.follow(k, P);
    }, w = () => {
      g(), a(null);
    };
    return e.addEventListener("pointerover", p), e.addEventListener("pointerout", y), e.addEventListener("click", v, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      g(), e.removeEventListener("pointerover", p), e.removeEventListener("pointerout", y), e.removeEventListener("click", v, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = _((h) => {
    const g = d();
    if (!g) return !1;
    const p = Og(l.current, g, h);
    if (!p) return !1;
    const { shellEl: y, primaryPane: v } = u.current;
    return Ot(y, p.to, "auto", v) ? (i(p.history), !0) : !1;
  }, [d]);
  return C(() => {
    const h = (g) => {
      if (!g.altKey || g.metaKey || g.ctrlKey || g.shiftKey || g.defaultPrevented || g.key !== "ArrowLeft" && g.key !== "ArrowRight" || zg(g.target)) return;
      f(g.key === "ArrowLeft" ? "back" : "forward") && g.preventDefault();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [f]), {
    preview: o,
    closePreview: _(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const Bg = [
  { keys: "Alt+←", desc: "点了引用跳过去以后，回到原处" },
  { keys: "Alt+→", desc: "再跳回去" }
];
function Hg() {
  const e = Et(), t = K(() => Sg(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((s, i) => n(s.itemId, i), [n]), o = Fg({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = K(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Eg(s, t) : void 0,
    shortcuts: Bg
  }), [t]);
  return Bt(a), /* @__PURE__ */ N(be, { children: [
    o.preview ? /* @__PURE__ */ m(Cg, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ N(J, { className: "reader-xref-back", title: "回到跳之前读到的地方（Alt+←）", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(Ol, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Ug = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Hg }, ba = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), vi = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, jg = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Wg(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function er([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Ke(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Wg(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function Je(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function va(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Kg(e) {
  return e.role === "reviewer" ? `审校${er(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${er(e.range)}` : `翻译${er(e.range)}`;
}
function qg(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${vi[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Ke(c, r, u.map((d) => d.id), (d) => Je(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Ke(l, r, [c], (d) => Je(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Ke({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: Kg(c) }, r, o, (h) => Je(
        h,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Ke(a, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Ke(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => Je(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Ke(a, r, t.ok_ids, (f) => Je(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Ke(u, r, d, (f) => Je(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Ke(a, r, o, (u) => Je(u, n, `${jg[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Ke(a, r, o.slice(0, 1), (c) => Je(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? va(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Ke(a, r, o.slice(0, 1), (c) => Je(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? va(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Ke(a, r, o.slice(0, 1), (c) => Je(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function Vg(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Jg(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Gg = vi, Xg = 1800;
function Yg() {
  let e = ba, t = [];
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
      s && t.push(a), e = qg(e, a), o();
    },
    finish() {
      e = Vg(e), o();
    },
    reset(a = !0) {
      e = ba, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Zg(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), Xg) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function wi(e, t) {
  return Tt(e.subscribe, () => e.get().pages[t]);
}
function Qg(e) {
  return Tt(e.subscribe, e.get);
}
function ey({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = K(() => Yg(), [r]), a = Tt(o.subscribe, () => o.get().started), [s, i] = x(!0), [l, c] = x(/* @__PURE__ */ new Map()), [u, d] = x(!1), f = A(null), [h, g] = x("");
  C(() => {
    n && g(r);
  }, [n, r]);
  const p = h === r;
  C(() => {
    if (!e || !t || !p) return;
    const v = new AbortController();
    return e.stream(t, { signal: v.signal, onEvent: (w) => o.push(w) }).then(() => {
      v.signal.aborted || o.finish();
    }, () => {
    }), () => v.abort();
  }, [e, t, p, o]), C(() => {
    if (!a || !t) return;
    const v = ys();
    if (!v) return;
    const w = new AbortController();
    return v.fetchLayout(t, { signal: w.signal }).then(
      (b) => c(new Map(b.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), C(() => () => {
    var v;
    return (v = f.current) == null ? void 0 : v.call(f);
  }, [o]);
  const y = _((v) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = Zg(o, v, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: y };
}
const ty = 58;
function ny(e) {
  const [t, n] = x(null);
  return Ae(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + ty, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function ry({ trace: e, shellEl: t, total: n }) {
  const r = Qg(e.store), o = ny(t), [a, s] = x(0);
  if (C(() => {
    r.counts.terms && s((h) => h + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const h of Object.values(r.pages))
    for (const g of Object.values(h.items)) (g.status === "done" || g.status === "skipped" || g.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return ps(
    /* @__PURE__ */ N(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ N("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ m("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ m("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ m("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ N("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
            ] }, `terms-${a}`),
            /* @__PURE__ */ N("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ N("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ N("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ N(be, { children: [
              /* @__PURE__ */ N(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(zl, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ m(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(J, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(Ze, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const oy = 45, ay = 0.9;
function sy() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function iy(e, t = !0) {
  const n = [...e], r = !t || sy() || typeof requestAnimationFrame != "function", [o, a] = x(r ? n.length : 0), s = A(e), i = A(o);
  return C(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const l = [...e].length;
    if (r) {
      i.current = l, a(l);
      return;
    }
    let c = 0, u = performance.now();
    const d = (f) => {
      const h = (f - u) / 1e3;
      u = f;
      const g = l - i.current, p = Math.max(oy, g / ay);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(p * h))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : a(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const wa = {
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
function ly(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function cy({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = iy(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ N("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ m("del", { children: n.before }),
      /* @__PURE__ */ m("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ m("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ N("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ m("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function uy({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ N("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ N("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(J, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(Ze, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ N("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, a)) })
  ] });
}
function dy({ store: e, pageIdx: t }) {
  const n = wi(e, t);
  if (!n) return null;
  const { done: r, active: o } = Jg(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${Gg[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ N("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function fy({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ N("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && ly(t) ? /* @__PURE__ */ m(cy, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ m(J, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${wa.skipped} · ${t.note}` : wa[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m(uy, { item: t, onClose: () => o(null) }) : null
  ] });
}
function my({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = wi(e, o), [s, i] = x(null), l = A(e.get().fxSeq);
  if (C(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ N("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(fy, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(dy, { store: e, pageIdx: o })
  ] });
}
function hy() {
  const e = Et(), t = K(() => {
    try {
      return Qe().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = ey({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = K(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = K(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Fl,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: h }) => f === "source" && h ? /* @__PURE__ */ m(my, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Bt(c), o && a ? /* @__PURE__ */ m(ry, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const py = { id: "translation-trace", title: "翻译过程", Component: hy }, qr = [ug, hg, Up, Ug, Lp, py, Gp];
function Vr(e = qr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function gy(e) {
  const t = qe(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ m(be, { children: (e.tabs ?? Vr()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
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
        children: /* @__PURE__ */ m(l, { className: "reader-close-home-icon", ...xe, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function yy(e) {
  const t = qe(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Vr().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => a(l)
  }));
  return n ? /* @__PURE__ */ N("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: h, onClick: g }) => /* @__PURE__ */ N(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${c} 需打开任务阅读` : c,
        disabled: d,
        onClick: g,
        children: [
          /* @__PURE__ */ m(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { className: "reader-assistant-dock-tab-label", children: c }),
          h ? /* @__PURE__ */ m("span", { className: "reader-assistant-dock-badge", children: h }) : null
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
        children: /* @__PURE__ */ m(Ze, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function by(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function vy(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function wy(e) {
  return e / 100 * window.innerHeight;
}
function Sy(e) {
  return e / 100 * window.innerWidth;
}
function ky(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function Zt({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = ky(n);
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
      r = vy(t, o);
      break;
    }
    case "em": {
      r = by(t, o);
      break;
    }
    case "vh": {
      r = wy(o);
      break;
    }
    case "vw": {
      r = Sy(o);
      break;
    }
  }
  return r;
}
function Ce(e) {
  return parseFloat(e.toFixed(3));
}
function zt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function wr(e) {
  const { panels: t } = e, n = zt({ group: e });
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
      const u = Zt({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Ce(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = Zt({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Ce(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = Zt({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = Ce(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = Zt({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      c = Ce(u / n * 100);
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
function pe(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Sr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Ty : Ey
  );
}
function Ty(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Ey(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Si(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function ki(e, t) {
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
function Py({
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
    const { x: i, y: l } = ki(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return pe(o, "No rect found"), o;
}
let En;
function Ry() {
  return En === void 0 && (typeof matchMedia == "function" ? En = !!matchMedia("(pointer:coarse)").matches : En = !1), En;
}
function Ti(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Sr(
    n,
    Array.from(t.children).filter(Si).map((g) => ({ element: g }))
  ).map(({ element: g }) => g), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, h = [];
  {
    let g = -1;
    for (const p of a)
      p.hasAttribute("data-panel") && (g++, p.hasAttribute("data-disabled") || (d++, c === -1 && (c = g), u = g));
  }
  if (d > 1) {
    let g = -1;
    for (const p of a)
      if (p.hasAttribute("data-panel")) {
        g++;
        const y = r.find(
          (v) => v.element === p
        );
        if (y) {
          if (f) {
            const v = f.element.getBoundingClientRect(), w = p.getBoundingClientRect();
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
              switch (h.length) {
                case 0: {
                  b = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const P = h[0], M = Py({
                    orientation: n,
                    rects: [v, w],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  b = [
                    P,
                    M === v ? k : S
                  ];
                  break;
                }
                default: {
                  b = h;
                  break;
                }
              }
            } else
              h.length ? b = h : b = [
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
              const P = Ry() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < P) {
                const R = P - k.width;
                k = new DOMRect(
                  k.x - R / 2,
                  k.y,
                  k.width + R,
                  k.height
                );
              }
              if (k.height < P) {
                const R = P - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - R / 2,
                  k.width,
                  k.height + R
                );
              }
              const M = g <= c || g > u;
              !i && !M && s.push({
                group: e,
                groupSize: zt({ group: e }),
                panels: [f, y],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = y, h = [];
        }
      } else if (p.hasAttribute("data-separator")) {
        p.ariaDisabled !== null && (i = !0);
        const y = o.find(
          (v) => v.element === p
        );
        y ? h.push(y) : (f = void 0, h = []);
      } else
        l = !0;
  }
  return s;
}
var ut;
class Ei {
  constructor() {
    go(this, ut, {});
  }
  addListener(t, n) {
    const r = Ht(this, ut)[t];
    return r === void 0 ? Ht(this, ut)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Ht(this, ut)[t];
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
    yo(this, ut, {});
  }
  removeListener(t, n) {
    const r = Ht(this, ut)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
ut = new WeakMap();
let Lt = {
  cursorFlags: 0,
  state: "inactive"
};
const Jr = new Ei();
function wt() {
  return Lt;
}
function Iy(e) {
  return Jr.addListener("change", e);
}
function My(e) {
  const t = Lt, n = { ...Lt };
  n.cursorFlags = e, Lt = n, Jr.emit("change", {
    prev: t,
    next: n
  });
}
function Ct(e) {
  const t = Lt;
  Lt = e, Jr.emit("change", {
    prev: t,
    next: e
  });
}
const xy = (e) => e, tr = () => {
}, Pi = 1, Ri = 2, Ii = 4, Mi = 8, Sa = 3, ka = 12;
let Pn;
function Ta() {
  return Pn === void 0 && (Pn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Pn = !0)), Pn;
}
function Ny({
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
        if (e && Ta()) {
          const a = (e & Pi) !== 0, s = (e & Ri) !== 0, i = (e & Ii) !== 0, l = (e & Mi) !== 0;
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
    return Ta() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ea = /* @__PURE__ */ new WeakMap();
function Gr(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ea.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = wt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Ny({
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
  Ea.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let Xe = /* @__PURE__ */ new Map();
const xi = new Ei();
function Ay(e) {
  Xe = new Map(Xe), Xe.delete(e);
}
function Pa(e, t) {
  for (const [n] of Xe)
    if (n.id === e)
      return n;
}
function ft(e, t) {
  for (const [n, r] of Xe)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Pt() {
  return Xe;
}
function Xr(e, t) {
  return xi.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function it(e, t, n) {
  const r = Xe.get(e);
  Xe = new Map(Xe), Xe.set(e, t), xi.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Ni(e) {
  const t = wt();
  let n = !1;
  switch (t.state) {
    case "active":
      Ct({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Gr(e), n = !0, t.hitRegions.forEach((r) => {
        const o = ft(r.group.id, !0);
        it(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ra(e) {
  e.defaultPrevented || Ni(e.currentTarget);
}
function _y(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = ki(n, a.rect);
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
function Ly(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Cy(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: xa(e),
    b: xa(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  pe(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ma(Ia(n.a)),
    b: Ma(Ia(n.b))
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
const $y = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Dy(e) {
  const t = getComputedStyle(Ai(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Oy(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Dy(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || $y.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ia(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (pe(n, "Missing node"), Oy(n)) return n;
  }
  return null;
}
function Ma(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function xa(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Ai(e);
  return t;
}
function Ai(e) {
  const { parentNode: t } = e;
  return Ly(t) ? t.host : t;
}
function zy(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Fy({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Si(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Cy(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (zy(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Yr(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Ti(o), s = _y(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Fy({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function By(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ne(e, t, n = 0) {
  return Math.abs(Ce(e) - Ce(t)) <= n;
}
function Ge(e, t) {
  return Ne(e, t) ? 0 : e > t ? 1 : -1;
}
function At({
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
  if (Ge(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      Ge(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = Ce(r), r;
}
function sn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (Ne(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  pe(u != null, "Invalid first pivot index"), pe(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const p = e < 0 ? d : u, y = n[p];
        pe(
          y,
          `Panel constraints not found for index ${p}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: b = 0
        } = y;
        if (w) {
          const S = i[p];
          if (pe(
            S != null,
            `Previous layout not found for panel index ${p}`
          ), Ne(S, v)) {
            const k = b - S;
            Ge(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const p = e < 0 ? u : d, y = n[p];
        pe(
          y,
          `No panel constraints found for index ${p}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: w,
          minSize: b = 0
        } = y;
        if (w) {
          const S = i[p];
          if (pe(
            S != null,
            `Previous layout not found for panel index ${p}`
          ), Ne(S, b)) {
            const k = S - v;
            Ge(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const p = e < 0 ? d : u, y = n[p];
      pe(
        y,
        `Panel constraints not found for index ${p}`
      );
      const v = i[p], { collapsible: w, collapsedSize: b, minSize: S } = y;
      if (w && Ge(v, S) < 0)
        if (e > 0) {
          const k = S - b, P = k / 2, M = v + e;
          Ge(M, S) < 0 && (e = Ge(e, P) <= 0 ? 0 : k);
        } else {
          const k = S - b, P = 100 - k / 2, M = v - e;
          Ge(M, S) < 0 && (e = Ge(100 + e, P) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const p = e < 0 ? 1 : -1;
    let y = e < 0 ? d : u, v = 0;
    for (; ; ) {
      const b = i[y];
      pe(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const S = At({
        overrideDisabledPanels: s,
        panelConstraints: n[y],
        prevSize: b,
        size: 100
      }) - b;
      if (v += S, y += p, y < 0 || y >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(v));
    e = e < 0 ? 0 - w : w;
  }
  {
    let p = e < 0 ? u : d;
    for (; p >= 0 && p < n.length; ) {
      const y = Math.abs(e) - Math.abs(f), v = i[p];
      pe(
        v != null,
        `Previous layout not found for panel index ${p}`
      );
      const w = v - y, b = At({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: v,
        size: w
      });
      if (!Ne(v, b) && (f += v - b, c[p] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? p-- : p++;
    }
  }
  if (By(l, c))
    return o;
  {
    const p = e < 0 ? d : u, y = i[p];
    pe(
      y != null,
      `Previous layout not found for panel index ${p}`
    );
    const v = y + f, w = At({
      overrideDisabledPanels: s,
      panelConstraints: n[p],
      prevSize: y,
      size: v
    });
    if (c[p] = w, !Ne(w, v)) {
      let b = v - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
        pe(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const P = k + b, M = At({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: P
        });
        if (Ne(k, M) || (b -= M - k, c[S] = M), Ne(b, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const h = Object.values(c).reduce(
    (p, y) => y + p,
    0
  );
  if (!Ne(h, 100, 0.1))
    return o;
  const g = Object.keys(o);
  return c.reduce((p, y, v) => (p[g[v]] = y, p), {});
}
function St(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || Ge(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function kt({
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
  if (!Ne(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      pe(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    pe(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    pe(c != null, `No layout data found for index ${i}`);
    const u = At({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!Ne(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      pe(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = At({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, Ne(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function _i({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = Pt();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: h,
        separatorToPanels: g
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: h,
          layout: f,
          separatorToPanels: g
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
    const f = a(), h = c.findIndex((y) => y.id === t), g = h === 0, p = h === c.length - 1;
    if (p && l < f && (g || c.slice(0, h).every((y, v) => {
      const w = d[v];
      return (w == null ? void 0 : w.collapsible) && Ne(w.collapsedSize, u[w.panelId]);
    }))) {
      const y = c.slice(0, h).reduce((v, w) => v + u[w.id], 0);
      return {
        ...u,
        [t]: Ce(100 - y)
      };
    }
    return sn({
      delta: p ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: p ? [h - 1, h] : [h, h + 1],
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
      groupSize: h,
      layout: g,
      separatorToPanels: p
    } = n(), y = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: g,
      derivedPanelConstraints: d
    }), v = kt({
      layout: y,
      panelConstraints: d
    });
    St(g, v) || it(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: h,
      layout: v,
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
        let h = d.expandToSize ?? u;
        h === 0 && (h = 1), i(h);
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
      return l && Ne(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = zt({ group: c }), f = Zt({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), h = Ce(f / d * 100);
      i(h);
    }
  };
}
function Na(e) {
  if (e.defaultPrevented)
    return;
  const t = Pt();
  Yr(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = _i({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Rn(e) {
  const t = Pt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Li({
  groupId: e
}) {
  const t = () => {
    const n = Pt();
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
      } = t(), c = kt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (St(i, c) || it(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function gt(e, t) {
  const n = Rn(e), r = ft(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  pe(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  pe(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Li({ groupId: n.id }).getLayout(), l = sn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = kt({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  St(i, c) || it(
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
function Aa(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Rn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && gt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && gt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && gt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && gt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), gt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Rn(t), o = ft(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        pe(l, "Matching separator not found");
        const c = i.get(l);
        pe(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (pe(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], h = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          gt(t, h - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Rn(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        pe(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), gt(t, -100);
        break;
      }
    }
}
function _a(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Pt(), n = Yr(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), Ct({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Ci({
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
    const { group: u, groupSize: d } = c, { orientation: f, panels: h } = u, { disableCursor: g } = u.mutableState;
    let p = 0;
    a ? f === "horizontal" ? p = (t.clientX - a.x) / d * 100 : p = (t.clientY - a.y) / d * 100 : f === "horizontal" ? p = t.clientX < 0 ? -100 : 100 : p = t.clientY < 0 ? -100 : 100;
    const y = r.get(u), v = o.get(u);
    if (!y || !v)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: b,
      groupSize: S,
      layout: k,
      separatorToPanels: P
    } = v;
    if (b && k && P) {
      const M = sn({
        delta: p,
        initialLayout: y,
        panelConstraints: b,
        pivotIndices: c.panels.map((R) => h.indexOf(R)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (St(M, k)) {
        if (p !== 0 && !g)
          switch (f) {
            case "horizontal": {
              i |= p < 0 ? Pi : Ri;
              break;
            }
            case "vertical": {
              i |= p < 0 ? Ii : Mi;
              break;
            }
          }
      } else
        it(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: b,
          groupSize: S,
          layout: M,
          separatorToPanels: P
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & Sa : l |= i & Sa, t.movementY === 0 ? l |= s & ka : l |= i & ka, My(l), Gr(e);
}
function La(e) {
  const t = Pt(), n = wt();
  switch (n.state) {
    case "active":
      Ci({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Ca(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = wt(), n = Pt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Ct({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = ft(a.group.id, !0);
          it(a.group, s, {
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
      Ci({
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
      const a = Yr(e, n);
      a.length === 0 ? t.state !== "inactive" && Ct({
        cursorFlags: 0,
        state: "inactive"
      }) : Ct({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Gr(e.currentTarget);
      break;
    }
  }
}
function $a(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (wt().state) {
      case "hover":
        Ct({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Da(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Ni(e.currentTarget) && e.preventDefault();
}
function Oa(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Ce(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Ce((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function Hy(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = zt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Ce(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function Uy(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function jy({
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
        const h = f / 100 * n, g = Ce(
          h / t * 100
        );
        i.set(d.id, g), o += g;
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
      u[d] = Ce(
        f / a * c
      );
    }
  else {
    const d = Ce(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function Wy(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Mt = /* @__PURE__ */ new Map();
function Ky(e) {
  let t = !0;
  pe(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((g) => {
    for (const p of g) {
      const { borderBoxSize: y, target: v } = p;
      if (v === e.element) {
        if (t) {
          const w = zt({ group: e });
          if (w === 0)
            return;
          const b = ft(e.id);
          if (!b)
            return;
          const S = wr(e), k = b.defaultLayoutDeferred ? Oa(S) : b.layout, P = jy({
            group: e,
            nextGroupSize: w,
            prevGroupSize: b.groupSize,
            prevLayout: k
          }), M = kt({
            layout: P,
            panelConstraints: S
          });
          if (!b.defaultLayoutDeferred && St(b.layout, M) && Uy(
            b.derivedPanelConstraints,
            S
          ) && b.groupSize === w)
            return;
          it(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: M,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        Hy(e, v, y);
    }
  });
  a.observe(e.element), e.panels.forEach((g) => {
    pe(
      !r.has(g.id),
      `Panel ids must be unique; id "${g.id}" was used more than once`
    ), r.add(g.id), g.onResize && a.observe(g.element);
  });
  const s = zt({ group: e }), i = wr(e), l = e.panels.map(({ id: g }) => g).join(",");
  let c = e.mutableState.defaultLayout;
  c && (Wy(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Oa(i), d = kt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Mt.set(
    f,
    (Mt.get(f) ?? 0) + 1
  );
  const h = /* @__PURE__ */ new Map();
  return Ti(e).forEach((g) => {
    g.separator && h.set(g.separator, g.panels);
  }), it(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: h
  }), e.separators.forEach((g) => {
    pe(
      !o.has(g.id),
      `Separator ids must be unique; id "${g.id}" was used more than once`
    ), o.add(g.id), g.element.addEventListener("keydown", Aa);
  }), Mt.get(f) === 1 && (f.addEventListener("contextmenu", Ra, !0), f.addEventListener("dblclick", Na, !0), f.addEventListener("pointerdown", _a, !0), f.addEventListener("pointerleave", La), f.addEventListener("pointermove", Ca), f.addEventListener("pointerout", $a), f.addEventListener("pointerup", Da, !0)), function() {
    t = !1, Mt.set(
      f,
      Math.max(0, (Mt.get(f) ?? 0) - 1)
    ), Ay(e), e.separators.forEach((g) => {
      g.element.removeEventListener("keydown", Aa);
    }), Mt.get(f) || (f.removeEventListener(
      "contextmenu",
      Ra,
      !0
    ), f.removeEventListener(
      "dblclick",
      Na,
      !0
    ), f.removeEventListener(
      "pointerdown",
      _a,
      !0
    ), f.removeEventListener("pointerleave", La), f.removeEventListener("pointermove", Ca), f.removeEventListener("pointerout", $a), f.removeEventListener("pointerup", Da, !0)), a.disconnect();
  };
}
function qy() {
  const [e, t] = x({}), n = _(() => t({}), []);
  return [e, n];
}
function Zr(e) {
  const t = Xa();
  return `${e ?? t}`;
}
const Rt = typeof window < "u" ? Ae : C;
function tn(e) {
  const t = A(e);
  return Rt(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Qr(...e) {
  return tn((t) => {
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
function eo(e) {
  const t = A({ ...e });
  return Rt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const $i = dn(null);
function Vy(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: xy
  });
  Mr(t, () => n.current, []), Rt(() => {
    Object.assign(
      n.current,
      Li({ groupId: e })
    );
  });
}
function Di({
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
  ...h
}) {
  const g = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), p = tn((T) => {
    St(g.current.onLayoutChange, T) || (g.current.onLayoutChange = T, l == null || l(T));
  }), y = tn(
    (T, E) => {
      St(g.current.onLayoutChanged, T) || (g.current.onLayoutChanged = T, c == null || c(T, { isUserInteraction: E }));
    }
  ), v = Zr(i), w = A(null), [b, S] = qy(), k = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = Qr(w, a);
  Vy(v, s);
  const M = tn(
    (T, E) => {
      const I = wt(), $ = Pa(T), F = ft(T);
      if (F) {
        let q = !1;
        switch (I.state) {
          case "active": {
            q = I.hitRegions.some(
              (V) => V.group === $
            );
            break;
          }
        }
        return {
          flexGrow: F.layout[E] ?? 1,
          pointerEvents: q ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), R = eo({
    defaultLayout: n,
    disableCursor: r
  }), D = K(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: M,
      id: v,
      orientation: u,
      registerPanel: (T) => {
        const E = k.current;
        return E.panels = Sr(u, [
          ...E.panels,
          T
        ]), S(), () => {
          E.panels = E.panels.filter(
            (I) => I !== T
          ), S();
        };
      },
      registerSeparator: (T) => {
        const E = k.current;
        return E.separators = Sr(u, [
          ...E.separators,
          T
        ]), S(), () => {
          E.separators = E.separators.filter(
            (I) => I !== T
          ), S();
        };
      },
      updatePanelProps: (T, { disabled: E }) => {
        const I = k.current.panels.find(
          (q) => q.id === T
        );
        I && (I.panelConstraints.disabled = E);
        const $ = Pa(v), F = ft(v);
        $ && F && it($, {
          ...F,
          derivedPanelConstraints: wr($)
        });
      },
      updateSeparatorProps: (T, {
        disabled: E,
        disableDoubleClick: I
      }) => {
        const $ = k.current.separators.find(
          (F) => F.id === T
        );
        $ && ($.disabled = E, $.disableDoubleClick = I);
      }
    }),
    [M, v, S, u, R]
  ), O = A(null);
  return Rt(() => {
    const T = w.current;
    if (T === null)
      return;
    const E = k.current;
    let I;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === E.panels.length) {
      I = {};
      for (const ne of E.panels) {
        const he = R.defaultLayout[ne.id];
        he !== void 0 && (I[ne.id] = he);
      }
    }
    const $ = {
      disabled: !!o,
      element: T,
      id: v,
      mutableState: {
        defaultLayout: I,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: E.panels,
      resizeTargetMinimumSize: E.resizeTargetMinimumSize,
      separators: E.separators
    };
    O.current = $;
    const F = Ky($), { defaultLayoutDeferred: q, derivedPanelConstraints: V, layout: re } = ft($.id, !0);
    !q && V.length > 0 && (p(re), y(re, !1));
    const ie = Xr(v, (ne) => {
      const { defaultLayoutDeferred: he, derivedPanelConstraints: se, layout: ye } = ne.next;
      if (he || se.length === 0)
        return;
      const ce = $.panels.map(({ id: ge }) => ge).join(",");
      $.mutableState.layouts[ce] = ye, se.forEach((ge) => {
        if (ge.collapsible) {
          const { layout: Pe } = ne.prev ?? {};
          if (Pe) {
            const fe = Ne(
              ge.collapsedSize,
              ye[ge.panelId]
            ), z = Ne(
              ge.collapsedSize,
              Pe[ge.panelId]
            );
            fe && !z && ($.mutableState.expandedPanelSizes[ge.panelId] = Pe[ge.panelId]);
          }
        }
      });
      const de = wt().state !== "active";
      p(ye), de && y(ye, ne.isUserInteraction);
    });
    return () => {
      O.current = null, F(), ie();
    };
  }, [
    o,
    v,
    y,
    p,
    u,
    b,
    R
  ]), C(() => {
    const T = O.current;
    T && (T.mutableState.defaultLayout = n, T.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m($i.Provider, { value: D, children: /* @__PURE__ */ m(
    "div",
    {
      ...h,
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
Di.displayName = "Group";
function to() {
  const e = bt($i);
  return pe(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Jy(e, t) {
  const { id: n } = to(), r = A({
    collapse: tr,
    expand: tr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: tr
  });
  Mr(t, () => r.current, []), Rt(() => {
    Object.assign(
      r.current,
      _i({ groupId: n, panelId: e })
    );
  });
}
function kr({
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
  style: h,
  ...g
}) {
  const p = !!l, y = Zr(l), v = eo({
    disabled: a
  }), w = A(null), b = Qr(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: P,
    registerPanel: M,
    updatePanelProps: R
  } = to(), D = d !== null, O = tn(
    ($, F, q) => {
      d == null || d($, l, q);
    }
  );
  Rt(() => {
    const $ = w.current;
    if ($ !== null) {
      const F = {
        element: $,
        id: y,
        idIsStable: p,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: D ? O : void 0,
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
      return M(F);
    }
  }, [
    i,
    n,
    r,
    o,
    D,
    y,
    p,
    c,
    u,
    O,
    M,
    v
  ]), C(() => {
    R(y, { disabled: a });
  }, [a, y, R]), Jy(y, f);
  const T = () => {
    const $ = S(k, y);
    if ($)
      return JSON.stringify($);
  }, E = Tt(
    ($) => Xr(k, $),
    T,
    T
  );
  let I;
  return E ? I = JSON.parse(E) : o !== void 0 ? I = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : I = { flexGrow: 1 }, /* @__PURE__ */ m(
    "div",
    {
      ...g,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": y,
      id: y,
      ref: b,
      style: {
        ...Gy,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...I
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
            ...h,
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
kr.displayName = "Panel";
const Gy = {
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
function Xy({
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
    a = kt({
      layout: sn({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = kt({
      layout: sn({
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
function Oi({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = Zr(a), c = eo({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = x({}), [f, h] = x("inactive"), [g, p] = x(!1), y = A(null), v = Qr(y, o), {
    disableCursor: w,
    id: b,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: P
  } = to(), M = S === "horizontal" ? "vertical" : "horizontal";
  Rt(() => {
    const O = y.current;
    if (O !== null) {
      const T = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: O,
        id: l
      }, E = k(T), I = Iy(
        (F) => {
          h(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (q) => q.separator === T
            ) ? F.next.state : "inactive"
          );
        }
      ), $ = Xr(
        b,
        (F) => {
          const { derivedPanelConstraints: q, layout: V, separatorToPanels: re } = F.next, ie = re.get(T);
          if (ie) {
            const ne = ie[0], he = ie.indexOf(ne);
            d(
              Xy({
                layout: V,
                panelConstraints: q,
                panelId: ne.id,
                panelIndex: he
              })
            );
          }
        }
      );
      return () => {
        I(), $(), E();
      };
    }
  }, [b, l, k, c]), C(() => {
    P(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, P]);
  let R;
  n && !w && (R = "not-allowed");
  let D;
  if (n)
    D = "disabled";
  else
    switch (f) {
      case "active": {
        D = "active";
        break;
      }
      default:
        g ? D = "focus" : D = f;
    }
  return /* @__PURE__ */ m(
    "div",
    {
      ...i,
      "aria-controls": u.valueControls,
      "aria-disabled": n || void 0,
      "aria-orientation": M,
      "aria-valuemax": u.valueMax,
      "aria-valuemin": u.valueMin,
      "aria-valuenow": u.valueNow,
      children: e,
      className: t,
      "data-separator": D,
      "data-testid": l,
      id: l,
      onBlur: () => p(!1),
      onFocus: () => p(!0),
      ref: v,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: R,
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
Oi.displayName = "Separator";
const no = 30, ro = 65, ln = 50, Yy = 100 - ro, Zy = 100 - no;
function Qy(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(ro, Math.max(no, t)) : ln;
}
function oo(e) {
  return 100 - e;
}
function xt(e) {
  return `${e}%`;
}
const ao = "reader-document", cn = "reader-assistant", zi = "retainpdf.reader.ai-split-layout.v1", eb = {
  [ao]: oo(ln),
  [cn]: ln
};
function so(e) {
  const t = Qy(e == null ? void 0 : e[cn]);
  return {
    [ao]: oo(t),
    [cn]: t
  };
}
function tb() {
  try {
    const e = JSON.parse(localStorage.getItem(zi) || "null");
    return so(e);
  } catch {
    return eb;
  }
}
function nb(e) {
  try {
    localStorage.setItem(zi, JSON.stringify(so(e)));
  } catch {
  }
}
function nr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = so(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[cn]}vw`
  );
}
function rb() {
  const e = A(null), [t] = x(tb);
  Ae(() => {
    const o = e.current;
    return nr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    nr(e.current, o);
  }, []), r = _((o, a) => {
    nr(e.current, o), a.isUserInteraction && nb(o);
  }, []);
  return /* @__PURE__ */ N(
    Di,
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
          kr,
          {
            id: ao,
            defaultSize: xt(oo(ln)),
            minSize: xt(Yy),
            maxSize: xt(Zy)
          }
        ),
        /* @__PURE__ */ m(
          Oi,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
          kr,
          {
            id: cn,
            defaultSize: xt(ln),
            minSize: xt(no),
            maxSize: xt(ro)
          }
        )
      ]
    }
  );
}
function ob({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = x(!1);
  if (C(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ N("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ N("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ m(J, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function ab({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ m(ob, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ N(be, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ N("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ m(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ N("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ m("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ m(J, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function sb(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ib() {
  const [e, t] = x(!1), n = Xa(), r = A(null), o = ci(), a = K(() => [...Pd, ...gh(o)], [o]);
  return C(() => {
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
  }, [e]), C(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || sb(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ N("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ m(Bl, { ...xe, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ N(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ N("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ m("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ N("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ m("h3", { children: s.title }),
            /* @__PURE__ */ m("ul", { children: s.items.map((i) => /* @__PURE__ */ N("li", { children: [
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
const lb = ["source", "sideBySide", "translated"], cb = { source: "", translated: "", sideBySide: "" };
function ub(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = xn(e.sourceUrl), n = xn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return ec({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function db(e) {
  const [t, n] = x(() => /* @__PURE__ */ new Set()), r = K(
    () => e ? ub(e) : cb,
    [e]
  ), o = K(
    () => lb.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = _(async (s) => {
    if (!e) return;
    const i = xn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? Ql(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await tc(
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
        nc(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const fb = {
  source: ts,
  sideBySide: ns,
  translated: rs
}, mb = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function hb(e) {
  const t = qe(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = db(n), i = A(null);
  return C(() => {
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
  }, []), /* @__PURE__ */ N("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ N("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ m(Hl, { ...xe, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = sl[l], u = xn(r[l]), d = a.has(l), f = !!u && !d, h = f ? "" : il(l, r), g = fb[l];
      return /* @__PURE__ */ N(
        "button",
        {
          type: "button",
          id: `reader-download-${l}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${c.label}` : h,
          onClick: () => {
            i.current && (i.current.open = !1), s(l);
          },
          children: [
            /* @__PURE__ */ m(g, { ...xe, "aria-hidden": !0 }),
            /* @__PURE__ */ N("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ N("span", { className: "reader-download-action-label", children: [
                mb[l],
                " PDF"
              ] }),
              h ? /* @__PURE__ */ m("span", { className: "reader-download-action-reason", children: h }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const pb = "retainpdf:reader:bookmarks:v1:", gb = 200;
function io() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Fi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${pb}${t}` : "";
}
function yb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function nn(e, t = io()) {
  const n = Fi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = yb(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Tr = /* @__PURE__ */ new Set();
function bb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Tr.add(n), () => {
    Tr.delete(n);
  };
}
function Er(e, t, n) {
  const r = Fi(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, gb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Tr]) a(e);
  return o;
}
function vb(e, t, n = "", { storage: r = io(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = nn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Er(e, a.filter((i) => i.page !== s), r) : Er(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function wb(e, t, n = io()) {
  return Er(e, nn(e, n).filter((r) => r.page !== t), n);
}
function Sb(e, t) {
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
function Bi(e, t) {
  const [n, r] = x(() => nn(e));
  C(() => (r(nn(e)), bb(e, () => r(nn(e)))), [e]);
  const o = _((s) => {
    r(vb(e, s, Sb(t, s)));
  }, [e, t]), a = _((s) => r(wb(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
const kb = "retainpdf:reader:favorites:v1:", Tb = 500, lo = 2e3;
function co() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Hi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${kb}${t}` : "";
}
function Eb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, lo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function $t(e, t = co()) {
  const n = Hi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Eb(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Pr = /* @__PURE__ */ new Set();
function Pb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Pr.add(n), () => {
    Pr.delete(n);
  };
}
function Ui(e, t, n) {
  const r = Hi(e), o = t.slice(0, Tb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Pr]) a(e);
  return o;
}
function uo(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, lo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function ji(e, t, { storage: n = co(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Ib } = {}) {
  const a = $t(e, n), s = `${t.text || ""}`.trim().slice(0, lo), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || uo(a, s, i) ? a : Ui(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Rb(e, t, n = co()) {
  return Ui(e, $t(e, n).filter((r) => r.id !== t), n);
}
function Ib() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Wi(e) {
  const [t, n] = x(() => $t(e));
  C(() => (n($t(e)), Pb(e, () => n($t(e)))), [e]);
  const r = _(
    (a) => n(ji(e, a)),
    [e]
  ), o = _((a) => n(Rb(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function Mb({ filled: e }) {
  return /* @__PURE__ */ m(Ul, { ...xe, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function xb({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = Bi(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ N("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
        "aria-pressed": i,
        "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
        title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
        onClick: () => a(s),
        children: /* @__PURE__ */ m(Mb, { filled: i })
      }
    ),
    /* @__PURE__ */ m(Nb, { scope: e })
  ] });
}
function Nb({ scope: e }) {
  var l;
  const [t, n] = x(!1), r = A(null), { favorites: o, remove: a } = Wi(e), s = (l = qe()) == null ? void 0 : l.goToPage;
  C(() => {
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
  return /* @__PURE__ */ N("span", { className: "reader-favorites", ref: r, children: [
    /* @__PURE__ */ m(
      J,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ m(us, { ...xe, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ N("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ N("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ m("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ m("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ N("li", { children: [
        /* @__PURE__ */ N(
          J,
          {
            className: "reader-favorites-jump",
            title: `翻到第 ${c.page} 页`,
            onClick: () => {
              s == null || s(c.page, c.pane), n(!1);
            },
            children: [
              /* @__PURE__ */ m("span", { className: "reader-favorites-text", children: c.text }),
              /* @__PURE__ */ N("span", { className: "reader-favorites-page", children: [
                "p.",
                c.page,
                c.pane === "translated" ? " · 译文" : ""
              ] })
            ]
          }
        ),
        /* @__PURE__ */ m(
          J,
          {
            className: "reader-favorites-remove",
            "aria-label": `删掉第 ${c.page} 页这段收藏`,
            title: "删掉",
            onClick: () => a(c.id),
            children: /* @__PURE__ */ m(Ze, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ m("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function Ab(e) {
  const t = qe(), n = Wr(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? mn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = au(a), d = a > Ns + 1e-3, f = a < Dn - 1e-3, h = Nt(r, _t()), g = h >= Dn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [p, y] = x(!1), [v, w] = x(`${i}`);
  C(() => {
    p || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, p]);
  const b = () => {
    if (y(!1), !c || l <= 0)
      return;
    const S = Number(`${v}`.trim());
    c(On(S, l));
  };
  return /* @__PURE__ */ N("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ N("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        xb,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: l,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ N("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "页码", children: p ? /* @__PURE__ */ N(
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
                  S.key === "Escape" && (S.preventDefault(), y(!1), w(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ N("span", { className: "reader-react-hud-page-suffix", children: [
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
            !c || l <= 0 || (w(`${i}`), y(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "显示", children: /* @__PURE__ */ m(
        J,
        {
          className: "reader-react-hud-btn reader-react-hud-doc-dark",
          "aria-pressed": t.docDark ? "true" : "false",
          "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
          title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
          onClick: t.toggleDocDark,
          children: /* @__PURE__ */ m(jl, { ...xe, "aria-hidden": !0 })
        }
      ) }) : null,
      /* @__PURE__ */ N("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(on(a, -1)),
            children: /* @__PURE__ */ m(ls, { ...xe, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ N(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${u}%，点击${g}`,
            title: g,
            onClick: () => s(h),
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
            onClick: () => s(on(a, 1)),
            children: /* @__PURE__ */ m(cs, { ...xe, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ N("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ m(ib, {}) })
    ] })
  ] });
}
function za(e) {
  var t, n;
  return $s(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function _b(e) {
  const [t, n] = x(() => ({
    scope: e,
    panel: za(Ye(e))
  }));
  C(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: za(Ye(e))
    });
  }, [e]), C(() => {
    t.scope === e && Fn(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = _((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Rr = "download-toast";
function Lb({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ N("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ N("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ m("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ m("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ m("div", { className: "download-toast-track", children: /* @__PURE__ */ m("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ m("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function Cb(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    or.dismiss(Rr);
    return;
  }
  or.custom(
    () => /* @__PURE__ */ m(Lb, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Rr, duration: 1 / 0 }
  );
}
function $b() {
  const e = _((t) => {
    t && (t.setState = Cb, t.hide = () => or.dismiss(Rr));
  }, []);
  return /* @__PURE__ */ N(be, { children: [
    /* @__PURE__ */ m(bl, { position: "bottom-right" }),
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Fa = { itemId: null, origin: null };
function Db() {
  let e = Fa;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Fa : { itemId: n, origin: r };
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
const Ba = ["ask"];
function Ob(e) {
  const t = (n) => {
    const r = Ba.indexOf(n.id);
    return r < 0 ? Ba.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Ir({
  place: e,
  active: t = null,
  extensions: n = qr
}) {
  const r = e === "side" ? Ob(n) : n, [o, a] = x(null), s = ci(), i = (f) => {
    var h;
    return (((h = s.find((g) => g.id === f)) == null ? void 0 : h.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e);
  }, l = () => a(null), c = (() => {
    if (!o) return null;
    for (const { id: f } of r)
      for (const h of i(f)) {
        if (`${f}:${h.key}:popup` === o && h.popup) return h.popup(l);
        if (`${f}:${h.key}:dropdown` === o && h.dropdown) return h.dropdown(l);
      }
    return null;
  })(), u = A(null);
  C(() => {
    if (!o) return;
    const f = (g) => {
      var p;
      (p = u.current) != null && p.contains(g.target) || l();
    }, h = (g) => {
      g.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", h), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", h);
    };
  }, [o]);
  const d = r.map((f) => {
    const h = i(f.id), g = e === "side" ? Vr([f]) : [];
    return !h.length && !g.length ? null : /* @__PURE__ */ N(zn, { children: [
      h.map((p) => {
        const y = `${f.id}:${p.key}`, v = p.Icon;
        return /* @__PURE__ */ N("span", { className: "reader-bar-tool-group", "data-has-dropdown": p.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            J,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": p.label,
              title: p.title || p.label,
              "aria-pressed": !!p.pressed || o === `${y}:popup`,
              "aria-expanded": p.popup ? o === `${y}:popup` : void 0,
              "data-bar-tool": p.key,
              onClick: () => {
                var w;
                if (p.popup) {
                  a((b) => b === `${y}:popup` ? null : `${y}:popup`);
                  return;
                }
                (w = p.onClick) == null || w.call(p), l();
              },
              children: e === "compare" ? /* @__PURE__ */ m(An, { ...Oo, "aria-hidden": !0 }) : p.mark ?? /* @__PURE__ */ m(v, { ...xe, "aria-hidden": !0 })
            }
          ),
          p.dropdown ? /* @__PURE__ */ m(
            J,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${p.label}：选项`,
              title: `${p.label}的选项`,
              "aria-expanded": o === `${y}:dropdown`,
              "data-bar-tool-caret": p.key,
              onClick: () => a((w) => w === `${y}:dropdown` ? null : `${y}:dropdown`),
              children: /* @__PURE__ */ m(An, { ...Oo, "aria-hidden": !0 })
            }
          ) : null
        ] }, y);
      }),
      g.length ? /* @__PURE__ */ m(gy, { active: t, tabs: g }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ N("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const Ha = { search: "搜索", bookmarks: "书签", issues: "待改" }, zb = [];
function Fb({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ N("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ N(J, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(ds, { ...xe, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Bb({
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
  issuesPane: u,
  issueCount: d = 0
}) {
  var M;
  const f = ((M = qe()) == null ? void 0 : M.regions) ?? zb, h = K(() => Qd(f, s), [f, s]), [g, p] = x(-1);
  C(() => p(-1), [s]);
  const y = A(null), v = A(null), w = A(n);
  w.current = n, C(() => {
    if (l) return;
    const R = (O) => {
      var E, I;
      const T = O.target;
      !T || (E = v.current) != null && E.contains(T) || (I = T.closest) != null && I.call(T, ".reader-finder-toggles, [data-finder-toggle]") || w.current();
    }, D = (O) => {
      O.key === "Escape" && w.current();
    };
    return document.addEventListener("pointerdown", R, !0), document.addEventListener("keydown", D), () => {
      document.removeEventListener("pointerdown", R, !0), document.removeEventListener("keydown", D);
    };
  }, [l]);
  const b = A(null);
  C(() => {
    var R;
    e === "search" && ((R = y.current) == null || R.focus());
  }, [e, i]), C(() => {
    var R, D, O;
    e === "search" && g >= 0 && ((O = (D = (R = b.current) == null ? void 0 : R.querySelector('[aria-current="true"]')) == null ? void 0 : D.scrollIntoView) == null || O.call(D, { block: "nearest" }));
  }, [e, g]);
  const S = (R) => {
    const D = h[R];
    D && (p(R), r(D.itemId));
  }, k = ["search", ...c ? ["bookmarks"] : [], ...u ? ["issues"] : []], P = k.includes(e) ? e : "search";
  return /* @__PURE__ */ N("aside", { ref: v, className: "reader-finder", "data-finder-tab": P, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Ha[P]}`, children: [
    /* @__PURE__ */ N("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: k.map((R) => /* @__PURE__ */ N(J, { className: "reader-finder-tab", role: "tab", "aria-selected": P === R, onClick: () => t(R), children: [
        Ha[R],
        R === "issues" && d ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: d }) : null
      ] }, R)) }),
      /* @__PURE__ */ m(J, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(Ze, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    P === "bookmarks" ? c : P === "issues" ? u : null,
    P !== "search" ? null : /* @__PURE__ */ N(be, { children: [
      /* @__PURE__ */ N("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ m(
          Ar,
          {
            ref: y,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (R) => a(R.target.value),
            onKeyDown: (R) => {
              R.key === "Enter" ? (R.preventDefault(), S(ef(g, h.length, R.shiftKey))) : R.key === "Escape" && (R.preventDefault(), l ? R.currentTarget.blur() : n()), R.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: h.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${h.length >= 200 ? "200+ 处，只列前 200 处" : `${h.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: b, className: "reader-finder-list", children: h.map((R, D) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ N(J, { className: "reader-finder-entry is-hit", "aria-current": D === g ? "true" : void 0, onClick: () => S(D), children: [
        /* @__PURE__ */ N("span", { className: "reader-finder-entry-text", children: [
          R.snippet.slice(0, R.at),
          /* @__PURE__ */ m("mark", { children: R.snippet.slice(R.at, R.at + R.length) }),
          R.snippet.slice(R.at + R.length)
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: R.page })
      ] }) }, R.itemId)) })
    ] })
  ] });
}
function Ki(e, t = []) {
  for (const n of e)
    t.push(n), Ki(n.children, t);
  return t;
}
const Hb = 24, Jt = 28, Ua = 15;
function qi(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Ub(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Ki(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function jb(e, t) {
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
function Wb(e, t) {
  const n = qi(e) > Hb, r = Math.max(1, Math.ceil(e.length / Jt)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Jt) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Jt / 2)), o.length - Jt);
  return o.slice(s, s + Jt);
}
function Kb(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const qb = [];
function ja({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var O, T;
  const s = ((O = qe()) == null ? void 0 : O.regions) ?? qb, i = ((T = Wr()) == null ? void 0 : T.currentPage) ?? 1, l = K(() => Ub(e, Xd(s)), [e, s]), c = K(() => jb(l, i), [l, i]), u = K(() => Wb(l, c), [l, c]), d = qi(l), [f, h] = x(""), g = K(() => Kb(l, f), [l, f]), [p, y] = x(() => /* @__PURE__ */ new Set()), v = A(null), w = A(!1), b = () => {
    c.chapterId && !p.has(c.chapterId) && y((E) => new Set(E).add(c.chapterId)), w.current = !0;
  };
  if (C(() => {
    (r || o) && b();
  }, [r, o]), Ae(() => {
    var E, I, $;
    w.current && (w.current = !1, ($ = (I = (E = v.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : I.scrollIntoView) == null || $.call(I, { block: "center" }));
  }), !l.length) return null;
  const S = (E) => y((I) => {
    const $ = new Set(I);
    return $.has(E) ? $.delete(E) : $.add(E), $;
  }), k = (E, I) => {
    y(($) => $.has(I) ? $ : new Set($).add(I)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, P = !!f.trim(), M = (E, I) => /* @__PURE__ */ N(
    J,
    {
      className: "reader-toc-entry",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === c.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => k(E, I),
      children: [
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ N("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), R = r ? "取消固定" : "固定在左边", D = /* @__PURE__ */ N(be, { children: [
    /* @__PURE__ */ N("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(J, { className: "reader-toc-pin", "aria-label": R, title: R, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ m(Wl, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(es, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Ua ? /* @__PURE__ */ N("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(ds, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        Ar,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (E) => h(E.target.value),
          onKeyDown: (E) => {
            E.stopPropagation(), E.key === "Escape" && (f ? h("") : (E.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ m(J, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => h(""), children: /* @__PURE__ */ m(Ze, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: v, children: g.length ? g.map((E) => {
      const I = P || p.has(E.id);
      return /* @__PURE__ */ N("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ N("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ m(
            J,
            {
              className: "reader-toc-caret",
              "aria-expanded": I,
              "aria-label": `${I ? "收起" : "展开"}「${E.title}」`,
              onClick: () => S(E.id),
              children: I ? /* @__PURE__ */ m(An, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ m(is, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          M(E, E.id)
        ] }),
        I ? E.children.map(($) => /* @__PURE__ */ m("div", { children: M($, E.id) }, $.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: D }) : /* @__PURE__ */ N(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : b,
      onKeyDown: (E) => {
        r && E.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (E) => {
        !r && !E.currentTarget.contains(E.relatedTarget) && b();
      },
      children: [
        /* @__PURE__ */ m("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ m("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": d <= Ua ? "true" : void 0, children: D })
      ]
    }
  );
}
function Vb({ active: e }) {
  return /* @__PURE__ */ N("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ m(Ir, { place: "side", active: e }),
    /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(hb, {})
  ] });
}
const Jb = ".textLayer", Wa = 8, Gb = 34, Xb = 56;
function Yb(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function In(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = fp(n);
  if (!r) return null;
  const o = fi(e);
  if (!o) return null;
  const a = r.closest(`[${Ee}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ee)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Te)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Vi(e) {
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
const Ji = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Zb(e) {
  const t = In();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: Ji ? "⌘C" : "Ctrl+C", onSelect: () => {
    Vi(t.text);
  } }];
  if (e) {
    const r = uo($t(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        ji(e, t);
      }
    });
  }
  return n;
}
function Qb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function ev(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function tv(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Ka(e, t) {
  const n = Yb(e), r = n == null ? void 0 : n.closest(Jb), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Qb(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = cp(ev(l), s - i);
  if (!c) return null;
  const u = tv(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function nv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Ka(t.startContainer, "start"), r = Ka(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function rv(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(hr);
    if (!c) continue;
    const u = c.closest(`.${fn}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const h of f.getClientRects()) {
        const g = Math.max(h.left, d.left), p = Math.min(h.right, d.right);
        p - g > 0.5 && o.push({ left: g, top: h.top, right: p, bottom: h.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return up(o);
}
function ov({ scope: e, menuItemsAt: t }) {
  const n = A(null), r = A(!1), o = A(!1), a = A(0), s = A(t);
  s.current = t;
  const [i, l] = x(null), c = A(null), u = _(() => {
    var P;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const h = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, g = rv(h), p = f.getBoundingClientRect();
    for (; f.children.length > g.length; ) f.lastElementChild.remove();
    if (g.forEach((M, R) => {
      const D = f.children[R] ?? f.appendChild(document.createElement("div"));
      D.className = "reader-selection-band", D.style.left = `${M.left - p.left}px`, D.style.top = `${M.top - p.top}px`, D.style.width = `${M.right - M.left}px`, D.style.height = `${M.bottom - M.top}px`;
    }), !r.current) return;
    const y = In(h);
    if (!y || !g.length) {
      r.current = !1, l(null);
      return;
    }
    const v = g[0], w = g[g.length - 1], b = (Math.min(...g.map((M) => M.left)) + Math.max(...g.map((M) => M.right))) / 2 - p.left, S = v.top - p.top - Wa - Gb, k = S >= Xb ? S : w.bottom - p.top + Wa;
    l((M) => {
      var T;
      const R = M && M.text === y.text ? M.actions : s.current({
        target: y.layer,
        clientX: (v.left + v.right) / 2,
        clientY: (v.top + v.bottom) / 2,
        page: y.page
      }).filter((E) => E.inSelectionBar), D = ((T = c.current) == null ? void 0 : T.offsetWidth) || 220, O = Math.min(Math.max(b, D / 2 + 8), p.width - D / 2 - 8);
      return M && M.text === y.text && Math.abs(M.left - O) < 0.5 && Math.abs(M.top - k) < 0.5 ? M : { left: O, top: k, text: y.text, page: y.page, pane: y.pane, actions: R };
    });
  }, []), d = _(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return C(() => {
    const f = n.current, h = f == null ? void 0 : f.parentElement, g = f == null ? void 0 : f.closest(`.${Rs}`);
    if (!f || !h) return;
    const p = () => {
      g && delete g.dataset.selectPane;
    }, y = (S) => {
      var M, R, D;
      const k = S.target;
      if (k && ((M = c.current) != null && M.contains(k))) return;
      r.current = !1, l(null);
      const P = (D = (R = k == null ? void 0 : k.closest) == null ? void 0 : R.call(k, `[${Ee}][${Te}]`)) == null ? void 0 : D.getAttribute(Te);
      o.current = !!P && S.button === 0, g && P && S.button === 0 && (g.dataset.selectPane = P);
    }, v = (S) => {
      var M;
      p();
      const k = o.current;
      if (o.current = !1, S.button !== 0 || !k) return;
      const P = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      In(P) && (nv(P), r.current = !0, d());
    }, w = (S) => {
      const k = In();
      !k || !S.clipboardData || (S.clipboardData.setData("text/plain", k.text), S.preventDefault());
    }, b = (S) => {
      S.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return h.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", v), window.addEventListener("pointercancel", p), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", b), h.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      p(), a.current && cancelAnimationFrame(a.current), h.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", v), window.removeEventListener("pointercancel", p), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", b), h.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ N(be, { children: [
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ m(
      av,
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
function av({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = Wi(t), s = !!t && !!uo(o, e.text, e.page), [i, l] = x(!1);
  return C(() => {
    if (!i) return;
    const c = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(c);
  }, [i]), /* @__PURE__ */ N(
    "div",
    {
      ref: r,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        /* @__PURE__ */ N(
          J,
          {
            className: "reader-selection-action",
            title: Ji ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Vi(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ m(xr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(Qa, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: i ? "已复制" : "复制" })
            ]
          }
        ),
        t ? /* @__PURE__ */ N(
          J,
          {
            className: "reader-selection-action",
            "aria-pressed": s,
            title: s ? "已收藏，在左下角「收藏」（星）里" : "收藏这段，在左下角「收藏」（星）里翻回来",
            onClick: () => {
              s || a({ text: e.text, page: e.page, pane: e.pane });
            },
            children: [
              /* @__PURE__ */ m(us, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: s ? "已收藏" : "收藏" })
            ]
          }
        ) : null,
        e.actions.map((c) => /* @__PURE__ */ N(
          J,
          {
            className: "reader-selection-action",
            title: c.hint ? `${c.label}（${c.hint}）` : c.label,
            onClick: () => {
              n(), c.onSelect();
            },
            children: [
              /* @__PURE__ */ m(ss, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: c.inSelectionBar })
            ]
          },
          c.key
        ))
      ]
    }
  );
}
function sv(e) {
  const [t, n] = x([]);
  return C(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Qe().loadIssues;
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
function iv(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const lv = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, cv = ["failed", "content", "layout"];
function uv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function dv(e, t, n) {
  const r = sv(e), [o, a] = x(-1);
  C(() => a(-1), [r]);
  const s = _((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, C(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || uv(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: h } = i.current, g = iv(u, d, f, c.shiftKey);
      g < 0 || (c.preventDefault(), h(g));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function fv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function mv(e) {
  var r;
  if (e.shiftKey || fv(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ms}`))) return null;
  const n = Number((r = t.closest(`[${Ee}]`)) == null ? void 0 : r.getAttribute(Ee)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function hv({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = A(null);
  if (C(() => {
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
  return /* @__PURE__ */ N("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ N(
      J,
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
    r.map((l) => /* @__PURE__ */ m(zn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function pv({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ N("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ m("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ m(
      J,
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
const Gi = "retainpdf:reader:doc-theme:v1", qa = "data-reader-doc";
function Xi() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function gv(e = Xi()) {
  try {
    return (e == null ? void 0 : e.getItem(Gi)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function yv(e, t = Xi()) {
  try {
    t == null || t.setItem(Gi, e);
  } catch {
  }
}
function Va(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(qa, "dark") : t.removeAttribute(qa));
}
function bv() {
  const [e, t] = x(() => gv());
  C(() => {
    Va(e);
  }, [e]), C(() => () => Va("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return yv(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function vv({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Bi(e, t);
  return a.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ N("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ N(
      J,
      {
        className: "reader-finder-entry reader-bookmark-jump",
        "aria-current": i.page === n ? "location" : void 0,
        onClick: () => o(r > 0 ? Math.min(i.page, r) : i.page),
        children: [
          /* @__PURE__ */ m("span", { className: "reader-finder-entry-text", children: i.label || `第 ${i.page} 页` }),
          /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: i.page })
        ]
      }
    ),
    /* @__PURE__ */ m(J, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function wv({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ N("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    cv.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ N("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ N("h4", { children: [
          lv[o],
          /* @__PURE__ */ m("span", { children: a.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ N(J, { className: "reader-issues-item", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ m("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ N("span", { className: "reader-issues-page", children: [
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
function Sv({ state: e, bookmarkScope: t, issues: n }) {
  const { finder: r, setFinder: o, findQuery: a, setFindQuery: s, findTerm: i, findFocus: l, jumpFromFinder: c, jumpToPageFromFinder: u, pinned: d } = e, f = qe(), h = Wr(), g = (h == null ? void 0 : h.currentPage) ?? 1, p = n.issues.length;
  return /* @__PURE__ */ m(be, { children: r ? /* @__PURE__ */ m(
    Bb,
    {
      tab: r,
      onTab: o,
      onClose: () => o(null),
      onJump: c,
      query: a,
      onQuery: s,
      term: i,
      focusSignal: l,
      pinned: d,
      bookmarkPane: t ? /* @__PURE__ */ m(
        vv,
        {
          scope: t,
          regions: f == null ? void 0 : f.regions,
          currentPage: g,
          numPages: (h == null ? void 0 : h.numPages) ?? 0,
          onJumpPage: u
        }
      ) : void 0,
      issuesPane: p ? /* @__PURE__ */ m(wv, { nav: n }) : void 0,
      issueCount: p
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
  return /* @__PURE__ */ m(be, { children: n ? /* @__PURE__ */ m(
    Ng,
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
function Rv(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Iv(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = x(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Tv({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = ud({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  C(() => {
    a(!1);
  }, [e.viewStateKey]), C(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return C(() => {
    d.current !== e.viewStateKey && md({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function Mv(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = dd(e.liveTranslation), i = _(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = x(null);
  C(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && hd({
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
function xv() {
  const [e] = x(ch), t = vh(e), n = hh(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Nv(e, t, n) {
  const r = A(e);
  C(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Av(e, t, {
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
  panelHost: h = null
}) {
  const { session: g, panes: p } = e, y = A(e.currentPage);
  y.current = e.currentPage;
  const v = _(() => y.current, []), w = K(() => ({
    documentId: g.documentId || "",
    jobId: g.jobId,
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: g.regions,
    metadata: g.readerMetadata,
    bookmarks: r,
    pageCount: p.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    panelHost: h,
    visibleMode: i,
    setWorkspace: l,
    jumpToBlock: c,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: u,
    editBlock: d,
    currentPage: v,
    translatedPane: f
  }), [
    g.documentId,
    g.jobId,
    n,
    g.regions,
    g.readerMetadata,
    r,
    p.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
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
    h,
    f
  ]), { contributionStore: b, contributions: S, reserveRight: k } = t, P = K(() => uh(S), [S]), M = K(() => ph(S), [S]), R = K(() => mh(S), [S]), D = K(() => dh(S), [S]), O = fh(S);
  return { readerApi: w, contributionStore: b, contributions: S, pageLayers: P, compareVersion: M, textMarks: R, menuSections: D, pointerTakenId: O, reserveRight: k };
}
function _v() {
  try {
    return Qe().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Lv = "这本书正在处理（翻译或排版），处理完才能改。", Cv = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function $v({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = _v(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = rf(s), c = !t || rn(t), u = uf(n), [d, f] = x(""), [h, g] = x(null), [p, y] = x(() => /* @__PURE__ */ new Map()), [v, w] = x(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, S] = x(() => /* @__PURE__ */ new Map()), [k, P] = x({ phase: "idle" }), M = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  C(() => {
    g(null), M.drafts.clear(), M.generation.current = null, S(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [s]), C(() => {
    if (f(""), !i || l || !a) return;
    let F = !1;
    return a.resolveOwnerJobId(s).then((q) => {
      F || f(`${q || s}`.trim() || s);
    }).catch(() => {
      F || f(s);
    }), () => {
      F = !0;
    };
  }, [i, l, a, s]), C(() => {
    if (y(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let F = !1;
    return a.fetchRevisions(d).then((q) => {
      F || y(df(q, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [a, d, u, c]);
  const R = k.phase === "running" && k.seenActive;
  C(() => {
    if (k.phase === "running") {
      if (!c) {
        R || P({ phase: "running", seenActive: !0 });
        return;
      }
      R && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, R, c, t]);
  const D = K(() => {
    const F = new Map(p);
    if (v.renderedAt === u)
      for (const [q, V] of v.edits) F.set(q, V);
    return F;
  }, [p, v, u]), O = _((F) => {
    const q = `${F || ""}`.trim();
    q && g({ itemId: q, page: of(q) });
  }, []), T = _(() => g(null), []), E = _((F, q) => {
    w((V) => {
      const re = new Map(V.renderedAt === u ? V.edits : []);
      return re.set(F, q), { renderedAt: u, edits: re };
    }), S((V) => new Map(V).set(F, (V.get(F) || 0) + 1));
  }, [u]), I = _(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await a.rerender(s), P({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        P({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), $ = l ? Cv : !c || k.phase === "running" || k.phase === "submitting" ? Lv : "";
  return K(() => ({
    available: i,
    blockedReason: $,
    port: a,
    ownerJobId: d,
    target: h,
    select: O,
    close: T,
    memory: M,
    pendingEdits: D,
    savedCounts: b,
    markSaved: E,
    rerender: k,
    startRerender: I
  }), [i, $, a, d, h, O, T, M, D, b, E, k, I]);
}
function Dv(e, t) {
  C(() => {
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
  const { session: r, sessionFiles: o } = e, a = $v({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = _((f, h) => {
    Vs(l, f) && (t === "source" && i("compare"), h != null && h.trim() && c.set(f, h), s(f));
  }, [l, s, t, i, c]);
  Dv(a.available ? u : null, n);
  const d = K(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [h, g] of a.savedCounts) f.set(h, (f.get(h) || 0) + g);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const zv = "reader-finder-input";
function Fv(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Bv(e, t = typeof window > "u" ? null : window) {
  C(() => {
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
const Yi = "retainpdf.reader.sidebar.v1", Hv = ["search", "bookmarks", "issues"], Uv = 900;
function jv() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Yi)) || "{}");
    return { tab: Hv.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Wv(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Yi, JSON.stringify(e));
  } catch {
  }
}
function Kv() {
  const e = `(min-width: ${Uv}px)`, [t, n] = x(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return C(() => {
    var a;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (a = r.addEventListener) == null || a.call(r, "change", o), () => {
      var s;
      return (s = r.removeEventListener) == null ? void 0 : s.call(r, "change", o);
    };
  }, [e]), t;
}
function qv(e) {
  const [t] = x(jv), [n, r] = x(null), [o, a] = x(t.tab), i = Kv(), l = _((k) => {
    r(k), k && a(k);
  }, []);
  C(() => {
    Wv({ tab: n || o });
  }, [n, o]);
  const c = _(() => r((k) => k ? null : o), [o]), u = _((k) => {
    r((P) => P === k ? null : k), a(k);
  }, []), [d, f] = x(""), [h, g] = x("");
  C(() => {
    const k = d.replace(/\s+/gu, " ").trim(), P = window.setTimeout(() => g(k), k ? 150 : 0);
    return () => window.clearTimeout(P);
  }, [d]);
  const [p, y] = x(0), v = _(() => {
    l("search"), y((k) => k + 1);
  }, [l]);
  Bv(v);
  const w = _(() => {
    i || r(null);
  }, [i]), b = _((k) => {
    e.jumpToAnchor({ block_id: k }), w();
  }, [e.jumpToAnchor, w]), S = _((k) => {
    e.goToPage(k), w();
  }, [e.goToPage, w]);
  return {
    finder: n,
    setFinder: l,
    toggleFinder: u,
    toggleSidebar: c,
    pinned: i,
    findQuery: d,
    setFindQuery: f,
    findTerm: h,
    findFocus: p,
    jumpFromFinder: b,
    jumpToPageFromFinder: S
  };
}
function Vv(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : _s(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Jv(e, t) {
  return t === null || e !== t;
}
function Gv(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  C(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Ye(e.viewStateKey), s = Vv({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: _t()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      Jv(e.mode, o.current) && (o.current = null, Fn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Xv = [];
function Yv(e) {
  const { sessionFiles: t } = e, [n, r] = x({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = _((y, v) => {
    r((w) => ({ ...w, [v]: { url: o.current[v], nodes: y } }));
  }, []), s = K(() => {
    const y = n.source;
    if (y && y.url === t.sourceUrl && y.nodes.length) return y.nodes;
    const v = n.translated;
    return v && v.url === t.translatedUrl && v.nodes.length ? v.nodes : Xv;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = x(0), u = _((y, v) => {
    i.current[v] = { url: o.current[v], pdf: y }, c((w) => w + 1);
  }, []), [d, f] = x(null), h = _((y) => f(y), []), g = _(() => f(null), []);
  C(() => f(null), [e.viewStateKey]);
  const p = K(() => {
    const y = (v, w) => {
      const b = i.current[v];
      return b && b.url === w ? b.pdf : null;
    };
    return { source: y("source", t.sourceUrl), translated: y("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: h, closeZoom: g, zoomDocuments: p };
}
function Zv() {
  const e = Td(), { boot: t, panes: n, session: r } = e, o = _b(e.viewStateKey), a = o.panel, s = o.setPanel, i = a !== null, l = xv(), { reserveRight: c } = l, u = i || c > 0, d = qv(e), { finder: f, findTerm: h } = d, g = !!f && d.pinned, [p, y] = x(!1), v = p && d.pinned, w = _(() => {
    s(null);
  }, []);
  Nv(c, a, w);
  const { liveTranslationVisible: b, setLiveTranslationVisible: S, paneComposition: k, liveToggles: P, sourceViewOnly: M, visiblePdfMode: R } = Iv(
    e,
    i,
    Pv(e.shell.shellWidth, u || g || v)
  );
  Gv(e, M);
  const D = a || (e.mode === "compare" ? "compare" : "reading"), { docDark: O, toggleDocDark: T } = bv();
  Nd({
    toggleDocDark: T,
    mode: R,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: e.goToPage,
    enabled: e.showHud
  });
  const { latestLivePage: E, jumpToLatestLivePage: I, offerCompletion: $, setCompletionDismissedKey: F, sourcePaneAction: q } = Mv(e, {
    liveTranslationVisible: b,
    setLiveTranslationVisible: S,
    liveToggles: P,
    sourceViewOnly: M,
    visiblePdfMode: R
  }), V = _((W) => {
    const te = Rv(W, e.liveTranslationAvailable);
    te !== null && S(te), e.setModeKeepingPage(W);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), re = _((W) => {
    s(W);
  }, []), [ie] = x(Db), ne = _((W) => e.jumpToAnchor({ block_id: W }), [e.jumpToAnchor]), he = dv(e.sourceOnly ? "" : r.jobId, e.currentPage, ne), [se, ye] = x(null), ce = _((W, te) => e.jumpToAnchor({ block_id: W }, te), [e.jumpToAnchor]), { bookmarks: de, onPdfOutline: ge, onPdfDocument: Pe, zoomItem: fe, setZoomItem: z, zoomBlock: X, closeZoom: G, zoomDocuments: ue } = Yv(e), { blockEdit: ae, editBlock: ee, revisedBlocks: we } = Ov(e, R, ie), [Re, Y] = x(null), me = _(() => Y(null), []), ve = Op({ documentId: r.documentId, jobId: r.jobId }), [U, oe] = x(!1), le = U ? null : r.translatedLayout, Ie = e.sessionFiles.translatedUrl, Me = A(null), _e = _(() => {
    var W;
    if (!Ie) return Promise.resolve(null);
    if (((W = Me.current) == null ? void 0 : W.url) !== Ie) {
      const te = Ss(Ie).catch((Fe) => (console.warn("[reader] 译文 PDF 没读到：", Fe), Me.current = null, null));
      Me.current = { url: Ie, promise: te };
    }
    return Me.current.promise;
  }, [Ie]), Ve = K(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: U,
      setUsePdf: oe,
      layout: le,
      loadPdf: _e
    }),
    [r.translatedLayout, U, le, _e]
  ), {
    readerApi: ze,
    contributionStore: Le,
    contributions: $e,
    pageLayers: De,
    compareVersion: Ue,
    textMarks: et,
    menuSections: tt,
    pointerTakenId: je
  } = Av(e, l, {
    translationVersions: ve,
    bookmarks: de,
    regionHover: ie,
    assistantPanel: a,
    closeAssistant: w,
    visiblePdfMode: R,
    changeWorkspace: V,
    jumpToBlockIn: ce,
    zoomDocuments: ue,
    editBlock: ae.available && !ae.blockedReason ? ee : null,
    translatedPane: Ve,
    panelHost: se
  }), B = !!je, [Z, Q] = x([]), L = K(() => ({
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
    regionHover: ie,
    jumpToBlock: ne,
    revisedBlocks: we,
    onPdfOutline: ge,
    onPdfDocument: Pe,
    zoomBlock: X,
    textMarks: et,
    pageLayers: De,
    editBlock: ae.available ? ee : void 0,
    blockEdit: ae,
    editShowsSource: R !== "compare",
    findTerm: f === "search" ? h : "",
    compareVersion: Ue,
    translatedLayout: le,
    pointerTaken: B,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: M,
    download: e.download,
    goToPage: e.goToPage,
    assistant: { select: re, close: w },
    docDark: O,
    toggleDocDark: T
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
    ie,
    ne,
    we,
    ge,
    Pe,
    X,
    et,
    De,
    ae,
    ee,
    R,
    f,
    h,
    Ue,
    le,
    B,
    e.sourceOnly,
    M,
    e.download,
    e.goToPage,
    re,
    w,
    O,
    T
  ]), H = K(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), j = [
    Rs,
    `is-workspace-${D}`,
    i ? "is-assistant-open" : "",
    f ? "is-finder-open" : "",
    g ? "is-sidebar-pinned" : "",
    v ? "is-toc-docked" : "",
    k.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ m(yh, { api: ze, store: Le, children: /* @__PURE__ */ m(wm, { value: L, hud: H, children: /* @__PURE__ */ N(
    "div",
    {
      className: j,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": D,
      "data-pointer-taken": je || void 0,
      onContextMenu: (W) => {
        const te = mv(W);
        if (!te) return;
        const Fe = [
          ...Zb(e.viewStateKey),
          ...ea($e, { target: W.target, clientX: W.clientX, clientY: W.clientY, page: te.page })
        ];
        !Fe.length && !tt.length || (W.preventDefault(), Q(Fe), Y(te));
      },
      children: [
        /* @__PURE__ */ N("div", { className: "reader-workspace", children: [
          v ? /* @__PURE__ */ m(ja, { bookmarks: de, onJumpPage: e.goToPage, onJumpBlock: ne, pinned: !0, docked: !0, onPinChange: y }) : null,
          /* @__PURE__ */ m(Sv, { state: d, bookmarkScope: e.viewStateKey, issues: he }),
          /* @__PURE__ */ N("div", { className: "reader-stage", children: [
            /* @__PURE__ */ m(
              lh,
              {
                mode: R,
                documentReady: !!r.jobId,
                sourceViewOnly: M,
                onModeChange: V,
                compareExtra: /* @__PURE__ */ m(Ir, { place: "compare" }),
                liveTranslation: P.topBarPill ? {
                  visible: b,
                  state: e.liveTranslation,
                  onToggle: () => S((W) => !W),
                  latestPage: b ? E : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: I
                } : null,
                completion: $ ? {
                  onOpenCompare: () => {
                    F(e.viewStateKey), V("compare");
                  }
                } : null,
                start: /* @__PURE__ */ m(Od, { onBeforeClose: r.prepareClose })
              }
            ),
            v ? null : /* @__PURE__ */ m(ja, { bookmarks: de, onJumpPage: e.goToPage, onJumpBlock: ne, pinned: p, onPinChange: y }),
            /* @__PURE__ */ m(Vb, { active: a }),
            /* @__PURE__ */ m(ov, { scope: e.viewStateKey, menuItemsAt: (W) => ea($e, W) }),
            /* @__PURE__ */ m(Zm, { paneComposition: k, markdownSplit: i, assistantSplit: u, liveTranslation: e.liveTranslation, sourcePaneAction: q }),
            /* @__PURE__ */ m(ab, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ m(
              Ab,
              {
                mode: R,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(Fb, { open: f, onToggle: d.toggleSidebar, issueCount: he.issues.length }),
                leftSlot: /* @__PURE__ */ m(pv, { edit: ae }),
                toolsSlot: /* @__PURE__ */ m(Ir, { place: "bottom" })
              }
            )
          ] }),
          /* @__PURE__ */ N(
            "aside",
            {
              className: "reader-dock",
              hidden: !u,
              "data-dock": i ? "panel" : c ? "extension" : void 0,
              style: !i && c ? { "--reader-dock-width": `${c}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ m(yy, { active: a }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: ye })
              ]
            }
          )
        ] }),
        i ? /* @__PURE__ */ m(rb, {}) : null,
        /* @__PURE__ */ m(
          kv,
          {
            session: r,
            zoomDocuments: ue,
            translatedLayout: le,
            zoomItem: fe,
            setZoomItem: z,
            closeZoom: G,
            visiblePdfMode: R
          }
        ),
        /* @__PURE__ */ m(hv, { menu: Re, onClose: me, actions: Z, sections: tt }),
        /* @__PURE__ */ m(Sh, { extensions: qr }),
        /* @__PURE__ */ m($b, {})
      ]
    }
  ) }) });
}
function Sw() {
  return /* @__PURE__ */ m(Zv, {});
}
export {
  Sw as R,
  Zv as a,
  bw as b,
  vw as c,
  Ph as d,
  ui as e,
  wo as f,
  yw as g,
  pw as h,
  Hh as l,
  jh as m,
  gw as r,
  ww as s,
  qe as u
};
//# sourceMappingURL=ReaderApp-CqzL0Cxe.js.map

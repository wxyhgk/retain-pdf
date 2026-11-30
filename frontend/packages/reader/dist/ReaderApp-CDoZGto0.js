var Xi = Object.defineProperty;
var fo = (e) => {
  throw TypeError(e);
};
var Yi = (e, t, n) => t in e ? Xi(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var mo = (e, t, n) => Yi(e, typeof t != "symbol" ? t + "" : t, n), ho = (e, t, n) => t.has(e) || fo("Cannot " + n);
var Ht = (e, t, n) => (ho(e, t, "read from private field"), n ? n.call(e) : t.get(e)), po = (e, t, n) => t.has(e) ? fo("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), go = (e, t, n, r) => (ho(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as x, jsx as m, Fragment as be } from "react/jsx-runtime";
import { useState as N, useEffect as D, useMemo as U, useCallback as _, useRef as A, useLayoutEffect as _e, memo as un, createContext as dn, useContext as yt, Fragment as Dn, forwardRef as Zi, useImperativeHandle as Rr, useSyncExternalStore as Tt, Component as Qi, Suspense as Va, lazy as Ja, useId as Ga } from "react";
import { pdfjs as In, Page as el, Document as tl } from "react-pdf";
import { getReaderAdapters as He, requireAdapter as Ft } from "./adapters.js";
import { resolveReaderDownloadName as nl, resolveReaderDownloadUrls as rl, READER_PROGRESS_COPY as nt, trimString as Rn, READER_DOWNLOAD_ACTIONS as ol, disabledReason as al } from "./runtime/state.js";
import { r as sl, b as il } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as nr, isFinishedJobStatus as rn } from "@retainpdf/domain/job";
import { n as Xa, d as ll, f as Hn, k as yo, b as cl, c as ul, j as ze, p as ht, g as dl, l as bt, i as fl } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as ml } from "@retainpdf/api/documents";
import { isReaderTransportError as hl, createReaderTransportError as pl } from "./contracts.js";
import { toast as rr, Toaster as gl } from "sonner";
import { ChevronLeft as Ya, PenLine as Mn, ZoomIn as yl, Check as Mr, X as Ye, Copy as Za, ChevronUp as bl, ChevronDown as xn, History as vl, LoaderCircle as wl, Pin as Qa, LogOut as Sl, FileText as es, Columns2 as ts, Languages as ns, Radio as kl, ArrowDownToLine as Tl, CheckCircle2 as El, NotebookPen as xr, StickyNote as rs, MessageSquareText as Pl, Trash2 as os, Pencil as Il, FileImage as Rl, MessageCircle as as, Scan as Ml, GitCompareArrows as xl, CodeXml as Nl, Highlighter as Al, Eraser as _l, Undo2 as Ll, BookText as $l, ChevronRight as ss, Minus as is, Plus as ls, ArrowLeft as Cl, Play as Dl, Activity as Ol, CircleHelp as zl, Download as Fl, Bookmark as Bl, Star as cs, Contrast as Hl, Search as us, PinOff as jl } from "lucide-react";
import { Button as X, Textarea as ds, IconButton as gt, Input as Nr } from "@retainpdf/ui";
import { e as fs, m as Ul, a as ms, c as Wl } from "./markdown-math-B8jhIfTG.js";
import { createPortal as hs } from "react-dom";
const Kl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, ql = "", Vl = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Ar = (e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, nw = (...e) => {
  var n;
  return (((n = He()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, rw = () => {
  var e, t;
  return ((t = (e = He()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, rt = () => Ft("defaultReaderDataPort"), bo = () => Ft("defaultReaderPageConfigPort"), vo = {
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
}, ps = {
  messageTargetOrigin: () => bo().messageTargetOrigin(),
  readerJobId: () => bo().readerJobId()
}, gs = () => {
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
}, Ze = () => {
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
}, Jl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Gl = () => {
  var e, t;
  return ((t = (e = He()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Xl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Yl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? nl(...e);
}, Zl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? rl(...e);
}, Ql = (...e) => Ft("downloadProtectedResource")(...e), ec = (...e) => Ft("failDownloadToast")(...e), ow = (e, t) => Ft("resolveMarkdownAssetUrl")(e, t), wo = "/api/v1", ys = 2 * 1024 * 1024;
function bs(e) {
  const t = new In.PDFDataRangeTransport(e.length, null);
  return t.requestDataRange = (n, r) => {
    e.fetchRange(n, r).then(
      (o) => t.onDataRange(n, o),
      () => {
        t.abort();
      }
    );
  }, t;
}
let So = !1;
function vs() {
  if (So)
    return;
  const e = Dt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (In.GlobalWorkerOptions.workerSrc = e, So = !0);
}
const tc = 48 * 1024 * 1024;
function nc(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const rc = 2, Be = /* @__PURE__ */ new Map();
function or(e, t) {
  Be.delete(e), Be.set(e, t);
}
function ko(e) {
  if (Be.size < rc) return;
  const t = Be.keys().next().value;
  t && Be.delete(t);
}
async function oc(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function _r(e, t = Dt().fetchProtected, n = {}) {
  var u, d, f, h, g, p, y, w, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Be.has(r)) {
    const b = Be.get(r);
    return or(r, b), b;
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
    const S = await oc(s);
    throw S && (b.reason = S), b;
  }
  const i = ac(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return ko(), Be.set(r, b), b;
  }
  (y = (p = n.signal) == null ? void 0 : p.addEventListener) == null || y.call(p, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (v = (w = n.signal) == null ? void 0 : w.removeEventListener) == null || v.call(w, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Be.has(r) ? or(r, c) : (ko(), Be.set(r, c)), c;
}
function ac(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < tc ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const sc = { file: null, loading: !1, error: "" }, ic = { file: null, loading: !0, error: "" };
function lc(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (D(() => {
    if (t || !n) return;
    const s = Be.get(n);
    if (s) {
      or(n, s);
      return;
    }
    const i = new AbortController();
    return _r(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return sc;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Be.get(n);
  return a ? { file: a, loading: !1, error: "" } : ic;
}
async function ws(e, t) {
  vs();
  const n = await _r(Ar(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Dt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: ys,
    disableAutoFetch: !0
  };
  return await ("ranged" in n ? In.getDocument({ ...o, range: bs(n.ranged) }) : In.getDocument({ ...o, data: n.data })).promise;
}
function cc() {
  const e = () => {
    var r;
    return sl(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return D(() => {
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
function uc() {
  const e = cc(), t = U(() => Xl(ps), [e]), n = U(() => Gl(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function dc(e) {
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
  }), f = l.documentId === t ? l.jobId : "", h = u.documentId === t ? u.jobId : "", g = n || f, [p, y] = N({
    jobId: "",
    documentId: ""
  }), w = p.jobId === g ? p.documentId : "", v = t || w, b = !!t && !g, [S, k] = N(null), P = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === v ? S : null, M = b || !!P, I = _((O) => {
    const E = `${O.documentId || ""}`.trim();
    if (!E || a.current && a.current !== E) return;
    if (!a.current && s.current)
      y({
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
  D(() => {
    k((O) => O && O.sessionIdentity !== r ? null : O);
  }, [r]);
  const C = _((O) => {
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
        y((E) => E.jobId === O.jobId && E.documentId === O.documentId ? E : { jobId: O.jobId, documentId: O.documentId });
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
    jobDocumentId: w,
    documentId: v,
    sourceOnly: b,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: P,
    sourceViewOnly: M,
    refreshCommittedDocument: I,
    applyIdentityEvent: C
  };
}
function To(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function fc(e) {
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
function Eo(e, t) {
  return Ar(nr(e, t));
}
function mc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function hc(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !mc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function ar({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Vl.progress,
        stage: n,
        percent: e,
        text: t
      },
      ps.messageTargetOrigin()
    );
  } catch {
  }
}
function Nn(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), ar({ percent: t, text: n, stage: r });
}
function pc(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = N(null), [c, u] = N(null), [d, f] = N(""), [h, g] = N(0), p = d === n ? i : null, y = d === n ? c : null, w = To(p), v = rn(w), b = _(() => {
    g((C) => C + 1);
  }, []), S = _((C) => {
    l(C.jobPayload), u(C.manifestPayload), f(C.sessionIdentity);
  }, []), k = _((C) => {
    l(null), u(null), f(C);
  }, []), P = A(""), M = A(""), I = _(async () => {
    const C = o.current;
    if (!C || P.current === C) return;
    const O = Ze().loadJobPayload;
    if (typeof O != "function") return;
    const E = a.current.value;
    P.current = C;
    try {
      const T = await O(C);
      if (s.current || a.current.value !== E || o.current !== C || !T || typeof T != "object")
        return;
      const R = To(T);
      l(T), f(r.current), !rn(R) && M.current === C && (M.current = ""), R === "succeeded" && M.current !== C && (M.current = C, g(($) => $ + 1));
    } catch {
    } finally {
      P.current === C && (P.current = "");
    }
  }, []);
  return D(() => {
    M.current = "";
  }, [n]), D(() => {
    if (!t || v || !p) return;
    const C = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(C);
  }, [v, I, p, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: p,
    scopedManifestPayload: y,
    jobStatus: w,
    jobTerminal: v,
    jobRefreshRevision: h,
    refreshJobArtifacts: b,
    refreshJobStatus: I,
    publishPayload: S,
    clearPayload: k
  };
}
function sr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function gc(e, t) {
  e(t), sr(t);
}
function yc(e) {
  const [t, n] = N(e ? "source" : "compare"), r = _((a) => {
    e && a !== "source" || (n(a), sr(a));
  }, [e]), o = _((a) => {
    gc(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), sr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Po(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function bc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Po(n.active_job_id),
    activeVersionId: Po(n.active_version_id)
  };
}
function vc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function wc(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Sc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const kc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Tc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = kc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Ec(e) {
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
async function ir(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Nn(s, r, n, "download");
  const i = await _r(t, Dt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Nn(s, o, n, "download"), i);
}
async function Pc(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Nn(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    ir({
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
    ir({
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
function Ic(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Rc({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = ml,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Ic(o.href, t, a)), !0);
}
const Se = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Lr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Se(t[0]), Se(t[1]), Se(t[2])];
};
function jt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Ss(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Se(t.index));
  if (n < 0 || !(Se(t.width) > 0) || !(Se(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Se) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Lr(l.fill) }] : [];
  }), o = Io(t.blocks), a = jn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: jn([l.cover])[0] ?? null, rules: jn(l.rules), blocks: Io(l.blocks) }] : [];
  });
  return { index: n, width: Se(t.width), height: Se(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function jn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Se) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Lr(n.fill) }] : [];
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Lr(n.color), lines: o }];
  });
}
function Mc(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Ss(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function xc(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Se(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Mc(a, o);
}
const Nc = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Ac = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function _c(e) {
  const t = `${e || ""}`.trim();
  return Nc.has(t) ? t : "not_kept";
}
const Ro = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Lc = (e) => `RPR ${e}`;
async function lr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Ro(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: _c(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const w of Array.isArray(a.pages) ? a.pages : []) {
    const v = w, b = Math.floor(Se(v.index));
    b >= 0 && l.set(b + 1, `${v.url || `${r}/pages/${b}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((w) => {
    const v = w;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: Lc(`${v.family}`), weight: Se(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((w) => `${w}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((w) => Math.floor(Se(w))) : [], h = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(w) {
      const v = f.indexOf(w - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, g = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), y = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: h,
    loadPage(w) {
      const v = l.get(w);
      if (!v) return Promise.resolve(null);
      let b = g.get(w);
      return b || (b = n(v).then(async (S) => S.ok ? Ss(Ro(await S.json())) : null).catch(() => null), g.set(w, b)), b;
    },
    loadMath(w) {
      let v = p.get(w);
      return v || (v = n(`${r}/${w.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), p.set(w, v)), v;
    },
    async loadFont(w) {
      const v = await n(w.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: y };
}
function $c(e, t = fetch) {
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
function ks(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Mo = /* @__PURE__ */ new Set();
async function Cc(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Mo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Mo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Ts(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Cc(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Dc() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Oc = 5e3, zc = 360;
function Es() {
  try {
    const e = vo.fetchProtected;
    return {
      apiPrefix: vo.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Ar(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Fc(e, t) {
  const [n, r] = N({ status: "idle" }), [o, a] = N(0), s = A(Dc()).current, i = A(Es()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const g = await xc(s);
        d = g ? $c(g) : null;
      } else {
        const g = await lr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!g.source) {
          if (u) {
            const p = Ac.has(g.reason || "");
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
      const f = d, h = await Ts(f.fonts, (g) => f.loadFont(g));
      if (u) {
        if (!h) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: ks(f.fonts) });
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
  return D(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > zc) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      lr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((h) => h + 1));
      }).catch(() => {
      });
    }, Oc);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const Bc = 3e3, Hc = ["erase", "tables"];
function jc(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Uc(e) {
  return !!(e && e.fonts.length && Hc.every((t) => e.features.has(t)));
}
async function Wc(e, { signal: t, waitMs: n = Bc } = {}) {
  const r = Es();
  if (!e || !r || jc()) return null;
  const o = (async () => {
    const l = (await lr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Uc(l) || t != null && t.aborted ? null : await Ts(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: ks(l.fonts) } : null;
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
const hn = {
  regions: null,
  metadata: null
};
function Kc(e) {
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
    activeLoadAbortRef: w
  } = e, [v, b] = N(""), [S, k] = N(""), [P, M] = N(null), [I, C] = N(null), [O, E] = N(null), [T, R] = N(!1), [$, B] = N(""), [q, K] = N([]), [te, ne] = N(!1), [se, de] = N(() => ({
    source: null,
    translated: null
  })), [re, ye] = N(
    hn
  ), [fe, ue] = N({
    loading: !0,
    percent: 4,
    text: nt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const pe = new AbortController(), xe = p.current.value, ce = Ec({
      sessionEpochRef: p,
      closingRef: y,
      abort: pe,
      sessionEpoch: xe
    });
    w.current = pe;
    const F = Ze();
    if (y.current)
      return pe.abort(), () => {
        w.current === pe && (w.current = null);
      };
    let Y = !1;
    function G(Z, he) {
      ce.markFailed(), ne(!0), ue({
        loading: !1,
        percent: 100,
        text: Z,
        stage: "failed",
        failed: !0
      }), ar({ percent: 100, text: he, stage: "failed" });
    }
    function me() {
      R(!0), Y || ne(!0), ue({
        loading: !1,
        percent: 100,
        text: nt.ready,
        stage: "ready",
        failed: !1
      }), ar({ percent: 100, text: nt.ready, stage: "ready" });
    }
    function oe() {
      return c != null && c.documentId ? Eo(
        c.documentId,
        c.revision
      ) : Kl() ? ql : F.resolveResourceUrl(nr(r));
    }
    async function ee() {
      var ae;
      let Z = { activeJobId: "", activeVersionId: "" };
      try {
        const le = await ((ae = F.fetchDocument) == null ? void 0 : ae.call(F, r));
        le && (Z = bc(le));
      } catch {
      }
      const he = vc({
        link: Z,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (he.kind === "follow-active-job") {
        if (ce.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: he.jobId
        }), he.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: he.activeVersionId,
          sessionIdentity: l
        }), h("source")) : h("compare");
        return;
      }
      if (he.kind === "open-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: he.revision,
          sessionIdentity: l
        }), h("source");
        return;
      }
      const ve = oe();
      if (ce.isInactive()) return;
      b(ve), k(""), B(""), f(l);
      const j = await ir({
        url: ve,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ce,
        setBoot: ue
      });
      if (!ce.isInactive()) {
        if (!j) {
          G("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(j), me();
      }
    }
    async function we() {
      var L;
      const Z = !c, he = !!(Z && F.loadSessionSnapshot && F.loadReaderOptionalArtifacts), ve = he ? F.loadReaderOptionalArtifacts(t) : null, j = await ((L = F.loadSessionSnapshot) == null ? void 0 : L.call(F, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: Z && !he
      })), ae = j ? {
        jobPayload: j.sourcePayload,
        manifestPayload: j.manifestPayload,
        readerMetadata: j.readerMetadata,
        regionsPayload: j.regions,
        readerErrors: j.readerErrors
      } : await F.loadReaderPayload(t, {
        includeOptionalArtifacts: Z
      });
      if (ce.isInactive()) return;
      let le = null;
      if (n && !r)
        if (j && j.linkedDocument !== void 0)
          le = j.linkedDocument;
        else {
          try {
            le = await F.fetchDocumentByJobId(wo, t);
          } catch {
          }
          if (ce.isInactive()) return;
        }
      const Ie = fc(ae.jobPayload) || `${(le == null ? void 0 : le.document_id) || ""}`.trim();
      Ie && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ie
      });
      const Re = wc({
        payloadDocumentId: Ie,
        linkedActiveJobId: `${(le == null ? void 0 : le.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(le == null ? void 0 : le.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Re.kind === "restore-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Re.documentId,
          revision: Re.revision,
          sessionIdentity: l
        }), h("source");
        return;
      }
      const Le = F.resolveReaderSourcePdf(ae.manifestPayload), Ke = F.resolveReaderTranslatedPdfUrl(ae.jobPayload, ae.manifestPayload), Fe = typeof Le == "string" ? Le : F.resolveReaderArtifactUrl(Le), Ne = r || Ie, Ce = c != null && c.documentId ? Eo(
        c.documentId,
        c.revision
      ) : Fe || (Ne ? F.resolveResourceUrl(nr(Ne)) : ""), De = c ? "" : Ke || "";
      b(Ce || ""), k(De), B(hc(ae.jobPayload, t)), d({
        jobPayload: ae.jobPayload || null,
        manifestPayload: ae.manifestPayload || null,
        sessionIdentity: l
      });
      let qe = null;
      const Qe = () => (qe = De ? Wc(t, { signal: ce.signal }) : Promise.resolve(null), Pc({
        sourceFinal: Ce || "",
        translatedFinal: qe.then((z) => z ? "" : De),
        fence: ce,
        setBoot: ue
      })), et = !!(Ce || De), Oe = ve && et ? Qe() : null;
      Oe == null || Oe.catch(() => {
      });
      const H = (z) => {
        ce.isInactive() || (K(c ? [] : Xa(z.regionsPayload)), de(c ? { source: null, translated: null } : ll(z.readerMetadata)), ye(c ? hn : z.readerErrors ?? hn), ne(!0));
      };
      if (ve ? (Y = !0, ve.then(H)) : H(ae), !et) {
        G(nt.failed, nt.failed);
        return;
      }
      const Q = await (Oe ?? Qe());
      if (Q.status !== "inactive") {
        if (Q.status === "incomplete") {
          G("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Q.sourceBytes), C(Q.translatedBytes), E(await qe ?? null), me();
      }
    }
    async function Pe() {
      R(!1), M(null), C(null), E(null), K([]), ne(!1), de({ source: null, translated: null }), ye(hn), Nn(ue, 8, nt.metadata, "metadata");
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
      } catch (Z) {
        if (ce.isClosedOrStale() || (Z == null ? void 0 : Z.name) === "AbortError") return;
        ce.markFailed();
        const he = Number(Z == null ? void 0 : Z.status), ve = `${(Z == null ? void 0 : Z.reason) || ""}`, j = Tc({ status: he, reason: ve, sessionJobId: t });
        if (j && (await Rc({
          apiPrefix: wo,
          documentId: j,
          expiredJobId: t
        }) || ce.isClosedOrStale()))
          return;
        if (Sc({
          status: he,
          reason: ve,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), h("source");
          return;
        }
        const ae = Z instanceof Error ? Z.message : nt.failed;
        G(ae, ae);
      }
    }
    return Pe(), () => {
      pe.abort(), w.current === pe && (w.current = null);
    };
  }, [t, r, o, a, s, i, c, g, n, l, u, d, f, h]), {
    sourceUrl: v,
    translatedUrl: S,
    sourceFile: P,
    translatedFile: I,
    translatedLayout: O,
    assetsReady: T,
    title: $,
    regions: q,
    regionsSettled: te,
    readerMetadata: se,
    readerErrors: re,
    boot: fe
  };
}
function qc() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = uc(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), l = A(""), c = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = dc({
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
  } = f, { mode: w, setMode: v, switchSessionMode: b } = yc(y);
  u.current = () => {
    b("source");
  }, i.current = a, l.current = g, c.current = h;
  const S = pc({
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
    jobTerminal: I,
    jobRefreshRevision: C,
    refreshJobArtifacts: O,
    refreshJobStatus: E
  } = S, T = Kc({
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
    jobRefreshRevision: C,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), R = _(() => {
    var B;
    e.current = !0, (B = t.current) == null || B.abort();
  }, []), $ = U(
    () => ({
      fetchProtected: Ze().fetchProtected,
      jobId: h,
      jobPayload: k,
      manifestPayload: P,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: y
    }),
    [h, k, P, T.sourceUrl, T.translatedUrl, y]
  );
  return {
    jobId: h,
    jobStatus: M,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: I,
    documentId: g,
    sessionIdentity: a,
    sourceOnly: p,
    mode: w,
    setMode: v,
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
    download: $,
    refreshJobArtifacts: O,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const Vc = 160, Jc = 8, Gc = 0;
function Xc() {
  const e = A(null), [t, n] = N(null), [r, o] = N(Gc), a = _((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < Vc || o((u) => Math.abs(u - c) < Jc ? u : c);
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
function Yc(e) {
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
const Un = { source: 0, translated: 0 };
function Zc(e, t) {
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
  const [d, f] = N(() => ({
    identity: c,
    pages: Un
  })), [h, g] = N(() => ({ identity: c, tick: 0 })), p = d.identity === c ? d.pages : Un, y = h.identity === c ? h.tick : 0, w = Yc({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: v } = w, b = _((E, T) => {
    u.current === c && f((R) => {
      const $ = R.identity === c ? R.pages : Un;
      return $[T] === E && R.identity === c ? R : {
        identity: c,
        pages: { ...$, [T]: E }
      };
    });
  }, [c]), S = A(null), k = _(() => {
    S.current && clearTimeout(S.current);
    const E = c;
    S.current = setTimeout(() => {
      S.current = null, u.current === E && g((T) => ({
        identity: E,
        tick: T.identity === E ? T.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  D(() => (S.current && (clearTimeout(S.current), S.current = null), f((E) => E.identity === c && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: c, pages: { source: 0, translated: 0 } }), g((E) => E.identity === c && E.tick === 0 ? E : { identity: c, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [c]);
  const P = U(
    () => Math.max(p.source, p.translated),
    [p]
  ), M = v === "translated" ? p.translated : p.source || p.translated, I = t == null ? void 0 : t.userZoom, C = t == null ? void 0 : t.shellWidth, O = `${c}-${y}-${I}-${n}-${p.source}-${p.translated}-${C}`;
  return {
    ...w,
    numPagesByPane: p,
    hudNumPages: P,
    primaryNumPages: M,
    metricsTick: y,
    onNumPages: b,
    onMetrics: k,
    rowSyncRevision: O
  };
}
const Ee = "data-reader-page", Te = "data-reader-pane", $r = "data-natural-height", Ps = "reader-react-root", Is = "reader-react-grid", Rs = "reader-react-scroll-shell", fn = "reader-react-pdf-pane", Ms = "reader-react-pdf-page", An = "reader-react-pdf-page-placeholder", Cr = "reader-react-pdf-page-slot";
function _n(e, t) {
  const n = e != null ? `[${Ee}="${e}"]` : `[${Ee}]`;
  return t ? `${n}[${Te}="${t}"]` : n;
}
function Dr() {
  return `.${Cr}[${Ee}]`;
}
function Ln(e) {
  return Number(e.getAttribute(Ee));
}
const xs = 0.25, $n = 1, Qc = 0.05, mn = 0.5, eu = 16, tu = 8, Ns = eu + tu, nu = 720;
function _t() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function As(e) {
  return Number.isFinite(e) && e < nu;
}
function Nt(e, t = Number.POSITIVE_INFINITY) {
  return As(t) && (e === "source" || e === "translated") ? $n : mn;
}
function st(e) {
  return Number.isFinite(e) ? Math.min($n, Math.max(xs, e)) : mn;
}
function on(e, t) {
  const n = st(Number(e) + t * Qc);
  return Math.round(n * 100) / 100;
}
function ru(e) {
  return Math.round(st(e) * 100);
}
function _s(e) {
  const n = (Number(e) || 0) - Ns;
  return Math.max(160, Math.floor(n));
}
function ou(e, t = mn) {
  const n = st(t);
  return _s((Number(e) || 0) * n);
}
function au(e, t) {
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
const su = 8;
function iu(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < su ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ls = 200, lu = [
  "markdown"
], cu = lu;
function $s(e) {
  return cu.includes(e);
}
const uu = "retainpdf:reader:view:v1:", xo = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), du = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Cs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function cr(e) {
  return `${e || ""}`.trim();
}
function fu({
  documentId: e,
  jobId: t
}) {
  const n = cr(e);
  if (n) return `document:${n}`;
  const r = cr(t);
  return r ? `job:${r}` : "";
}
function Ds(e) {
  const t = cr(e);
  return t ? `${uu}${t}` : "";
}
function mu(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function hu(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!xo.has(t) || !xo.has(n) || t === n))
    return { left: t, right: n };
}
function pu(e) {
  return e === null ? null : $s(e) ? e : void 0;
}
function gu(e) {
  return du.has(e) ? e : void 0;
}
function Os(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = mu(t.anchor), r = Number(t.zoom), o = gu(t.mode), a = hu(t.splitLayout), s = pu(t.assistantPanel);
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
function Xe(e, t = Cs()) {
  const n = Ds(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Os(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function On(e, t, n = Cs()) {
  const r = Ds(e);
  if (!r || !n) return null;
  const o = Xe(e, n), a = Os({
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
function yu(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var h;
    return ((h = Xe(n)) == null ? void 0 : h.zoom) ?? Nt(e, _t());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), l = A(((f = Xe(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var p;
    if (s.current === n) return;
    s.current = n;
    const h = (p = Xe(n)) == null ? void 0 : p.zoom;
    l.current = h !== void 0;
    const g = h ?? Nt(e, _t());
    i.current = 1, a.current = g, o(g);
  }, [e, n]), D(() => {
    if (l.current) return;
    const h = Nt(e, _t()), g = a.current;
    Math.abs(h - g) < 5e-4 || (i.current = 1, a.current = h, o(h));
  }, [e]);
  const c = _((h, g) => {
    const p = st(h), y = a.current;
    Math.abs(p - y) < 5e-4 || (i.current = (g == null ? void 0 : g.keepScroll) === !1 ? 1 : p / (y || 1), a.current = p, l.current = !0, On(s.current, { zoom: p }), o(p));
  }, []), u = _((h) => {
    c(on(a.current, h));
  }, [c]), d = _((h) => {
    c(Nt(h));
  }, [c]);
  return _e(() => {
    const h = i.current;
    Math.abs(h - 1) < 1e-3 || (i.current = 1, au(t == null ? void 0 : t.current, h));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
const bu = 160, vu = 3e-3, No = 50, wu = 16, Su = 800;
function ku(e, t = 0) {
  const n = t === 1 ? wu : t === 2 ? Su : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-No, Math.min(No, r));
  return Math.exp(-o * vu);
}
function Tu(e, t, n = 0) {
  return st(e * ku(t, n));
}
function Eu(e) {
  return Math.round(st(e) * 100) / 100;
}
function Pu(e, t, n) {
  const r = st(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return st(t) / r;
  const a = (o + Ns) / r;
  return _s(a * st(t)) / o;
}
function Iu(e) {
  return Array.from(e.querySelectorAll(Dr()));
}
function Ru(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Mu(e, t, n) {
  let r = null;
  for (const s of Iu(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = Ru(i, t, n);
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
function xu(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function zs(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Dr()}[${Ee}="${t.page}"][${Te}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (xu(n, e).scrollLeft += a);
}
function Nu(e, t, n, r) {
  const o = e.querySelector(`.${Is}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Ut(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Au = 600, _u = 1e3;
function Lu(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || zs(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), _u);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function $u(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const a = A(null), s = A(null), i = A(null);
  D(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Eu(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Ut(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Ut(f.grid));
      }, Au), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var h, g;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (h = i.current) == null || h.call(i), i.current = null;
        const p = s.current;
        p && (p.fallback && clearTimeout(p.fallback), s.current = null, Ut(p.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Mu(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Tu(d.target, u.deltaY, u.deltaMode);
      const f = Pu(d.start, d.target, ((g = d.anchor) == null ? void 0 : g.pageWidth) ?? 0);
      d.grid = Nu(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, bu);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Ut((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), _e(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Ut(l.grid), !(!e || !l.anchor) && (zs(e, l.anchor), (c = i.current) == null || c.call(i), i.current = Lu(e, l.anchor)));
  }, [t, e]);
}
function Cu(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: _((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const Or = 56;
function Fs(e, t = Or) {
  return e.getBoundingClientRect().top + t;
}
function Bs(e, t) {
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
  const o = Ln(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Qt(e, t, n = Or) {
  if (!e)
    return null;
  const r = _n(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Fs(e, n), i = Bs(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Ot(e, t, n = "auto", r, o = Or) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(_n(a, r))), i || (i = e.querySelector(_n(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Du(e, t, n = "smooth", r) {
  return Ot(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function ur(e, t, n) {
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
function Ou(e, t, n) {
  return ur(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Cn(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function je(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function zu(e, t, n = !0, r = "", o) {
  const [a, s] = N(1);
  return D(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = _n(void 0, o), f = () => {
      if (l) return;
      const p = Array.from(i.querySelectorAll(d));
      if (!p.length)
        return;
      const y = Fs(i), w = Bs(p, y);
      w && s(w.page);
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
const Fu = `canvas, .react-pdf__Page, .${Ms}, .${An}`, Ao = /* @__PURE__ */ new WeakMap();
function Bu(e) {
  const t = Number(e.getAttribute($r));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Ao.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Fu), Ao.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Hu(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function ju(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Dr()).forEach((r) => {
    const o = Ln(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Bu(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Uu(e, t, n = "", r) {
  const [o, a] = N(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
  return i.current = r, _e(() => {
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
      const S = ju(b);
      Hu(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, h = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    h();
    const g = window.setTimeout(h, 100), p = window.setTimeout(() => {
      u = !0, h();
    }, 300), y = window.setTimeout(h, 700), w = e.current;
    let v = null;
    return w && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => h()), v.observe(w)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(g), window.clearTimeout(p), window.clearTimeout(y), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const Wu = [0, 48, 140, 320, 560], Ku = 700, qu = [80, 200, 400], Vu = 500, Ju = 50, Gu = /* @__PURE__ */ new Set([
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
]), Xu = 180, _o = [0, 48, 140, 320, 700, 1200];
function Yu(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((T = Xe(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), h = A(null), g = A(null), p = A(a), y = A(""), w = A(n);
  w.current = n;
  const v = _(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = _(() => {
    !c.current && l.current == null || (v(), h.current != null && (clearTimeout(h.current), h.current = null), l.current = null, c.current = !1);
  }, [v]), S = _((R = !1) => {
    g.current != null && (clearTimeout(g.current), g.current = null);
    const $ = () => {
      g.current = null, On(p.current, {
        anchor: je(i.current)
      });
    };
    R ? $() : g.current = setTimeout($, Xu);
  }, []), k = _((R) => {
    i.current = je(R), l.current = null, h.current != null && clearTimeout(h.current), h.current = setTimeout(() => {
      h.current = null, c.current = !1;
    }, Ju);
  }, []);
  D(() => {
    if (!o)
      return;
    let R = !1, $ = null, B = null, q = null;
    const K = () => {
      if (R) return;
      const te = e.current;
      if (!te) {
        q = setTimeout(K, 50);
        return;
      }
      $ = te, B = () => {
        if (c.current)
          return;
        const ne = Qt($, w.current);
        ne && (i.current = ne, S());
      }, $.addEventListener("scroll", B, { passive: !0 }), c.current || B();
    };
    return K(), () => {
      R = !0, q != null && clearTimeout(q), $ && B && $.removeEventListener("scroll", B);
    };
  }, [o, r, n, e, S]), D(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const $ = (B) => {
      B.metaKey || B.ctrlKey || B.altKey || Gu.has(B.key) && b();
    };
    return R.addEventListener("wheel", b, { passive: !0 }), R.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", $), () => {
      R.removeEventListener("wheel", b), R.removeEventListener("touchmove", b), window.removeEventListener("keydown", $);
    };
  }, [o, e, b]), _e(() => {
    var $;
    if (p.current === a) return;
    S(!0), v(), h.current != null && (clearTimeout(h.current), h.current = null), p.current = a, y.current = "";
    const R = ($ = Xe(a)) == null ? void 0 : $.anchor;
    i.current = R ? je(R) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, S, v]), D(() => {
    var $;
    if (!o || !s || !a || y.current === a) return;
    y.current = a;
    const R = je(
      (($ = Xe(a)) == null ? void 0 : $.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, l.current = R, c.current = !0, v(), d.current = ur(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: w.current,
        delaysMs: _o,
        onDone: () => k(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(R);
    }, Math.max(..._o) + 160), () => v();
  }, [o, s, a, e, k, v]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, v();
      return;
    }
    const R = l.current ? je(l.current) : je(i.current);
    return c.current = !0, l.current = R, i.current = R, v(), d.current = ur(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Wu,
        onDone: () => k(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(R);
    }, Ku), () => {
      v();
    };
  }, [r, o, n, e, k, v]), D(() => () => {
    v(), h.current != null && (clearTimeout(h.current), h.current = null), S(!0);
  }, [v, S]);
  const P = _(() => {
    const R = Qt(
      e.current,
      w.current
    );
    return je(R || i.current);
  }, [e]), M = _(() => {
    c.current = !0;
    const R = Qt(
      e.current,
      w.current
    ), $ = je(R ?? i.current);
    return i.current = $, l.current = $, S(), $;
  }, [e, S]), I = _((R, $, B) => {
    const q = B || w.current, K = Cn(R, $ || 1), te = { page: K, fraction: 0 };
    i.current = te, c.current = !0, l.current = te, S(), v(), Du(e.current, K, "smooth", q), d.current = Ou(
      () => e.current,
      K,
      {
        behavior: "auto",
        pane: q,
        delaysMs: qu,
        onDone: () => k(te)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(te);
    }, Vu);
  }, [e, k, v, S]), C = _(() => je(i.current), []), O = _(() => c.current, []), E = _(() => {
    if (!c.current || !l.current)
      return;
    const R = je(l.current);
    Ot(
      e.current,
      R,
      "auto",
      w.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: M,
    goToPage: I,
    getAnchor: C,
    isRestoring: O,
    repinIfRestoring: E
  };
}
function Zu(e, t) {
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
function Hs(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Qu = [0, 80, 200, 400, 800], ed = 120, td = 400;
function nd(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const h = A(i);
  h.current = i;
  const g = A(n);
  g.current = n, D(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const p = Jl(), y = Zu(p, f.current);
    if (y == null && (p != null && p.blockId) && !u) return;
    const w = Hs(p, y, { jobId: l, documentId: c });
    if (t.current === w)
      return;
    if (y == null) {
      t.current = w, (S = g.current) == null || S.call(g);
      return;
    }
    t.current = w, p && ((k = h.current) == null || k.call(h, p, y));
    const v = [];
    let b = 0;
    for (const P of Qu)
      b = Math.max(b, P), v.push(
        setTimeout(() => {
          d.current(y);
        }, P)
      );
    return v.push(
      setTimeout(() => {
        var P;
        (P = g.current) == null || P.call(g);
      }, b + ed)
    ), () => {
      for (const P of v) clearTimeout(P);
    };
  }, [r, o, l, c, t, u]);
}
function rd(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function od(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = td,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = A(a);
  u.current = a;
  const d = A(c);
  d.current = c;
  const f = A(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const h = setTimeout(() => {
      var w;
      const g = ((w = globalThis.location) == null ? void 0 : w.search) || "", p = il(g, o, u.current);
      if (f.current = o, p === null) return;
      const y = `${new URLSearchParams(p).get("block_id") || ""}`.trim();
      t.current = Hs(
        { blockId: y },
        o,
        { jobId: i, documentId: l }
      ), (d.current || rd)(p);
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
function ad(e) {
  const t = A(""), [n, r] = N(!1), o = _(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  nd(a, t, o), od(e, t, n);
}
const Wt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function sd(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Lo(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function js(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Lo(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Lo(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function id(e, t, n) {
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
function ld(e) {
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
function cd(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function ud(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function dd(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function fd(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const $o = [250, 500, 1e3, 2e3, 4e3], Wn = [80, 160, 320, 640, 1e3, 1500], Co = [250, 500, 1e3, 2e3, 4e3, 5e3];
function dr(e, t) {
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
function zr(e) {
  return hl(e) ? `${e.code || ""}`.trim() : "";
}
function pn(e, t) {
  const n = zr(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function md(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (js(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = pl(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = zr(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = Wn[Math.min(s, Wn.length - 1)];
    if (await dr(i, r), s >= Wn.length + 2) throw a;
  }
}
function hd({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = N(Wt), s = A(o), i = A("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = rn(c) ? c : "";
  return D(() => {
    if (!n || !l) {
      i.current = "", s.current = Wt, a(Wt);
      return;
    }
    const d = r === void 0 ? gs() : r, f = i.current === l;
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
    }, w = async () => {
      let b = 0;
      for (; !h.signal.aborted; )
        try {
          const S = await d.fetchLayout(l, { signal: h.signal });
          g = !0, y((k) => ({
            ...k,
            layoutByPage: sd(S),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = zr(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            y((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: pn(S, "实时译文暂不可用")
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
            error: pn(S, "正在等待 OCR 版面数据")
          })), await dr($o[Math.min(b, $o.length - 1)], h.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await w(), !g || h.signal.aborted) return;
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
                k = await md(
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
                  error: pn(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              y((P) => {
                const M = id(P, S, k);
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
            error: pn(S, "实时译文连接已中断，正在重连")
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
        await dr(Co[Math.min(b, Co.length - 1)], h.signal).catch(() => {
        }), b += 1;
      }
    })(), () => h.abort();
  }, [n, r, l, u]), o;
}
function pd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function gd(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ze().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(pd(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const yd = 4500;
function bd(e) {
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
const vd = /* @__PURE__ */ new Set(["book", "translate"]);
function Us(e) {
  return !!(e.jobId && e.sourceUrl && vd.has(e.workflow));
}
function wd(e) {
  return !!(Us(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Sd() {
  const e = qc(), t = Us({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = wd({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !rn(o) && (r.current.running = !0);
  const a = hd({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = Xc(), u = gd(e.jobId, !e.sourceOnly), d = fu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: h, onZoomChange: g } = yu(e.mode, s, d);
  $u(i, h, g);
  const p = Zc(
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
    goToPage: w,
    repinIfRestoring: v
  } = Yu(s, {
    primaryPane: p.primaryPane,
    mode: e.mode,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: p.primaryNumPages > 0
  });
  D(() => {
    v();
  }, [l, v]);
  const b = Uu(
    s,
    p.compareMode,
    p.rowSyncRevision,
    v
  ), S = zu(
    s,
    p.primaryNumPages,
    !e.boot.loading,
    `${e.mode}-${h}-${p.metricsTick}`,
    p.primaryPane
  ), k = _((K, te) => {
    var se, de;
    const ne = Math.max(
      Number(p.hudNumPages) || 0,
      Number(p.primaryNumPages) || 0,
      Number((se = p.numPagesByPane) == null ? void 0 : se.source) || 0,
      Number((de = p.numPagesByPane) == null ? void 0 : de.translated) || 0
    );
    w(K, ne, te);
  }, [w, p.hudNumPages, p.primaryNumPages, p.numPagesByPane]), [P, M] = N(null), I = A(null), C = _((K) => {
    I.current && clearTimeout(I.current), M(K), K && (I.current = setTimeout(() => M(null), yd));
  }, []);
  D(() => () => {
    I.current && clearTimeout(I.current);
  }, []);
  const O = _((K) => {
    const te = Hn(e.regions, K);
    return te ? yo(te, p.primaryPane).page : null;
  }, [e.regions, p.primaryPane]), E = _((K, te) => {
    const ne = te || p.primaryPane, se = typeof K == "object" && K ? `${K.block_id || ""}`.trim() : "", de = typeof K == "object" && K ? `${K.image_url || ""}`.trim() : "", re = typeof K == "object" && K ? K.page_idx != null ? Number(K.page_idx) + 1 : K.page != null ? Number(K.page) : null : typeof K == "number" ? K + 1 : null, ye = cl(e.regions, de, re) || Hn(e.regions, se) || (typeof K == "object" ? ul(e.regions, K) : null);
    let fe = ye ? yo(ye, ne).page : null;
    fe == null && (fe = bd(K)), !(fe == null || fe < 1) && (C(ye), k(fe, ne));
  }, [C, k, p.primaryPane, e.regions]);
  ad({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: p.hudNumPages || 0,
    currentPage: S,
    goToPage: k,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (K) => {
      C(Hn(e.regions, K.blockId));
    }
  });
  const { setModeKeepingPage: T } = Cu({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: y
  });
  D(() => {
    C(null);
  }, [f, C]);
  const R = !e.boot.loading && !e.boot.failed, $ = U(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), B = U(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), q = U(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: h,
    onZoomChange: g,
    shell: $,
    panes: p,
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
  }), [e, $, p, B, b, k, P, E, T, R, h, g, d, a, n, u]);
  return U(() => ({
    ...q,
    currentPage: S
  }), [q, S]);
}
const kd = [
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
], Td = [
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
function Ed(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of kd)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Pd(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Id = ".reader-notes-panel";
function Rd(e) {
  return e instanceof Element ? !!e.closest(Id) : !1;
}
function Md(e) {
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
  D(() => {
    if (!u)
      return;
    const d = (f) => {
      if (f.defaultPrevented || f.metaKey || f.ctrlKey || f.altKey || Pd(f.target) || Rd(f.target))
        return;
      const h = f.key, g = Ed(h);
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
              l(Cn(s + 1, i));
              return;
            case "prev-page":
              l(Cn(s - 1, i));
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
const Me = { size: 16, strokeWidth: 1.75 }, Do = { size: 12, strokeWidth: 1.75 }, xd = "retainpdf:soft-reader-close";
function Nd() {
  return new URL("./index.html", window.location.href).href;
}
function Ad() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: xd },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function _d(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Ld() {
  if (!(typeof window > "u") && !Ad()) {
    if (_d(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Nd());
  }
}
function $d({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function Cd({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ x($d, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Ld();
  }, children: [
    /* @__PURE__ */ m(Ya, { className: "reader-close-home-icon", ...Me, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Dd = 3e3, Od = 8;
async function zd(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Fd(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Bd(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Dd;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Fd(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const h = l ? `${l}.${u}` : `${u}`, g = { id: h, title: f, page: null, level: i, children: [] };
      r.push({ node: g, dest: d.dest }), c.push(g), i < Od && Array.isArray(d.items) && d.items.length && (g.children = o(d.items, i + 1, h));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await zd(e, i);
  })), a;
}
function Ws(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Hd(e, t) {
  let n = null;
  for (const r of Ws(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const dt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), jd = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Ud = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Wd = {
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
}, Oo = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Kd(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Oo(o ?? a ?? "", jd)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Oo(o ?? a ?? "", Ud)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Wd[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function qd(e) {
  return dt(e.translatedBlockText) || dt(e.translated.text) || dt(e.source.text);
}
const Vd = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Jd(e) {
  const t = [];
  for (const n of e) {
    if (!Vd(n)) continue;
    const r = Kd(qd(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Gd = 24, Xd = 60;
function zo(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Gd), o = Math.min(e.length, n + t.length + Xd), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Yd(e, t, n = 200) {
  const r = dt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = dt(a.translatedBlockText) || dt(a.translated.text), l = i ? zo(i, r) : null, c = l ?? zo(dt(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function gn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Gt(e, t) {
  const n = dt(t).toLowerCase();
  if (!n || !e) return gn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${gn(e.slice(a, s))}<mark class="reader-find-mark">${gn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + gn(e.slice(a));
}
function Zd(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Qd = /^data-[a-z0-9-]+$/;
function Fo(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function ef(e, t, n = "") {
  if (!t.length) return Gt(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += Gt(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => Qd.test(l)).map(([l, c]) => ` ${l}="${Fo(c)}"`).join("");
    o += `<mark class="${Fo(s.className)}"${i}>${Gt(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + Gt(e.slice(a), n);
}
function ke(e) {
  return typeof e == "string" ? e : "";
}
function tf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function nf(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function rf(e) {
  return {
    source: ke(e == null ? void 0 : e.source_text) || ke(e == null ? void 0 : e.unit_source_text),
    translated: ke(e == null ? void 0 : e.protected_translated_text) || ke(e == null ? void 0 : e.translated_text)
  };
}
const of = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Ks(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function af(e) {
  const t = Ks(e).sort((r, o) => ke(r.ts).localeCompare(ke(o.ts)));
  return t.length ? [
    { text: ke(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ke(r.new_text),
      label: of[ke(r.source)] || ke(r.source) || "修订",
      ts: ke(r.ts),
      reason: ke(r.reason)
    }))
  ].reverse() : [];
}
function sf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function lf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ke(r.finished_at) || ke(n.finished_at) || "";
}
function cf(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Ks(e).sort((a, s) => ke(a.ts).localeCompare(ke(s.ts)));
  for (const a of o) {
    const s = new Date(ke(a.ts)).getTime(), i = ke(a.reader_item_id) || ke(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, ke(a.new_text));
  }
  return n;
}
const uf = {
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
function df(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = uf[ke(n.kind)] || ke(n.kind) || "问题", o = ke(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const ff = /* @__PURE__ */ new Set(["text", "formula"]);
function Fr(e) {
  return ff.has(e);
}
function qs(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Fr(ze(n));
}
function mf(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Fr(ze(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const hf = 300, pf = 72;
function gf(e, t) {
  if (e.width >= hf && e.height >= pf)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const yf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function bf(e, t, n) {
  return e.flatMap((r) => {
    if (!yf.has(ze(r.region))) return [];
    const o = ht(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Bo(e, t, n) {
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
async function vf(e) {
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
const wf = "reader-text-hover-copy", Sf = "reader-text-hover-edit", kf = "reader-text-hover-zoom", Tf = "reader-text-hover-id";
function Ef(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Vs = "reader-text-hover-tools";
function yn({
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
const Pf = 26, If = 220;
function Rf(e, t = If) {
  return e.height < Pf * 2 || e.width < t;
}
function Mf({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? Mr : e === "failed" ? Ye : Za, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function xf({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = N("idle"), [u, d] = N("idle"), [f] = N(() => Ef()), h = A([]), g = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    c("idle"), d("idle");
    const k = h.current;
    return () => {
      k.forEach((P) => window.clearTimeout(P)), h.current = [];
    };
  }, [g]), !e) return null;
  const p = dl(e.highlight.region, t), y = ze(e.highlight.region), w = (k, P) => async (M) => {
    M.preventDefault(), M.stopPropagation();
    const I = await vf(k);
    P(I ? "copied" : "failed"), h.current.push(window.setTimeout(() => P("idle"), 1200));
  }, v = y === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, S = s || (Rf(b) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": y,
      style: b,
      children: /* @__PURE__ */ x(
        "div",
        {
          className: Vs,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              yn,
              {
                className: Tf,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: w(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Fr(y) ? /* @__PURE__ */ m(
              yn,
              {
                className: Sf,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(Mn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            p ? /* @__PURE__ */ m(
              yn,
              {
                className: wf,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : v,
                onClick: w(p, c),
                children: /* @__PURE__ */ m(Mf, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              yn,
              {
                className: kf,
                state: "idle",
                label: "放大看这一块",
                title: y === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m(yl, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Nf(e, t) {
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
function Af(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = ht(
      Nf(e, a),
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
const _f = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Lf = 256, Kt = /* @__PURE__ */ new Map();
function $f(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Js(e) {
  const t = `${e || ""}`, { text: n, slots: r } = fs(t, { bareLatex: !0 }), o = $f(n), a = Ul(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Kt.get(t);
  if (!s && (s = ms(o, r), Kt.set(t, s), Kt.size > Lf)) {
    const i = Kt.keys().next().value;
    i !== void 0 && Kt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Kn(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ot(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Cf(e, t) {
  const n = e.typography, r = ot(t) || 1, o = ot(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Kn(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = ot(n == null ? void 0 : n.fit_min_font_size_pt), u = ot(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), h = o ? o * r : l, g = ot(n == null ? void 0 : n.leading_em), p = [
    ot(n == null ? void 0 : n.padding_top_pt) || 0,
    ot(n == null ? void 0 : n.padding_right_pt) || 0,
    ot(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ot(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((y) => y * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || _f,
    fontSizePx: Math.max(d, Math.min(f, h)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: g ? 1 + g : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Kn(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Kn(e.kind) ? "center" : "justify",
    padding: p,
    exact: !!o
  };
}
function Df(e, t, n, r) {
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
const Of = 512, qt = /* @__PURE__ */ new Map();
let fr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  fr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  fr += 1;
}));
function zf(e, t, n, r) {
  return [
    fr,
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
function Br({ item: e, pageScale: t }) {
  const n = A(null), r = U(
    () => Js(e.translatedText),
    [e.translatedText]
  ), [o, a] = N(r.fallbackHtml), s = U(
    () => Cf(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), _e(() => {
    const d = n.current;
    if (!d) return;
    const [f, h, g, p] = s.padding, y = Math.max(1, e.rect.width - p - h), w = Math.max(1, e.rect.height - f - g), v = zf(o, y, w, s);
    let b = qt.get(v);
    if (b === void 0 && (b = Df(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      y,
      w,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), qt.set(v, b), qt.size > Of)) {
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
function Ff({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = U(
    () => Af(e, t, n, r),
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
        Br,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Bf = un(Ff);
function Hf({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ x("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ m(
        Br,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: ze(a.highlight.region),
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
const jf = un(Hf), Gs = 24, ct = Gs * 2 + 4, at = 24, Uf = 4, Wf = 6, vt = (e) => e.left + e.width, mt = (e) => e.top + e.height;
function Xt(e, t) {
  const n = Math.min(vt(e), vt(t)) - Math.max(e.left, t.left), r = Math.min(mt(e), mt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ho = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= vt(t) && r >= t.top && r <= mt(t);
}, Kf = (e) => e.height > 40 && e.height > e.width * 2.5;
function qf(e, t, n) {
  if (!t.length || e.height < at || e.width < n + 8) return null;
  const r = Math.max(...t.map(mt)), o = vt(e) - 4 - n;
  for (const a of [r, mt(e) - 2]) {
    const s = Math.max(e.top, a - at), i = { left: o, top: s, width: n, height: at };
    if (!t.some((l) => Xt(i, l) > 0)) return s - e.top;
  }
  return null;
}
function Vf(e, t) {
  const n = [], r = (a) => {
    const s = Gs + Uf, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: vt(e), top: i, width: s, height: ct } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: ct } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - at - 3, width: ct, height: at + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: mt(e), width: ct, height: at + 3 } }), r(!0);
  const o = qf(e, t, ct);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: vt(e) - 4 - ct, top: e.top + o, width: ct, height: at } }), n;
}
function Jf(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((v) => v.width > 0 && v.height > 0 && !Kf(v)), i = s.filter((v) => Ho(v, t)), l = s.filter((v) => !Ho(v, t)), c = n.filter((v) => v !== t && Xt(v, t) < t.width * t.height * 0.5), u = Vf(t, i).filter(({ box: v, overhang: b }) => {
    const S = b ? Wf : 0;
    return v.left >= -S && vt(v) <= r + S && v.top >= 0 && mt(v) <= o;
  }), d = ({ placement: v, tailTop: b }) => b === void 0 ? { placement: v } : { placement: v, tailTop: b }, f = ({ box: v }) => !l.some((b) => Xt(v, b) > 0), h = u.filter((v) => v.placement !== "tail"), g = h.find((v) => f(v) && !c.some((b) => Xt(v.box, b) > 0));
  if (g) return d(g);
  const p = h.find(f) || u.find((v) => v.placement === "tail" && f(v));
  if (p) return d(p);
  let y = null, w = Number.POSITIVE_INFINITY;
  for (const v of u) {
    const b = l.reduce((S, k) => S + Xt(v.box, k), 0);
    b < w && (y = v, w = b);
  }
  return y ? d(y) : { placement: "outside" };
}
function Gf(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - at - 3 : mt(r);
  return t >= r.left - 4 && t <= r.left + ct + 4 && n >= a && n <= a + at + 3;
}
const qn = (e) => e.left + e.width, Vn = (e) => e.top + e.height;
function Xf(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > qn(e) || d < e.top || d > Vn(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, qn(c)), i = Math.max(i, Vn(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(qn(e) + r, s + n) - l.left, l.height = Math.min(Vn(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function Yf(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Zf(e, t, n, r) {
  const [o, a] = N(null);
  return _e(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Yf(s) : [], l = ze(t.highlight.region) === "figure", c = i.length && !l ? Xf(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...Jf({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Qf({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = N(null), [i, l] = N(!1), [c, u] = N([]), [d, f] = N(""), [h, g] = N(""), [p, y] = N(!1), [w, v] = N(null), [b, S] = N([]), k = r.drafts, P = r.generation, M = _(async (E, T) => {
    if (e)
      try {
        u(af(await e.fetchRevisions(E, T)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), v(null), S([]), g(""), !e || !t || !n) return;
    let E = !1;
    return l(!0), e.loadItem(t, n).then((T) => {
      if (E) return;
      const R = T == null ? void 0 : T.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const $ = `${(T == null ? void 0 : T.item_id) || n}`, { source: B, translated: q } = rf(R);
      s({ readerItemId: n, itemId: $, source: B, current: q }), f(k.get(n) ?? q);
    }).catch((T) => {
      E || v({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || l(!1);
    }), M(t, n), () => {
      E = !0;
    };
  }, [e, t, n, M]);
  const I = _((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), C = _(async (E, T) => {
    if (!e || !a || p) return !1;
    const R = E ?? d;
    if (!R.trim()) return !1;
    y(!0), v(null), S([]);
    try {
      const $ = await e.revise(t, a.itemId, {
        translated_text: R,
        source: "user",
        reason: (T ?? h).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), B = Number($ == null ? void 0 : $.generation);
      return Number.isFinite(B) && (P.current = B), k.delete(a.readerItemId), s({ ...a, current: R }), f(R), g(""), ($ == null ? void 0 : $.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, R), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, a.readerItemId), !0;
    } catch ($) {
      const B = $;
      return (B == null ? void 0 : B.reason) === "generation_mismatch" && (P.current = null), v({ tone: "error", message: (B == null ? void 0 : B.message) || "保存失败，请稍后再试。" }), S(df(B == null ? void 0 : B.issues)), !1;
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
    setDraft: I,
    reason: h,
    setReason: g,
    saving: p,
    status: w,
    issues: b,
    save: C,
    discardDraft: O
  };
}
const Xs = "reader-inline-edit";
function em({ text: e }) {
  const [t, n] = N("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Js(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ x("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ m("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ m("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function tm({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var O;
  const s = e.itemId, i = Qf({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = N(!1), [u, d] = N(!1), f = A(null), h = gf(e.rect, t), g = U(() => mf(o), [o]), p = g.indexOf(s), { loaded: y } = i, w = i.saving || i.loading, v = n.blockedReason, b = !y || i.draft === y.current, { close: S, select: k } = n, P = _((E) => {
    const T = g[p + E];
    T && (k(T), a == null || a(T));
  }, [g, p, k, a]), M = _(() => {
    i.discardDraft(), S();
  }, [i, S]), I = _(async (E, T) => {
    await i.save(E, T) && S();
  }, [i, S]);
  D(() => {
    const E = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), P(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [P]), _e(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const T = h.mode === "inline" ? h.minHeight : 0;
    E.style.height = `${Math.max(T, E.scrollHeight + 2)}px`;
  }, [i.draft, y, h.mode, h.mode === "inline" ? h.minHeight : 0]);
  const C = h.mode === "inline" ? { left: h.left, top: h.top, width: h.width } : { left: h.left, width: h.width, top: h.top, bottom: h.bottom };
  return /* @__PURE__ */ x(be, { children: [
    h.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ x(
      "div",
      {
        className: `${Xs} is-${h.mode}`,
        style: C,
        role: "group",
        "aria-label": `改第 ${((O = n.target) == null ? void 0 : O.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": h.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (y != null && y.source) ? /* @__PURE__ */ m(
            X,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((E) => !E),
              children: y.source
            }
          ) : null,
          v ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          y ? /* @__PURE__ */ m(
            ds,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: w || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), b || I()) : E.key === "Escape" && (E.preventDefault(), M());
              }
            }
          ) : null,
          y ? /* @__PURE__ */ m(em, { text: i.draft }) : null,
          /* @__PURE__ */ x("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m(gt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: p <= 0, onClick: () => P(-1), children: /* @__PURE__ */ m(bl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(gt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: p < 0 || p >= g.length - 1, onClick: () => P(1), children: /* @__PURE__ */ m(xn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              Nr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: w || !!v || !y,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  E.key === "Enter" ? (E.preventDefault(), b || I()) : E.key === "Escape" && (E.preventDefault(), M());
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ x(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ m(vl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ m(X, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: w || !!v || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  I();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ m("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ m("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ m("li", { children: E }, E)) }) : null,
          u && y && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, T) => {
            const R = E.text === y.current, $ = [sf(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ x("li", { "data-block-edit-history": E.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ x("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ x("span", { children: [
                  $,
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
                    disabled: w || !!v,
                    onClick: () => {
                      I(E.text, `回到「${$.replace(" · ", " ")}」那一版`);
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
const jo = 6e3;
function Ys(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Zs(e, t, n, r) {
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
function zn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = A(null), [i, l] = N({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const h = f.getViewport({ scale: 1 }), g = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), p = Zs(n, h, r, g), y = s.current, w = y == null ? void 0 : y.getContext("2d");
        if (!y || !w) return;
        y.width = p.canvasWidth, y.height = p.canvasHeight, l({ status: "loading", cssHeight: p.cssHeight });
        const v = f.getViewport({ scale: p.scale, offsetX: p.offsetX, offsetY: p.offsetY }), b = f.render({ canvasContext: w, viewport: v });
        d = b, await b.promise, u || l({ status: "ready", cssHeight: p.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((h) => ({ status: "error", cssHeight: h.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ x(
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
const nm = 1600, Fn = { left: 0, top: 0, width: 1, height: 1 };
function Qs(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function rm(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function om(e, t, n = Fn, r = nm) {
  const o = await e.getPage(t), a = Zs(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Qs(s);
}
async function am(e, t = Fn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Qs(s);
}
function sm(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function ei(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Vt = /* @__PURE__ */ new Map(), im = 512;
function Uo(e) {
  let t = Vt.get(e);
  if (!t && (t = Wl(e, !1).then(ei), Vt.set(e, t), Vt.size > im)) {
    const n = Vt.keys().next().value;
    n !== void 0 && Vt.delete(n);
  }
  return t;
}
function lm(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Wo = "rgb(40, 110, 215)", cm = 70, um = 1400, dm = 520, fm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function mm(e) {
  if (fm() || typeof e.animate != "function") return;
  const t = lm(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Wo }, { color: Wo, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function hm(e, t, n) {
  return !t || !n ? Uo(e) : n(t).then((r) => ei(r) ?? Uo(e));
}
function pm({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = U(() => {
    const y = /* @__PURE__ */ new Map(), w = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of w) for (const b of v.lines) for (const S of b.items) "tex" in S && y.set(S.tex, S.svg);
    return [...y];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  D(() => {
    let y = !0;
    return Promise.all(u.map(async ([w, v]) => [w, await hm(w, v, s)])).then((w) => {
      y && f(new Map(w));
    }), () => {
      y = !1;
    };
  }, [u, s]);
  const h = Date.now() - o < 1500, g = A(null);
  D(() => {
    const y = g.current;
    if (!a || !y || typeof IntersectionObserver > "u") return;
    const w = [...y.querySelectorAll(".reader-layout-block")];
    for (const S of w) S.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), b = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const P = k.target;
        P.setAttribute("data-risen", "run"), b.unobserve(P);
        const M = P.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          v.delete(I), P.setAttribute("data-risen", "done");
        }, Math.min(M * cm, um) + dm + 100);
        v.add(I);
      }
    }, { threshold: 0.2 });
    for (const S of w) b.observe(S);
    return () => {
      b.disconnect();
      for (const S of v) clearTimeout(S);
    };
  }, [a, e]);
  const p = (y) => {
    var w;
    `${((w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) || ""}`.trim() || mm(y.currentTarget);
  };
  return /* @__PURE__ */ x(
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
        e.erase.map((y, w) => /* @__PURE__ */ m("rect", { x: y.rect[0], y: y.rect[1], width: y.rect[2] - y.rect[0], height: y.rect[3] - y.rect[1], fill: jt(y.fill) }, `erase:${w}`)),
        e.covers.map((y, w) => /* @__PURE__ */ m(
          "rect",
          {
            x: y.rect[0],
            y: y.rect[1],
            width: y.rect[2] - y.rect[0],
            height: y.rect[3] - y.rect[1],
            fill: jt(y.fill)
          },
          `${y.block}:${w}`
        )),
        e.tables.flatMap((y) => [
          ...(y.cover ? [y.cover] : []).map((w) => /* @__PURE__ */ m("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: jt(w.fill) }, `${y.id}:cover`)),
          ...y.rules.map((w, v) => /* @__PURE__ */ m("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: jt(w.fill) }, `${y.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((y) => y.blocks)].map((y, w) => {
          const v = jt(y.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${h ? " is-arriving" : ""}`,
              "data-html-block": y.id,
              fill: v,
              fontSize: y.fontSize,
              fontWeight: y.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": w, color: v },
              children: y.lines.map((b, S) => /* @__PURE__ */ x("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                l ? gm(b, l).map(([k, P], M) => /* @__PURE__ */ m(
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
                    const I = d.get(k.tex), C = y.fontSize;
                    return I ? /* @__PURE__ */ m(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: b.baseline - k.h * C,
                        width: Math.max(0.01, k.w * C),
                        height: Math.max(0.01, (k.h + k.d) * C),
                        viewBox: I.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": b.baseline,
                        onClick: p,
                        dangerouslySetInnerHTML: { __html: I.inner }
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
                c ? ym(b, c).map(({ mark: k, x0: P, x1: M }, I) => /* @__PURE__ */ x(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x: P, y: b.baseline - y.fontSize * 0.9, width: M - P, height: y.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: P, x2: M, y1: b.baseline + y.fontSize * 0.18, y2: b.baseline + y.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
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
function gm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Hr(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(ti(e, s, s + n.length));
  return a;
}
function Hr(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function ti(e, t, n) {
  const { starts: r } = Hr(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function ym(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Hr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = ti(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function jr({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = N(null), h = e.pages.has(t);
  D(() => {
    if (!h) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, h]);
  const g = U(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), p = U(() => (S) => e.loadMath(S), [e]);
  if (!h) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const w = d.data;
  if (!w) return null;
  const v = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ x(be, { children: [
    i && v ? /* @__PURE__ */ m(zn, { pdf: i, page: v, region: Fn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ m(
      pm,
      {
        page: w,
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
const ni = dn(null), ri = dn(null);
function bm({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(ni.Provider, { value: e, children: /* @__PURE__ */ m(ri.Provider, { value: t, children: n }) });
}
function We() {
  return yt(ni);
}
function Ur() {
  return yt(ri);
}
const oi = 1.414;
function vm({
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
  showLiveTranslation: w = r === "source",
  liveTranslationMissing: v = !1
}) {
  var he, ve;
  const b = We(), S = b == null ? void 0 : b.revisedBlocks, k = b == null ? void 0 : b.blockEdit, P = k == null ? void 0 : k.pendingEdits, M = b == null ? void 0 : b.editBlock, I = (b == null ? void 0 : b.findTerm) || "", C = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", O = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, E = !!(O != null && O.source.pages.has(e)), T = b == null ? void 0 : b.textMarks, R = U(
    () => T ? ({ str: j }) => ef(j, T(j), I) : I ? ({ str: j }) => Gt(j, I) : void 0,
    [I, T]
  ), $ = A(l ?? oi), [B, q] = N($.current);
  D(() => {
    l != null && Math.abs(l - $.current) >= 1e-3 && ($.current = l, q(l));
  }, [l]);
  const K = A(u);
  K.current = u;
  const te = A(null), ne = A((j) => {
    var ae;
    te.current = j, (ae = K.current) == null || ae.call(K, j);
  }).current, se = A(null), de = A(`${t}@${n}`);
  _e(() => {
    const j = `${t}@${n}`;
    de.current !== j && (de.current = j, o && Sm(te.current, se.current));
  }, [o, n, t]), D(() => {
    o || Jn(se.current);
  }, [o]), D(() => () => Jn(se.current), []);
  const re = Math.max(120, Math.floor(t * B)), ye = Math.max(re, Math.ceil(s || 0)), fe = ht(d, t, re), ue = U(
    () => bf(f, t, re),
    [re, f, t]
  ), [pe, xe] = N(null), ce = typeof g == "function", F = ce ? h ?? null : pe, Y = (j) => {
    ce ? j !== (h ?? null) && (g == null || g(j)) : xe((ae) => ae === j ? ae : j);
  }, G = U(
    () => ue.find((j) => j.itemId === F) || null,
    [F, ue]
  ), me = r === "translated" && ((he = k == null ? void 0 : k.target) == null ? void 0 : he.itemId) || "", oe = U(
    () => me && ue.find((j) => j.itemId === me) || null,
    [me, ue]
  ), ee = Zf(te, o ? G : null, ue, t), we = (j) => {
    var Le, Ke, Fe, Ne;
    if (j.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      Y(null);
      return;
    }
    if (j.buttons !== 0) {
      Y(null);
      return;
    }
    if ((Ke = (Le = j.target) == null ? void 0 : Le.closest) != null && Ke.call(Le, `.${Vs}`) || (Ne = (Fe = j.target) == null ? void 0 : Fe.closest) != null && Ne.call(Fe, `.${Xs}`)) return;
    const ae = j.currentTarget.getBoundingClientRect(), le = j.clientX - ae.left, Ie = j.clientY - ae.top;
    if (Gf(ee, le, Ie)) return;
    const Re = Bo(ue, le, Ie);
    Y((Re == null ? void 0 : Re.itemId) || null);
  }, Pe = (j) => {
    if (j.pointerType === "mouse") return;
    const ae = j.currentTarget.getBoundingClientRect(), le = Bo(
      ue,
      j.clientX - ae.left,
      j.clientY - ae.top
    );
    Y((le == null ? void 0 : le.itemId) || null);
  }, Z = (j) => {
    !Number.isFinite(j) || j <= 0 || Math.abs($.current - j) < 1e-3 || ($.current = j, q(j), c == null || c(e, j));
  };
  return /* @__PURE__ */ x(
    "div",
    {
      ref: ne,
      [Ee]: e,
      [Te]: r,
      [$r]: re,
      className: Cr,
      onPointerMoveCapture: we,
      onPointerDown: Pe,
      onDoubleClick: (j) => {
        const ae = b == null ? void 0 : b.zoomBlock;
        !ae || b != null && b.pointerTaken || !G || ze(G.highlight.region) === "figure" && (j.preventDefault(), ae(G.itemId));
      },
      onPointerLeave: (j) => {
        j.pointerType === "mouse" && Y(null);
      },
      style: {
        width: t,
        height: ye,
        minHeight: ye
      },
      children: [
        o ? /* @__PURE__ */ m(
          el,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !E,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: Ms,
            loading: /* @__PURE__ */ m(
              "div",
              {
                className: An,
                style: { width: t, height: re }
              }
            ),
            onLoadSuccess: (j) => {
              try {
                const ae = j.getViewport({ scale: 1 });
                if (ae.width > 0) {
                  const le = ae.height / ae.width;
                  Z(le);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Jn(se.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ m(
          "div",
          {
            className: An,
            style: { width: t, height: re },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: se, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        fe ? /* @__PURE__ */ m(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: fe,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && w ? /* @__PURE__ */ m(
          Bf,
          {
            layoutPage: p,
            pageState: y,
            width: t,
            height: re
          }
        ) : null,
        o && w && v ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ m(jf, { targets: ue, edits: P, width: t, excludeId: oe == null ? void 0 : oe.itemId }) : null,
        o && oe && k ? /* @__PURE__ */ m(
          tm,
          {
            target: oe,
            page: { width: t, height: re },
            edit: k,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ue.filter((j) => S.has(j.itemId)).map((j) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": j.itemId,
            style: { left: j.rect.left, top: j.rect.top, height: j.rect.height }
          },
          j.itemId
        )) }) : null,
        o && O && E ? /* @__PURE__ */ m(
          jr,
          {
            source: O.source,
            page: e,
            width: t,
            height: re,
            fontFamily: O.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (ve = b == null ? void 0 : b.pageLayers) == null ? void 0 : ve.map((j) => /* @__PURE__ */ m(Dn, { children: j.render({ page: e, width: t, height: re, pane: C, active: o }) }, j.id)),
        /* @__PURE__ */ m(
          xf,
          {
            target: o && !(b != null && b.pointerTaken) && (G == null ? void 0 : G.itemId) !== (oe == null ? void 0 : oe.itemId) ? G : null,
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
const wm = un(vm);
function Sm(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Jn(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Gn = 5, km = "120% 0px", Tm = 120, Em = "25% 0px";
let Ko = 1;
const qo = /* @__PURE__ */ new WeakMap();
function Pm(e) {
  if (!e) return 0;
  const t = qo.get(e);
  if (t) return t;
  const n = Ko;
  return Ko += 1, qo.set(e, n), n;
}
function Im() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Rm = Zi(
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
    regions: w = [],
    readerMetadata: v = null,
    hoveredRegionId: b = null,
    onHoverRegion: S,
    liveTranslation: k,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: I
  }, C) {
    vs();
    const { file: O, loading: E, error: T } = lc(n, r), R = `${n}\0${Pm(O)}`, $ = A(R);
    $.current = R;
    const B = U(() => {
      const H = nc(O);
      return H ? "ranged" in H ? { range: bs(H.ranged) } : H : null;
    }, [O, n]), [q, K] = N(0), [te, ne] = N(""), [se, de] = N(null), [re, ye] = N(480), fe = A(null), ue = A(0), pe = U(() => Im(), []), xe = U(() => ({
      cMapUrl: Dt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Dt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: ys,
      disableAutoFetch: !0
    }), []);
    Rr(C, () => se, [se]), D(() => {
      const H = (W) => {
        ue.current = W, ye(W);
      }, Q = (W) => {
        const V = iu(W, ue.current);
        if (V !== "ignore") {
          if (fe.current && clearTimeout(fe.current), V === "immediate") {
            H(W);
            return;
          }
          fe.current = setTimeout(() => H(W), Ls);
        }
      }, L = !!(l && l >= 80);
      Q(L ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const J = !L && i && typeof ResizeObserver < "u" ? new ResizeObserver((W) => {
        var V, ie;
        Q(((ie = (V = W[0]) == null ? void 0 : V.contentRect) == null ? void 0 : ie.width) ?? i.clientWidth);
      }) : null;
      return J && i && J.observe(i), () => {
        J == null || J.disconnect(), fe.current && clearTimeout(fe.current);
      };
    }, [l, i, a]);
    const ce = U(
      () => ou(re, o),
      [re, o]
    ), [F, Y] = N(() => /* @__PURE__ */ new Map()), [G, me] = N(() => /* @__PURE__ */ new Set()), [oe, ee] = N(() => /* @__PURE__ */ new Set()), we = A(/* @__PURE__ */ new Map()), Pe = A(null), Z = A(null), [he, ve] = N(() => /* @__PURE__ */ new Set()), j = A(/* @__PURE__ */ new Map()), ae = _((H, Q) => {
      Y((L) => {
        if (L.get(H) === Q) return L;
        const z = new Map(L);
        return z.set(H, Q), z;
      });
    }, []), le = _((H, Q) => {
      const L = we.current, z = L.get(H), J = [Pe.current, Z.current];
      if (z)
        for (const W of J)
          try {
            W == null || W.unobserve(z);
          } catch {
          }
      if (Q) {
        L.set(H, Q);
        for (const W of J)
          try {
            W == null || W.observe(Q);
          } catch {
          }
      } else
        L.delete(H);
    }, []), Ie = A(/* @__PURE__ */ new Map()), Re = _((H) => {
      const Q = Ie.current;
      let L = Q.get(H);
      return L || (L = (z) => le(H, z), Q.set(H, L)), L;
    }, [le]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = j.current, Q = new IntersectionObserver(
        (L) => {
          const z = [], J = [];
          for (const W of L) {
            const V = W.target, ie = Ln(V);
            Number.isFinite(ie) && (W.isIntersecting ? z : J).push(ie);
          }
          if ((z.length || J.length) && me((W) => {
            let V = null;
            for (const ie of z)
              W.has(ie) || (V = V || new Set(W), V.add(ie));
            for (const ie of J)
              W.has(ie) && (V = V || new Set(W), V.delete(ie));
            return V || W;
          }), z.length) {
            for (const W of z) {
              const V = H.get(W);
              V && (clearTimeout(V), H.delete(W));
            }
            ee((W) => {
              let V = null;
              for (const ie of z)
                W.has(ie) || (V = V || new Set(W), V.add(ie));
              return V || W;
            });
          }
          for (const W of J)
            H.has(W) || H.set(W, setTimeout(() => {
              H.delete(W), ee((V) => {
                if (!V.has(W)) return V;
                const ie = new Set(V);
                return ie.delete(W), ie;
              });
            }, Tm));
        },
        { root: i, rootMargin: km, threshold: 0 }
      );
      Pe.current = Q;
      for (const L of we.current.values())
        try {
          Q.observe(L);
        } catch {
        }
      return () => {
        Q.disconnect(), Pe.current === Q && (Pe.current = null);
        for (const L of H.values()) clearTimeout(L);
        H.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = new IntersectionObserver(
        (Q) => {
          ve((L) => {
            let z = null;
            for (const J of Q) {
              const W = Ln(J.target);
              !Number.isFinite(W) || J.isIntersecting === L.has(W) || (z = z || new Set(L), J.isIntersecting ? z.add(W) : z.delete(W));
            }
            return z || L;
          });
        },
        { root: i, rootMargin: Em, threshold: 0 }
      );
      Z.current = H;
      for (const Q of we.current.values())
        try {
          H.observe(Q);
        } catch {
        }
      return () => {
        H.disconnect(), Z.current === H && (Z.current = null);
      };
    }, [i]);
    const Le = !!i && typeof IntersectionObserver < "u";
    _e(() => {
      K(0), ne(""), me(/* @__PURE__ */ new Set()), ee(/* @__PURE__ */ new Set()), Y(/* @__PURE__ */ new Map()), we.current.clear();
      const H = j.current;
      for (const Q of H.values()) clearTimeout(Q);
      H.clear(), p == null || p(0, t);
    }, [R, p, t]);
    const Ke = _(
      (H) => {
        if ($.current !== R) return;
        const Q = H.numPages;
        K(Q), ne(""), p == null || p(Q, t), d == null || d({ numPages: Q, pane: t }), h && typeof H.getPage == "function" && h(H, t), f && typeof H.getOutline == "function" && Bd(H).then((L) => {
          $.current === R && f(L, t);
        }, () => {
        });
      },
      [R, d, f, h, p, t]
    ), Fe = _(
      (H) => {
        if ($.current !== R) return;
        const Q = (H == null ? void 0 : H.message) || "PDF 解析失败";
        ne(Q), K(0), p == null || p(0, t), g == null || g(H, t);
      },
      [R, g, p, t]
    ), Ne = U(
      () => q > 0 ? Array.from({ length: q }, (H, Q) => Q + 1) : [],
      [q]
    );
    D(() => {
      typeof IntersectionObserver < "u" || ee(new Set(Ne));
    }, [Ne]);
    const Ce = U(
      () => bt(y, v, t),
      [y, v, t]
    ), De = U(() => {
      const H = /* @__PURE__ */ new Map();
      for (const Q of w) {
        const L = bt(Q, v, t);
        if (!L) continue;
        const z = H.get(L.box.page) || [];
        z.push(L), H.set(L.box.page, z);
      }
      return H;
    }, [t, v, w]), qe = U(() => {
      const H = /* @__PURE__ */ new Set();
      if (!b) return H;
      for (const [Q, L] of De)
        L.some((z) => z.itemId === b) && H.add(Q);
      return H;
    }, [b, De]), Qe = U(() => {
      if (q === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ne);
      if (G.size === 0) {
        const L = Math.min(q, Gn * 2 + 1);
        return new Set(Array.from({ length: L }, (z, J) => J + 1));
      }
      const Q = /* @__PURE__ */ new Set();
      for (const L of G)
        for (let z = -Gn; z <= Gn; z++) {
          const J = L + z;
          J >= 1 && J <= q && Q.add(J);
        }
      return Q;
    }, [q, Ne, i, a, G]), et = !n || !!T || !!te, Oe = n && (T || te) || s;
    return /* @__PURE__ */ x(
      "section",
      {
        ref: de,
        className: `reader-panel ${fn}${a ? "" : " is-hidden"}`,
        [Te]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (k == null ? void 0 : k.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          I ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: I }) : null,
          M ? /* @__PURE__ */ x("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: M })
          ] }) : null,
          et && !E ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: Oe }) : null,
          E ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          B && !T ? /* @__PURE__ */ m("div", { className: "reader-viewer-wrap reader-react-pdf-wrap", children: /* @__PURE__ */ m(
            tl,
            {
              file: B,
              loading: null,
              error: null,
              options: xe,
              onLoadSuccess: Ke,
              onLoadError: Fe,
              className: "reader-react-pdf-document",
              children: Ne.map((H) => {
                if (Qe.has(H))
                  return /* @__PURE__ */ m(
                    wm,
                    {
                      pane: t,
                      pageNumber: H,
                      width: ce,
                      devicePixelRatio: pe,
                      active: oe.has(H),
                      textLayer: !Le || he.has(H),
                      syncedMinHeight: (c == null ? void 0 : c.get(H)) || 0,
                      onMetrics: u,
                      cachedAspect: F.get(H),
                      onAspectChange: ae,
                      sentinelRef: Re(H),
                      regionHighlight: (Ce == null ? void 0 : Ce.box.page) === H ? Ce : null,
                      regionTargets: De.get(H),
                      hoveredRegionId: b && qe.has(H) ? b : null,
                      onHoverRegion: S,
                      liveTranslationLayout: k == null ? void 0 : k.layoutByPage.get(H - 1),
                      liveTranslationPage: k == null ? void 0 : k.pagesByPage.get(H - 1),
                      showLiveTranslation: P,
                      liveTranslationMissing: ud(k, H - 1)
                    },
                    `${t}-${H}`
                  );
                const L = F.get(H) ?? oi, z = Math.max(120, Math.floor(ce * L)), J = Math.max(z, Math.ceil((c == null ? void 0 : c.get(H)) || 0));
                return /* @__PURE__ */ m(
                  "div",
                  {
                    ref: Re(H),
                    [Ee]: H,
                    [Te]: t,
                    [$r]: z,
                    className: `${Cr} is-placeholder`,
                    style: {
                      width: ce,
                      height: J,
                      minHeight: J
                    },
                    children: /* @__PURE__ */ m(
                      "div",
                      {
                        className: An,
                        style: { width: ce, height: z },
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
), Vo = un(Rm), Mm = 2e3, xm = 6, Nm = 500, Jo = "reader-react-resizing";
function Am(e, t) {
  const n = A(null), r = A(null);
  _e(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = _m(e), k = Qt(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, h = f, g = 0, p = c;
    const y = /* @__PURE__ */ new WeakMap(), w = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const P of S) {
        const M = Math.round(P.contentRect.height);
        y.has(P.target) && y.get(P.target) !== M && (k = !0), y.set(P.target, M);
      }
      k && Ot(e, l, "auto", i);
    }), v = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), w == null || w.disconnect(), e.classList.remove(Jo);
      for (const k of Go) e.removeEventListener(k, v);
      ((S = r.current) == null ? void 0 : S.stop) === v && (r.current = null);
    }, b = () => {
      Ot(e, l, "auto", i);
      const S = e.scrollHeight;
      g = S === h ? g + 1 : 0, h = S;
      const k = performance.now() - p;
      g >= xm && (S !== f || k > Nm) || k > Mm ? v() : u = requestAnimationFrame(b);
    };
    for (const S of Go) e.addEventListener(S, v, { passive: !0 });
    for (const S of Array.from(e.children)) w == null || w.observe(S);
    e.classList.add(Jo), r.current = { ...s, stop: v }, d = setTimeout(() => {
      d = null, p = performance.now(), f = e.scrollHeight, h = f, g = 0, u = requestAnimationFrame(b);
    }, Ls);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function _m(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ee}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Te) || null;
  }
  return null;
}
const Go = ["wheel", "touchstart", "keydown", "pointerdown"];
function Lm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function $m(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(fn)) && ((n = e.hasAttribute) != null && n.call(e, Te)));
}
function Cm(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!$m(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${fn}[${Te}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = Lm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Dm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function Om(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const Xo = 12;
function Wr(e) {
  return Array.from(e.querySelectorAll(`.${fn}[${Te}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function zm(e) {
  const t = e.getBoundingClientRect();
  return Wr(e).map((n) => {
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
function Fm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Bm(e, t) {
  return e ? Wr(e).find((n) => n.getAttribute(Te) === t) ?? null : null;
}
function Hm({ shellEl: e }) {
  const [t, n] = N([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = zm(e);
      n((i) => Fm(i, s) ? i : s);
    }));
  }, [e]);
  D(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Wr(e))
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
  return a.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ m(jm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function jm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Xo * 2), r = Dm(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const h = Bm(t, e.pane);
    h && (h.scrollLeft = f);
  }, s = (f) => {
    var h, g;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (g = (h = f.currentTarget).setPointerCapture) == null || g.call(h, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const h = o.current;
    !h || h.pointerId !== f.pointerId || a(h.startScroll + Om(e, n, r.size, f.clientX - h.startX));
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
      style: { left: e.left + Xo, width: n },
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
function ai(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Um(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Wm({ compare: e, onDone: t }) {
  return /* @__PURE__ */ x("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ x(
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
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: ai(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(Mr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ m(wl, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ x("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ x(
        X,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ m(Qa, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ x(
        X,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ m(Sl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Yo({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Um(t), a = [e === "compare" ? "对比" : "正在读", r, ai(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ x("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: a })
  ] });
}
function Km({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return _e(() => {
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
  }, [e]), /* @__PURE__ */ x("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(Yo, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(Yo, { role: "reading", ...n }) }) : null
  ] });
}
const qm = () => () => {
}, Zo = () => null;
function Vm({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Jm(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function Gm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Xm(e) {
  const t = We(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, h = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? mn, g = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, p = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), y = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, w = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, v = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, b = (t == null ? void 0 : t.compareVersion) ?? null, S = (b == null ? void 0 : b.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", k = (t == null ? void 0 : t.translatedLayout) ?? null, P = k ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = b ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, I = k ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, C = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), O = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), E = t == null ? void 0 : t.onPdfOutline, T = t == null ? void 0 : t.onPdfDocument, R = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), $ = e.regions ?? (t == null ? void 0 : t.regions) ?? [], B = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), q = (t == null ? void 0 : t.regionHover) ?? null, [K, te] = N(null), ne = Tt(
    q ? q.subscribe : qm,
    q ? () => q.get().itemId : Zo,
    q ? () => q.get().itemId : Zo
  ), se = q ? ne : K, de = _((ue) => {
    q ? q.set(ue, "pdf") : te(ue);
  }, [q]), re = Vm({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), fe = Number.isFinite(g) && g > 0 ? Jm(
    g,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    (n || r) && !re.compareMode,
    typeof document > "u" ? g * 2 : document.documentElement.clientWidth
  ) : null;
  return Am(f, fe), Cm(f, re.compareMode), /* @__PURE__ */ x(
    "div",
    {
      ref: d,
      className: Rs,
      "data-reader-region-count": $.length,
      "data-reader-structured-region-count": $.filter(fl).length,
      "data-reader-metadata-ready": B ? "true" : "false",
      children: [
        /* @__PURE__ */ x(
          "main",
          {
            className: `${Is} reader-mode-${re.mode}`,
            "data-reader-mode": re.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              y ? /* @__PURE__ */ m(
                Vo,
                {
                  pane: "source",
                  url: S,
                  preloadedFile: M,
                  userZoom: h,
                  visible: re.showSource,
                  scrollRoot: f,
                  pageWidthOverride: fe,
                  rowHeights: re.compareMode ? p : void 0,
                  onMetrics: C,
                  emptyLabel: v ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: O,
                  onOutline: b ? void 0 : E,
                  onDocument: b ? void 0 : T,
                  activeRegion: R,
                  regions: (b == null ? void 0 : b.regions) ?? $,
                  readerMetadata: B,
                  hoveredRegionId: se,
                  onHoverRegion: de,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? Gm(o) : "",
                  paneAction: u && re.showTranslated ? /* @__PURE__ */ x(be, { children: [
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
              w ? /* @__PURE__ */ m(
                Vo,
                {
                  pane: "translated",
                  url: P,
                  preloadedFile: I,
                  userZoom: h,
                  visible: re.showTranslated,
                  scrollRoot: f,
                  pageWidthOverride: fe,
                  rowHeights: re.compareMode ? p : void 0,
                  onMetrics: C,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: O,
                  onOutline: k ? void 0 : E,
                  onDocument: k ? void 0 : T,
                  activeRegion: R,
                  regions: $,
                  readerMetadata: B,
                  hoveredRegionId: se,
                  onHoverRegion: de,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                k ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ m(Hm, { shellEl: f }),
        b ? /* @__PURE__ */ m(Km, { shellEl: f, left: b.left, right: b.right }) : null
      ]
    }
  );
}
const Ym = 72, bn = 1500, Zm = 2e3, Qm = 1200;
function eh(e, t) {
  return e - t < Ym;
}
function th(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function nh(e, t) {
  const [n, r] = N(!0), o = A(null), a = A(!1), s = A(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var S;
    const u = (S = e.current) == null ? void 0 : S.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, h = (k) => {
      k.pointerType !== "touch" && (eh(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(bn)));
    }, g = () => {
      a.current && (a.current = !1, l(bn));
    }, p = (k) => {
      s.current = k.target instanceof Element && th(k.target), s.current && (i(), r(!0));
    }, y = (k) => {
      var I;
      const P = k.relatedTarget;
      if (P instanceof Node && ((I = e.current) != null && I.contains(P))) return;
      const M = s.current;
      s.current = !1, M && !a.current && l(bn);
    }, w = () => {
      a.current || (r(!0), l(bn));
    }, v = () => {
      s.current = !1;
    }, b = e.current;
    return l(Zm), b == null || b.addEventListener("focusin", p), b == null || b.addEventListener("focusout", y), b == null || b.addEventListener("pointerdown", v), u.addEventListener("scroll", w, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", h, { passive: !0 }), u.addEventListener("pointerleave", g), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", p), b == null || b.removeEventListener("focusout", y), b == null || b.removeEventListener("pointerdown", v), u.removeEventListener("scroll", w, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", h), u.removeEventListener("pointerleave", g), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return D(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(Qm)));
  }, [t, l]), n;
}
const rh = [
  { id: "source", label: "原文", Icon: es },
  { id: "compare", label: "对照", Icon: ts },
  { id: "translated", label: "译文", Icon: ns }
];
function oh(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function ah(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function sh(e) {
  const t = We(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? oh(a.state) : "", c = A(null), u = nh(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ x("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ x("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: rh.map(({ id: d, label: f, Icon: h }) => {
          const g = n === d, p = ah({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ x(Dn, { children: [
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
                children: /* @__PURE__ */ m(h, { ...Me, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ x("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ x(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${l}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ m(kl, { ...Me, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ x(
            X,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ m(Tl, { ...Me, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ x(
          X,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ m(El, { ...Me, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const si = [];
function ih() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = si;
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
function Qo(e, t) {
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
function lh(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function ch(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function uh(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function dh(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function fh(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function mh(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function hh(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Bn = dn(null), ii = dn(null);
function ph({ api: e, store: t, children: n }) {
  const r = U(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(Bn.Provider, { value: r, children: n });
}
function Et() {
  const e = yt(Bn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const gh = () => () => {
}, ea = () => si;
function yh(e) {
  return Tt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function li() {
  var t;
  const e = (t = yt(Bn)) == null ? void 0 : t.store;
  return Tt((e == null ? void 0 : e.subscribe) ?? gh, (e == null ? void 0 : e.getSnapshot) ?? ea, (e == null ? void 0 : e.getSnapshot) ?? ea);
}
function Bt(e) {
  var a;
  const t = (a = yt(Bn)) == null ? void 0 : a.store, n = yt(ii);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class bh extends Qi {
  constructor() {
    super(...arguments);
    mo(this, "state", { failed: !1 });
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
const vh = un(function({ extensions: t }) {
  return /* @__PURE__ */ m(be, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(bh, { id: n, children: /* @__PURE__ */ m(wh, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function wh({ id: e, title: t, children: n }) {
  const r = U(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(ii.Provider, { value: r, children: n });
}
function Sh({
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
const ta = 5e4, kh = 2e4;
function Xn(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function aw(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Th(e, t = null) {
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
function Eh(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function ci(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function sw(e, t) {
  var r;
  const n = ci(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function iw(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Ph(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Ih(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Ih(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Rh(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Ph(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Eh(o.selection, n),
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
function Mh(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Xn(e.question.text, ta), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Xn(e.answer.text, ta),
      thought: e.answer.thought ? Xn(e.answer.thought, kh) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function xh(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Nh(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Ah(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function _h(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const en = "draft";
function Yn(e) {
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
function Lh({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [a, s] = N(null), [i, l] = N(null), [c, u] = N(""), d = A(t);
  d.current = t, D(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let v = !0;
    return e.list(t).then(
      (b) => {
        v && o(Yn(b));
      },
      (b) => {
        v && u(b instanceof Error ? b.message : String(b));
      }
    ), () => {
      v = !1;
    };
  }, [e, t, n]);
  const f = (v) => {
    throw u(v instanceof Error ? v.message : String(v)), v;
  }, h = _(async (v, b, S) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const k = await e.create({ documentId: d.current, anchor: v, body: b, ...S ? { source: S } : {} }).catch(f);
    return o((P) => Yn([...P.filter((M) => M.id !== k.id), k])), k;
  }, [e]), g = _(async (v, b) => {
    if (!e) return;
    if (v === en) {
      if (!i) return;
      const k = await h(i, b);
      l(null), s({ id: k.id, editing: !1 });
      return;
    }
    u("");
    const S = await e.update(d.current, v, { body: b }).catch(f);
    o((k) => Yn(k.map((P) => P.id === S.id ? S : P))), s({ id: S.id, editing: !1 });
  }, [e, i, h]), p = _(async (v) => {
    if (v === en) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, v).catch(f), o((b) => b.filter((S) => S.id !== v)), s((b) => (b == null ? void 0 : b.id) === v ? null : b));
  }, [e]), y = _((v) => {
    l(v), s({ id: en, editing: !0 });
  }, []), w = _(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: h, save: g, remove: p, startDraft: y, close: w };
}
function $h(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Ch(e, t, n) {
  var o;
  const r = ci(e);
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
function Dh({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(xr, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Oh({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ x(be, { children: [
    /* @__PURE__ */ m(xr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ x("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(X, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ x("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
function zh({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ m("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ x(X, { className: "reader-notes-row", onClick: () => t(n), title: an(n.body, 120), children: [
    /* @__PURE__ */ m("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ m("span", { className: "reader-notes-title", children: an(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ m("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let vn = null;
function Fh() {
  return vn || (vn = import("marked").catch((e) => {
    throw vn = null, e;
  })), vn;
}
function Bh(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Hh(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Bh(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function jh({ body: e }) {
  const t = A(null);
  return D(() => {
    const n = t.current;
    if (!n) return;
    let r = !0;
    return n.textContent = e, (async () => {
      try {
        const { marked: o } = await Fh(), { text: a, slots: s } = fs(e, { bareLatex: !0 }), i = String(o.parse(a, { async: !1 })), l = s.length ? await ms(i, s) : i;
        r && Hh(n, l, "");
      } catch {
      }
    })(), () => {
      r = !1;
    };
  }, [e]), /* @__PURE__ */ m("div", { ref: t, className: "reader-note-body" });
}
function Uh({ note: e, anchor: t, editing: n, notes: r, onBack: o }) {
  const a = (e == null ? void 0 : e.id) ?? en, [s, i] = N((e == null ? void 0 : e.body) ?? ""), [l, c] = N(!1), [u, d] = N(!1);
  D(() => i((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const f = async (h) => {
    c(!0);
    try {
      await h();
    } catch {
    } finally {
      c(!1);
    }
  };
  return /* @__PURE__ */ x(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${an(e.body)}` : "记一笔",
      onPointerDown: (h) => h.stopPropagation(),
      onKeyDown: (h) => {
        h.key === "Escape" && (h.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ x("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ m(rs, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(Ye, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ x("form", { className: "reader-note-edit", onSubmit: (h) => {
          h.preventDefault(), s.trim() && f(() => r.save(a, s.trim()));
        }, children: [
          /* @__PURE__ */ m(
            ds,
            {
              autoFocus: !0,
              rows: 5,
              value: s,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (h) => i(h.target.value),
              onKeyDown: (h) => {
                h.key === "Enter" && (h.metaKey || h.ctrlKey) && (h.preventDefault(), s.trim() && f(() => r.save(a, s.trim())));
              }
            }
          ),
          /* @__PURE__ */ x("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ m(X, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(X, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !s.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ x(be, { children: [
          /* @__PURE__ */ m(jh, { body: e.body }),
          /* @__PURE__ */ x("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ x(X, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(Pl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            u ? /* @__PURE__ */ x(be, { children: [
              /* @__PURE__ */ m("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ m(X, { variant: "ghost", size: "sm", onClick: () => d(!1), children: "不删" }),
              /* @__PURE__ */ m(X, { variant: "danger", size: "sm", pending: l, onClick: () => void f(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ x(be, { children: [
              /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => d(!0), children: /* @__PURE__ */ m(os, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(Il, { size: 13, "aria-hidden": !0 }) })
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Wh({ notes: e, page: t, height: n, onBack: r, pane: o, single: a = !0 }) {
  const s = e.notes.filter((u) => u.anchor.page === t), i = e.draft && e.draft.page === t ? e.draft : null;
  if (!s.length && !i) return null;
  const l = (u) => {
    var d;
    return Math.round((((d = u.point) == null ? void 0 : d.y) ?? 0.04) * n);
  }, c = [
    ...s.map((u) => ({ note: u, anchor: u.anchor, id: u.id })),
    ...i ? [{ note: null, anchor: i, id: en }] : []
  ];
  return /* @__PURE__ */ m("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: c.map(({ note: u, anchor: d, id: f }) => {
    var g, p;
    const h = ((g = e.open) == null ? void 0 : g.id) === f;
    return /* @__PURE__ */ x("div", { className: "reader-note-pin-slot", style: { top: l(d) }, "data-open": h ? "true" : void 0, children: [
      /* @__PURE__ */ m(
        X,
        {
          className: "reader-note-pin",
          "data-draft": u ? void 0 : "true",
          "aria-expanded": h,
          "aria-label": u ? `笔记：${an(u.body)}` : "正在记的这一笔",
          title: u ? an(u.body, 80) : "正在记的这一笔",
          onPointerDown: (y) => y.stopPropagation(),
          onClick: () => h ? e.close() : e.setOpen({ id: f, editing: !u }),
          children: /* @__PURE__ */ m(rs, { size: 12, "aria-hidden": !0 })
        }
      ),
      h && (a || !o || o === d.pane) ? /* @__PURE__ */ m(Uh, { note: u, anchor: d, editing: ((p = e.open) == null ? void 0 : p.editing) ?? !1, notes: e, onBack: r }) : null
    ] }, f);
  }) });
}
const Kh = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, na = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function qh(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Kh, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Vh(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Vh(e) {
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
    t += na.test(o) || na.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Jh = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function ra(e) {
  return Jh.test(e);
}
function Gh(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Xh(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (ra(l.text) || Gh(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) ra(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Yh(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? oa(s) : null;
    i && Zh(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = oa(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function oa(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Zh(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const mr = ".textLayer, .reader-layout-page, .reader-html-page", wn = ".reader-layout-page", aa = "svg.reader-layout-math";
function hr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Qh(e) {
  var t, n;
  return ((t = hr(e.startContainer)) == null ? void 0 : t.closest(mr)) ?? ((n = hr(e.endContainer)) == null ? void 0 : n.closest(mr)) ?? null;
}
const ep = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, tp = /^[\p{Script=Latin}\p{N}(\[$]/u;
function np(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${aa}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, h;
    if (c.matches(aa))
      u = `$${c.getAttribute("data-tex") || ""}$`, h = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const p = c.textContent || "", y = c.firstChild;
      let w = 0, v = p.length;
      y && y === e.startContainer && (w = e.startOffset), y && y === e.endContainer && (v = e.endOffset), u = p.slice(w, v), h = c.getAttribute("y");
      let b = 0;
      try {
        b = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, w > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const g = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && g !== o) n += `

`;
    else if (r !== null && h !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const p = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > p * 0.2 && ep.test(n) && tp.test(u) && (n += " ");
    }
    n += u, r = h, o = g, a = f;
  }
  return n;
}
function rp(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = hr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(wn)) ?? (n != null && n.querySelector(wn) ? n : null);
  if (r) {
    const o = r.matches(wn) ? [r] : [...r.querySelectorAll(wn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => np(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function ui(e) {
  return qh(rp(e));
}
const op = 4e3;
function ap(e, t, n) {
  if (e.length) {
    const o = Hd(e, n), a = o ? Ws(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function sa(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ee}]`)) ?? null;
  return r ? { text: ui(e).slice(0, op), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function sp(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = bt(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = ht(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function ip({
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
  const c = e.getAttribute(Te) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, h = (r ? a.find((g) => g.itemId === r) ?? null : null) ?? (d ? sp(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (h == null ? void 0 : h.itemId) ?? null,
    selection: o,
    sourceText: `${(h == null ? void 0 : h.source.text) || (h == null ? void 0 : h.markdown) || ""}`.trim(),
    translatedText: `${(h == null ? void 0 : h.translatedBlockText) || (h == null ? void 0 : h.translated.text) || ""}`.trim(),
    section: ap(s, a, (h == null ? void 0 : h.source.page) ?? l),
    point: d
  };
}
function lp(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ee}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ee)) || 0, i = (o.closest(`[${Te}]`) ?? o).getAttribute(Te) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function cp({ onDone: e, onCancel: t }) {
  const [n, r] = N(null), o = A(null), a = A(null);
  D(() => {
    const l = (c) => {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const s = (l, c) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return lp(l, c);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ x(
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
        const d = rm(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ m("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ m("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const up = 50, di = 2, Zn = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function dp() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ia(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function fp({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = N(!1), [i, l] = N(Zn), [c, u] = N(!1), [d, f] = N(""), [h, g] = N("idle"), [p, y] = N(null), [w, v] = N([]), b = _((F) => {
    y(F), v([]);
  }, []), S = _((F) => v((Y) => [...Y, F].slice(-di)), []), [k, P] = N(() => /* @__PURE__ */ new Map()), M = A(/* @__PURE__ */ new Set()), I = A(/* @__PURE__ */ new Map()), C = (F) => {
    if (!F) return null;
    const Y = I.current.get(F);
    return Y || (O.current.records.some((G) => G.message_id === F) ? F : null);
  }, O = A(i);
  O.current = i;
  const E = A(t);
  E.current = t;
  const T = A(0), R = _(async (F, Y, G, me = []) => {
    if (!r) return;
    const oe = await r.messages(F.conversation_id, { limit: up, ...G ? { beforeSeq: G } : {} }), ee = [...oe.messages, ...me];
    T.current += 1;
    const we = {
      conversation: F,
      main: Y ?? F,
      records: ee,
      compactions: oe.compactions || [],
      hasMore: oe.has_more,
      key: `${F.conversation_id}:${T.current}`,
      initial: Rh(ee, oe.compactions || [], E.current.documentId)
    };
    O.current = we, l(we);
  }, [r]), $ = _(async () => {
    s(!0);
    const F = O.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) === "main" && F.status !== "archived")) {
      u(!0), f("");
      try {
        const Y = await r.main(E.current.documentId || void 0);
        await R(Y, Y);
      } catch (Y) {
        f(Y instanceof Error ? Y.message : String(Y));
      } finally {
        u(!1);
      }
    }
  }, [r, R]), B = _((F) => {
    b(F), $();
  }, [$]), q = A(t.documentId);
  D(() => {
    q.current !== t.documentId && (q.current = t.documentId, O.current = Zn, l(Zn), b(null), P(/* @__PURE__ */ new Map()), I.current.clear(), a && $());
  }, [t.documentId, a, $]);
  const K = _(async () => {
    const F = O.current, Y = F.records[0];
    if (!(!F.conversation || !Y || !F.hasMore)) {
      u(!0);
      try {
        await R(F.conversation, F.main, Y.seq, F.records);
      } finally {
        u(!1);
      }
    }
  }, [R]), te = _(async (F) => {
    const Y = () => O.current.records.some((G) => G.message_id === F);
    for (let G = 0; G < 20 && !Y() && O.current.hasMore; G += 1) await K();
    for (const [G, me] of I.current) if (me === F) return G;
    return Y() ? F : null;
  }, [K]), ne = _(async (F) => {
    const G = O.current.conversation;
    if (!r || !G) return;
    for (const Z of F.memoryIds) M.current.add(Z);
    let me = F.memoryIds;
    if (!me.length && o && F.startedAt) {
      const Z = Nh(
        await o.list({ source_conversation_id: G.conversation_id, created_after: xh(F.startedAt) }).catch(() => []),
        M.current
      );
      for (const ve of Z) M.current.add(ve.id);
      me = Z.map((ve) => ve.id);
      const he = F.answerId;
      Z.length && he && P((ve) => new Map(ve).set(he, Z));
    }
    const oe = Mh({ ...F, memoryIds: me }, E.current.documentId, dp(), C(F.editedFrom));
    let ee;
    try {
      ee = await r.append(G.conversation_id, oe);
    } catch (Z) {
      if (G.kind !== "side" || !/ask_conversation_not_open/.test(ia(Z))) throw Z;
      await r.reopen(G.conversation_id), ee = await r.append(G.conversation_id, oe);
    }
    const [we, Pe] = ee.messages;
    F.questionId && we && I.current.set(F.questionId, we.message_id), F.answerId && Pe && I.current.set(F.answerId, Pe.message_id), l((Z) => {
      var he;
      return ((he = Z.conversation) == null ? void 0 : he.conversation_id) === G.conversation_id ? { ...Z, conversation: ee.conversation, records: [...Z.records, ...ee.messages] } : Z;
    }), n == null || n(ee.messages), ee.compaction_due && G.kind === "main" && r.compact(G.conversation_id).catch(() => {
    });
  }, [r, o, n]), se = _(async (F) => {
    const Y = O.current.conversation, G = C(F);
    if (!r || !Y || !G) return null;
    try {
      await r.supersede(Y.conversation_id, G);
    } catch (ee) {
      if (!/ask_message_superseded/.test(ia(ee))) throw ee;
    }
    const me = O.current.records.find((ee) => ee.message_id === G), oe = O.current.records.findIndex((ee) => ee.message_id === G);
    return l((ee) => ({ ...ee, records: ee.records.map((we, Pe) => Pe >= oe && oe >= 0 && !we.superseded_at ? { ...we, superseded_at: "now" } : we) })), (me == null ? void 0 : me.selection) ?? null;
  }, [r]), de = _((F) => {
    ne(F).catch((Y) => f(`这一轮没存上：${Y instanceof Error ? Y.message : String(Y)}`));
  }, [ne]), re = _(async (F) => {
    var me;
    const Y = O.current, G = Y.main;
    if (!(!r || !G || ((me = Y.conversation) == null ? void 0 : me.kind) !== "main")) {
      f("");
      try {
        const oe = Ah(Y.records, F), ee = await r.fork({
          parent_id: G.conversation_id,
          ...oe ? { forked_from_message_id: oe } : {},
          title: _h(F.text),
          ...E.current.documentId ? { document_id: E.current.documentId } : {}
        });
        await R(ee, G);
      } catch (oe) {
        f(`开不了副对话：${oe instanceof Error ? oe.message : String(oe)}`);
      }
    }
  }, [r, R]), ye = _(async (F) => {
    const Y = O.current.main;
    if (r)
      try {
        await R(await r.get(F), Y);
      } catch (G) {
        f(`打不开副对话：${G instanceof Error ? G.message : String(G)}`);
      }
  }, [r, R]), fe = _(async () => {
    const F = O.current.main;
    F && await R(F, F).catch(() => {
    });
  }, [R]), ue = _(async () => {
    const F = O.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) !== "side")) {
      g("busy");
      try {
        await r.close(F.conversation_id), g("idle"), await fe();
      } catch {
        g("failed");
      }
    }
  }, [r, fe]), pe = _(async () => r != null && r.archived ? r.archived(E.current.documentId) : [], [r]), xe = _(async (F) => {
    f(""), b(null);
    try {
      await R(F, O.current.main);
    } catch (Y) {
      f(`打不开这个对话：${Y instanceof Error ? Y.message : String(Y)}`);
    }
  }, [R, b]), ce = _(async () => {
    const F = O.current.main;
    if (!r || !F) return;
    await r.archive(F.conversation_id);
    const Y = await r.main(E.current.documentId || void 0);
    await R(Y, Y);
  }, [r, R]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: p,
    setPending: b,
    extras: w,
    addExtra: S,
    closingSide: h,
    notices: k,
    persistent: !!r,
    openMain: $,
    ask: B,
    close: _(() => s(!1), []),
    loadEarlier: K,
    locate: te,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: C,
    onTurn: de,
    rewrite: se,
    fork: re,
    openSide: ye,
    backToMain: fe,
    closeSide: ue,
    archiveMain: ce,
    listArchived: pe,
    viewArchived: xe,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function la(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Th({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function mp({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = N([]), s = A(0), i = A(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  D(() => {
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
      (p) => f(p.map((y) => la(y, l(), i.current)).filter((y) => !!y)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = _((d) => {
    const f = d.filter((h) => !h.document_id || h.document_id === t).map((h) => la(h, l(), i.current)).filter((h) => !!h);
    f.length && a((h) => [...h.filter((g) => !f.some((p) => p.messageId === g.messageId)), ...f]);
  }, [t]), u = _((d) => a((f) => f.filter((h) => h.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
const hp = Ja(() => import("./ReaderAskPanel-3juGOIjN.js"));
function pp({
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
  activePanel: w = null,
  panelHost: v = null
}) {
  const b = U(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), S = _((L, z, J) => {
    const W = L ? o.find((tt) => tt.itemId === L) : null, V = W ? bt(W, a, z) : null, ie = V && V.box.page === J ? ht(V, 1, 1) : null;
    return ie ? { x: ie.left, y: ie.top } : null;
  }, [o, a]), k = mp({ port: e, documentId: t, resetKey: l, pointOf: S }), P = fp({ port: e, book: b, onAppended: k.addRecords }), M = Lh({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), [I, C] = N(null), [O, E] = N(null), T = _(
    (L, z, J, W) => ip({
      pageElement: (L == null ? void 0 : L.closest(`[${Ee}]`)) ?? null,
      clientX: z,
      clientY: J,
      itemId: i(),
      selection: W,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), R = _(() => {
    var z;
    const L = sa(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !L.text || !L.element || !L.rect ? null : T(L.element, L.rect.left + L.rect.width / 2, L.rect.top + L.rect.height / 2, L.text);
  }, [T]), [$, B] = N(null), [q, K] = N(null), te = A({ visible: P.visible, pending: P.pending, legacy: O });
  te.current = { visible: P.visible, pending: P.pending, legacy: O };
  const ne = _((L) => {
    const { visible: z, pending: J, legacy: W } = te.current;
    if (z && !W && J && !gp(J, L)) {
      B(L);
      return;
    }
    B(null), E(null), P.ask(L);
  }, [P.ask]);
  D(() => {
    (!P.pending || !P.visible) && B(null);
  }, [P.pending, P.visible]);
  const se = U(() => $ ? {
    label: yp($),
    replace: () => {
      B(null), P.setPending($);
    },
    ...P.extras.length < di ? {
      add: () => {
        B(null), P.addExtra($);
      }
    } : {},
    dismiss: () => B(null)
  } : null, [$, P.extras.length, P.setPending, P.addExtra]);
  D(() => {
    if (!e) return;
    const L = (z) => {
      var V;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const J = z.target;
      if ((V = J == null ? void 0 : J.closest) != null && V.call(J, "input, textarea, select, [contenteditable='true']")) return;
      const W = R();
      W && (z.preventDefault(), z.stopImmediatePropagation(), ne(W));
    };
    return window.addEventListener("keydown", L, !0), () => window.removeEventListener("keydown", L, !0);
  }, [e, R, ne]);
  const de = A(h);
  de.current = h;
  const re = A(g);
  re.current = g;
  const ye = _(async ({ page: L, pane: z, region: J, canvas: W }) => {
    var tt;
    const V = de.current[z] ?? (z === "translated" ? await ((tt = re.current) == null ? void 0 : tt.call(re)) ?? null : null);
    let ie;
    if (V)
      ie = await om(V, L, J);
    else {
      const uo = W ?? document.querySelector(`[${Te}="${z}"] [${Ee}="${L}"] canvas`);
      if (!uo) throw new Error(`第 ${L} 页还没画出来，翻到那一页再试`);
      ie = await am(uo, J);
    }
    return new File([ie], sm(L, J), { type: "image/png" });
  }, []), [fe, ue] = N(null), pe = A(P.pending);
  pe.current = P.pending;
  const xe = U(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(Rl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const L = pe.current, z = (L == null ? void 0 : L.pane) || (y === "translated" ? "translated" : "source");
      return ye({ page: (L == null ? void 0 : L.page) || p() || 1, pane: z, region: Fn });
    }
  }], [ye, p, y]), [ce, F] = N(!1), [Y, G] = N(""), me = _(async (L) => {
    F(!1), G("");
    try {
      const z = await ye(L), J = T(L.point.target, L.point.x, L.point.y, "");
      ue((W) => ({ id: ((W == null ? void 0 : W.id) || 0) + 1, files: [z] })), J ? ne({ ...J, itemId: null, sourceText: "", translatedText: "" }) : P.openMain();
    } catch (z) {
      G(z instanceof Error ? z.message : String(z));
    }
  }, [ye, T, ne]), oe = _(() => F(!1), []), ee = _(() => {
    G(""), F((L) => !L);
  }, []), we = _(async (L) => {
    if (L.threadId && (e != null && e.threads) && t) {
      try {
        const z = await e.threads.get(t, L.threadId);
        E({ anchor: z.anchor || L.anchor, messages: z.messages || [], mark: L });
      } catch {
        E({ anchor: L.anchor, messages: [], mark: L });
      }
      return;
    }
    await Pe(L.messageId);
  }, [e, t]), Pe = async (L) => {
    E(null), await P.openMain();
    const z = L ? await P.locate(L) : null;
    z && K((J) => ({ id: z, serial: ((J == null ? void 0 : J.serial) || 0) + 1 }));
  }, Z = A(Pe);
  Z.current = Pe;
  const he = _((L) => {
    var z;
    return void Z.current((z = L.source) == null ? void 0 : z.messageId);
  }, []), ve = U(() => M.enabled ? Dh({
    anchorOf: (L) => Ch(L, S, y === "translated" ? "translated" : "source"),
    sourceOf: (L) => {
      var W;
      const z = (W = P.view.conversation) == null ? void 0 : W.conversation_id, J = L ? P.storedIdOf(L) : null;
      return z && J ? { conversationId: z, messageId: J } : null;
    },
    save: (L, z, J) => {
      M.create(L, z, J).then(
        (W) => C((V) => ({ note: W, error: "", serial: ((V == null ? void 0 : V.serial) || 0) + 1 })),
        (W) => C((V) => ({ note: null, error: W instanceof Error ? W.message : String(W), serial: ((V == null ? void 0 : V.serial) || 0) + 1 }))
      );
    }
  }) : null, [M.enabled, M.create, S, y, P.view.conversation, P.storedIdOf]), j = _((L) => {
    c(L.anchor.page, L.anchor.pane), M.setOpen({ id: L.id, editing: !1 }), C(null);
  }, [c, M.setOpen]), ae = _((L) => {
    var W;
    if (!e) return [];
    const z = sa(((W = globalThis.getSelection) == null ? void 0 : W.call(globalThis)) ?? null), J = T(L.target, L.clientX, L.clientY, z.element ? z.text : "");
    return J ? [{
      key: "ask",
      label: J.selection ? "问这段" : "在这里提问",
      hint: J.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: J.selection ? "提问" : void 0,
      onSelect: () => ne(J)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        G(""), F(!0);
      }
    }, ...M.enabled ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => M.startDraft($h(J, r))
    }] : []] : [];
  }, [e, T, ne, M.enabled, M.startDraft, r]), le = O ? {
    anchor: O.anchor,
    messages: O.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && O.mark.threadId ? () => {
      e.threads.remove(t, O.mark.threadId).catch(() => {
      }), k.removeMark(O.mark.key), E(null);
    } : void 0
  } : null, Ie = U(() => d ? (L, z) => {
    d(L, z ?? void 0), requestAnimationFrame(() => f(L, "translated"));
  } : null, [d, f]), Re = _((L) => qs(o, L), [o]), [Le, Ke] = N(0), Fe = _(({ mode: L, width: z }) => {
    Ke(L === "dock" ? Math.round(z) : 0);
  }, []), Ne = !P.persistent || !!P.view.conversation || !!P.error, [Ce, De] = N(0);
  D(() => {
    if (!P.visible) return;
    De(p());
    let L = 0;
    const z = () => {
      window.clearTimeout(L), L = window.setTimeout(() => De(p()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(L);
    };
  }, [P.visible, p]);
  const qe = e && (P.visible && Ne || O) ? /* @__PURE__ */ m(Va, { fallback: null, children: /* @__PURE__ */ m(
    hp,
    {
      port: e,
      jobId: n,
      book: b,
      ask: P,
      legacy: le,
      onShowSelection: ({ page: L, pane: z }) => c(L, z),
      onJumpToPage: (L) => c(L),
      pageCount: u,
      onLayout: Fe,
      dockTaken: w !== null,
      dockHost: v,
      onEditBlock: Ie,
      canEditBlock: Re,
      attachTools: xe,
      attachRequest: fe,
      reading: Ce > 0 ? { page: Ce, pane: y === "translated" ? "translated" : "source" } : null,
      contextOffer: se,
      focusMessage: q,
      extraAnswerActions: ve ? [ve] : void 0
    }
  ) }) : null, Qe = _(() => C(null), []), et = ce || Y || I ? /* @__PURE__ */ x(be, { children: [
    ce ? /* @__PURE__ */ m(cp, { onDone: (L) => void me(L), onCancel: oe }) : null,
    Y ? /* @__PURE__ */ x("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => G(""), children: [
      "截图没成：",
      Y
    ] }) : null,
    /* @__PURE__ */ m(Oh, { saved: I, onShow: j, onDone: Qe })
  ] }) : null, Oe = P.visible && Ne || !!O, H = P.close, Q = _(() => {
    if (Oe) {
      E(null), H();
      return;
    }
    P.openMain();
  }, [Oe, H, P.openMain]);
  return { marks: k.marks, onMark: we, menuItems: ae, panel: qe, overlay: et, cropping: ce, toggleCrop: ee, open: P.openMain, toggle: Q, showing: Oe, reserveRight: Oe ? Le : 0, enabled: !!e, notes: M, showNote: j, backToConversation: he };
}
function gp(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function yp(e) {
  const t = [...e.selection].length;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : "这一块"}`;
}
const bp = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function vp() {
  const e = Et(), t = U(() => {
    try {
      return Ze().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = pp({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: h, notes: g, showNote: p, backToConversation: y } = n, w = g.enabled, v = U(() => u ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: as,
      pressed: f,
      onClick: d
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Ml,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...w ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: g.notes.length ? `笔记（${g.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: xr,
      place: "bottom",
      popup: (b) => /* @__PURE__ */ m(zh, { notes: g, onPick: (S) => {
        b(), p(S);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: r.length || g.notes.length || g.draft ? ({ page: b, height: S, pane: k }) => /* @__PURE__ */ x(be, { children: [
      r.length ? /* @__PURE__ */ m(Sh, { marks: r, page: b, height: S, onOpen: o }) : null,
      w ? /* @__PURE__ */ m(Wh, { notes: g, page: b, height: S, onBack: y, pane: k, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: bp,
    reserveRight: h,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, h, l, c, w, g, p, y, e.visibleMode]);
  return Bt(v), /* @__PURE__ */ x(be, { children: [
    s,
    i
  ] });
}
const wp = { id: "ask", title: "提问", Component: vp };
function pr() {
  try {
    return Ze().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Sp(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function kp(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Tp(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Ep({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, a] = N(null);
  D(() => {
    r([]);
    const i = pr();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const s = kp(n, t, o);
  return U(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Pp({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = N(null), [s, i] = N(""), [l, c] = N(""), u = A(0);
  D(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = _((g) => {
    const p = pr(), y = n.find((v) => v.versionId === g);
    if (!p || !y || !e) return;
    const w = ++u.current;
    i(g), c(""), (async () => {
      const v = Ze(), b = await p.resolveJob(e, g);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const S = await v.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), k = v.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: g, name: y.name, jobId: b, url: k, regions: Sp(Xa(S.regionsPayload)) };
    })().then((v) => {
      w === u.current && a(v);
    }).catch((v) => {
      w === u.current && c((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      w === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), h = _(async () => {
    var y, w;
    const g = pr();
    if (!g || !o || !e) return;
    try {
      await g.select(e, o.versionId);
    } catch (v) {
      c((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const p = (y = globalThis.location) == null ? void 0 : y.href;
    p && ((w = globalThis.history) == null || w.replaceState(globalThis.history.state, "", Tp(p, o.jobId))), a(null);
  }, [o, e]);
  return U(() => ({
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
function Ip(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: xl,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(Wm, { compare: e, onDone: t })
  } : null;
}
function Rp(e) {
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
function Mp() {
  var i;
  const e = Et(), t = Pp({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  D(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const a = t.clear;
  D(() => {
    n !== "compare" && a();
  }, [n, a]);
  const s = U(() => {
    const l = Ip(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: Rp(t) };
  }, [t]);
  return Bt(s), null;
}
const xp = { id: "compare", title: "对比版本", Component: Mp }, Np = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Sn = 1.5;
function Ap(e, t) {
  const n = ze(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function _p(e) {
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
function Lp({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = U(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((h, g) => (h.readingOrder ?? 0) - (g.readingOrder ?? 0));
    for (const h of d) {
      const g = Ap(h, a);
      if (!g) continue;
      const p = bt(h, o, "source");
      if (!p || p.box.page !== e) continue;
      const y = ht(p, t, n);
      !y || y.width < 2 || y.height < 2 || (!u && ((f = p.pageSize) != null && f.width) && (u = t / p.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: h.itemId,
          translatedText: g.content,
          status: "html",
          kind: g.kind,
          sourceText: h.source.text || "",
          typography: a === "source" && g.kind !== "display_formula" ? { font_family: Np } : void 0,
          rect: {
            left: y.left - Sn,
            top: y.top - Sn,
            width: y.width + Sn * 2,
            height: y.height + Sn * 2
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
      children: /* @__PURE__ */ m(Br, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const $p = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ca = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Cp() {
  var P;
  const e = Et(), [t, n] = N(null), [r, o] = N(0), [a, s] = N(!1), i = U(() => _p(e.regions), [e.regions]), l = Fc(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", h = ((P = c == null ? void 0 : c.source.background) == null ? void 0 : P.url) || "", [g, p] = N(null);
  D(() => {
    if (p(null), !h) return;
    const M = new AbortController();
    return ws(h, M.signal).then((I) => {
      !M.signal.aborted && I && p(I);
    }).catch((I) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => M.abort();
  }, [h]);
  const y = !e.sourceOnly, { metadata: w, visibleMode: v, setWorkspace: b, translatedPane: S } = e, k = U(() => {
    const M = (I) => {
      n(I), o(Date.now()), I && v === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Nl,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ x("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          $p.filter((C) => C.value !== "translated" || y).map((C) => /* @__PURE__ */ m(
            X,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === C.value,
              title: C.hint,
              onClick: () => {
                M(C.value), I();
              },
              children: C.label
            },
            C.label
          )),
          t === "translated" && d ? /* @__PURE__ */ x(be, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ x("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ca[d.reason] || ca.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ m(
              X,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), I();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ x(be, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ x(be, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": S.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  S.setUsePdf(!S.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ x(be, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((C) => !C), t || M("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: C, height: O, pane: E, active: T }) => !T || E !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ m(
        jr,
        {
          source: c.source,
          page: I,
          width: C,
          height: O,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: g
        }
      ) : /* @__PURE__ */ m(
        Lp,
        {
          page: I,
          width: C,
          height: O,
          regions: i.get(I) ?? [],
          metadata: w,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, w, y, v, b, c, a, d, f, u, g, S]);
  return Bt(k), null;
}
const Dp = { id: "html-page", title: "HTML 页", Component: Cp }, fi = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], ua = { pen: 35e-4, highlighter: 0.018 }, da = 0.015, gr = "retainpdf.reader.ink.v1:";
function fa(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(gr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Op(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(gr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(gr + e);
    } catch {
    }
}
function zp(e, t, n, r, o, a) {
  const s = da * da;
  return e.filter((i) => mi(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function mi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Fp(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Bp(e) {
  const [t, n] = N(null), [r, o] = N(fi[0].key), [a, s] = N(() => fa(e)), i = A(a), l = A([]);
  D(() => {
    const p = fa(e);
    i.current = p, s(p), l.current = [];
  }, [e]);
  const c = _((p) => {
    i.current = p, s(p), Op(e, p);
  }, [e]), u = _((p) => {
    const y = i.current, w = p(y);
    w !== y && (l.current = [...l.current.slice(-49), y], c(w));
  }, [c]), d = _((p) => {
    p.points.length < 1 || u((y) => [...y, { ...p, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = _((p) => {
    p.length && u((y) => y.filter((w) => !p.includes(w.id)));
  }, [u]), h = _((p) => {
    u((y) => y.some((w) => w.page === p) ? y.filter((w) => w.page !== p) : y);
  }, [u]), g = _(() => {
    const p = l.current.pop();
    p && c(p);
  }, [c]);
  return U(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: g, clearPage: h }),
    [t, r, a, d, f, g, h]
  );
}
const Hp = [
  { tool: "pen", label: "画笔", Icon: Mn },
  { tool: "highlighter", label: "荧光笔", Icon: Al },
  { tool: "eraser", label: "橡皮", Icon: _l }
];
function jp(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Up({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ x(be, { children: [
    Hp.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ m(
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
    fi.map((o) => /* @__PURE__ */ m(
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
    /* @__PURE__ */ m(X, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m(Ll, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      X,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(os, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ m(Ye, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ma({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(Up, { ink: e, page: t, onPick: n }) });
}
function Wp(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (jp(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Kp = "reader-ink-layer";
function qp(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function ha({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: qp(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Vp({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = N(null), i = A(!1), l = o.strokes.filter((p) => mi(p, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (p) => {
    const y = p.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (p.clientX - y.left) / Math.max(1, y.width))),
      Math.min(1, Math.max(0, (p.clientY - y.top) / Math.max(1, y.height)))
    ];
  }, d = (p, y) => o.erase(zp(o.strokes, e, t, p, y, r / Math.max(1, n))), f = (p) => {
    if (!o.tool || p.button !== 0) return;
    p.preventDefault(), p.stopPropagation(), p.currentTarget.setPointerCapture(p.pointerId), i.current = !0;
    const [y, w] = u(p);
    o.tool === "eraser" ? d(y, w) : s([[y, w]]);
  }, h = (p) => {
    if (!i.current || !o.tool) return;
    p.stopPropagation();
    const [y, w] = u(p);
    o.tool === "eraser" ? d(y, w) : s((v) => v ? Fp(v, y, w) : [[y, w]]);
  }, g = (p) => {
    i.current && (i.current = !1, p.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: ua[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ x(
    "svg",
    {
      className: Kp,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: h,
      onPointerUp: g,
      onPointerCancel: g,
      children: [
        l.map((p) => /* @__PURE__ */ m(ha, { stroke: p, width: n, height: r }, p.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(ha, { stroke: { tool: o.tool, color: o.color, width: ua[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Jp = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Gp(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Mn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ x("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(Mn, { ...Me }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ m(ma, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ m(ma, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ m(Vp, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: Jp
  };
}
function Xp() {
  const e = Et(), t = Bp(e.resetKey);
  Wp(t);
  const n = U(() => Gp(t), [t]);
  return Bt(n), null;
}
const Yp = { id: "ink", title: "画笔", Component: Xp };
function Zp(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const Qp = Ja(() => import("./ReaderMarkdownPanel-C3nLlcrw.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), hi = { id: "markdown", label: "Markdown", short: "MD", Icon: $l, needsJob: !0 };
function eg() {
  const e = Et(), t = e.activePanel === hi.id;
  if (!Zp(t)) return null;
  const r = /* @__PURE__ */ m(Va, { fallback: null, children: /* @__PURE__ */ m(Qp, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? hs(r, e.panelHost) : r;
}
const tg = {
  id: "markdown",
  title: "Markdown",
  Component: eg,
  panels: [hi]
}, pi = "reader-xref", yr = "data-xref", Yt = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, ng = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Yt})`), rg = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function br(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function og(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function ag(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function sg(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = ze(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function ig(e, t, n) {
  return (e.find((o) => ze(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function lg(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = ze(r), s = ag(r);
    if (a === "formula") {
      for (const g of s.matchAll(rg)) {
        const p = br(g[1]);
        p && n({ key: `equation:${p}`, kind: "equation", label: p, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = ng.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = og(i[1]), u = br(i[2]), d = sg(e, o, c), f = [...d.map((g) => g.itemId), r.itemId], h = new Map(e.map((g, p) => [g.itemId, p]));
    f.sort((g, p) => (h.get(g) ?? 0) - (h.get(p) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: ig(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const cg = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Yt})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Yt})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Yt})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Yt})\s*[）)]`, "g"), kind: () => "equation" }
];
function ug(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of cg) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = br(s[s.length - 1]), c = `${a(i)}:${l}`;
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
function dg(e, t) {
  return ug(e, t).map((n) => ({ start: n.start, end: n.end, className: pi, attrs: { [yr]: n.key } }));
}
const fg = { figure: "图", table: "表", equation: "式" };
function pa(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${fg[e.kind]} ${e.label}`;
}
const ga = { figure: "图", table: "表", formula: "公式", text: "文字" }, lt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function mg(e, t, n) {
  const r = bt(e, t, n), o = r ? ht(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = Ys({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function hg(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = bt(u, t, n), f = d ? ht(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = Ys({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function pg(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function gg(e, t) {
  const n = (o) => {
    const a = ze(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function yg({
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
  const l = t.find((E) => E.itemId === e) ?? null, c = U(() => l ? gg(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = N(lt.indexOf(1)), h = lt[d], g = A(null), [p, y] = N(0);
  _e(() => {
    const E = g.current;
    if (!E) return;
    const T = () => y(E.clientWidth);
    T();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return R == null || R.observe(E), () => R == null ? void 0 : R.disconnect();
  }, []);
  const w = _((E) => {
    const T = c[u + E];
    T && s(T.itemId);
  }, [c, u, s]);
  D(() => {
    const E = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), w(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), w(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((R) => Math.min(lt.length - 1, R + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (T.key === "0")
        T.preventDefault(), f(lt.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, w]), D(() => {
    const E = g.current;
    if (!E) return;
    const T = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f(($) => Math.max(0, Math.min(lt.length - 1, $ + (R.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", T, { passive: !1 }), () => E.removeEventListener("wheel", T);
  }, []);
  const v = A(null);
  if (!l) return null;
  const b = ze(l), S = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && a ? r.source : r[E]) ?? null,
    where: mg(l, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, P = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, P * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), I = S.length ? pg(Math.max(120, (p - k * (S.length - 1) - 32) / S.length), M, S.map((E) => E.where.aspect)) : 0, C = ((O = S[0]) == null ? void 0 : O.where.page) ?? l.source.page;
  return /* @__PURE__ */ x("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ga[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ x("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ x("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ x("span", { className: "reader-zoom-title", children: [
          ga[b] ?? "这一块",
          " · 第 ",
          C,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ x("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m(gt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => w(-1), children: /* @__PURE__ */ m(Ya, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(gt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => w(1), children: /* @__PURE__ */ m(ss, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(gt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ m(is, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ x(X, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(lt.indexOf(1)), children: [
            Math.round(h * 100),
            "%"
          ] }),
          /* @__PURE__ */ m(gt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === lt.length - 1, onClick: () => f((E) => Math.min(lt.length - 1, E + 1)), children: /* @__PURE__ */ m(ls, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(gt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(Ye, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ m(
        "div",
        {
          ref: g,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const T = g.current;
            !T || E.button !== 0 || (v.current = { x: E.clientX, y: E.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const T = g.current, R = v.current;
            !T || !R || (T.scrollLeft = R.left - (E.clientX - R.x), T.scrollTop = R.top - (E.clientY - R.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: S.length && p ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: E, pdf: T, where: R }) => /* @__PURE__ */ x("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ m("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && a ? /* @__PURE__ */ m(gi, { layout: a, pdf: T, where: R, cssWidth: I * h }) : /* @__PURE__ */ m(
              zn,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: R.page,
                region: R.fraction,
                cssWidth: I * h,
                label: `${E === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: p ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function gi({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ x("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(zn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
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
const bg = 380, vg = 320, Rt = 8;
function wg(e, t, n) {
  const r = Math.max(Rt, Math.min(e.left, n.width - t.width - Rt)), o = e.bottom + Rt, a = o + t.height <= n.height - Rt ? o : Math.max(Rt, e.top - Rt - t.height);
  return { left: r, top: a };
}
function Sg({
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
    const g = h === "translated" && !r.translated ? o : null, p = g ? r.source : r[h], y = p ? hg(a, n, h) : null;
    if (p && y) {
      i = { pdf: p, where: y, layout: g };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(bg, vg / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = wg(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ x("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ x("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: pa(e.target) }),
      /* @__PURE__ */ x("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(gi, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ m(zn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: pa(e.target) })
  ] });
}
const kg = 250;
function Tg(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Eg(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function Pg(e) {
  var n;
  const t = e;
  return !!((n = t == null ? void 0 : t.closest) != null && n.call(t, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Ig({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = N(null), [s, i] = N({ back: [], forward: [] }), l = A(s);
  l.current = s;
  const c = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = _(() => {
    const { shellEl: h, primaryPane: g } = u.current;
    return Qt(h, g);
  }, []);
  D(() => {
    if (!e) return;
    const h = (b) => {
      var S, k;
      return (k = (S = b.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${pi}`);
    }, g = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, p = (b) => {
      var M;
      const S = h(b);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(yr) || "");
      if (!k) return;
      const P = ((M = S.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      g(), c.current = window.setTimeout(() => {
        const I = S.getBoundingClientRect();
        a({ target: k, pane: P, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, kg);
    }, y = (b) => {
      const S = h(b);
      !S || S.contains(b.relatedTarget) || (g(), a(null));
    }, w = (b) => {
      var I, C;
      const S = h(b);
      if (!S || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(yr) || "");
      if (!k) return;
      b.preventDefault(), b.stopPropagation(), g(), a(null);
      const P = ((C = S.closest("[data-reader-pane]")) == null ? void 0 : C.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((O) => Tg(O, M)), u.current.follow(k, P);
    }, v = () => {
      g(), a(null);
    };
    return e.addEventListener("pointerover", p), e.addEventListener("pointerout", y), e.addEventListener("click", w, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      g(), e.removeEventListener("pointerover", p), e.removeEventListener("pointerout", y), e.removeEventListener("click", w, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = _((h) => {
    const g = d();
    if (!g) return !1;
    const p = Eg(l.current, g, h);
    if (!p) return !1;
    const { shellEl: y, primaryPane: w } = u.current;
    return Ot(y, p.to, "auto", w) ? (i(p.history), !0) : !1;
  }, [d]);
  return D(() => {
    const h = (g) => {
      if (!g.altKey || g.metaKey || g.ctrlKey || g.shiftKey || g.defaultPrevented || g.key !== "ArrowLeft" && g.key !== "ArrowRight" || Pg(g.target)) return;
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
const Rg = [
  { keys: "Alt+←", desc: "点了引用跳过去以后，回到原处" },
  { keys: "Alt+→", desc: "再跳回去" }
];
function Mg() {
  const e = Et(), t = U(() => lg(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((s, i) => n(s.itemId, i), [n]), o = Ig({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = U(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => dg(s, t) : void 0,
    shortcuts: Rg
  }), [t]);
  return Bt(a), /* @__PURE__ */ x(be, { children: [
    o.preview ? /* @__PURE__ */ m(Sg, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ x(X, { className: "reader-xref-back", title: "回到跳之前读到的地方（Alt+←）", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(Cl, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const xg = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Mg }, ya = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), yi = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Ng = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Ag(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Qn([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Ue(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Ag(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function Ve(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function ba(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function _g(e) {
  return e.role === "reviewer" ? `审校${Qn(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Qn(e.range)}` : `翻译${Qn(e.range)}`;
}
function Lg(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.kind) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${yi[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Ue(c, r, u.map((d) => d.id), (d) => Ve(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Ue(l, r, [c], (d) => Ve(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Ue({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: _g(c) }, r, o, (h) => Ve(
        h,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Ue(a, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Ue(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => Ve(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Ue(a, r, t.ok_ids, (f) => Ve(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Ue(u, r, d, (f) => Ve(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Ue(a, r, o, (u) => Ve(u, n, `${Ng[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Ue(a, r, o.slice(0, 1), (c) => Ve(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? ba(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Ue(a, r, o.slice(0, 1), (c) => Ve(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? ba(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Ue(a, r, o.slice(0, 1), (c) => Ve(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function $g(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Cg(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Dg = yi, Og = 1800;
function zg() {
  let e = ya, t = [];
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
      s && t.push(a), e = Lg(e, a), o();
    },
    finish() {
      e = $g(e), o();
    },
    reset(a = !0) {
      e = ya, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Fg(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), Og) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function bi(e, t) {
  return Tt(e.subscribe, () => e.get().pages[t]);
}
function Bg(e) {
  return Tt(e.subscribe, e.get);
}
function Hg({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = U(() => zg(), [r]), a = Tt(o.subscribe, () => o.get().started), [s, i] = N(!0), [l, c] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = A(null), [h, g] = N("");
  D(() => {
    n && g(r);
  }, [n, r]);
  const p = h === r;
  D(() => {
    if (!e || !t || !p) return;
    const w = new AbortController();
    return e.stream(t, { signal: w.signal, onEvent: (v) => o.push(v) }).then(() => {
      w.signal.aborted || o.finish();
    }, () => {
    }), () => w.abort();
  }, [e, t, p, o]), D(() => {
    if (!a || !t) return;
    const w = gs();
    if (!w) return;
    const v = new AbortController();
    return w.fetchLayout(t, { signal: v.signal }).then(
      (b) => c(new Map(b.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => v.abort();
  }, [a, t]), D(() => () => {
    var w;
    return (w = f.current) == null ? void 0 : w.call(f);
  }, [o]);
  const y = _((w) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = Fg(o, w, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: y };
}
const jg = 58;
function Ug(e) {
  const [t, n] = N(null);
  return _e(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + jg, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Wg({ trace: e, shellEl: t, total: n }) {
  const r = Bg(e.store), o = Ug(t), [a, s] = N(0);
  if (D(() => {
    r.counts.terms && s((h) => h + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const h of Object.values(r.pages))
    for (const g of Object.values(h.items)) (g.status === "done" || g.status === "skipped" || g.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return hs(
    /* @__PURE__ */ x(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ x("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ m("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ m("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ m("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ x("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
            ] }, `terms-${a}`),
            /* @__PURE__ */ x("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ x("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ x("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ x(be, { children: [
              /* @__PURE__ */ x(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(Dl, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ m(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(X, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(Ye, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Kg = 45, qg = 0.9;
function Vg() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Jg(e, t = !0) {
  const n = [...e], r = !t || Vg() || typeof requestAnimationFrame != "function", [o, a] = N(r ? n.length : 0), s = A(e), i = A(o);
  return D(() => {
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
      const g = l - i.current, p = Math.max(Kg, g / qg);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(p * h))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : a(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const va = {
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
function Gg(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Xg({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Jg(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ x("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ m("del", { children: n.before }),
      /* @__PURE__ */ m("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ m("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ x("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ m("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function Yg({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ x("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ x("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(X, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(Ye, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ x("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, a)) })
  ] });
}
function Zg({ store: e, pageIdx: t }) {
  const n = bi(e, t);
  if (!n) return null;
  const { done: r, active: o } = Cg(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${Dg[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ x("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Qg({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ x("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Gg(t) ? /* @__PURE__ */ m(Xg, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ m(X, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${va.skipped} · ${t.note}` : va[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m(Yg, { item: t, onClose: () => o(null) }) : null
  ] });
}
function ey({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = bi(e, o), [s, i] = N(null), l = A(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ x("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(Qg, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(Zg, { store: e, pageIdx: o })
  ] });
}
function ty() {
  const e = Et(), t = U(() => {
    try {
      return Ze().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Hg({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = U(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = U(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Ol,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: h }) => f === "source" && h ? /* @__PURE__ */ m(ey, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Bt(c), o && a ? /* @__PURE__ */ m(Wg, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const ny = { id: "translation-trace", title: "翻译过程", Component: ty }, Kr = [Yp, tg, xp, xg, wp, ny, Dp];
function qr(e = Kr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function ry(e) {
  const t = We(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ m(be, { children: (e.tabs ?? qr()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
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
function oy(e) {
  const t = We(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = qr().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => a(l)
  }));
  return n ? /* @__PURE__ */ x("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: h, onClick: g }) => /* @__PURE__ */ x(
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
        children: /* @__PURE__ */ m(Ye, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function ay(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function sy(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function iy(e) {
  return e / 100 * window.innerHeight;
}
function ly(e) {
  return e / 100 * window.innerWidth;
}
function cy(e) {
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
  const [o, a] = cy(n);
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
      r = sy(t, o);
      break;
    }
    case "em": {
      r = ay(t, o);
      break;
    }
    case "vh": {
      r = iy(o);
      break;
    }
    case "vw": {
      r = ly(o);
      break;
    }
  }
  return r;
}
function $e(e) {
  return parseFloat(e.toFixed(3));
}
function zt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function vr(e) {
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
      s = $e(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = Zt({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = $e(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = Zt({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = $e(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = Zt({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      c = $e(u / n * 100);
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
function ge(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function wr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? uy : dy
  );
}
function uy(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function dy(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function vi(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function wi(e, t) {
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
function fy({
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
    const { x: i, y: l } = wi(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return ge(o, "No rect found"), o;
}
let kn;
function my() {
  return kn === void 0 && (typeof matchMedia == "function" ? kn = !!matchMedia("(pointer:coarse)").matches : kn = !1), kn;
}
function Si(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = wr(
    n,
    Array.from(t.children).filter(vi).map((g) => ({ element: g }))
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
          (w) => w.element === p
        );
        if (y) {
          if (f) {
            const w = f.element.getBoundingClientRect(), v = p.getBoundingClientRect();
            let b;
            if (l) {
              const S = n === "horizontal" ? new DOMRect(
                w.right,
                w.top,
                0,
                w.height
              ) : new DOMRect(
                w.left,
                w.bottom,
                w.width,
                0
              ), k = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (h.length) {
                case 0: {
                  b = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const P = h[0], M = fy({
                    orientation: n,
                    rects: [w, v],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  b = [
                    P,
                    M === w ? k : S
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
                  w.right,
                  v.top,
                  v.left - w.right,
                  v.height
                ) : new DOMRect(
                  v.left,
                  w.bottom,
                  v.width,
                  v.top - w.bottom
                )
              ];
            for (const S of b) {
              let k = "width" in S ? S : S.element.getBoundingClientRect();
              const P = my() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < P) {
                const I = P - k.width;
                k = new DOMRect(
                  k.x - I / 2,
                  k.y,
                  k.width + I,
                  k.height
                );
              }
              if (k.height < P) {
                const I = P - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - I / 2,
                  k.width,
                  k.height + I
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
          (w) => w.element === p
        );
        y ? h.push(y) : (f = void 0, h = []);
      } else
        l = !0;
  }
  return s;
}
var ut;
class ki {
  constructor() {
    po(this, ut, {});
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
    go(this, ut, {});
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
const Vr = new ki();
function wt() {
  return Lt;
}
function hy(e) {
  return Vr.addListener("change", e);
}
function py(e) {
  const t = Lt, n = { ...Lt };
  n.cursorFlags = e, Lt = n, Vr.emit("change", {
    prev: t,
    next: n
  });
}
function $t(e) {
  const t = Lt;
  Lt = e, Vr.emit("change", {
    prev: t,
    next: e
  });
}
const gy = (e) => e, er = () => {
}, Ti = 1, Ei = 2, Pi = 4, Ii = 8, wa = 3, Sa = 12;
let Tn;
function ka() {
  return Tn === void 0 && (Tn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Tn = !0)), Tn;
}
function yy({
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
        if (e && ka()) {
          const a = (e & Ti) !== 0, s = (e & Ei) !== 0, i = (e & Pi) !== 0, l = (e & Ii) !== 0;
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
    return ka() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ta = /* @__PURE__ */ new WeakMap();
function Jr(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ta.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = wt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = yy({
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
  Ta.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let Ge = /* @__PURE__ */ new Map();
const Ri = new ki();
function by(e) {
  Ge = new Map(Ge), Ge.delete(e);
}
function Ea(e, t) {
  for (const [n] of Ge)
    if (n.id === e)
      return n;
}
function ft(e, t) {
  for (const [n, r] of Ge)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Pt() {
  return Ge;
}
function Gr(e, t) {
  return Ri.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function it(e, t, n) {
  const r = Ge.get(e);
  Ge = new Map(Ge), Ge.set(e, t), Ri.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Mi(e) {
  const t = wt();
  let n = !1;
  switch (t.state) {
    case "active":
      $t({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Jr(e), n = !0, t.hitRegions.forEach((r) => {
        const o = ft(r.group.id, !0);
        it(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Pa(e) {
  e.defaultPrevented || Mi(e.currentTarget);
}
function vy(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = wi(n, a.rect);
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
function wy(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Sy(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Ma(e),
    b: Ma(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  ge(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ra(Ia(n.a)),
    b: Ra(Ia(n.b))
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
const ky = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Ty(e) {
  const t = getComputedStyle(xi(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Ey(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Ty(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || ky.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ia(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (ge(n, "Missing node"), Ey(n)) return n;
  }
  return null;
}
function Ra(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Ma(e) {
  const t = [];
  for (; e; )
    t.push(e), e = xi(e);
  return t;
}
function xi(e) {
  const { parentNode: t } = e;
  return wy(t) ? t.host : t;
}
function Py(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Iy({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!vi(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Sy(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Py(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Xr(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Si(o), s = vy(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Iy({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function Ry(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ae(e, t, n = 0) {
  return Math.abs($e(e) - $e(t)) <= n;
}
function Je(e, t) {
  return Ae(e, t) ? 0 : e > t ? 1 : -1;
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
  if (Je(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      Je(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = $e(r), r;
}
function sn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (Ae(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  ge(u != null, "Invalid first pivot index"), ge(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const p = e < 0 ? d : u, y = n[p];
        ge(
          y,
          `Panel constraints not found for index ${p}`
        );
        const {
          collapsedSize: w = 0,
          collapsible: v,
          minSize: b = 0
        } = y;
        if (v) {
          const S = i[p];
          if (ge(
            S != null,
            `Previous layout not found for panel index ${p}`
          ), Ae(S, w)) {
            const k = b - S;
            Je(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const p = e < 0 ? u : d, y = n[p];
        ge(
          y,
          `No panel constraints found for index ${p}`
        );
        const {
          collapsedSize: w = 0,
          collapsible: v,
          minSize: b = 0
        } = y;
        if (v) {
          const S = i[p];
          if (ge(
            S != null,
            `Previous layout not found for panel index ${p}`
          ), Ae(S, b)) {
            const k = S - w;
            Je(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const p = e < 0 ? d : u, y = n[p];
      ge(
        y,
        `Panel constraints not found for index ${p}`
      );
      const w = i[p], { collapsible: v, collapsedSize: b, minSize: S } = y;
      if (v && Je(w, S) < 0)
        if (e > 0) {
          const k = S - b, P = k / 2, M = w + e;
          Je(M, S) < 0 && (e = Je(e, P) <= 0 ? 0 : k);
        } else {
          const k = S - b, P = 100 - k / 2, M = w - e;
          Je(M, S) < 0 && (e = Je(100 + e, P) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const p = e < 0 ? 1 : -1;
    let y = e < 0 ? d : u, w = 0;
    for (; ; ) {
      const b = i[y];
      ge(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const S = At({
        overrideDisabledPanels: s,
        panelConstraints: n[y],
        prevSize: b,
        size: 100
      }) - b;
      if (w += S, y += p, y < 0 || y >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(w));
    e = e < 0 ? 0 - v : v;
  }
  {
    let p = e < 0 ? u : d;
    for (; p >= 0 && p < n.length; ) {
      const y = Math.abs(e) - Math.abs(f), w = i[p];
      ge(
        w != null,
        `Previous layout not found for panel index ${p}`
      );
      const v = w - y, b = At({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: w,
        size: v
      });
      if (!Ae(w, b) && (f += w - b, c[p] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? p-- : p++;
    }
  }
  if (Ry(l, c))
    return o;
  {
    const p = e < 0 ? d : u, y = i[p];
    ge(
      y != null,
      `Previous layout not found for panel index ${p}`
    );
    const w = y + f, v = At({
      overrideDisabledPanels: s,
      panelConstraints: n[p],
      prevSize: y,
      size: w
    });
    if (c[p] = v, !Ae(v, w)) {
      let b = w - v, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = c[S];
        ge(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const P = k + b, M = At({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: P
        });
        if (Ae(k, M) || (b -= M - k, c[S] = M), Ae(b, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const h = Object.values(c).reduce(
    (p, y) => y + p,
    0
  );
  if (!Ae(h, 100, 0.1))
    return o;
  const g = Object.keys(o);
  return c.reduce((p, y, w) => (p[g[w]] = y, p), {});
}
function St(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || Je(e[n], t[n]) !== 0)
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
  if (!Ae(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ge(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    ge(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    ge(c != null, `No layout data found for index ${i}`);
    const u = At({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!Ae(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ge(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = At({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, Ae(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function Ni({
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
    if (p && l < f && (g || c.slice(0, h).every((y, w) => {
      const v = d[w];
      return (v == null ? void 0 : v.collapsible) && Ae(v.collapsedSize, u[v.panelId]);
    }))) {
      const y = c.slice(0, h).reduce((w, v) => w + u[v.id], 0);
      return {
        ...u,
        [t]: $e(100 - y)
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
    }), w = kt({
      layout: y,
      panelConstraints: d
    });
    St(g, w) || it(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: h,
      layout: w,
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
      return l && Ae(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = zt({ group: c }), f = Zt({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), h = $e(f / d * 100);
      i(h);
    }
  };
}
function xa(e) {
  if (e.defaultPrevented)
    return;
  const t = Pt();
  Xr(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Ni({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function En(e) {
  const t = Pt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Ai({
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
function pt(e, t) {
  const n = En(e), r = ft(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  ge(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ge(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Ai({ groupId: n.id }).getLayout(), l = sn({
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
function Na(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = En(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && pt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && pt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && pt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && pt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), pt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = En(t), o = ft(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        ge(l, "Matching separator not found");
        const c = i.get(l);
        ge(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (ge(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], h = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          pt(t, h - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = En(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        ge(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), pt(t, -100);
        break;
      }
    }
}
function Aa(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Pt(), n = Xr(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), $t({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function _i({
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
    const y = r.get(u), w = o.get(u);
    if (!y || !w)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: b,
      groupSize: S,
      layout: k,
      separatorToPanels: P
    } = w;
    if (b && k && P) {
      const M = sn({
        delta: p,
        initialLayout: y,
        panelConstraints: b,
        pivotIndices: c.panels.map((I) => h.indexOf(I)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (St(M, k)) {
        if (p !== 0 && !g)
          switch (f) {
            case "horizontal": {
              i |= p < 0 ? Ti : Ei;
              break;
            }
            case "vertical": {
              i |= p < 0 ? Pi : Ii;
              break;
            }
          }
      } else
        it(c.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: b,
          groupSize: S,
          layout: M,
          separatorToPanels: P
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & wa : l |= i & wa, t.movementY === 0 ? l |= s & Sa : l |= i & Sa, py(l), Jr(e);
}
function _a(e) {
  const t = Pt(), n = wt();
  switch (n.state) {
    case "active":
      _i({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function La(e) {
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
        $t({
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
      _i({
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
      const a = Xr(e, n);
      a.length === 0 ? t.state !== "inactive" && $t({
        cursorFlags: 0,
        state: "inactive"
      }) : $t({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Jr(e.currentTarget);
      break;
    }
  }
}
function $a(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (wt().state) {
      case "hover":
        $t({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Ca(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Mi(e.currentTarget) && e.preventDefault();
}
function Da(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = $e(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = $e((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function My(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = zt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: $e(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function xy(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Ny({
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
        const h = f / 100 * n, g = $e(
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
      u[d] = $e(
        f / a * c
      );
    }
  else {
    const d = $e(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function Ay(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Mt = /* @__PURE__ */ new Map();
function _y(e) {
  let t = !0;
  ge(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((g) => {
    for (const p of g) {
      const { borderBoxSize: y, target: w } = p;
      if (w === e.element) {
        if (t) {
          const v = zt({ group: e });
          if (v === 0)
            return;
          const b = ft(e.id);
          if (!b)
            return;
          const S = vr(e), k = b.defaultLayoutDeferred ? Da(S) : b.layout, P = Ny({
            group: e,
            nextGroupSize: v,
            prevGroupSize: b.groupSize,
            prevLayout: k
          }), M = kt({
            layout: P,
            panelConstraints: S
          });
          if (!b.defaultLayoutDeferred && St(b.layout, M) && xy(
            b.derivedPanelConstraints,
            S
          ) && b.groupSize === v)
            return;
          it(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: v,
            layout: M,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        My(e, w, y);
    }
  });
  a.observe(e.element), e.panels.forEach((g) => {
    ge(
      !r.has(g.id),
      `Panel ids must be unique; id "${g.id}" was used more than once`
    ), r.add(g.id), g.onResize && a.observe(g.element);
  });
  const s = zt({ group: e }), i = vr(e), l = e.panels.map(({ id: g }) => g).join(",");
  let c = e.mutableState.defaultLayout;
  c && (Ay(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Da(i), d = kt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Mt.set(
    f,
    (Mt.get(f) ?? 0) + 1
  );
  const h = /* @__PURE__ */ new Map();
  return Si(e).forEach((g) => {
    g.separator && h.set(g.separator, g.panels);
  }), it(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: h
  }), e.separators.forEach((g) => {
    ge(
      !o.has(g.id),
      `Separator ids must be unique; id "${g.id}" was used more than once`
    ), o.add(g.id), g.element.addEventListener("keydown", Na);
  }), Mt.get(f) === 1 && (f.addEventListener("contextmenu", Pa, !0), f.addEventListener("dblclick", xa, !0), f.addEventListener("pointerdown", Aa, !0), f.addEventListener("pointerleave", _a), f.addEventListener("pointermove", La), f.addEventListener("pointerout", $a), f.addEventListener("pointerup", Ca, !0)), function() {
    t = !1, Mt.set(
      f,
      Math.max(0, (Mt.get(f) ?? 0) - 1)
    ), by(e), e.separators.forEach((g) => {
      g.element.removeEventListener("keydown", Na);
    }), Mt.get(f) || (f.removeEventListener(
      "contextmenu",
      Pa,
      !0
    ), f.removeEventListener(
      "dblclick",
      xa,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Aa,
      !0
    ), f.removeEventListener("pointerleave", _a), f.removeEventListener("pointermove", La), f.removeEventListener("pointerout", $a), f.removeEventListener("pointerup", Ca, !0)), a.disconnect();
  };
}
function Ly() {
  const [e, t] = N({}), n = _(() => t({}), []);
  return [e, n];
}
function Yr(e) {
  const t = Ga();
  return `${e ?? t}`;
}
const It = typeof window < "u" ? _e : D;
function tn(e) {
  const t = A(e);
  return It(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Zr(...e) {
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
function Qr(e) {
  const t = A({ ...e });
  return It(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Li = dn(null);
function $y(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: gy
  });
  Rr(t, () => n.current, []), It(() => {
    Object.assign(
      n.current,
      Ai({ groupId: e })
    );
  });
}
function $i({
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
  }), p = tn((E) => {
    St(g.current.onLayoutChange, E) || (g.current.onLayoutChange = E, l == null || l(E));
  }), y = tn(
    (E, T) => {
      St(g.current.onLayoutChanged, E) || (g.current.onLayoutChanged = E, c == null || c(E, { isUserInteraction: T }));
    }
  ), w = Yr(i), v = A(null), [b, S] = Ly(), k = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = Zr(v, a);
  $y(w, s);
  const M = tn(
    (E, T) => {
      const R = wt(), $ = Ea(E), B = ft(E);
      if (B) {
        let q = !1;
        switch (R.state) {
          case "active": {
            q = R.hitRegions.some(
              (K) => K.group === $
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
  ), I = Qr({
    defaultLayout: n,
    disableCursor: r
  }), C = U(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: M,
      id: w,
      orientation: u,
      registerPanel: (E) => {
        const T = k.current;
        return T.panels = wr(u, [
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
        return T.separators = wr(u, [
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
        const $ = Ea(w), B = ft(w);
        $ && B && it($, {
          ...B,
          derivedPanelConstraints: vr($)
        });
      },
      updateSeparatorProps: (E, {
        disabled: T,
        disableDoubleClick: R
      }) => {
        const $ = k.current.separators.find(
          (B) => B.id === E
        );
        $ && ($.disabled = T, $.disableDoubleClick = R);
      }
    }),
    [M, w, S, u, I]
  ), O = A(null);
  return It(() => {
    const E = v.current;
    if (E === null)
      return;
    const T = k.current;
    let R;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === T.panels.length) {
      R = {};
      for (const se of T.panels) {
        const de = I.defaultLayout[se.id];
        de !== void 0 && (R[se.id] = de);
      }
    }
    const $ = {
      disabled: !!o,
      element: E,
      id: w,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    O.current = $;
    const B = _y($), { defaultLayoutDeferred: q, derivedPanelConstraints: K, layout: te } = ft($.id, !0);
    !q && K.length > 0 && (p(te), y(te, !1));
    const ne = Gr(w, (se) => {
      const { defaultLayoutDeferred: de, derivedPanelConstraints: re, layout: ye } = se.next;
      if (de || re.length === 0)
        return;
      const fe = $.panels.map(({ id: pe }) => pe).join(",");
      $.mutableState.layouts[fe] = ye, re.forEach((pe) => {
        if (pe.collapsible) {
          const { layout: xe } = se.prev ?? {};
          if (xe) {
            const ce = Ae(
              pe.collapsedSize,
              ye[pe.panelId]
            ), F = Ae(
              pe.collapsedSize,
              xe[pe.panelId]
            );
            ce && !F && ($.mutableState.expandedPanelSizes[pe.panelId] = xe[pe.panelId]);
          }
        }
      });
      const ue = wt().state !== "active";
      p(ye), ue && y(ye, se.isUserInteraction);
    });
    return () => {
      O.current = null, B(), ne();
    };
  }, [
    o,
    w,
    y,
    p,
    u,
    b,
    I
  ]), D(() => {
    const E = O.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m(Li.Provider, { value: C, children: /* @__PURE__ */ m(
    "div",
    {
      ...h,
      className: t,
      "data-group": !0,
      "data-testid": w,
      id: w,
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
$i.displayName = "Group";
function eo() {
  const e = yt(Li);
  return ge(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Cy(e, t) {
  const { id: n } = eo(), r = A({
    collapse: er,
    expand: er,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: er
  });
  Rr(t, () => r.current, []), It(() => {
    Object.assign(
      r.current,
      Ni({ groupId: n, panelId: e })
    );
  });
}
function Sr({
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
  const p = !!l, y = Yr(l), w = Qr({
    disabled: a
  }), v = A(null), b = Zr(v, s), {
    getPanelStyles: S,
    id: k,
    orientation: P,
    registerPanel: M,
    updatePanelProps: I
  } = eo(), C = d !== null, O = tn(
    ($, B, q) => {
      d == null || d($, l, q);
    }
  );
  It(() => {
    const $ = v.current;
    if ($ !== null) {
      const B = {
        element: $,
        id: y,
        idIsStable: p,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: C ? O : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: w.disabled,
          maxSize: c,
          minSize: u
        }
      };
      return M(B);
    }
  }, [
    i,
    n,
    r,
    o,
    C,
    y,
    p,
    c,
    u,
    O,
    M,
    w
  ]), D(() => {
    I(y, { disabled: a });
  }, [a, y, I]), Cy(y, f);
  const E = () => {
    const $ = S(k, y);
    if ($)
      return JSON.stringify($);
  }, T = Tt(
    ($) => Gr(k, $),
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
      ...g,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": y,
      id: y,
      ref: b,
      style: {
        ...Dy,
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
Sr.displayName = "Panel";
const Dy = {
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
function Oy({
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
function Ci({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = Yr(a), c = Qr({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, h] = N("inactive"), [g, p] = N(!1), y = A(null), w = Zr(y, o), {
    disableCursor: v,
    id: b,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: P
  } = eo(), M = S === "horizontal" ? "vertical" : "horizontal";
  It(() => {
    const O = y.current;
    if (O !== null) {
      const E = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: O,
        id: l
      }, T = k(E), R = hy(
        (B) => {
          h(
            B.next.state !== "inactive" && B.next.hitRegions.some(
              (q) => q.separator === E
            ) ? B.next.state : "inactive"
          );
        }
      ), $ = Gr(
        b,
        (B) => {
          const { derivedPanelConstraints: q, layout: K, separatorToPanels: te } = B.next, ne = te.get(E);
          if (ne) {
            const se = ne[0], de = ne.indexOf(se);
            d(
              Oy({
                layout: K,
                panelConstraints: q,
                panelId: se.id,
                panelIndex: de
              })
            );
          }
        }
      );
      return () => {
        R(), $(), T();
      };
    }
  }, [b, l, k, c]), D(() => {
    P(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, P]);
  let I;
  n && !v && (I = "not-allowed");
  let C;
  if (n)
    C = "disabled";
  else
    switch (f) {
      case "active": {
        C = "active";
        break;
      }
      default:
        g ? C = "focus" : C = f;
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
      "data-separator": C,
      "data-testid": l,
      id: l,
      onBlur: () => p(!1),
      onFocus: () => p(!0),
      ref: w,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: I,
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
Ci.displayName = "Separator";
const to = 30, no = 65, ln = 50, zy = 100 - no, Fy = 100 - to;
function By(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(no, Math.max(to, t)) : ln;
}
function ro(e) {
  return 100 - e;
}
function xt(e) {
  return `${e}%`;
}
const oo = "reader-document", cn = "reader-assistant", Di = "retainpdf.reader.ai-split-layout.v1", Hy = {
  [oo]: ro(ln),
  [cn]: ln
};
function ao(e) {
  const t = By(e == null ? void 0 : e[cn]);
  return {
    [oo]: ro(t),
    [cn]: t
  };
}
function jy() {
  try {
    const e = JSON.parse(localStorage.getItem(Di) || "null");
    return ao(e);
  } catch {
    return Hy;
  }
}
function Uy(e) {
  try {
    localStorage.setItem(Di, JSON.stringify(ao(e)));
  } catch {
  }
}
function tr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ao(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[cn]}vw`
  );
}
function Wy() {
  const e = A(null), [t] = N(jy);
  _e(() => {
    const o = e.current;
    return tr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    tr(e.current, o);
  }, []), r = _((o, a) => {
    tr(e.current, o), a.isUserInteraction && Uy(o);
  }, []);
  return /* @__PURE__ */ x(
    $i,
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
          Sr,
          {
            id: oo,
            defaultSize: xt(ro(ln)),
            minSize: xt(zy),
            maxSize: xt(Fy)
          }
        ),
        /* @__PURE__ */ m(
          Ci,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
          Sr,
          {
            id: cn,
            defaultSize: xt(ln),
            minSize: xt(to),
            maxSize: xt(no)
          }
        )
      ]
    }
  );
}
function Ky({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = N(!1);
  if (D(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ x("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ x("span", { className: "reader-error-notice-text", children: [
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
function qy({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ m(Ky, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ x(be, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ x("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ m(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ x("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ m("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ m(X, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function Vy(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Jy() {
  const [e, t] = N(!1), n = Ga(), r = A(null), o = li(), a = U(() => [...Td, ...hh(o)], [o]);
  return D(() => {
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
  }, [e]), D(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Vy(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ x("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ m(zl, { ...Me, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ x(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ x("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ m("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ x("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ m("h3", { children: s.title }),
            /* @__PURE__ */ m("ul", { children: s.items.map((i) => /* @__PURE__ */ x("li", { children: [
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
const Gy = ["source", "sideBySide", "translated"], Xy = { source: "", translated: "", sideBySide: "" };
function Yy(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Rn(e.sourceUrl), n = Rn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Zl({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Zy(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = U(
    () => e ? Yy(e) : Xy,
    [e]
  ), o = U(
    () => Gy.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = _(async (s) => {
    if (!e) return;
    const i = Rn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? Yl(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Ql(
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
        ec(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Qy = {
  source: es,
  sideBySide: ts,
  translated: ns
}, eb = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function tb(e) {
  const t = We(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Zy(n), i = A(null);
  return D(() => {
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
  }, []), /* @__PURE__ */ x("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ x("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ m(Fl, { ...Me, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = ol[l], u = Rn(r[l]), d = a.has(l), f = !!u && !d, h = f ? "" : al(l, r), g = Qy[l];
      return /* @__PURE__ */ x(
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
            /* @__PURE__ */ m(g, { ...Me, "aria-hidden": !0 }),
            /* @__PURE__ */ x("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ x("span", { className: "reader-download-action-label", children: [
                eb[l],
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
const nb = "retainpdf:reader:bookmarks:v1:", rb = 200;
function so() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Oi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${nb}${t}` : "";
}
function ob(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function nn(e, t = so()) {
  const n = Oi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = ob(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const kr = /* @__PURE__ */ new Set();
function ab(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return kr.add(n), () => {
    kr.delete(n);
  };
}
function Tr(e, t, n) {
  const r = Oi(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, rb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...kr]) a(e);
  return o;
}
function sb(e, t, n = "", { storage: r = so(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = nn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Tr(e, a.filter((i) => i.page !== s), r) : Tr(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function ib(e, t, n = so()) {
  return Tr(e, nn(e, n).filter((r) => r.page !== t), n);
}
function lb(e, t) {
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
function zi(e, t) {
  const [n, r] = N(() => nn(e));
  D(() => (r(nn(e)), ab(e, () => r(nn(e)))), [e]);
  const o = _((s) => {
    r(sb(e, s, lb(t, s)));
  }, [e, t]), a = _((s) => r(ib(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
const cb = "retainpdf:reader:favorites:v1:", ub = 500, io = 2e3;
function lo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Fi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${cb}${t}` : "";
}
function db(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, io), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Ct(e, t = lo()) {
  const n = Fi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = db(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Er = /* @__PURE__ */ new Set();
function fb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Er.add(n), () => {
    Er.delete(n);
  };
}
function Bi(e, t, n) {
  const r = Fi(e), o = t.slice(0, ub);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Er]) a(e);
  return o;
}
function co(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, io);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Hi(e, t, { storage: n = lo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = hb } = {}) {
  const a = Ct(e, n), s = `${t.text || ""}`.trim().slice(0, io), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || co(a, s, i) ? a : Bi(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function mb(e, t, n = lo()) {
  return Bi(e, Ct(e, n).filter((r) => r.id !== t), n);
}
function hb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function ji(e) {
  const [t, n] = N(() => Ct(e));
  D(() => (n(Ct(e)), fb(e, () => n(Ct(e)))), [e]);
  const r = _(
    (a) => n(Hi(e, a)),
    [e]
  ), o = _((a) => n(mb(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function pb({ filled: e }) {
  return /* @__PURE__ */ m(Bl, { ...Me, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function gb({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = zi(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ x("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
        "aria-pressed": i,
        "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
        title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
        onClick: () => a(s),
        children: /* @__PURE__ */ m(pb, { filled: i })
      }
    ),
    /* @__PURE__ */ m(yb, { scope: e })
  ] });
}
function yb({ scope: e }) {
  var l;
  const [t, n] = N(!1), r = A(null), { favorites: o, remove: a } = ji(e), s = (l = We()) == null ? void 0 : l.goToPage;
  D(() => {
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
  return /* @__PURE__ */ x("span", { className: "reader-favorites", ref: r, children: [
    /* @__PURE__ */ m(
      X,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ m(cs, { ...Me, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ x("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ x("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ m("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ m("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ x("li", { children: [
        /* @__PURE__ */ x(
          X,
          {
            className: "reader-favorites-jump",
            title: `翻到第 ${c.page} 页`,
            onClick: () => {
              s == null || s(c.page, c.pane), n(!1);
            },
            children: [
              /* @__PURE__ */ m("span", { className: "reader-favorites-text", children: c.text }),
              /* @__PURE__ */ x("span", { className: "reader-favorites-page", children: [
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
            children: /* @__PURE__ */ m(Ye, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ m("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function bb(e) {
  const t = We(), n = Ur(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? mn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = ru(a), d = a > xs + 1e-3, f = a < $n - 1e-3, h = Nt(r, _t()), g = h >= $n ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [p, y] = N(!1), [w, v] = N(`${i}`);
  D(() => {
    p || v(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, p]);
  const b = () => {
    if (y(!1), !c || l <= 0)
      return;
    const S = Number(`${w}`.trim());
    c(Cn(S, l));
  };
  return /* @__PURE__ */ x("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ x("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        gb,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: l,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ x("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "页码", children: p ? /* @__PURE__ */ x(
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
                value: w,
                autoFocus: !0,
                onChange: (S) => v(S.target.value.replace(/[^\d]/g, "")),
                onBlur: b,
                onKeyDown: (S) => {
                  S.key === "Escape" && (S.preventDefault(), y(!1), v(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ x("span", { className: "reader-react-hud-page-suffix", children: [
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
            !c || l <= 0 || (v(`${i}`), y(!0));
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
          children: /* @__PURE__ */ m(Hl, { ...Me, "aria-hidden": !0 })
        }
      ) }) : null,
      /* @__PURE__ */ x("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(on(a, -1)),
            children: /* @__PURE__ */ m(is, { ...Me, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ x(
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
            children: /* @__PURE__ */ m(ls, { ...Me, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ x("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ m(Jy, {}) })
    ] })
  ] });
}
function Oa(e) {
  var t, n;
  return $s(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function vb(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Oa(Xe(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Oa(Xe(e))
    });
  }, [e]), D(() => {
    t.scope === e && On(t.scope, {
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
const Pr = "download-toast";
function wb({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ x("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ x("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ m("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ m("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ m("div", { className: "download-toast-track", children: /* @__PURE__ */ m("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ m("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function Sb(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    rr.dismiss(Pr);
    return;
  }
  rr.custom(
    () => /* @__PURE__ */ m(wb, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Pr, duration: 1 / 0 }
  );
}
function kb() {
  const e = _((t) => {
    t && (t.setState = Sb, t.hide = () => rr.dismiss(Pr));
  }, []);
  return /* @__PURE__ */ x(be, { children: [
    /* @__PURE__ */ m(gl, { position: "bottom-right" }),
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const za = { itemId: null, origin: null };
function Tb() {
  let e = za;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? za : { itemId: n, origin: r };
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
const Fa = ["ask"];
function Eb(e) {
  const t = (n) => {
    const r = Fa.indexOf(n.id);
    return r < 0 ? Fa.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Ir({
  place: e,
  active: t = null,
  extensions: n = Kr
}) {
  const r = e === "side" ? Eb(n) : n, [o, a] = N(null), s = li(), i = (f) => {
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
  D(() => {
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
    const h = i(f.id), g = e === "side" ? qr([f]) : [];
    return !h.length && !g.length ? null : /* @__PURE__ */ x(Dn, { children: [
      h.map((p) => {
        const y = `${f.id}:${p.key}`, w = p.Icon;
        return /* @__PURE__ */ x("span", { className: "reader-bar-tool-group", "data-has-dropdown": p.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            X,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": p.label,
              title: p.title || p.label,
              "aria-pressed": !!p.pressed || o === `${y}:popup`,
              "aria-expanded": p.popup ? o === `${y}:popup` : void 0,
              "data-bar-tool": p.key,
              onClick: () => {
                var v;
                if (p.popup) {
                  a((b) => b === `${y}:popup` ? null : `${y}:popup`);
                  return;
                }
                (v = p.onClick) == null || v.call(p), l();
              },
              children: e === "compare" ? /* @__PURE__ */ m(xn, { ...Do, "aria-hidden": !0 }) : p.mark ?? /* @__PURE__ */ m(w, { ...Me, "aria-hidden": !0 })
            }
          ),
          p.dropdown ? /* @__PURE__ */ m(
            X,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${p.label}：选项`,
              title: `${p.label}的选项`,
              "aria-expanded": o === `${y}:dropdown`,
              "data-bar-tool-caret": p.key,
              onClick: () => a((v) => v === `${y}:dropdown` ? null : `${y}:dropdown`),
              children: /* @__PURE__ */ m(xn, { ...Do, "aria-hidden": !0 })
            }
          ) : null
        ] }, y);
      }),
      g.length ? /* @__PURE__ */ m(ry, { active: t, tabs: g }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ x("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const Ba = { search: "搜索", bookmarks: "书签", issues: "待改" }, Pb = [];
function Ib({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ x("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ x(X, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(us, { ...Me, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Rb({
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
  const f = ((M = We()) == null ? void 0 : M.regions) ?? Pb, h = U(() => Yd(f, s), [f, s]), [g, p] = N(-1);
  D(() => p(-1), [s]);
  const y = A(null), w = A(null), v = A(n);
  v.current = n, D(() => {
    if (l) return;
    const I = (O) => {
      var T, R;
      const E = O.target;
      !E || (T = w.current) != null && T.contains(E) || (R = E.closest) != null && R.call(E, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, C = (O) => {
      O.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", I, !0), document.addEventListener("keydown", C), () => {
      document.removeEventListener("pointerdown", I, !0), document.removeEventListener("keydown", C);
    };
  }, [l]);
  const b = A(null);
  D(() => {
    var I;
    e === "search" && ((I = y.current) == null || I.focus());
  }, [e, i]), D(() => {
    var I, C, O;
    e === "search" && g >= 0 && ((O = (C = (I = b.current) == null ? void 0 : I.querySelector('[aria-current="true"]')) == null ? void 0 : C.scrollIntoView) == null || O.call(C, { block: "nearest" }));
  }, [e, g]);
  const S = (I) => {
    const C = h[I];
    C && (p(I), r(C.itemId));
  }, k = ["search", ...c ? ["bookmarks"] : [], ...u ? ["issues"] : []], P = k.includes(e) ? e : "search";
  return /* @__PURE__ */ x("aside", { ref: w, className: "reader-finder", "data-finder-tab": P, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Ba[P]}`, children: [
    /* @__PURE__ */ x("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: k.map((I) => /* @__PURE__ */ x(X, { className: "reader-finder-tab", role: "tab", "aria-selected": P === I, onClick: () => t(I), children: [
        Ba[I],
        I === "issues" && d ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: d }) : null
      ] }, I)) }),
      /* @__PURE__ */ m(X, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(Ye, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    P === "bookmarks" ? c : P === "issues" ? u : null,
    P !== "search" ? null : /* @__PURE__ */ x(be, { children: [
      /* @__PURE__ */ x("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ m(
          Nr,
          {
            ref: y,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (I) => a(I.target.value),
            onKeyDown: (I) => {
              I.key === "Enter" ? (I.preventDefault(), S(Zd(g, h.length, I.shiftKey))) : I.key === "Escape" && (I.preventDefault(), l ? I.currentTarget.blur() : n()), I.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: h.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${h.length >= 200 ? "200+ 处，只列前 200 处" : `${h.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: b, className: "reader-finder-list", children: h.map((I, C) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ x(X, { className: "reader-finder-entry is-hit", "aria-current": C === g ? "true" : void 0, onClick: () => S(C), children: [
        /* @__PURE__ */ x("span", { className: "reader-finder-entry-text", children: [
          I.snippet.slice(0, I.at),
          /* @__PURE__ */ m("mark", { children: I.snippet.slice(I.at, I.at + I.length) }),
          I.snippet.slice(I.at + I.length)
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: I.page })
      ] }) }, I.itemId)) })
    ] })
  ] });
}
function Ui(e, t = []) {
  for (const n of e)
    t.push(n), Ui(n.children, t);
  return t;
}
const Mb = 24, Jt = 28, Ha = 15;
function Wi(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function xb(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Ui(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Nb(e, t) {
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
function Ab(e, t) {
  const n = Wi(e) > Mb, r = Math.max(1, Math.ceil(e.length / Jt)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Jt) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Jt / 2)), o.length - Jt);
  return o.slice(s, s + Jt);
}
function _b(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Lb = [];
function ja({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var O, E;
  const s = ((O = We()) == null ? void 0 : O.regions) ?? Lb, i = ((E = Ur()) == null ? void 0 : E.currentPage) ?? 1, l = U(() => xb(e, Jd(s)), [e, s]), c = U(() => Nb(l, i), [l, i]), u = U(() => Ab(l, c), [l, c]), d = Wi(l), [f, h] = N(""), g = U(() => _b(l, f), [l, f]), [p, y] = N(() => /* @__PURE__ */ new Set()), w = A(null), v = A(!1), b = () => {
    c.chapterId && !p.has(c.chapterId) && y((T) => new Set(T).add(c.chapterId)), v.current = !0;
  };
  if (D(() => {
    (r || o) && b();
  }, [r, o]), _e(() => {
    var T, R, $;
    v.current && (v.current = !1, ($ = (R = (T = w.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || $.call(R, { block: "center" }));
  }), !l.length) return null;
  const S = (T) => y((R) => {
    const $ = new Set(R);
    return $.has(T) ? $.delete(T) : $.add(T), $;
  }), k = (T, R) => {
    y(($) => $.has(R) ? $ : new Set($).add(R)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, P = !!f.trim(), M = (T, R) => /* @__PURE__ */ x(
    X,
    {
      className: "reader-toc-entry",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === c.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => k(T, R),
      children: [
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ x("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), I = r ? "取消固定" : "固定在左边", C = /* @__PURE__ */ x(be, { children: [
    /* @__PURE__ */ x("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(X, { className: "reader-toc-pin", "aria-label": I, title: I, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ m(jl, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(Qa, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Ha ? /* @__PURE__ */ x("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(us, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        Nr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (T) => h(T.target.value),
          onKeyDown: (T) => {
            T.stopPropagation(), T.key === "Escape" && (f ? h("") : (T.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ m(X, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => h(""), children: /* @__PURE__ */ m(Ye, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: w, children: g.length ? g.map((T) => {
      const R = P || p.has(T.id);
      return /* @__PURE__ */ x("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ x("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ m(
            X,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${T.title}」`,
              onClick: () => S(T.id),
              children: R ? /* @__PURE__ */ m(xn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ m(ss, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          M(T, T.id)
        ] }),
        R ? T.children.map(($) => /* @__PURE__ */ m("div", { children: M($, T.id) }, $.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: C }) : /* @__PURE__ */ x(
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
        /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": d <= Ha ? "true" : void 0, children: C })
      ]
    }
  );
}
function $b({ active: e }) {
  return /* @__PURE__ */ x("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ m(Ir, { place: "side", active: e }),
    /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(tb, {})
  ] });
}
const Cb = ".textLayer", Ua = 8, Db = 34, Ob = 56;
function zb(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Pn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Qh(n);
  if (!r) return null;
  const o = ui(e);
  if (!o) return null;
  const a = r.closest(`[${Ee}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ee)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Te)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Ki(e) {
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
const qi = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Fb(e) {
  const t = Pn();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: qi ? "⌘C" : "Ctrl+C", onSelect: () => {
    Ki(t.text);
  } }];
  if (e) {
    const r = co(Ct(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        Hi(e, t);
      }
    });
  }
  return n;
}
function Bb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Hb(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function jb(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Wa(e, t) {
  const n = zb(e), r = n == null ? void 0 : n.closest(Cb), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Bb(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = Xh(Hb(l), s - i);
  if (!c) return null;
  const u = jb(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Ub(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Wa(t.startContainer, "start"), r = Wa(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Wb(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(mr);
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
  return Yh(o);
}
function Kb({ scope: e, menuItemsAt: t }) {
  const n = A(null), r = A(!1), o = A(!1), a = A(0), s = A(t);
  s.current = t;
  const [i, l] = N(null), c = A(null), u = _(() => {
    var P;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const h = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, g = Wb(h), p = f.getBoundingClientRect();
    for (; f.children.length > g.length; ) f.lastElementChild.remove();
    if (g.forEach((M, I) => {
      const C = f.children[I] ?? f.appendChild(document.createElement("div"));
      C.className = "reader-selection-band", C.style.left = `${M.left - p.left}px`, C.style.top = `${M.top - p.top}px`, C.style.width = `${M.right - M.left}px`, C.style.height = `${M.bottom - M.top}px`;
    }), !r.current) return;
    const y = Pn(h);
    if (!y || !g.length) {
      r.current = !1, l(null);
      return;
    }
    const w = g[0], v = g[g.length - 1], b = (Math.min(...g.map((M) => M.left)) + Math.max(...g.map((M) => M.right))) / 2 - p.left, S = w.top - p.top - Ua - Db, k = S >= Ob ? S : v.bottom - p.top + Ua;
    l((M) => {
      var E;
      const I = M && M.text === y.text ? M.actions : s.current({
        target: y.layer,
        clientX: (w.left + w.right) / 2,
        clientY: (w.top + w.bottom) / 2,
        page: y.page
      }).filter((T) => T.inSelectionBar), C = ((E = c.current) == null ? void 0 : E.offsetWidth) || 220, O = Math.min(Math.max(b, C / 2 + 8), p.width - C / 2 - 8);
      return M && M.text === y.text && Math.abs(M.left - O) < 0.5 && Math.abs(M.top - k) < 0.5 ? M : { left: O, top: k, text: y.text, page: y.page, pane: y.pane, actions: I };
    });
  }, []), d = _(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return D(() => {
    const f = n.current, h = f == null ? void 0 : f.parentElement, g = f == null ? void 0 : f.closest(`.${Ps}`);
    if (!f || !h) return;
    const p = () => {
      g && delete g.dataset.selectPane;
    }, y = (S) => {
      var M, I, C;
      const k = S.target;
      if (k && ((M = c.current) != null && M.contains(k))) return;
      r.current = !1, l(null);
      const P = (C = (I = k == null ? void 0 : k.closest) == null ? void 0 : I.call(k, `[${Ee}][${Te}]`)) == null ? void 0 : C.getAttribute(Te);
      o.current = !!P && S.button === 0, g && P && S.button === 0 && (g.dataset.selectPane = P);
    }, w = (S) => {
      var M;
      p();
      const k = o.current;
      if (o.current = !1, S.button !== 0 || !k) return;
      const P = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      Pn(P) && (Ub(P), r.current = !0, d());
    }, v = (S) => {
      const k = Pn();
      !k || !S.clipboardData || (S.clipboardData.setData("text/plain", k.text), S.preventDefault());
    }, b = (S) => {
      S.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return h.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", w), window.addEventListener("pointercancel", p), document.addEventListener("selectionchange", d), document.addEventListener("copy", v), document.addEventListener("keydown", b), h.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      p(), a.current && cancelAnimationFrame(a.current), h.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", w), window.removeEventListener("pointercancel", p), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", v), document.removeEventListener("keydown", b), h.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ x(be, { children: [
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ m(
      qb,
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
function qb({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = ji(t), s = !!t && !!co(o, e.text, e.page), [i, l] = N(!1);
  return D(() => {
    if (!i) return;
    const c = setTimeout(() => l(!1), 1200);
    return () => clearTimeout(c);
  }, [i]), /* @__PURE__ */ x(
    "div",
    {
      ref: r,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        /* @__PURE__ */ x(
          X,
          {
            className: "reader-selection-action",
            title: qi ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Ki(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ m(Mr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(Za, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: i ? "已复制" : "复制" })
            ]
          }
        ),
        t ? /* @__PURE__ */ x(
          X,
          {
            className: "reader-selection-action",
            "aria-pressed": s,
            title: s ? "已收藏，在左下角「收藏」（星）里" : "收藏这段，在左下角「收藏」（星）里翻回来",
            onClick: () => {
              s || a({ text: e.text, page: e.page, pane: e.pane });
            },
            children: [
              /* @__PURE__ */ m(cs, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: s ? "已收藏" : "收藏" })
            ]
          }
        ) : null,
        e.actions.map((c) => /* @__PURE__ */ x(
          X,
          {
            className: "reader-selection-action",
            title: c.hint ? `${c.label}（${c.hint}）` : c.label,
            onClick: () => {
              n(), c.onSelect();
            },
            children: [
              /* @__PURE__ */ m(as, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: c.inSelectionBar })
            ]
          },
          c.key
        ))
      ]
    }
  );
}
function Vb(e) {
  const [t, n] = N([]);
  return D(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Ze().loadIssues;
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
function Jb(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const Gb = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Xb = ["failed", "content", "layout"];
function Yb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Zb(e, t, n) {
  const r = Vb(e), [o, a] = N(-1);
  D(() => a(-1), [r]);
  const s = _((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || Yb(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: h } = i.current, g = Jb(u, d, f, c.shiftKey);
      g < 0 || (c.preventDefault(), h(g));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function Qb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ev(e) {
  var r;
  if (e.shiftKey || Qb(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Rs}`))) return null;
  const n = Number((r = t.closest(`[${Ee}]`)) == null ? void 0 : r.getAttribute(Ee)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function tv({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = A(null);
  if (D(() => {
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
  return /* @__PURE__ */ x("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ x(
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
    r.map((l) => /* @__PURE__ */ m(Dn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function nv({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ x("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const Vi = "retainpdf:reader:doc-theme:v1", Ka = "data-reader-doc";
function Ji() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function rv(e = Ji()) {
  try {
    return (e == null ? void 0 : e.getItem(Vi)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function ov(e, t = Ji()) {
  try {
    t == null || t.setItem(Vi, e);
  } catch {
  }
}
function qa(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Ka, "dark") : t.removeAttribute(Ka));
}
function av() {
  const [e, t] = N(() => rv());
  D(() => {
    qa(e);
  }, [e]), D(() => () => qa("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return ov(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function sv({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = zi(e, t);
  return a.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ x("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ x(
      X,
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
    /* @__PURE__ */ m(X, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function iv({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ x("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Xb.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ x("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ x("h4", { children: [
          Gb[o],
          /* @__PURE__ */ m("span", { children: a.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ x(X, { className: "reader-issues-item", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ m("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ x("span", { className: "reader-issues-page", children: [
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
function lv({ state: e, bookmarkScope: t, issues: n }) {
  const { finder: r, setFinder: o, findQuery: a, setFindQuery: s, findTerm: i, findFocus: l, jumpFromFinder: c, jumpToPageFromFinder: u, pinned: d } = e, f = We(), h = Ur(), g = (h == null ? void 0 : h.currentPage) ?? 1, p = n.issues.length;
  return /* @__PURE__ */ m(be, { children: r ? /* @__PURE__ */ m(
    Rb,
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
        sv,
        {
          scope: t,
          regions: f == null ? void 0 : f.regions,
          currentPage: g,
          numPages: (h == null ? void 0 : h.numPages) ?? 0,
          onJumpPage: u
        }
      ) : void 0,
      issuesPane: p ? /* @__PURE__ */ m(iv, { nav: n }) : void 0,
      issueCount: p
    }
  ) : null });
}
function cv({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ m(be, { children: n ? /* @__PURE__ */ m(
    yg,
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
function uv(e) {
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
const dv = 720;
function fv(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= dv;
}
function mv(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function hv(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = N(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = uv({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = ld({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  D(() => {
    a(!1);
  }, [e.viewStateKey]), D(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return D(() => {
    d.current !== e.viewStateKey && dd({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function pv(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = cd(e.liveTranslation), i = _(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = N(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && fd({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = U(() => r.sourcePaneToggle ? /* @__PURE__ */ m(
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
function gv() {
  const [e] = N(ih), t = yh(e), n = fh(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function yv(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function bv(e, t, {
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
  const w = _(() => y.current, []), v = U(() => ({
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
    currentPage: w,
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
  ]), { contributionStore: b, contributions: S, reserveRight: k } = t, P = U(() => lh(S), [S]), M = U(() => mh(S), [S]), I = U(() => dh(S), [S]), C = U(() => ch(S), [S]), O = uh(S);
  return { readerApi: v, contributionStore: b, contributions: S, pageLayers: P, compareVersion: M, textMarks: I, menuSections: C, pointerTakenId: O, reserveRight: k };
}
function vv() {
  try {
    return Ze().translationEdit ?? null;
  } catch {
    return null;
  }
}
const wv = "这本书正在处理（翻译或排版），处理完才能改。", Sv = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function kv({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = vv(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = tf(s), c = !t || rn(t), u = lf(n), [d, f] = N(""), [h, g] = N(null), [p, y] = N(() => /* @__PURE__ */ new Map()), [w, v] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, S] = N(() => /* @__PURE__ */ new Map()), [k, P] = N({ phase: "idle" }), M = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    g(null), M.drafts.clear(), M.generation.current = null, S(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [s]), D(() => {
    if (f(""), !i || l || !a) return;
    let B = !1;
    return a.resolveOwnerJobId(s).then((q) => {
      B || f(`${q || s}`.trim() || s);
    }).catch(() => {
      B || f(s);
    }), () => {
      B = !0;
    };
  }, [i, l, a, s]), D(() => {
    if (y(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let B = !1;
    return a.fetchRevisions(d).then((q) => {
      B || y(cf(q, u));
    }).catch(() => {
    }), () => {
      B = !0;
    };
  }, [a, d, u, c]);
  const I = k.phase === "running" && k.seenActive;
  D(() => {
    if (k.phase === "running") {
      if (!c) {
        I || P({ phase: "running", seenActive: !0 });
        return;
      }
      I && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, I, c, t]);
  const C = U(() => {
    const B = new Map(p);
    if (w.renderedAt === u)
      for (const [q, K] of w.edits) B.set(q, K);
    return B;
  }, [p, w, u]), O = _((B) => {
    const q = `${B || ""}`.trim();
    q && g({ itemId: q, page: nf(q) });
  }, []), E = _(() => g(null), []), T = _((B, q) => {
    v((K) => {
      const te = new Map(K.renderedAt === u ? K.edits : []);
      return te.set(B, q), { renderedAt: u, edits: te };
    }), S((K) => new Map(K).set(B, (K.get(B) || 0) + 1));
  }, [u]), R = _(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await a.rerender(s), P({ phase: "running", seenActive: !1 }), await o();
      } catch (B) {
        P({ phase: "failed", message: (B == null ? void 0 : B.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), $ = l ? Sv : !c || k.phase === "running" || k.phase === "submitting" ? wv : "";
  return U(() => ({
    available: i,
    blockedReason: $,
    port: a,
    ownerJobId: d,
    target: h,
    select: O,
    close: E,
    memory: M,
    pendingEdits: C,
    savedCounts: b,
    markSaved: T,
    rerender: k,
    startRerender: R
  }), [i, $, a, d, h, O, E, M, C, b, T, k, R]);
}
function Tv(e, t) {
  D(() => {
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
function Ev(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = kv({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = _((f, h) => {
    qs(l, f) && (t === "source" && i("compare"), h != null && h.trim() && c.set(f, h), s(f));
  }, [l, s, t, i, c]);
  Tv(a.available ? u : null, n);
  const d = U(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [h, g] of a.savedCounts) f.set(h, (f.get(h) || 0) + g);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const Pv = "reader-finder-input";
function Iv(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Rv(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!Iv(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(Pv) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Gi = "retainpdf.reader.sidebar.v1", Mv = ["search", "bookmarks", "issues"], xv = 900;
function Nv() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Gi)) || "{}");
    return { tab: Mv.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Av(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Gi, JSON.stringify(e));
  } catch {
  }
}
function _v() {
  const e = `(min-width: ${xv}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return D(() => {
    var a;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (a = r.addEventListener) == null || a.call(r, "change", o), () => {
      var s;
      return (s = r.removeEventListener) == null ? void 0 : s.call(r, "change", o);
    };
  }, [e]), t;
}
function Lv(e) {
  const [t] = N(Nv), [n, r] = N(null), [o, a] = N(t.tab), i = _v(), l = _((k) => {
    r(k), k && a(k);
  }, []);
  D(() => {
    Av({ tab: n || o });
  }, [n, o]);
  const c = _(() => r((k) => k ? null : o), [o]), u = _((k) => {
    r((P) => P === k ? null : k), a(k);
  }, []), [d, f] = N(""), [h, g] = N("");
  D(() => {
    const k = d.replace(/\s+/gu, " ").trim(), P = window.setTimeout(() => g(k), k ? 150 : 0);
    return () => window.clearTimeout(P);
  }, [d]);
  const [p, y] = N(0), w = _(() => {
    l("search"), y((k) => k + 1);
  }, [l]);
  Rv(w);
  const v = _(() => {
    i || r(null);
  }, [i]), b = _((k) => {
    e.jumpToAnchor({ block_id: k }), v();
  }, [e.jumpToAnchor, v]), S = _((k) => {
    e.goToPage(k), v();
  }, [e.goToPage, v]);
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
function $v(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : As(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Cv(e, t) {
  return t === null || e !== t;
}
function Dv(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Xe(e.viewStateKey), s = $v({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: _t()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      Cv(e.mode, o.current) && (o.current = null, On(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Ov = [];
function zv(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = _((y, w) => {
    r((v) => ({ ...v, [w]: { url: o.current[w], nodes: y } }));
  }, []), s = U(() => {
    const y = n.source;
    if (y && y.url === t.sourceUrl && y.nodes.length) return y.nodes;
    const w = n.translated;
    return w && w.url === t.translatedUrl && w.nodes.length ? w.nodes : Ov;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = N(0), u = _((y, w) => {
    i.current[w] = { url: o.current[w], pdf: y }, c((v) => v + 1);
  }, []), [d, f] = N(null), h = _((y) => f(y), []), g = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const p = U(() => {
    const y = (w, v) => {
      const b = i.current[w];
      return b && b.url === v ? b.pdf : null;
    };
    return { source: y("source", t.sourceUrl), translated: y("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: h, closeZoom: g, zoomDocuments: p };
}
function Fv() {
  const e = Sd(), { boot: t, panes: n, session: r } = e, o = vb(e.viewStateKey), a = o.panel, s = o.setPanel, i = a !== null, l = gv(), { reserveRight: c } = l, u = i || c > 0, d = Lv(e), { finder: f, findTerm: h } = d, g = !!f && d.pinned, [p, y] = N(!1), w = p && d.pinned, v = _(() => {
    s(null);
  }, []);
  yv(c, a, v);
  const { liveTranslationVisible: b, setLiveTranslationVisible: S, paneComposition: k, liveToggles: P, sourceViewOnly: M, visiblePdfMode: I } = hv(
    e,
    i,
    fv(e.shell.shellWidth, u || g || w)
  );
  Dv(e, M);
  const C = a || (e.mode === "compare" ? "compare" : "reading"), { docDark: O, toggleDocDark: E } = av();
  Md({
    toggleDocDark: E,
    mode: I,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: e.goToPage,
    enabled: e.showHud
  });
  const { latestLivePage: T, jumpToLatestLivePage: R, offerCompletion: $, setCompletionDismissedKey: B, sourcePaneAction: q } = pv(e, {
    liveTranslationVisible: b,
    setLiveTranslationVisible: S,
    liveToggles: P,
    sourceViewOnly: M,
    visiblePdfMode: I
  }), K = _((V) => {
    const ie = mv(V, e.liveTranslationAvailable);
    ie !== null && S(ie), e.setModeKeepingPage(V);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), te = _((V) => {
    s(V);
  }, []), [ne] = N(Tb), se = _((V) => e.jumpToAnchor({ block_id: V }), [e.jumpToAnchor]), de = Zb(e.sourceOnly ? "" : r.jobId, e.currentPage, se), [re, ye] = N(null), fe = _((V, ie) => e.jumpToAnchor({ block_id: V }, ie), [e.jumpToAnchor]), { bookmarks: ue, onPdfOutline: pe, onPdfDocument: xe, zoomItem: ce, setZoomItem: F, zoomBlock: Y, closeZoom: G, zoomDocuments: me } = zv(e), { blockEdit: oe, editBlock: ee, revisedBlocks: we } = Ev(e, I, ne), [Pe, Z] = N(null), he = _(() => Z(null), []), ve = Ep({ documentId: r.documentId, jobId: r.jobId }), [j, ae] = N(!1), le = j ? null : r.translatedLayout, Ie = e.sessionFiles.translatedUrl, Re = A(null), Le = _(() => {
    var V;
    if (!Ie) return Promise.resolve(null);
    if (((V = Re.current) == null ? void 0 : V.url) !== Ie) {
      const ie = ws(Ie).catch((tt) => (console.warn("[reader] 译文 PDF 没读到：", tt), Re.current = null, null));
      Re.current = { url: Ie, promise: ie };
    }
    return Re.current.promise;
  }, [Ie]), Ke = U(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: j,
      setUsePdf: ae,
      layout: le,
      loadPdf: Le
    }),
    [r.translatedLayout, j, le, Le]
  ), {
    readerApi: Fe,
    contributionStore: Ne,
    contributions: Ce,
    pageLayers: De,
    compareVersion: qe,
    textMarks: Qe,
    menuSections: et,
    pointerTakenId: Oe
  } = bv(e, l, {
    translationVersions: ve,
    bookmarks: ue,
    regionHover: ne,
    assistantPanel: a,
    closeAssistant: v,
    visiblePdfMode: I,
    changeWorkspace: K,
    jumpToBlockIn: fe,
    zoomDocuments: me,
    editBlock: oe.available && !oe.blockedReason ? ee : null,
    translatedPane: Ke,
    panelHost: re
  }), H = !!Oe, [Q, L] = N([]), z = U(() => ({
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
    regionHover: ne,
    jumpToBlock: se,
    revisedBlocks: we,
    onPdfOutline: pe,
    onPdfDocument: xe,
    zoomBlock: Y,
    textMarks: Qe,
    pageLayers: De,
    editBlock: oe.available ? ee : void 0,
    blockEdit: oe,
    editShowsSource: I !== "compare",
    findTerm: f === "search" ? h : "",
    compareVersion: qe,
    translatedLayout: le,
    pointerTaken: H,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: M,
    download: e.download,
    goToPage: e.goToPage,
    assistant: { select: te, close: v },
    docDark: O,
    toggleDocDark: E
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
    ne,
    se,
    we,
    pe,
    xe,
    Y,
    Qe,
    De,
    oe,
    ee,
    I,
    f,
    h,
    qe,
    le,
    H,
    e.sourceOnly,
    M,
    e.download,
    e.goToPage,
    te,
    v,
    O,
    E
  ]), J = U(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), W = [
    Ps,
    `is-workspace-${C}`,
    i ? "is-assistant-open" : "",
    f ? "is-finder-open" : "",
    g ? "is-sidebar-pinned" : "",
    w ? "is-toc-docked" : "",
    k.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ m(ph, { api: Fe, store: Ne, children: /* @__PURE__ */ m(bm, { value: z, hud: J, children: /* @__PURE__ */ x(
    "div",
    {
      className: W,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": C,
      "data-pointer-taken": Oe || void 0,
      onContextMenu: (V) => {
        const ie = ev(V);
        if (!ie) return;
        const tt = [
          ...Fb(e.viewStateKey),
          ...Qo(Ce, { target: V.target, clientX: V.clientX, clientY: V.clientY, page: ie.page })
        ];
        !tt.length && !et.length || (V.preventDefault(), L(tt), Z(ie));
      },
      children: [
        /* @__PURE__ */ x("div", { className: "reader-workspace", children: [
          w ? /* @__PURE__ */ m(ja, { bookmarks: ue, onJumpPage: e.goToPage, onJumpBlock: se, pinned: !0, docked: !0, onPinChange: y }) : null,
          /* @__PURE__ */ m(lv, { state: d, bookmarkScope: e.viewStateKey, issues: de }),
          /* @__PURE__ */ x("div", { className: "reader-stage", children: [
            /* @__PURE__ */ m(
              sh,
              {
                mode: I,
                documentReady: !!r.jobId,
                sourceViewOnly: M,
                onModeChange: K,
                compareExtra: /* @__PURE__ */ m(Ir, { place: "compare" }),
                liveTranslation: P.topBarPill ? {
                  visible: b,
                  state: e.liveTranslation,
                  onToggle: () => S((V) => !V),
                  latestPage: b ? T : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: R
                } : null,
                completion: $ ? {
                  onOpenCompare: () => {
                    B(e.viewStateKey), K("compare");
                  }
                } : null,
                start: /* @__PURE__ */ m(Cd, { onBeforeClose: r.prepareClose })
              }
            ),
            w ? null : /* @__PURE__ */ m(ja, { bookmarks: ue, onJumpPage: e.goToPage, onJumpBlock: se, pinned: p, onPinChange: y }),
            /* @__PURE__ */ m($b, { active: a }),
            /* @__PURE__ */ m(Kb, { scope: e.viewStateKey, menuItemsAt: (V) => Qo(Ce, V) }),
            /* @__PURE__ */ m(Xm, { paneComposition: k, markdownSplit: i, assistantSplit: u, liveTranslation: e.liveTranslation, sourcePaneAction: q }),
            /* @__PURE__ */ m(qy, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ m(
              bb,
              {
                mode: I,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(Ib, { open: f, onToggle: d.toggleSidebar, issueCount: de.issues.length }),
                leftSlot: /* @__PURE__ */ m(nv, { edit: oe }),
                toolsSlot: /* @__PURE__ */ m(Ir, { place: "bottom" })
              }
            )
          ] }),
          /* @__PURE__ */ x(
            "aside",
            {
              className: "reader-dock",
              hidden: !u,
              "data-dock": i ? "panel" : c ? "extension" : void 0,
              style: !i && c ? { "--reader-dock-width": `${c}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ m(oy, { active: a }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: ye })
              ]
            }
          )
        ] }),
        i ? /* @__PURE__ */ m(Wy, {}) : null,
        /* @__PURE__ */ m(
          cv,
          {
            session: r,
            zoomDocuments: me,
            translatedLayout: le,
            zoomItem: ce,
            setZoomItem: F,
            closeZoom: G,
            visiblePdfMode: I
          }
        ),
        /* @__PURE__ */ m(tv, { menu: Pe, onClose: he, actions: Q, sections: et }),
        /* @__PURE__ */ m(vh, { extensions: Kr }),
        /* @__PURE__ */ m(kb, {})
      ]
    }
  ) }) });
}
function lw() {
  return /* @__PURE__ */ m(Fv, {});
}
export {
  lw as R,
  Fv as a,
  aw as b,
  sw as c,
  Th as d,
  ci as e,
  vo as f,
  ow as g,
  nw as h,
  Fh as l,
  Hh as m,
  rw as r,
  iw as s,
  We as u
};
//# sourceMappingURL=ReaderApp-CDoZGto0.js.map

var gd = Object.defineProperty;
var os = (e) => {
  throw TypeError(e);
};
var yd = (e, t, n) => t in e ? gd(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var lt = (e, t, n) => yd(e, typeof t != "symbol" ? t + "" : t, n), as = (e, t, n) => t.has(e) || os("Cannot " + n);
var pn = (e, t, n) => (as(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ss = (e, t, n) => t.has(e) ? os("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), is = (e, t, n, r) => (as(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as h, Fragment as Ee } from "react/jsx-runtime";
import { useState as A, useEffect as D, useMemo as q, useCallback as _, useRef as P, useLayoutEffect as Re, memo as dn, createContext as qt, useContext as Et, Fragment as Rr, forwardRef as bd, useImperativeHandle as Zo, useSyncExternalStore as Wt, Component as wd, Suspense as Un, lazy as fn, useId as Qo } from "react";
import { pdfjs as _n, Page as vd, Document as kd } from "react-pdf";
import { requireAdapter as hn, getReaderAdapters as tt } from "./adapters.js";
import { resolveReaderDownloadName as Sd, resolveReaderDownloadUrls as Td, READER_PROGRESS_COPY as bt, trimString as vr, READER_DOWNLOAD_ACTIONS as Ed, disabledReason as xd } from "./runtime/state.js";
import { r as Md, b as Rd } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as yo, isFinishedJobStatus as Ln } from "@retainpdf/domain/job";
import { n as bc, d as Pd, f as jr, k as cs, b as Id, c as Nd, j as qe, p as nt, g as Ad, l as et, i as Pr, e as wc, r as _d } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Ld } from "@retainpdf/api/documents";
import { isReaderTransportError as Cd, createReaderTransportError as $d } from "./contracts.js";
import { Button as G, Textarea as jn, IconButton as $t, Input as Ir, SegmentedControl as qr } from "@retainpdf/ui";
import { BackIcon as vc, BAR_ICON as ve, EditIcon as kc, ITEM_ICON as Ie, EnlargeIcon as Od, DoneIcon as kr, CloseIcon as mt, CopyIcon as ea, UpIcon as Dd, DownIcon as Fd, HistoryIcon as Bd, LoadingIcon as zd, SourceIcon as Sc, CompareIcon as Tc, TranslatedIcon as Ec, LiveIcon as Hd, ArrowDownIcon as Ud, FinishedIcon as jd, MoreIcon as qd, StickyIcon as xc, AskIcon as ta, DeleteIcon as Nr, AnnotateIcon as qn, AttachPageIcon as Wd, CropIcon as Kd, VersionsIcon as Vd, HighlightIcon as Xd, HtmlPageIcon as Yd, UndoIcon as na, InkIcon as ls, MarkdownIcon as Gd, QuizIcon as Jd, PrevIcon as ra, NextIcon as Mc, ZoomOutIcon as Rc, ZoomInIcon as Pc, BoardIcon as Ic, PlayIcon as Zd, SMALL_ICON as oa, TraceIcon as Qd, HelpIcon as aa, DownloadIcon as ef, BookmarkedIcon as tf, BookmarkIcon as nf, CaretIcon as Nc, CARET_ICON as bo, SpreadIcon as rf, BookIcon as of, DocDarkOnIcon as af, DocDarkIcon as sf, SearchIcon as sa, PinnedIcon as cf, PinIcon as lf, CaretRightIcon as uf, OutlineIcon as df, PapersIcon as ff, RedoIcon as hf, LampIcon as mf, ClosedBookIcon as pf } from "@retainpdf/icons";
import { e as Ac, m as gf, a as _c, c as yf } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Wn, flushSync as bf } from "react-dom";
import { recordsOf as wf, buildMaterial as vf, createIndexedDbStore as kf } from "@retainpdf/quiz";
import { toast as wo, Toaster as Sf } from "sonner";
const Tf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Ef = "", xf = Object.freeze({
  progress: "retainpdf-reader-progress"
}), ia = (e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, OM = (...e) => {
  var n;
  return (((n = tt()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, DM = () => {
  var e, t;
  return ((t = (e = tt()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, wt = () => hn("defaultReaderDataPort"), us = () => hn("defaultReaderPageConfigPort"), ds = {
  get apiPrefix() {
    return wt().apiPrefix;
  },
  fetchProtected: (...e) => wt().fetchProtected(...e),
  loadMarkdownPayload: (e) => wt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => wt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => wt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => wt().loadJobPayload(e),
  loadReaderPayload: (e, t) => wt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => wt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return wt().liveTranslation;
  }
}, Lc = {
  messageTargetOrigin: () => us().messageTargetOrigin(),
  readerJobId: () => us().readerJobId()
}, Cc = () => {
  var e;
  return ((e = tt()) == null ? void 0 : e.liveTranslation) ?? null;
}, cn = () => {
  var t;
  const e = tt();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Ge = () => {
  const e = tt();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => hn("fetchDocumentByJobId")(...n),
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
}, Mf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Rf = () => {
  var e, t;
  return ((t = (e = tt()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Pf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, If = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Sd(...e);
}, Nf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Td(...e);
}, Af = (...e) => hn("downloadProtectedResource")(...e), _f = (...e) => hn("failDownloadToast")(...e), FM = (e, t) => hn("resolveMarkdownAssetUrl")(e, t), fs = "/api/v1", $c = 2 * 1024 * 1024, Lf = [500, 2e3];
function Oc(e, { onFailure: t, retryDelays: n = Lf } = {}) {
  const r = new _n.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let a = !1, s = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (a) return;
        if (u < n.length) {
          if (await new Promise((m) => setTimeout(m, n[u])), a) return;
          continue;
        }
        o.set(c, l), s || (s = !0, t == null || t(f instanceof Error ? f : new Error(String(f))));
        return;
      }
      a || r.onDataRange(c, d);
      return;
    }
  };
  return r.requestDataRange = (c, l) => void i(c, l), r.retry = () => {
    const c = [...o];
    o.clear(), s = !1;
    for (const [l, u] of c) i(l, u);
  }, r.abort = () => {
    a = !0, o.clear();
  }, r;
}
let hs = !1;
function Dc() {
  if (hs)
    return;
  const e = cn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (_n.GlobalWorkerOptions.workerSrc = e, hs = !0);
}
const Cf = 48 * 1024 * 1024;
function $f(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Of = 2, Qe = /* @__PURE__ */ new Map();
function vo(e, t) {
  Qe.delete(e), Qe.set(e, t);
}
function ms(e) {
  if (Qe.size < Of) return;
  const t = Qe.keys().next().value;
  t && Qe.delete(t);
}
async function Df(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function ca(e, t = cn().fetchProtected, n = {}) {
  var u, d, f, m, v, y, p, S, b;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Qe.has(r)) {
    const w = Qe.get(r);
    return vo(r, w), w;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (v = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || v.call(m, "abort", a);
  }
  if (!s.ok) {
    const w = new Error(`读取 PDF 失败 (${s.status})`);
    w.status = s.status;
    const g = await Df(s);
    throw g && (w.reason = g), w;
  }
  const i = Ff(r, s, t);
  if (i) {
    o.abort();
    const w = { ranged: i };
    return ms(), Qe.set(r, w), w;
  }
  (p = (y = n.signal) == null ? void 0 : y.addEventListener) == null || p.call(y, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (b = (S = n.signal) == null ? void 0 : S.removeEventListener) == null || b.call(S, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Qe.has(r) ? vo(r, l) : (ms(), Qe.set(r, l)), l;
}
function Ff(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Cf ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Bf = { file: null, loading: !1, error: "" }, zf = { file: null, loading: !0, error: "" };
function Hf(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (D(() => {
    if (t || !n) return;
    const s = Qe.get(n);
    if (s) {
      vo(n, s);
      return;
    }
    const i = new AbortController();
    return ca(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Bf;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Qe.get(n);
  return a ? { file: a, loading: !1, error: "" } : zf;
}
async function Fc(e, t) {
  Dc();
  const n = await ca(ia(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = cn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: $c,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await _n.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = _n.getDocument({ ...o, range: Oc(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Uf() {
  const e = () => {
    var r;
    return Md(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = A(e);
  return D(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), a = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...m) {
          const v = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), v;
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
function jf() {
  const e = Uf(), t = q(() => Pf(Lc), [e]), n = q(() => Rf(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function qf(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [c, l] = A({
    documentId: "",
    jobId: ""
  }), [u, d] = A({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", v = n || f, [y, p] = A({
    jobId: "",
    documentId: ""
  }), S = y.jobId === v ? y.documentId : "", b = t || S, w = !!t && !v, [g, k] = A(null), T = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === b ? g : null, E = w || !!T, R = _((I) => {
    const x = `${I.documentId || ""}`.trim();
    if (!x || a.current && a.current !== x) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: x
      });
    else if (!a.current)
      return;
    const M = `${I.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: x,
      revision: M,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    k((I) => I && I.sessionIdentity !== r ? null : I);
  }, [r]);
  const N = _((I) => {
    switch (I.type) {
      case "resolved-document-job":
        l({ documentId: I.documentId, jobId: I.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: I.documentId, jobId: I.jobId });
        break;
      case "resolved-job-document":
        p((x) => x.jobId === I.jobId && x.documentId === I.documentId ? x : { jobId: I.jobId, documentId: I.documentId });
        break;
      case "committed-source":
        k({
          documentId: I.documentId,
          revision: I.revision,
          sessionIdentity: I.sessionIdentity
        });
        break;
    }
  }, []);
  return {
    resolvedDocumentJob: c,
    setResolvedDocumentJob: l,
    missingDocumentJob: u,
    setMissingDocumentJob: d,
    documentJobId: f,
    rejectedDocumentJobId: m,
    sessionJobId: v,
    resolvedJobDocument: y,
    setResolvedJobDocument: p,
    jobDocumentId: S,
    documentId: b,
    sourceOnly: w,
    committedDocumentSource: g,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: T,
    sourceViewOnly: E,
    refreshCommittedDocument: R,
    applyIdentityEvent: N
  };
}
function ps(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Wf(e) {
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
    const c = `${i || ""}`.trim();
    if (c) return c;
  }
  return "";
}
function gs(e, t) {
  return ia(yo(e, t));
}
function Bc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Kf(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Bc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function ko({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: xf.progress,
        stage: n,
        percent: e,
        text: t
      },
      Lc.messageTargetOrigin()
    );
  } catch {
  }
}
function Sr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), ko({ percent: t, text: n, stage: r });
}
function Vf(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = A(null), [l, u] = A(null), [d, f] = A(""), [m, v] = A(0), y = d === n ? i : null, p = d === n ? l : null, S = ps(y), b = Ln(S), w = _(() => {
    v((N) => N + 1);
  }, []), g = _((N) => {
    c(N.jobPayload), u(N.manifestPayload), f(N.sessionIdentity);
  }, []), k = _((N) => {
    c(null), u(null), f(N);
  }, []), T = P(""), E = P(""), R = _(async () => {
    const N = o.current;
    if (!N || T.current === N) return;
    const I = Ge().loadJobPayload;
    if (typeof I != "function") return;
    const x = a.current.value;
    T.current = N;
    try {
      const M = await I(N);
      if (s.current || a.current.value !== x || o.current !== N || !M || typeof M != "object")
        return;
      const $ = ps(M);
      c(M), f(r.current), !Ln($) && E.current === N && (E.current = ""), $ === "succeeded" && E.current !== N && (E.current = N, v((F) => F + 1));
    } catch {
    } finally {
      T.current === N && (T.current = "");
    }
  }, []);
  return D(() => {
    E.current = "";
  }, [n]), D(() => {
    if (!t || b || !y) return;
    const N = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(N);
  }, [b, R, y, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: y,
    scopedManifestPayload: p,
    jobStatus: S,
    jobTerminal: b,
    jobRefreshRevision: m,
    refreshJobArtifacts: w,
    refreshJobStatus: R,
    publishPayload: g,
    clearPayload: k
  };
}
function So(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Xf(e, t) {
  e(t), So(t);
}
function Yf(e) {
  const [t, n] = A(e ? "source" : "compare"), r = _((a) => {
    e && a !== "source" || (n(a), So(a));
  }, [e]), o = _((a) => {
    Xf(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), So(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ys(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Gf(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ys(n.active_job_id),
    activeVersionId: ys(n.active_version_id)
  };
}
function Jf(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Zf(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Qf(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const eh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function th(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = eh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function nh(e) {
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
async function To(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Sr(s, r, n, "download");
  const i = await ca(t, cn().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Sr(s, o, n, "download"), i);
}
async function rh(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Sr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    To({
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
    To({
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
function oh(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function ah({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Ld,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(oh(o.href, t, a)), !0);
}
function sh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const $e = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, la = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [$e(t[0]), $e(t[1]), $e(t[2])];
};
function gn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function zc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor($e(t.index));
  if (n < 0 || !($e(t.width) > 0) || !($e(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map($e) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: la(c.fill) }] : [];
  }), o = bs(t.blocks), a = Wr(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Wr([c.cover])[0] ?? null, rules: Wr(c.rules), blocks: bs(c.blocks) }] : [];
  });
  return { index: n, width: $e(t.width), height: $e(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Wr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map($e) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: la(n.fill) }] : [];
  });
}
function bs(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = $e(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: $e(l.x),
          tex: l.tex,
          display: !!l.display,
          w: $e(l.w),
          h: $e(l.h),
          d: $e(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: $e(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: $e(s.x), baseline: $e(s.baseline), width: $e(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: la(n.color), lines: o }];
  });
}
function ih(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = zc(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function ch(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: $e(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return ih(a, o);
}
const lh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), uh = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function dh(e) {
  const t = `${e || ""}`.trim();
  return lh.has(t) ? t : "not_kept";
}
const ws = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, fh = (e) => `RPR ${e}`;
async function Eo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = ws(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: dh(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const S of Array.isArray(a.pages) ? a.pages : []) {
    const b = S, w = Math.floor($e(b.index));
    w >= 0 && c.set(w + 1, `${b.url || `${r}/pages/${w}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((S) => {
    const b = S;
    return b.family && b.url ? [{ key: `${b.key || ""}` || void 0, family: fh(`${b.family}`), weight: $e(b.weight) || 400, url: `${b.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((S) => `${S}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((S) => Math.floor($e(S))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(S) {
      const b = f.indexOf(S - 1);
      return b >= 0 ? b + 1 : null;
    }
  } : null, v = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(S) {
      const b = c.get(S);
      if (!b) return Promise.resolve(null);
      let w = v.get(S);
      return w || (w = n(b).then(async (g) => g.ok ? zc(ws(await g.json())) : null).catch(() => null), v.set(S, w)), w;
    },
    loadMath(S) {
      let b = y.get(S);
      return b || (b = n(`${r}/${S.replace(/^\/+/, "")}`).then(async (w) => w.ok ? w.text() : null).catch(() => null), y.set(S, b)), b;
    },
    async loadFont(S) {
      const b = await n(S.url);
      if (!b.ok) throw new Error(`字体 HTTP ${b.status}`);
      return b.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function hh(e, t = fetch) {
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
function Hc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const vs = /* @__PURE__ */ new Set();
async function mh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (vs.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), vs.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Uc(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await mh(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function ph() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const gh = 5e3, yh = 360;
function jc() {
  try {
    const e = ds.fetchProtected;
    return {
      apiPrefix: ds.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? ia(t) : t, n))
    };
  } catch {
    return null;
  }
}
function bh(e, t) {
  const [n, r] = A({ status: "idle" }), [o, a] = A(0), s = P(ph()).current, i = P(jc()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const v = await ch(s);
        d = v ? hh(v) : null;
      } else {
        const v = await Eo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!v.source) {
          if (u) {
            const y = uh.has(v.reason || "");
            r((p) => p.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: v.reason || "not_kept", generate: v.generate });
          }
          return;
        }
        d = v.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await Uc(f.fonts, (v) => f.loadFont(v));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Hc(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const c = n.status === "unavailable" ? n.generate : null, l = _(() => {
    !c || !i || (r({ status: "generating" }), i.fetchProtected(c.url, {
      method: c.method || "POST",
      headers: { "Content-Type": "application/json" },
      body: c.body == null ? void 0 : JSON.stringify(c.body)
    }).then((u) => {
      if (!u.ok) throw new Error(`补排 HTTP ${u.status}`);
    }).catch((u) => {
      console.warn("[render-layout] 补排没发出去：", u), r({ status: "unavailable", reason: "failed", generate: c });
    }));
  }, [c, i]);
  return D(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > yh) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Eo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, gh);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const wh = 3e3, vh = ["erase", "tables"];
function kh(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Sh(e) {
  return !!(e && e.fonts.length && vh.every((t) => e.features.has(t)));
}
async function Th(e, { signal: t, waitMs: n = wh } = {}) {
  const r = jc();
  if (!e || !r || kh()) return null;
  const o = (async () => {
    const c = (await Eo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Sh(c) || t != null && t.aborted ? null : await Uc(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Hc(c.fonts) } : null;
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
const Jn = {
  regions: null,
  metadata: null
};
function Eh(e) {
  const {
    sessionJobId: t,
    jobId: n,
    routeDocumentId: r,
    documentJobId: o,
    rejectedDocumentJobId: a,
    sourceOnly: s,
    locationKey: i,
    sessionIdentity: c,
    committedSource: l,
    applyIdentityEvent: u,
    publishPayload: d,
    clearPayload: f,
    switchSessionMode: m,
    jobRefreshRevision: v,
    sessionEpochRef: y,
    closingRef: p,
    activeLoadAbortRef: S
  } = e, [b, w] = A(""), [g, k] = A(""), [T, E] = A(null), [R, N] = A(null), [I, x] = A(null), [M, $] = A(!1), [F, O] = A(""), [B, V] = A([]), [K, ne] = A(!1), [Z, re] = A(() => ({
    source: null,
    translated: null
  })), [J, me] = A(
    Jn
  ), [we, le] = A({
    loading: !0,
    percent: 4,
    text: bt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const ae = new AbortController(), te = y.current.value, ue = nh({
      sessionEpochRef: y,
      closingRef: p,
      abort: ae,
      sessionEpoch: te
    });
    S.current = ae;
    const ge = Ge();
    if (p.current)
      return ae.abort(), () => {
        S.current === ae && (S.current = null);
      };
    let xe = !1;
    function j(Q, ie) {
      ue.markFailed(), ne(!0), le({
        loading: !1,
        percent: 100,
        text: Q,
        stage: "failed",
        failed: !0
      }), ko({ percent: 100, text: ie, stage: "failed" });
    }
    function H() {
      $(!0), xe || ne(!0), le({
        loading: !1,
        percent: 100,
        text: bt.ready,
        stage: "ready",
        failed: !1
      }), ko({ percent: 100, text: bt.ready, stage: "ready" });
    }
    function C() {
      return l != null && l.documentId ? gs(
        l.documentId,
        l.revision
      ) : Tf() ? Ef : ge.resolveResourceUrl(yo(r));
    }
    async function Y() {
      var ee;
      let Q = { activeJobId: "", activeVersionId: "" };
      try {
        const de = await ((ee = ge.fetchDocument) == null ? void 0 : ee.call(ge, r));
        de && (Q = Gf(de));
      } catch {
      }
      const ie = Jf({
        link: Q,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (ie.kind === "follow-active-job") {
        if (ue.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ie.jobId
        }), ie.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ie.activeVersionId,
          sessionIdentity: c
        }), m("source")) : m("compare");
        return;
      }
      if (ie.kind === "open-committed-source") {
        if (ue.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ie.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const se = C();
      if (ue.isInactive()) return;
      w(se), k(""), O(""), f(c);
      const W = await To({
        url: se,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ue,
        setBoot: le
      });
      if (!ue.isInactive()) {
        if (!W) {
          j("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        E(W), H();
      }
    }
    async function ce() {
      var at;
      const Q = !l, ie = !!(Q && ge.loadSessionSnapshot && ge.loadReaderOptionalArtifacts), se = ie ? ge.loadReaderOptionalArtifacts(t) : null, W = await ((at = ge.loadSessionSnapshot) == null ? void 0 : at.call(ge, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: Q && !ie
      })), ee = W ? {
        jobPayload: W.sourcePayload,
        manifestPayload: W.manifestPayload,
        readerMetadata: W.readerMetadata,
        regionsPayload: W.regions,
        readerErrors: W.readerErrors
      } : await ge.loadReaderPayload(t, {
        includeOptionalArtifacts: Q
      });
      if (ue.isInactive()) return;
      let de = null;
      if (n && !r)
        if (W && W.linkedDocument !== void 0)
          de = W.linkedDocument;
        else {
          try {
            de = await ge.fetchDocumentByJobId(fs, t);
          } catch {
          }
          if (ue.isInactive()) return;
        }
      const he = Wf(ee.jobPayload) || `${(de == null ? void 0 : de.document_id) || ""}`.trim();
      he && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: he
      });
      const fe = Zf({
        payloadDocumentId: he,
        linkedActiveJobId: `${(de == null ? void 0 : de.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(de == null ? void 0 : de.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (fe.kind === "restore-committed-source") {
        if (ue.isInactive()) return;
        u({
          type: "committed-source",
          documentId: fe.documentId,
          revision: fe.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const ke = ge.resolveReaderSourcePdf(ee.manifestPayload), Ne = ge.resolveReaderTranslatedPdfUrl(ee.jobPayload, ee.manifestPayload), Me = typeof ke == "string" ? ke : ge.resolveReaderArtifactUrl(ke), De = r || he, Te = l != null && l.documentId ? gs(
        l.documentId,
        l.revision
      ) : Me || (De ? ge.resolveResourceUrl(yo(De)) : ""), Ke = l ? "" : Ne || "";
      w(Te || ""), k(Ke), O(Kf(ee.jobPayload, t)), d({
        jobPayload: ee.jobPayload || null,
        manifestPayload: ee.manifestPayload || null,
        sessionIdentity: c
      });
      let rt = null;
      const gt = () => (rt = Ke ? Th(t, { signal: ue.signal }) : Promise.resolve(null), rh({
        sourceFinal: Te || "",
        translatedFinal: rt.then((ze) => ze ? "" : Ke),
        fence: ue,
        setBoot: le
      })), ct = !!(Te || Ke), Xe = se && ct ? gt() : null;
      Xe == null || Xe.catch(() => {
      });
      const ot = (ze) => {
        ue.isInactive() || (V(l ? [] : bc(ze.regionsPayload)), re(l ? { source: null, translated: null } : Pd(ze.readerMetadata)), me(l ? Jn : ze.readerErrors ?? Jn), ne(!0));
      };
      if (se ? (xe = !0, se.then(ot)) : ot(ee), !ct) {
        j(bt.failed, bt.failed);
        return;
      }
      const Ye = await (Xe ?? gt());
      if (Ye.status !== "inactive") {
        if (Ye.status === "incomplete") {
          j("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        E(Ye.sourceBytes), N(Ye.translatedBytes), x(await rt ?? null), H();
      }
    }
    async function pe() {
      $(!1), E(null), N(null), x(null), V([]), ne(!1), re({ source: null, translated: null }), me(Jn), Sr(le, 8, bt.metadata, "metadata");
      try {
        if (s) {
          await Y();
          return;
        }
        if (!t) {
          j(bt.failed, bt.failed);
          return;
        }
        await ce();
      } catch (Q) {
        if (ue.isClosedOrStale() || (Q == null ? void 0 : Q.name) === "AbortError") return;
        ue.markFailed();
        const ie = Number(Q == null ? void 0 : Q.status), se = `${(Q == null ? void 0 : Q.reason) || ""}`, W = th({ status: ie, reason: se, sessionJobId: t });
        if (W && (await ah({
          apiPrefix: fs,
          documentId: W,
          expiredJobId: t
        }) || ue.isClosedOrStale()))
          return;
        if (Qf({
          status: ie,
          reason: se,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const ee = Q instanceof Error ? Q.message : bt.failed;
        j(ee, ee);
      }
    }
    return pe(), () => {
      ae.abort(), S.current === ae && (S.current = null);
    };
  }, [t, r, o, a, s, i, l, v, n, c, u, d, f, m]), {
    sourceUrl: b,
    translatedUrl: g,
    sourceFile: T,
    translatedFile: R,
    translatedLayout: I,
    assetsReady: M,
    title: F,
    regions: B,
    regionsSettled: K,
    readerMetadata: Z,
    readerErrors: J,
    boot: we
  };
}
function xh() {
  const e = P(!1), t = P(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = jf(), s = P({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = P(a), c = P(""), l = P(""), u = P(() => {
  }), d = _(() => u.current(), []), f = qf({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: v,
    sourceOnly: y,
    sourceViewOnly: p
  } = f, { mode: S, setMode: b, switchSessionMode: w } = Yf(p);
  u.current = () => {
    w("source");
  }, i.current = a, c.current = v, l.current = m;
  const g = Vf({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: T,
    jobStatus: E,
    jobTerminal: R,
    jobRefreshRevision: N,
    refreshJobArtifacts: I,
    refreshJobStatus: x
  } = g, M = Eh({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: y,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: g.publishPayload,
    clearPayload: g.clearPayload,
    switchSessionMode: w,
    jobRefreshRevision: N,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), $ = _(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), F = q(
    () => ({
      fetchProtected: Ge().fetchProtected,
      jobId: m,
      jobPayload: k,
      manifestPayload: T,
      sourceUrl: M.sourceUrl,
      translatedUrl: M.translatedUrl,
      sourceOnly: p
    }),
    [m, k, T, M.sourceUrl, M.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: E,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: v,
    sessionIdentity: a,
    sourceOnly: y,
    mode: S,
    setMode: b,
    sourceUrl: M.sourceUrl,
    translatedUrl: M.translatedUrl,
    sourceFile: M.sourceFile,
    translatedFile: M.translatedFile,
    translatedLayout: M.translatedLayout,
    assetsReady: M.assetsReady,
    boot: M.boot,
    title: M.title,
    regions: M.regions,
    regionsSettled: M.regionsSettled,
    readerMetadata: M.readerMetadata,
    readerErrors: M.readerErrors,
    download: F,
    refreshJobArtifacts: I,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: $
  };
}
const Mh = 160, Rh = 8, Ph = 0;
function Ih() {
  const e = P(null), [t, n] = A(null), [r, o] = A(Ph), a = _((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Mh || o((u) => Math.abs(u - l) < Rh ? u : l);
    }, c = new ResizeObserver((l) => {
      var u, d;
      i(((d = (u = l[0]) == null ? void 0 : u.contentRect) == null ? void 0 : d.width) ?? s.clientWidth);
    });
    return c.observe(s), i(s.clientWidth), () => c.disconnect();
  }, [t]), {
    shellRef: e,
    shellEl: t,
    shellWidth: r,
    bindShell: a
  };
}
function Nh(e) {
  const { mode: t, sourceOnly: n, assetsReady: r, hasSource: o, hasTranslated: a } = e, s = r && o, i = r && a && !n, c = t === "source" || t === "compare", l = !n && (t === "translated" || t === "compare");
  return {
    mountSource: s,
    mountTranslated: i,
    showSource: c,
    showTranslated: l,
    compareMode: t === "compare" && c && l && s && i,
    primaryPane: t === "translated" ? "translated" : "source"
  };
}
const Kr = { source: 0, translated: 0 };
function Ah(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = P(l);
  u.current = l;
  const [d, f] = A(() => ({
    identity: l,
    pages: Kr
  })), [m, v] = A(() => ({ identity: l, tick: 0 })), y = d.identity === l ? d.pages : Kr, p = m.identity === l ? m.tick : 0, S = Nh({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: b } = S, w = _((x, M) => {
    u.current === l && f(($) => {
      const F = $.identity === l ? $.pages : Kr;
      return F[M] === x && $.identity === l ? $ : {
        identity: l,
        pages: { ...F, [M]: x }
      };
    });
  }, [l]), g = P(null), k = _(() => {
    g.current && clearTimeout(g.current);
    const x = l;
    g.current = setTimeout(() => {
      g.current = null, u.current === x && v((M) => ({
        identity: x,
        tick: M.identity === x ? M.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (g.current && (clearTimeout(g.current), g.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), v((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    g.current && (clearTimeout(g.current), g.current = null);
  }), [l]);
  const T = q(
    () => Math.max(y.source, y.translated),
    [y]
  ), E = b === "translated" ? y.translated : y.source || y.translated, R = t == null ? void 0 : t.userZoom, N = t == null ? void 0 : t.shellWidth, I = `${l}-${p}-${R}-${n}-${y.source}-${y.translated}-${N}`;
  return {
    ...S,
    numPagesByPane: y,
    hudNumPages: T,
    primaryNumPages: E,
    metricsTick: p,
    onNumPages: w,
    onMetrics: k,
    rowSyncRevision: I
  };
}
const Ae = "data-reader-page", Ce = "data-reader-pane", Ar = "data-natural-height", qc = "reader-react-root", ua = "reader-react-grid", Wc = "reader-react-scroll-shell", Ze = "reader-react-pdf-pane", Kc = "reader-react-pdf-page", Tr = "reader-react-pdf-page-placeholder", da = "reader-react-pdf-page-slot";
function Dt(e, t) {
  const n = e != null ? `[${Ae}="${e}"]` : `[${Ae}]`;
  return t ? `${n}[${Ce}="${t}"]` : n;
}
function _r() {
  return `.${da}[${Ae}]`;
}
function Lr(e) {
  return Number(e.getAttribute(Ae));
}
const Vc = 0.25, Er = 1, _h = 0.05, Kn = 0.5, Lh = 16, Ch = 8, Xc = Lh + Ch, $h = 720;
function nn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Yc(e) {
  return Number.isFinite(e) && e < $h;
}
function Qt(e, t = Number.POSITIVE_INFINITY) {
  return Yc(t) && (e === "source" || e === "translated") ? Er : Kn;
}
function Tt(e) {
  return Number.isFinite(e) ? Math.min(Er, Math.max(Vc, e)) : Kn;
}
function Cn(e, t) {
  const n = Tt(Number(e) + t * _h);
  return Math.round(n * 100) / 100;
}
function Oh(e) {
  return Math.round(Tt(e) * 100);
}
function Gc(e) {
  const n = (Number(e) || 0) - Xc;
  return Math.max(160, Math.floor(n));
}
function Dh(e, t = Kn) {
  const n = Tt(t);
  return Gc((Number(e) || 0) * n);
}
function Fh(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Ce}]`)
  ).map((s) => ({
    pane: s,
    cx: s.scrollLeft + s.clientWidth / 2,
    hadOverflow: s.scrollWidth > s.clientWidth + 1
  })), a = () => {
    e.scrollLeft = Math.max(0, n * t - e.clientWidth / 2), e.scrollTop = Math.max(0, r * t - e.clientHeight / 2);
    for (const { pane: s, cx: i, hadOverflow: c } of o) {
      const l = Math.max(0, s.scrollWidth - s.clientWidth);
      if (l <= 0) {
        s.scrollLeft = 0;
        continue;
      }
      c ? s.scrollLeft = Math.min(
        l,
        Math.max(0, i * t - s.clientWidth / 2)
      ) : s.scrollLeft = l / 2;
    }
  };
  requestAnimationFrame(() => {
    requestAnimationFrame(a);
  });
}
const Bh = 8;
function zh(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Bh ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Jc = 200, fa = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ks = "wove";
function Hh(e) {
  var t;
  return (t = fa.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Uh = 960;
function jh(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function qh(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Uh ? "off" : e;
}
function Sn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Wh(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Ss(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Wh(Sn(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Kh = [
  "markdown",
  "annotations",
  "whiteboard"
], Vh = Kh;
function Zc(e) {
  return Vh.includes(e);
}
const Xh = "retainpdf:reader:view:v1:", Ts = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Yh = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Qc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function xo(e) {
  return `${e || ""}`.trim();
}
function Gh({
  documentId: e,
  jobId: t
}) {
  const n = xo(e);
  if (n) return `document:${n}`;
  const r = xo(t);
  return r ? `job:${r}` : "";
}
function el(e) {
  const t = xo(e);
  return t ? `${Xh}${t}` : "";
}
function Jh(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Zh(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Ts.has(t) || !Ts.has(n) || t === n))
    return { left: t, right: n };
}
function Qh(e) {
  return e === null ? null : Zc(e) ? e : void 0;
}
function em(e) {
  return Yh.has(e) ? e : void 0;
}
function tl(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Jh(t.anchor), r = Number(t.zoom), o = em(t.mode), a = jh(t.spread), s = Hh(t.bookPaper), i = Zh(t.splitLayout), c = Qh(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...a !== void 0 ? { spread: a } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...s ? { bookPaper: s } : {},
    ...i !== void 0 ? { splitLayout: i } : {},
    ...c !== void 0 ? { assistantPanel: c } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function je(e, t = Qc()) {
  const n = el(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? tl(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Ft(e, t, n = Qc()) {
  const r = el(e);
  if (!r || !n) return null;
  const o = je(e, n), a = tl({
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
function tm(e, t, n = "") {
  var f;
  const [r, o] = A(() => {
    var m;
    return ((m = je(n)) == null ? void 0 : m.zoom) ?? Qt(e, nn());
  }), a = P(r), s = P(n);
  a.current = r;
  const i = P(1), c = P(((f = je(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var y;
    if (s.current === n) return;
    s.current = n;
    const m = (y = je(n)) == null ? void 0 : y.zoom;
    c.current = m !== void 0;
    const v = m ?? Qt(e, nn());
    i.current = 1, a.current = v, o(v);
  }, [e, n]), D(() => {
    if (c.current) return;
    const m = Qt(e, nn()), v = a.current;
    Math.abs(m - v) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = _((m, v) => {
    const y = Tt(m), p = a.current;
    Math.abs(y - p) < 5e-4 || (i.current = (v == null ? void 0 : v.keepScroll) === !1 ? 1 : y / (p || 1), a.current = y, c.current = !0, Ft(s.current, { zoom: y }), o(y));
  }, []), u = _((m) => {
    l(Cn(a.current, m));
  }, [l]), d = _((m) => {
    l(Qt(m));
  }, [l]);
  return Re(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Fh(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function nm(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = je(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = P(n === "off" ? "cover" : n), a = P(e), s = P(n);
  s.current = n;
  const i = P(t);
  i.current = t, D(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = je(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = _((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Ft(a.current, { spread: u }), r(u));
  }, []), l = _(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const rm = 160, om = 3e-3, Es = 50, am = 16, sm = 800;
function im(e, t = 0) {
  const n = t === 1 ? am : t === 2 ? sm : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Es, Math.min(Es, r));
  return Math.exp(-o * om);
}
function cm(e, t, n = 0) {
  return Tt(e * im(t, n));
}
function lm(e) {
  return Math.round(Tt(e) * 100) / 100;
}
function um(e, t, n) {
  const r = Tt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return Tt(t) / r;
  const a = (o + Xc) / r;
  return Gc(a * Tt(t)) / o;
}
function dm(e) {
  return Array.from(e.querySelectorAll(_r()));
}
function fm(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function hm(e, t, n) {
  let r = null;
  for (const s of dm(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = fm(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Ae) || "",
    pane: o.getAttribute(Ce) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function mm(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function nl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${_r()}[${Ae}="${t.page}"][${Ce}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (mm(n, e).scrollLeft += a);
}
function pm(e, t, n, r) {
  const o = e.querySelector(`.${ua}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function yn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const gm = 600, ym = 1e3;
function bm(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || nl(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), ym);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function wm(e, t, n) {
  const r = P(t);
  r.current = t;
  const o = P(n);
  o.current = n;
  const a = P(null), s = P(null), i = P(null);
  D(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = lm(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        yn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, yn(f.grid));
      }, gm), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, v;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const y = s.current;
        y && (y.fallback && clearTimeout(y.fallback), s.current = null, yn(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: hm(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = cm(d.target, u.deltaY, u.deltaMode);
      const f = um(d.start, d.target, ((v = d.anchor) == null ? void 0 : v.pageWidth) ?? 0);
      d.grid = pm(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, rm);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), yn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Re(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), yn(c.grid), !(!e || !c.anchor) && (nl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = bm(e, c.anchor)));
  }, [t, e]);
}
function vm(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = P(t), a = P(n), s = P(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const ha = 16;
function rl(e, t = ha) {
  return e.getBoundingClientRect().top + t;
}
function ol(e, t) {
  if (!e.length)
    return null;
  let n = null, r = -1 / 0;
  for (const c of e) {
    const l = c.getBoundingClientRect();
    l.height < 8 || l.width < 8 || l.top <= t + 1 && (n === null || l.top > r + 1) && (n = c, r = l.top);
  }
  if (!n && (n = e.find((l) => {
    const u = l.getBoundingClientRect();
    return u.height >= 8 && u.width >= 8;
  }) ?? null, n)) {
    const l = [...e].reverse().find((u) => {
      const d = u.getBoundingClientRect();
      return d.height >= 8 && d.width >= 8;
    });
    l && l.getBoundingClientRect().bottom < t && (n = l);
  }
  if (!n)
    return null;
  const o = Lr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function rn(e, t, n = ha) {
  if (!e)
    return null;
  const r = Dt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = rl(e, n), i = ol(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Bt(e, t, n = "auto", r, o = ha) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Dt(a, r))), i || (i = e.querySelector(Dt(a))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function km(e, t, n = "smooth", r) {
  return Bt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Mo(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], c = () => {
    var u;
    if (a) return;
    Bt(
      e(),
      t,
      r,
      n == null ? void 0 : n.pane
    ) && !s && (s = !0, (u = n == null ? void 0 : n.onDone) == null || u.call(n));
  };
  for (const l of o)
    l <= 0 ? requestAnimationFrame(() => {
      requestAnimationFrame(c);
    }) : i.push(setTimeout(c, l));
  return () => {
    a = !0;
    for (const l of i)
      clearTimeout(l);
  };
}
function Sm(e, t, n) {
  return Mo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function al(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function st(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Tm(e, t, n = !0, r = "", o) {
  const [a, s] = A(1);
  return D(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = Dt(void 0, o), f = () => {
      if (c) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const p = rl(i), S = ol(y, p);
      S && s(S.page);
    }, m = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, v = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(v, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return v(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), a;
}
const Em = `canvas, .react-pdf__Page, .${Kc}, .${Tr}`, xs = /* @__PURE__ */ new WeakMap();
function xm(e) {
  const t = Number(e.getAttribute(Ar));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = xs.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Em), xs.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Mm(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Rm(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(_r()).forEach((r) => {
    const o = Lr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = xm(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Pm(e, t, n = "", r) {
  const [o, a] = A(() => /* @__PURE__ */ new Map()), s = P(o), i = P(r);
  return i.current = r, Re(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (c) return;
      const w = e.current;
      if (!w) return;
      const g = Rm(w);
      Mm(s.current, g) || (s.current = g, a(g)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const v = window.setTimeout(m, 100), y = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), S = e.current;
    let b = null;
    return S && typeof ResizeObserver < "u" && (b = new ResizeObserver(() => m()), b.observe(S)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(v), window.clearTimeout(y), window.clearTimeout(p), b == null || b.disconnect();
    };
  }, [e, t, n]), o;
}
const Im = [0, 48, 140, 320, 560], Nm = 700, Am = [80, 200, 400], _m = 500, Lm = 50, Cm = /* @__PURE__ */ new Set([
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
]), $m = 180, Ms = [0, 48, 140, 320, 700, 1200];
function Om(e, t) {
  var M;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = P(
    ((M = je(a)) == null ? void 0 : M.anchor) || { page: 1, fraction: 0 }
  ), c = P(null), l = P(!1), u = P(r), d = P(null), f = P(null), m = P(null), v = P(null), y = P(a), p = P(""), S = P(n);
  S.current = n;
  const b = _(() => {
    var $;
    ($ = d.current) == null || $.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), w = _(() => {
    !l.current && c.current == null || (b(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [b]), g = _(($ = !1) => {
    v.current != null && (clearTimeout(v.current), v.current = null);
    const F = () => {
      v.current = null, Ft(y.current, {
        anchor: st(i.current)
      });
    };
    $ ? F() : v.current = setTimeout(F, $m);
  }, []), k = _(($) => {
    i.current = st($), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, Lm);
  }, []);
  D(() => {
    if (!o)
      return;
    let $ = !1, F = null, O = null, B = null;
    const V = () => {
      if ($) return;
      const K = e.current;
      if (!K) {
        B = setTimeout(V, 50);
        return;
      }
      F = K, O = () => {
        if (l.current)
          return;
        const ne = rn(F, S.current);
        ne && (i.current = ne, g());
      }, F.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return V(), () => {
      $ = !0, B != null && clearTimeout(B), F && O && F.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, g]), D(() => {
    if (!o) return;
    const $ = e.current;
    if (!$) return;
    const F = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || Cm.has(O.key) && w();
    };
    return $.addEventListener("wheel", w, { passive: !0 }), $.addEventListener("touchmove", w, { passive: !0 }), window.addEventListener("keydown", F), () => {
      $.removeEventListener("wheel", w), $.removeEventListener("touchmove", w), window.removeEventListener("keydown", F);
    };
  }, [o, e, w]), Re(() => {
    var F;
    if (y.current === a) return;
    g(!0), b(), m.current != null && (clearTimeout(m.current), m.current = null), y.current = a, p.current = "";
    const $ = (F = je(a)) == null ? void 0 : F.anchor;
    i.current = $ ? st($) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, g, b]), D(() => {
    var F;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const $ = st(
      ((F = je(a)) == null ? void 0 : F.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = $, c.current = $, l.current = !0, b(), d.current = Mo(
      () => e.current,
      $,
      {
        behavior: "auto",
        pane: S.current,
        delaysMs: Ms,
        onDone: () => k($)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k($);
    }, Math.max(...Ms) + 160), () => b();
  }, [o, s, a, e, k, b]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, b();
      return;
    }
    const $ = c.current ? st(c.current) : st(i.current);
    return l.current = !0, c.current = $, i.current = $, b(), d.current = Mo(
      () => e.current,
      $,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Im,
        onDone: () => k($)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k($);
    }, Nm), () => {
      b();
    };
  }, [r, o, n, e, k, b]), D(() => () => {
    b(), m.current != null && (clearTimeout(m.current), m.current = null), g(!0);
  }, [b, g]);
  const T = _(() => {
    const $ = rn(
      e.current,
      S.current
    );
    return st($ || i.current);
  }, [e]), E = _(() => {
    l.current = !0;
    const $ = rn(
      e.current,
      S.current
    ), F = st($ ?? i.current);
    return i.current = F, c.current = F, g(), F;
  }, [e, g]), R = _(($, F, O) => {
    const B = O || S.current, V = al($, F || 1), K = { page: V, fraction: 0 };
    i.current = K, l.current = !0, c.current = K, g(), b(), km(e.current, V, "smooth", B), d.current = Sm(
      () => e.current,
      V,
      {
        behavior: "auto",
        pane: B,
        delaysMs: Am,
        onDone: () => k(K)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(K);
    }, _m);
  }, [e, k, b, g]), N = _(() => st(i.current), []), I = _(() => l.current, []), x = _(() => {
    if (!l.current || !c.current)
      return;
    const $ = st(c.current);
    Bt(
      e.current,
      $,
      "auto",
      S.current
    );
  }, [e]);
  return {
    lockFromShell: T,
    beginModeSwitch: E,
    goToPage: R,
    getAnchor: N,
    isRestoring: I,
    repinIfRestoring: x
  };
}
function Dm(e, t) {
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
function sl(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Fm = [0, 80, 200, 400, 800], Bm = 120, zm = 400;
function Hm(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = P(a);
  d.current = a;
  const f = P(s);
  f.current = s;
  const m = P(i);
  m.current = i;
  const v = P(n);
  v.current = n, D(() => {
    var g, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = Mf(), p = Dm(y, f.current);
    if (p == null && (y != null && y.blockId) && !u) return;
    const S = sl(y, p, { jobId: c, documentId: l });
    if (t.current === S)
      return;
    if (p == null) {
      t.current = S, (g = v.current) == null || g.call(v);
      return;
    }
    t.current = S, y && ((k = m.current) == null || k.call(m, y, p));
    const b = [];
    let w = 0;
    for (const T of Fm)
      w = Math.max(w, T), b.push(
        setTimeout(() => {
          d.current(p);
        }, T)
      );
    return b.push(
      setTimeout(() => {
        var T;
        (T = v.current) == null || T.call(v);
      }, w + Bm)
    ), () => {
      for (const T of b) clearTimeout(T);
    };
  }, [r, o, c, l, t, u]);
}
function Um(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function jm(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = zm,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = P(a);
  u.current = a;
  const d = P(l);
  d.current = l;
  const f = P(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var S;
      const v = ((S = globalThis.location) == null ? void 0 : S.search) || "", y = Rd(v, o, u.current);
      if (f.current = o, y === null) return;
      const p = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = sl(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Um)(y);
    }, s);
    return () => clearTimeout(m);
  }, [
    n,
    r,
    o,
    s,
    i,
    c,
    t
  ]);
}
function qm(e) {
  const t = P(""), [n, r] = A(!1), o = _(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Hm(a, t, o), jm(e, t, n);
}
const bn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Wm(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Rs(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function il(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Rs(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Rs(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Km(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = il(r, t, n);
  if (o === "retry") return e;
  if (o === "ignore")
    return { ...e, lastSeq: t.seq, connection: "live", error: "" };
  const a = new Map(n.items.map((c) => [c.item_id, c])), s = new Map((r == null ? void 0 : r.changedAtSeqById) || []);
  for (const c of t.changed_item_ids)
    a.has(c) && s.set(c, t.seq);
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
function Vm(e) {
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
function Xm(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Ym(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Gm(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Jm(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ps = [250, 500, 1e3, 2e3, 4e3], Vr = [80, 160, 320, 640, 1e3, 1500], Is = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Ro(e, t) {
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
function ma(e) {
  return Cd(e) ? `${e.code || ""}`.trim() : "";
}
function Zn(e, t) {
  const n = ma(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Zm(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (il(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = $d(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = ma(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = Vr[Math.min(s, Vr.length - 1)];
    if (await Ro(i, r), s >= Vr.length + 2) throw a;
  }
}
function Qm({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = A(bn), s = P(o), i = P("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Ln(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", s.current = bn, a(bn);
      return;
    }
    const d = r === void 0 ? Cc() : r, f = i.current === c;
    if (i.current = c, !d) {
      const w = {
        ...f ? s.current : bn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = w, a(w);
      return;
    }
    const m = new AbortController();
    let v = !1;
    const y = {
      ...f ? s.current : bn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = y, a(y);
    const p = (w) => {
      m.signal.aborted || a((g) => {
        const k = w(g);
        return s.current = k, k;
      });
    }, S = async () => {
      let w = 0;
      for (; !m.signal.aborted; )
        try {
          const g = await d.fetchLayout(c, { signal: m.signal });
          v = !0, p((k) => ({
            ...k,
            layoutByPage: Wm(g),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const k = ma(g);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            p((E) => ({
              ...E,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Zn(g, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            p((E) => ({
              ...E,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          p((E) => ({
            ...E,
            connection: "connecting",
            jobStatus: l,
            error: Zn(g, "正在等待 OCR 版面数据")
          })), await Ro(Ps[Math.min(w, Ps.length - 1)], m.signal).catch(() => {
          }), w += 1;
        }
    };
    return (async () => {
      if (await S(), !v || m.signal.aborted) return;
      let w = 0;
      for (; !m.signal.aborted; ) {
        u || p((g) => ({
          ...g,
          connection: g.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: g.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (g) => {
              if (g.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await Zm(
                  c,
                  g,
                  s.current,
                  m.signal,
                  d
                );
              } catch (T) {
                if ((T == null ? void 0 : T.name) === "AbortError" || m.signal.aborted) throw T;
                p((E) => ({
                  ...E,
                  lastSeq: Math.max(E.lastSeq, g.seq),
                  error: Zn(T, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((T) => {
                const E = Km(T, g, k);
                return u ? {
                  ...E,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...E,
                  jobStatus: l
                };
              }), w = 0;
            }
          });
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError" || m.signal.aborted) return;
          p((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Zn(g, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((g) => ({
            ...g,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Ro(Is[Math.min(w, Is.length - 1)], m.signal).catch(() => {
        }), w += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function ep(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function tp(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ge().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(ep(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const np = 4500;
function rp(e) {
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
const op = /* @__PURE__ */ new Set(["book", "translate"]);
function cl(e) {
  return !!(e.jobId && e.sourceUrl && op.has(e.workflow));
}
function ap(e) {
  return !!(cl(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function sp() {
  const e = xh(), t = cl({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = ap({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = P({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Ln(o) && (r.current.running = !0);
  const a = Qm({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = Ih(), u = tp(e.jobId, !e.sourceOnly), d = Gh({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: v } = tm(e.mode, s, d);
  wm(i, m, v);
  const y = Ah(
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
    { userZoom: m, shellWidth: c, identityKey: f }
  ), p = P(null), { spread: S, toggleSpread: b } = nm(d, () => {
    var J;
    return (J = p.current) == null ? void 0 : J.call(p);
  }), w = qh(S, y.compareMode, c), g = w === "off" ? e.mode : `${e.mode}:${w}`, {
    beginModeSwitch: k,
    goToPage: T,
    repinIfRestoring: E
  } = Om(s, {
    primaryPane: y.primaryPane,
    mode: g,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: y.primaryNumPages > 0
  });
  p.current = k, D(() => {
    E();
  }, [c, E]);
  const R = Pm(
    s,
    y.compareMode,
    y.rowSyncRevision,
    E
  ), N = Tm(
    s,
    y.primaryNumPages,
    !e.boot.loading,
    `${g}-${m}-${y.metricsTick}`,
    y.primaryPane
  ), I = _((J, me) => {
    var le, ae;
    const we = Math.max(
      Number(y.hudNumPages) || 0,
      Number(y.primaryNumPages) || 0,
      Number((le = y.numPagesByPane) == null ? void 0 : le.source) || 0,
      Number((ae = y.numPagesByPane) == null ? void 0 : ae.translated) || 0
    );
    T(J, we, me);
  }, [T, y.hudNumPages, y.primaryNumPages, y.numPagesByPane]), [x, M] = A(null), $ = P(null), F = _((J) => {
    $.current && clearTimeout($.current), M(J), J && ($.current = setTimeout(() => M(null), np));
  }, []);
  D(() => () => {
    $.current && clearTimeout($.current);
  }, []);
  const O = _((J) => {
    const me = jr(e.regions, J);
    return me ? cs(me, y.primaryPane).page : null;
  }, [e.regions, y.primaryPane]), B = _((J, me) => {
    const we = me || y.primaryPane, le = typeof J == "object" && J ? `${J.block_id || ""}`.trim() : "", ae = typeof J == "object" && J ? `${J.image_url || ""}`.trim() : "", te = typeof J == "object" && J ? J.page_idx != null ? Number(J.page_idx) + 1 : J.page != null ? Number(J.page) : null : typeof J == "number" ? J + 1 : null, ue = Id(e.regions, ae, te) || jr(e.regions, le) || (typeof J == "object" ? Nd(e.regions, J) : null);
    let ge = ue ? cs(ue, we).page : null;
    ge == null && (ge = rp(J)), !(ge == null || ge < 1) && (F(ue), I(ge, we));
  }, [F, I, y.primaryPane, e.regions]);
  qm({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: y.hudNumPages || 0,
    currentPage: N,
    goToPage: I,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (J) => {
      F(jr(e.regions, J.blockId));
    }
  });
  const { setModeKeepingPage: V } = vm({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: k
  });
  D(() => {
    F(null);
  }, [f, F]);
  const K = !e.boot.loading && !e.boot.failed, ne = q(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), Z = q(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), re = q(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: v,
    spread: S,
    layoutSpread: w,
    toggleSpread: b,
    shell: ne,
    panes: y,
    sessionFiles: Z,
    rowHeights: R,
    goToPage: I,
    activeRegion: x,
    jumpToAnchor: B,
    setModeKeepingPage: V,
    download: e.download,
    showHud: K,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, ne, y, Z, R, I, x, B, V, K, m, v, S, w, b, d, a, n, u]);
  return q(() => ({
    ...re,
    currentPage: N
  }), [re, N]);
}
const ip = [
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
  { action: "doc-dark", keys: ["d"] },
  { action: "spread", keys: ["s"] }
], cp = [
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
      { actions: ["doc-dark"], keys: "D", desc: "深色文档（书页黑底白字），再按一次换回来" },
      { actions: ["spread"], keys: "S", desc: "双页（一行两页；只在原文、译文里，阅读区太窄时照单页排）" }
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
function lp(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of ip)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function up(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const dp = ".reader-notes-panel";
function $n(e) {
  return e instanceof Element ? !!e.closest(dp) : !1;
}
function fp(e) {
  const {
    mode: t,
    sourceOnly: n,
    setMode: r,
    userZoom: o,
    onZoomChange: a,
    currentPage: s,
    numPages: i,
    goToPage: c,
    toggleDocDark: l,
    spread: u = "off",
    toggleSpread: d,
    zoomBook: f,
    enabled: m = !0
  } = e;
  D(() => {
    if (!m)
      return;
    const v = (y) => {
      var b, w;
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || up(y.target) || $n(y.target))
        return;
      const p = y.key, S = lp(p);
      if (S) {
        if (S.mode) {
          if (n && S.mode !== "source")
            return;
          y.preventDefault(), r(S.mode);
          return;
        }
        if (S.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (S.action === "doc-dark") {
          if (!l || y.repeat) return;
          y.preventDefault(), l();
          return;
        }
        if (!(S.requiresPages && i <= 0)) {
          if (y.preventDefault(), f && S.action.startsWith("zoom-")) {
            S.action === "zoom-reset" ? (b = f.current) == null || b.zoomReset() : (w = f.current) == null || w.zoomBy(S.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (S.action) {
            case "zoom-in":
              a(Cn(o, 1));
              return;
            case "zoom-out":
              a(Cn(o, -1));
              return;
            case "zoom-reset":
              a(Qt(t, nn()));
              return;
            case "next-page":
              c(Ss(s, 1, u, i));
              return;
            case "prev-page":
              c(Ss(s, -1, u, i));
              return;
            case "first-page":
              c(1);
              return;
            case "last-page":
              c(i);
              return;
          }
        }
      }
    };
    return window.addEventListener("keydown", v), () => window.removeEventListener("keydown", v);
  }, [
    m,
    t,
    n,
    r,
    o,
    a,
    s,
    i,
    c,
    l,
    u,
    d,
    f
  ]);
}
const hp = "retainpdf:soft-reader-close";
function mp() {
  return new URL("./index.html", window.location.href).href;
}
function pp() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: hp },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function gp(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function yp() {
  if (!(typeof window > "u") && !pp()) {
    if (gp(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(mp());
  }
}
function bp({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function wp({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(bp, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), yp();
  }, children: [
    /* @__PURE__ */ h(vc, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const vp = 3e3, kp = 8;
async function Sp(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Tp(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Ep(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = vp;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Tp(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, v = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: v, dest: d.dest }), l.push(v), i < kp && Array.isArray(d.items) && d.items.length && (v.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Sp(e, i);
  })), a;
}
function pa(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function xp(e, t) {
  let n = null;
  for (const r of pa(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function Mp(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const a of e) {
    const s = Lr(a.target);
    if (!Number.isInteger(s) || s < 1) continue;
    const i = t(s);
    i && i !== a.target || n.set(s, a.isIntersecting);
  }
  const r = [], o = [];
  for (const [a, s] of n) (s ? r : o).push(a);
  return { entering: r, leaving: o };
}
const kt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Rp = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Pp = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Ip = {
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
}, Ns = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function As(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Ns(o ?? a ?? "", Rp)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Ns(o ?? a ?? "", Pp)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Ip[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Np(e) {
  return kt(e.translatedBlockText) || kt(e.translated.text) || kt(e.source.text);
}
const Ap = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function _p(e) {
  const t = [];
  for (const n of e) {
    if (!Ap(n)) continue;
    const r = As(Np(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    if (a && a.text === r && a.page === o) continue;
    const s = As(kt(n.source.text));
    t.push({
      itemId: n.itemId,
      level: n.headingLevel && n.headingLevel > 1 ? 2 : 1,
      page: o,
      text: r,
      ...s && s !== r ? { original: s } : null
    });
  }
  return t;
}
const Lp = 24, Cp = 60;
function _s(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Lp), o = Math.min(e.length, n + t.length + Cp), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function $p(e, t, n = 200) {
  const r = kt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = kt(a.translatedBlockText) || kt(a.translated.text), c = i ? _s(i, r) : null, l = c ?? _s(kt(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Qn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Tn(e, t) {
  const n = kt(t).toLowerCase();
  if (!n || !e) return Qn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Qn(e.slice(a, s))}<mark class="reader-find-mark">${Qn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Qn(e.slice(a));
}
function Op(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Dp = /^data-[a-z0-9-]+$/;
function Ls(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Fp(e, t, n = "") {
  if (!t.length) return Tn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += Tn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Dp.test(c)).map(([c, l]) => ` ${c}="${Ls(l)}"`).join("");
    o += `<mark class="${Ls(s.className)}"${i}>${Tn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + Tn(e.slice(a), n);
}
function Oe(e) {
  return typeof e == "string" ? e : "";
}
function Bp(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function zp(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Hp(e) {
  return {
    source: Oe(e == null ? void 0 : e.source_text) || Oe(e == null ? void 0 : e.unit_source_text),
    translated: Oe(e == null ? void 0 : e.protected_translated_text) || Oe(e == null ? void 0 : e.translated_text)
  };
}
const Up = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function ll(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function jp(e) {
  const t = ll(e).sort((r, o) => Oe(r.ts).localeCompare(Oe(o.ts)));
  return t.length ? [
    { text: Oe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Oe(r.new_text),
      label: Up[Oe(r.source)] || Oe(r.source) || "修订",
      ts: Oe(r.ts),
      reason: Oe(r.reason)
    }))
  ].reverse() : [];
}
function qp(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Wp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Oe(r.finished_at) || Oe(n.finished_at) || "";
}
function Kp(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = ll(e).sort((a, s) => Oe(a.ts).localeCompare(Oe(s.ts)));
  for (const a of o) {
    const s = new Date(Oe(a.ts)).getTime(), i = Oe(a.reader_item_id) || Oe(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Oe(a.new_text));
  }
  return n;
}
const Vp = {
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
function Xp(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Vp[Oe(n.kind)] || Oe(n.kind) || "问题", o = Oe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Yp = /* @__PURE__ */ new Set(["text", "formula"]);
function ga(e) {
  return Yp.has(e);
}
function ul(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || ga(qe(n));
}
function Gp(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !ga(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Jp = 300, Zp = 72;
function Qp(e, t) {
  if (e.width >= Jp && e.height >= Zp)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const eg = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function tg(e, t, n) {
  return e.flatMap((r) => {
    if (!eg.has(qe(r.region))) return [];
    const o = nt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Cs(e, t, n) {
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
async function ng(e) {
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
const rg = "reader-text-hover-copy", og = "reader-text-hover-edit", ag = "reader-text-hover-zoom", sg = "reader-text-hover-id";
function ig(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const dl = "reader-text-hover-tools";
function er({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h(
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
const cg = 26, lg = 220;
function ug(e, t = lg) {
  return e.height < cg * 2 || e.width < t;
}
function dg({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? kr : e === "failed" ? mt : ea, { ...Ie, "aria-hidden": !0 });
}
function fg({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = A("idle"), [u, d] = A("idle"), [f] = A(() => ig()), m = P([]), v = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const k = m.current;
    return () => {
      k.forEach((T) => window.clearTimeout(T)), m.current = [];
    };
  }, [v]), !e) return null;
  const y = Ad(e.highlight.region, t), p = qe(e.highlight.region), S = (k, T) => async (E) => {
    E.preventDefault(), E.stopPropagation();
    const R = await ng(k);
    T(R ? "copied" : "failed"), m.current.push(window.setTimeout(() => T("idle"), 1200));
  }, b = p === "formula" ? "复制 LaTeX" : "复制", w = a || e.rect, g = s || (ug(w) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: w,
      children: /* @__PURE__ */ L(
        "div",
        {
          className: dl,
          "data-placement": g,
          style: g === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              er,
              {
                className: sg,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: S(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && ga(p) ? /* @__PURE__ */ h(
              er,
              {
                className: og,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(kc, { ...Ie, "aria-hidden": !0 })
              }
            ) : null,
            y ? /* @__PURE__ */ h(
              er,
              {
                className: rg,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : b,
                onClick: S(y, l),
                children: /* @__PURE__ */ h(dg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              er,
              {
                className: ag,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Od, { ...Ie, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function hg(e, t) {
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
function mg(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = nt(
      hg(e, a),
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
const pg = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', gg = 256, wn = /* @__PURE__ */ new Map();
function yg(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function fl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ac(t, { bareLatex: !0 }), o = yg(n), a = gf(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = wn.get(t);
  if (!s && (s = _c(o, r), wn.set(t, s), wn.size > gg)) {
    const i = wn.keys().next().value;
    i !== void 0 && wn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Xr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function vt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function bg(e, t) {
  const n = e.typography, r = vt(t) || 1, o = vt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Xr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = vt(n == null ? void 0 : n.fit_min_font_size_pt), u = vt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, v = vt(n == null ? void 0 : n.leading_em), y = [
    vt(n == null ? void 0 : n.padding_top_pt) || 0,
    vt(n == null ? void 0 : n.padding_right_pt) || 0,
    vt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    vt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || pg,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: v ? 1 + v : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Xr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Xr(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function wg(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: v } = e(d), y = m <= t + 0.5 && v <= n + 0.5;
    return s.set(d, y), y;
  };
  let c = o, l = a, u = Math.min(r.requestedFontSizePx, l);
  if (i(u)) {
    if (!r.exact) {
      c = u;
      for (let d = 0; d < 6 && l > c; d += 1) {
        const f = (c + l) / 2;
        i(f) ? (u = f, c = f) : l = f;
      }
    }
  } else {
    l = u, u = c;
    for (let d = 0; d < 8 && l > c; d += 1) {
      const f = (c + l) / 2;
      i(f) ? (u = f, c = f) : l = f;
    }
  }
  return Math.max(o, u);
}
const vg = 512, vn = /* @__PURE__ */ new Map();
let Po = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Po += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Po += 1;
}));
function kg(e, t, n, r) {
  return [
    Po,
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
function ya({ item: e, pageScale: t }) {
  const n = P(null), r = q(
    () => fl(e.translatedText),
    [e.translatedText]
  ), [o, a] = A(r.fallbackHtml), s = q(
    () => bg(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Re(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, v, y] = s.padding, p = Math.max(1, e.rect.width - y - m), S = Math.max(1, e.rect.height - f - v), b = kg(o, p, S, s);
    let w = vn.get(b);
    if (w === void 0 && (w = wg(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      S,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), vn.set(b, w), vn.size > vg)) {
      const g = vn.keys().next().value;
      g !== void 0 && vn.delete(g);
    }
    d.style.fontSize = `${w.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, c, l, u] = s.padding;
  return /* @__PURE__ */ h(
    "div",
    {
      className: `reader-live-translation-item${e.changedNow ? " is-changed" : ""}`,
      "data-live-translation-item": e.itemId,
      "data-live-translation-kind": e.kind,
      "data-live-translation-status": e.status,
      "data-live-translation-typography": s.exact ? "typst" : "fitted",
      style: {
        ...e.rect,
        padding: `${i}px ${c}px ${l}px ${u}px`
      },
      children: /* @__PURE__ */ h(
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
function Sg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = q(
    () => mg(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ h(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((a) => /* @__PURE__ */ h(
        ya,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Tg = dn(Sg);
function Eg({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ L("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        ya,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: qe(a.highlight.region),
            sourceText: a.highlight.box.text || "",
            rect: a.rect,
            changedAtSeq: 0,
            changedNow: !1
          },
          pageScale: s > 0 ? n / s : 1
        }
      ),
      /* @__PURE__ */ h("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const xg = dn(Eg), hl = 24, Pt = hl * 2 + 4, St = 24, Mg = 4, Rg = 6, zt = (e) => e.left + e.width, Lt = (e) => e.top + e.height;
function En(e, t) {
  const n = Math.min(zt(e), zt(t)) - Math.max(e.left, t.left), r = Math.min(Lt(e), Lt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const $s = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= zt(t) && r >= t.top && r <= Lt(t);
}, Pg = (e) => e.height > 40 && e.height > e.width * 2.5;
function Ig(e, t, n) {
  if (!t.length || e.height < St || e.width < n + 8) return null;
  const r = Math.max(...t.map(Lt)), o = zt(e) - 4 - n;
  for (const a of [r, Lt(e) - 2]) {
    const s = Math.max(e.top, a - St), i = { left: o, top: s, width: n, height: St };
    if (!t.some((c) => En(i, c) > 0)) return s - e.top;
  }
  return null;
}
function Ng(e, t) {
  const n = [], r = (a) => {
    const s = hl + Mg, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: zt(e), top: i, width: s, height: Pt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: Pt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - St - 3, width: Pt, height: St + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Lt(e), width: Pt, height: St + 3 } }), r(!0);
  const o = Ig(e, t, Pt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: zt(e) - 4 - Pt, top: e.top + o, width: Pt, height: St } }), n;
}
function Ag(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((b) => b.width > 0 && b.height > 0 && !Pg(b)), i = s.filter((b) => $s(b, t)), c = s.filter((b) => !$s(b, t)), l = n.filter((b) => b !== t && En(b, t) < t.width * t.height * 0.5), u = Ng(t, i).filter(({ box: b, overhang: w }) => {
    const g = w ? Rg : 0;
    return b.left >= -g && zt(b) <= r + g && b.top >= 0 && Lt(b) <= o;
  }), d = ({ placement: b, tailTop: w }) => w === void 0 ? { placement: b } : { placement: b, tailTop: w }, f = ({ box: b }) => !c.some((w) => En(b, w) > 0), m = u.filter((b) => b.placement !== "tail"), v = m.find((b) => f(b) && !l.some((w) => En(b.box, w) > 0));
  if (v) return d(v);
  const y = m.find(f) || u.find((b) => b.placement === "tail" && f(b));
  if (y) return d(y);
  let p = null, S = Number.POSITIVE_INFINITY;
  for (const b of u) {
    const w = c.reduce((g, k) => g + En(b.box, k), 0);
    w < S && (p = b, S = w);
  }
  return p ? d(p) : { placement: "outside" };
}
function _g(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - St - 3 : Lt(r);
  return t >= r.left - 4 && t <= r.left + Pt + 4 && n >= a && n <= a + St + 3;
}
const Yr = (e) => e.left + e.width, Gr = (e) => e.top + e.height;
function Lg(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Yr(e) || d < e.top || d > Gr(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, Yr(l)), i = Math.max(i, Gr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Yr(e) + r, s + n) - c.left, c.height = Math.min(Gr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Cg(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function $g(e, t, n, r) {
  const [o, a] = A(null);
  return Re(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Cg(s) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? Lg(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...Ag({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Cr(e) {
  return e.isComposing || e.keyCode === 229;
}
function Og({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = A(null), [i, c] = A(!1), [l, u] = A([]), [d, f] = A(""), [m, v] = A(""), [y, p] = A(!1), [S, b] = A(null), [w, g] = A([]), k = r.drafts, T = r.generation, E = _(async (x, M) => {
    if (e)
      try {
        u(jp(await e.fetchRevisions(x, M)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), b(null), g([]), v(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((M) => {
      if (x) return;
      const $ = M == null ? void 0 : M.item;
      if (!$) throw new Error("找不到这一段的译文。");
      const F = `${(M == null ? void 0 : M.item_id) || n}`, { source: O, translated: B } = Hp($);
      s({ readerItemId: n, itemId: F, source: O, current: B }), f(k.get(n) ?? B);
    }).catch((M) => {
      x || b({ tone: "error", message: (M == null ? void 0 : M.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), E(t, n), () => {
      x = !0;
    };
  }, [e, t, n, E]);
  const R = _((x) => {
    f(x), n && k.set(n, x);
  }, [n, k]), N = _(async (x, M) => {
    if (!e || !a || y) return !1;
    const $ = x ?? d;
    if (!$.trim()) return !1;
    p(!0), b(null), g([]);
    try {
      const F = await e.revise(t, a.itemId, {
        translated_text: $,
        source: "user",
        reason: (M ?? m).trim() || "在阅读页手动修改",
        ...T.current != null ? { expected_generation: T.current } : {}
      }), O = Number(F == null ? void 0 : F.generation);
      return Number.isFinite(O) && (T.current = O), k.delete(a.readerItemId), s({ ...a, current: $ }), f($), v(""), (F == null ? void 0 : F.changed) === !1 ? b({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, $), b({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), E(t, a.readerItemId), !0;
    } catch (F) {
      const O = F;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (T.current = null), b({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), g(Xp(O == null ? void 0 : O.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, y, d, m, t, o, E, k, T]), I = _(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: m,
    setReason: v,
    saving: y,
    status: S,
    issues: w,
    save: N,
    discardDraft: I
  };
}
const ml = "reader-inline-edit";
function Dg({ text: e }) {
  const [t, n] = A("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = fl(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ L("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Fg({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var I;
  const s = e.itemId, i = Og({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = A(!1), [u, d] = A(!1), f = P(null), m = Qp(e.rect, t), v = q(() => Gp(o), [o]), y = v.indexOf(s), { loaded: p } = i, S = i.saving || i.loading, b = n.blockedReason, w = !p || i.draft === p.current, { close: g, select: k } = n, T = _((x) => {
    const M = v[y + x];
    M && (k(M), a == null || a(M));
  }, [v, y, k, a]), E = _(() => {
    i.discardDraft(), g();
  }, [i, g]), R = _(async (x, M) => {
    await i.save(x, M) && g();
  }, [i, g]);
  D(() => {
    const x = (M) => {
      !M.altKey || M.key !== "ArrowUp" && M.key !== "ArrowDown" || (M.preventDefault(), T(M.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [T]), Re(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const M = m.mode === "inline" ? m.minHeight : 0;
    x.style.height = `${Math.max(M, x.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const N = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ L(Ee, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${ml} is-${m.mode}`,
        style: N,
        role: "group",
        "aria-label": `改第 ${((I = n.target) == null ? void 0 : I.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            G,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((x) => !x),
              children: p.source
            }
          ) : null,
          b ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: b }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            jn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: S || !!b,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), w || R()) : x.key === "Escape" && (x.preventDefault(), E());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Dg, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => T(-1), children: /* @__PURE__ */ h(Dd, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= v.length - 1, onClick: () => T(1), children: /* @__PURE__ */ h(Fd, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Ir,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: S || !!b || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  Cr(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), w || R()) : x.key === "Escape" && (x.preventDefault(), E()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ L(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ h(Bd, { ...Ie, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(G, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: E, children: "取消" }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: S || !!b || w || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ h("li", { children: x }, x)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, M) => {
            const $ = x.text === p.current, F = [qp(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": x.label, "data-current": $ ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  F,
                  $ ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                $ ? null : /* @__PURE__ */ h(
                  G,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: S || !!b,
                    onClick: () => {
                      R(x.text, `回到「${F.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${M}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Os = 6e3;
function pl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function gl(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Os && (s *= Os / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Vn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = P(null), [i, c] = A({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), v = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = gl(n, m, r, v), p = s.current, S = p == null ? void 0 : p.getContext("2d");
        if (!p || !S) return;
        p.width = y.canvasWidth, p.height = y.canvasHeight, c({ status: "loading", cssHeight: y.cssHeight });
        const b = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), w = f.render({ canvasContext: S, viewport: b });
        d = w, await w.promise, u || c({ status: "ready", cssHeight: y.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((m) => ({ status: "error", cssHeight: m.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ L(
    "div",
    {
      className: `reader-region-canvas${o ? ` ${o}` : ""}`,
      "data-status": i.status,
      style: { width: r, height: i.cssHeight || void 0 },
      children: [
        /* @__PURE__ */ h("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ h("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Bg = 1600, $r = { left: 0, top: 0, width: 1, height: 1 };
function yl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function zg(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function Hg(e, t, n = $r, r = Bg) {
  const o = await e.getPage(t), a = gl(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, yl(s);
}
async function Ug(e, t = $r) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), yl(s);
}
function jg(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function bl(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const kn = /* @__PURE__ */ new Map(), qg = 512;
function Ds(e) {
  let t = kn.get(e);
  if (!t && (t = yf(e, !1).then(bl), kn.set(e, t), kn.size > qg)) {
    const n = kn.keys().next().value;
    n !== void 0 && kn.delete(n);
  }
  return t;
}
function Wg(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Fs = "rgb(40, 110, 215)", Kg = 70, Vg = 1400, Xg = 520, Yg = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Gg(e) {
  if (Yg() || typeof e.animate != "function") return;
  const t = Wg(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Fs }, { color: Fs, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Jg(e, t, n) {
  return !t || !n ? Ds(e) : n(t).then((r) => bl(r) ?? Ds(e));
}
function Zg({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = q(() => {
    const p = /* @__PURE__ */ new Map(), S = [...e.blocks, ...e.tables.flatMap((b) => b.blocks)];
    for (const b of S) for (const w of b.lines) for (const g of w.items) "tex" in g && p.set(g.tex, g.svg);
    return [...p];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([S, b]) => [S, await Jg(S, b, s)])).then((S) => {
      p && f(new Map(S));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, v = P(null);
  D(() => {
    const p = v.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const S = [...p.querySelectorAll(".reader-layout-block")];
    for (const g of S) g.removeAttribute("data-risen");
    const b = /* @__PURE__ */ new Set(), w = new IntersectionObserver((g) => {
      for (const k of g) {
        if (!k.isIntersecting) continue;
        const T = k.target;
        T.setAttribute("data-risen", "run"), w.unobserve(T);
        const E = T.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          b.delete(R), T.setAttribute("data-risen", "done");
        }, Math.min(E * Kg, Vg) + Xg + 100);
        b.add(R);
      }
    }, { threshold: 0.2 });
    for (const g of S) w.observe(g);
    return () => {
      w.disconnect();
      for (const g of b) clearTimeout(g);
    };
  }, [a, e]);
  const y = (p) => {
    var S;
    `${((S = globalThis.getSelection) == null ? void 0 : S.call(globalThis)) || ""}`.trim() || Gg(p.currentTarget);
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      ref: v,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, S) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: gn(p.fill) }, `erase:${S}`)),
        e.covers.map((p, S) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: gn(p.fill)
          },
          `${p.block}:${S}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((S) => /* @__PURE__ */ h("rect", { x: S.rect[0], y: S.rect[1], width: S.rect[2] - S.rect[0], height: S.rect[3] - S.rect[1], fill: gn(S.fill) }, `${p.id}:cover`)),
          ...p.rules.map((S, b) => /* @__PURE__ */ h("rect", { x: S.rect[0], y: S.rect[1], width: S.rect[2] - S.rect[0], height: S.rect[3] - S.rect[1], fill: gn(S.fill) }, `${p.id}:rule:${b}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, S) => {
          const b = gn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: b,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": S, color: b },
              children: p.lines.map((w, g) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                c ? Qg(w, c).map(([k, T], E) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: w.baseline - p.fontSize * 0.9,
                    width: T - k,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${E}`
                )) : null,
                w.items.map((k, T) => {
                  const E = `${g}:${T}`;
                  if ("tex" in k) {
                    const R = d.get(k.tex);
                    if (!R) return null;
                    const N = sh(k, w.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: N.y,
                        width: N.width,
                        height: N.height,
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": w.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      E
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: k.x,
                      y: w.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    E
                  );
                }),
                l ? ey(w, l).map(({ mark: k, x0: T, x1: E }, R) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: T, y: w.baseline - p.fontSize * 0.9, width: E - T, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: T, x2: E, y1: w.baseline + p.fontSize * 0.18, y2: w.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, g))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Qg(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = ba(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(wl(e, s, s + n.length));
  return a;
}
function ba(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function wl(e, t, n) {
  const { starts: r } = ba(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function ey(e, t) {
  if (!e.items.length) return [];
  const { text: n } = ba(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = wl(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function wa({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var w;
  const [d, f] = A(null), m = e.pages.has(t);
  D(() => {
    if (!m) return;
    let g = !0;
    return e.loadPage(t).then((k) => {
      g && f({ source: e, page: t, data: k });
    }), () => {
      g = !1;
    };
  }, [e, t, m]);
  const v = q(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), y = q(() => (g) => e.loadMath(g), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const S = d.data;
  if (!S) return null;
  const b = ((w = e.background) == null ? void 0 : w.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Ee, { children: [
    i && b ? /* @__PURE__ */ h(Vn, { pdf: i, page: b, region: $r, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Zg,
      {
        page: S,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: y,
        fontByKey: v,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const vl = qt(null), kl = qt(null);
function ty({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(vl.Provider, { value: e, children: /* @__PURE__ */ h(kl.Provider, { value: t, children: n }) });
}
function We() {
  return Et(vl);
}
function Xn() {
  return Et(kl);
}
const Sl = 1.414;
function ny({
  pageNumber: e,
  width: t,
  devicePixelRatio: n,
  pane: r,
  active: o = !1,
  textLayer: a = !0,
  syncedMinHeight: s = 0,
  onMetrics: i,
  cachedAspect: c,
  onAspectChange: l,
  sentinelRef: u,
  regionHighlight: d = null,
  regionTargets: f = [],
  hoveredRegionId: m,
  onHoverRegion: v,
  liveTranslationLayout: y,
  liveTranslationPage: p,
  showLiveTranslation: S = r === "source",
  liveTranslationMissing: b = !1
}) {
  var ie, se;
  const w = We(), g = w == null ? void 0 : w.revisedBlocks, k = w == null ? void 0 : w.blockEdit, T = k == null ? void 0 : k.pendingEdits, E = w == null ? void 0 : w.editBlock, R = (w == null ? void 0 : w.findTerm) || "", N = r === "translated" ? "translated" : w != null && w.compareVersion ? "compare" : "source", I = r === "translated" ? (w == null ? void 0 : w.translatedLayout) ?? null : null, x = !!(I != null && I.source.pages.has(e)), M = w == null ? void 0 : w.textMarks, $ = q(
    () => M ? ({ str: W }) => Fp(W, M(W), R) : R ? ({ str: W }) => Tn(W, R) : void 0,
    [R, M]
  ), F = P(c ?? Sl), [O, B] = A(F.current);
  D(() => {
    c != null && Math.abs(c - F.current) >= 1e-3 && (F.current = c, B(c));
  }, [c]);
  const V = P(u);
  V.current = u;
  const K = P(null), ne = P((W) => {
    var ee;
    K.current = W, (ee = V.current) == null || ee.call(V, W);
  }).current, Z = P(null), re = P(`${t}@${n}`);
  Re(() => {
    const W = `${t}@${n}`;
    re.current !== W && (re.current = W, o && oy(K.current, Z.current));
  }, [o, n, t]), D(() => {
    o || Jr(Z.current);
  }, [o]), D(() => () => Jr(Z.current), []);
  const J = Math.max(120, Math.floor(t * O)), me = Math.max(J, Math.ceil(s || 0)), we = nt(d, t, J), le = q(
    () => tg(f, t, J),
    [J, f, t]
  ), [ae, te] = A(null), ue = typeof v == "function", ge = ue ? m ?? null : ae, xe = (W) => {
    ue ? W !== (m ?? null) && (v == null || v(W)) : te((ee) => ee === W ? ee : W);
  }, j = q(
    () => le.find((W) => W.itemId === ge) || null,
    [ge, le]
  ), H = r === "translated" && ((ie = k == null ? void 0 : k.target) == null ? void 0 : ie.itemId) || "", C = q(
    () => H && le.find((W) => W.itemId === H) || null,
    [H, le]
  ), Y = $g(K, o ? j : null, le, t), ce = (W) => {
    var ke, Ne, Me, De;
    if (W.pointerType === "touch") return;
    if (w != null && w.pointerTaken) {
      xe(null);
      return;
    }
    if (W.buttons !== 0) {
      xe(null);
      return;
    }
    if ((Ne = (ke = W.target) == null ? void 0 : ke.closest) != null && Ne.call(ke, `.${dl}`) || (De = (Me = W.target) == null ? void 0 : Me.closest) != null && De.call(Me, `.${ml}`)) return;
    const ee = W.currentTarget.getBoundingClientRect(), de = W.clientX - ee.left, he = W.clientY - ee.top;
    if (_g(Y, de, he)) return;
    const fe = Cs(le, de, he);
    xe((fe == null ? void 0 : fe.itemId) || null);
  }, pe = (W) => {
    if (W.pointerType === "mouse") return;
    const ee = W.currentTarget.getBoundingClientRect(), de = Cs(
      le,
      W.clientX - ee.left,
      W.clientY - ee.top
    );
    xe((de == null ? void 0 : de.itemId) || null);
  }, Q = (W) => {
    !Number.isFinite(W) || W <= 0 || Math.abs(F.current - W) < 1e-3 || (F.current = W, B(W), l == null || l(e, W));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: ne,
      [Ae]: e,
      [Ce]: r,
      [Ar]: J,
      className: da,
      onPointerMoveCapture: ce,
      onPointerDown: pe,
      onDoubleClick: (W) => {
        const ee = w == null ? void 0 : w.zoomBlock;
        !ee || w != null && w.pointerTaken || !j || qe(j.highlight.region) === "figure" && (W.preventDefault(), ee(j.itemId));
      },
      onPointerLeave: (W) => {
        W.pointerType === "mouse" && xe(null);
      },
      style: {
        width: t,
        height: me,
        minHeight: me
      },
      children: [
        o ? /* @__PURE__ */ h(
          vd,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !x,
            customTextRenderer: $,
            renderAnnotationLayer: !1,
            className: Kc,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Tr,
                style: { width: t, height: J }
              }
            ),
            onLoadSuccess: (W) => {
              try {
                const ee = W.getViewport({ scale: 1 });
                if (ee.width > 0) {
                  const de = ee.height / ee.width;
                  Q(de);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Jr(Z.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Tr,
            style: { width: t, height: J },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: Z, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        we ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: we,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && S ? /* @__PURE__ */ h(
          Tg,
          {
            layoutPage: y,
            pageState: p,
            width: t,
            height: J
          }
        ) : null,
        o && S && b ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (T != null && T.size) ? /* @__PURE__ */ h(xg, { targets: le, edits: T, width: t, excludeId: C == null ? void 0 : C.itemId }) : null,
        o && C && k ? /* @__PURE__ */ h(
          Fg,
          {
            target: C,
            page: { width: t, height: J },
            edit: k,
            showSource: !!(w != null && w.editShowsSource),
            regions: w == null ? void 0 : w.regions,
            jumpToBlock: w == null ? void 0 : w.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: le.filter((W) => g.has(W.itemId)).map((W) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": W.itemId,
            style: { left: W.rect.left, top: W.rect.top, height: W.rect.height }
          },
          W.itemId
        )) }) : null,
        o && I && x ? /* @__PURE__ */ h(
          wa,
          {
            source: I.source,
            page: e,
            width: t,
            height: J,
            fontFamily: I.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: M,
            coverWhileLoading: !0
          }
        ) : null,
        (se = w == null ? void 0 : w.pageLayers) == null ? void 0 : se.map((W) => /* @__PURE__ */ h(Rr, { children: W.render({ page: e, width: t, height: J, pane: N, active: o }) }, W.id)),
        /* @__PURE__ */ h(
          fg,
          {
            target: o && !(w != null && w.pointerTaken) && (j == null ? void 0 : j.itemId) !== (C == null ? void 0 : C.itemId) ? j : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: j && (g == null ? void 0 : g.get(j.itemId)) || 0,
            onEdit: E,
            onZoom: w == null ? void 0 : w.zoomBlock,
            frameRect: Y == null ? void 0 : Y.rect,
            placement: Y == null ? void 0 : Y.placement,
            tailTop: Y == null ? void 0 : Y.tailTop
          }
        )
      ]
    }
  );
}
const ry = dn(ny);
function oy(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Jr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Zr = 5, ay = "120% 0px", sy = 120, iy = "25% 0px";
let Bs = 1;
const zs = /* @__PURE__ */ new WeakMap();
function cy(e) {
  if (!e) return 0;
  const t = zs.get(e);
  if (t) return t;
  const n = Bs;
  return Bs += 1, zs.set(e, n), n;
}
function ly() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const uy = bd(
  function({
    pane: t,
    url: n = "",
    preloadedFile: r = null,
    userZoom: o = 1,
    visible: a = !0,
    emptyLabel: s = "暂无 PDF",
    scrollRoot: i = null,
    pageWidthOverride: c = null,
    spread: l = "off",
    rowHeights: u,
    onMetrics: d,
    onLoadSuccess: f,
    onOutline: m,
    onDocument: v,
    onMissingPart: y,
    onLoadError: p,
    onNumPagesChange: S,
    activeRegion: b = null,
    regions: w = [],
    readerMetadata: g = null,
    hoveredRegionId: k = null,
    onHoverRegion: T,
    liveTranslation: E,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: N = "",
    paneAction: I
  }, x) {
    Dc();
    const { file: M, loading: $, error: F } = Hf(n, r), O = `${n}\0${cy(M)}`, B = P(O);
    B.current = O;
    const [V, K] = A(null), ne = q(() => {
      const z = $f(M);
      if (!z) return null;
      if ("ranged" in z) {
        const U = Oc(z.ranged, {
          onFailure: () => K({ identity: O, retry: U.retry })
        });
        return { range: U };
      }
      return z;
    }, [M, n]), Z = (V == null ? void 0 : V.identity) === O ? V : null, [re, J] = A(0), me = re > 0;
    D(() => {
      if (!(!Z || !y))
        return y(t, { opened: me, retry: () => {
          K(null), Z.retry();
        } }), () => y(t, null);
    }, [Z, y, me, t]);
    const [we, le] = A(""), [ae, te] = A(null), [ue, ge] = A(480), xe = P(null), j = P(0), H = q(() => ly(), []), C = q(() => ({
      cMapUrl: cn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: cn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: $c,
      disableAutoFetch: !0
    }), []);
    Zo(x, () => ae, [ae]), D(() => {
      const z = (be) => {
        j.current = be, ge(be);
      }, U = (be) => {
        const _e = zh(be, j.current);
        if (_e !== "ignore") {
          if (xe.current && clearTimeout(xe.current), _e === "immediate") {
            z(be);
            return;
          }
          xe.current = setTimeout(() => z(be), Jc);
        }
      }, oe = !!(c && c >= 80);
      U(oe ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Pe = !oe && i && typeof ResizeObserver < "u" ? new ResizeObserver((be) => {
        var _e, Be;
        U(((Be = (_e = be[0]) == null ? void 0 : _e.contentRect) == null ? void 0 : Be.width) ?? i.clientWidth);
      }) : null;
      return Pe && i && Pe.observe(i), () => {
        Pe == null || Pe.disconnect(), xe.current && clearTimeout(xe.current);
      };
    }, [c, i, a]);
    const Y = q(
      () => Dh(ue, o),
      [ue, o]
    ), [ce, pe] = A(() => /* @__PURE__ */ new Map()), [Q, ie] = A(() => /* @__PURE__ */ new Set()), [se, W] = A(() => /* @__PURE__ */ new Set()), ee = P(/* @__PURE__ */ new Map()), de = P(null), he = P(null), [fe, ke] = A(() => /* @__PURE__ */ new Set()), Ne = P(/* @__PURE__ */ new Map()), Me = _((z, U) => {
      pe((oe) => {
        if (oe.get(z) === U) return oe;
        const ye = new Map(oe);
        return ye.set(z, U), ye;
      });
    }, []), De = _((z, U) => {
      const oe = ee.current, ye = oe.get(z), Pe = [de.current, he.current];
      if (ye)
        for (const be of Pe)
          try {
            be == null || be.unobserve(ye);
          } catch {
          }
      if (U) {
        oe.set(z, U);
        for (const be of Pe)
          try {
            be == null || be.observe(U);
          } catch {
          }
      } else
        oe.delete(z);
    }, []), Te = P(/* @__PURE__ */ new Map()), Ke = _((z) => {
      const U = Te.current;
      let oe = U.get(z);
      return oe || (oe = (ye) => De(z, ye), U.set(z, oe)), oe;
    }, [De]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Ne.current, U = new IntersectionObserver(
        (oe) => {
          const { entering: ye, leaving: Pe } = Mp(oe, (be) => ee.current.get(be));
          if ((ye.length || Pe.length) && ie((be) => {
            let _e = null;
            for (const Be of ye)
              be.has(Be) || (_e = _e || new Set(be), _e.add(Be));
            for (const Be of Pe)
              be.has(Be) && (_e = _e || new Set(be), _e.delete(Be));
            return _e || be;
          }), ye.length) {
            for (const be of ye) {
              const _e = z.get(be);
              _e && (clearTimeout(_e), z.delete(be));
            }
            W((be) => {
              let _e = null;
              for (const Be of ye)
                be.has(Be) || (_e = _e || new Set(be), _e.add(Be));
              return _e || be;
            });
          }
          for (const be of Pe)
            z.has(be) || z.set(be, setTimeout(() => {
              z.delete(be), W((_e) => {
                if (!_e.has(be)) return _e;
                const Be = new Set(_e);
                return Be.delete(be), Be;
              });
            }, sy));
        },
        { root: i, rootMargin: ay, threshold: 0 }
      );
      de.current = U;
      for (const oe of ee.current.values())
        try {
          U.observe(oe);
        } catch {
        }
      return () => {
        U.disconnect(), de.current === U && (de.current = null);
        for (const oe of z.values()) clearTimeout(oe);
        z.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (U) => {
          ke((oe) => {
            let ye = null;
            for (const Pe of U) {
              const be = Lr(Pe.target);
              !Number.isFinite(be) || Pe.isIntersecting === oe.has(be) || (ye = ye || new Set(oe), Pe.isIntersecting ? ye.add(be) : ye.delete(be));
            }
            return ye || oe;
          });
        },
        { root: i, rootMargin: iy, threshold: 0 }
      );
      he.current = z;
      for (const U of ee.current.values())
        try {
          z.observe(U);
        } catch {
        }
      return () => {
        z.disconnect(), he.current === z && (he.current = null);
      };
    }, [i]);
    const rt = !!i && typeof IntersectionObserver < "u";
    Re(() => {
      J(0), le(""), ie(/* @__PURE__ */ new Set()), W(/* @__PURE__ */ new Set()), pe(/* @__PURE__ */ new Map()), ee.current.clear();
      const z = Ne.current;
      for (const U of z.values()) clearTimeout(U);
      z.clear(), S == null || S(0, t);
    }, [O, S, t]);
    const gt = _(
      (z) => {
        if (B.current !== O) return;
        const U = z.numPages;
        J(U), le(""), S == null || S(U, t), f == null || f({ numPages: U, pane: t }), v && typeof z.getPage == "function" && v(z, t), m && typeof z.getOutline == "function" && Ep(z).then((oe) => {
          B.current === O && m(oe, t);
        }, () => {
        });
      },
      [O, f, m, v, S, t]
    ), ct = _(
      (z) => {
        if (B.current !== O) return;
        const U = (z == null ? void 0 : z.message) || "PDF 解析失败";
        le(U), J(0), S == null || S(0, t), p == null || p(z, t);
      },
      [O, p, S, t]
    ), Xe = q(
      () => re > 0 ? Array.from({ length: re }, (z, U) => U + 1) : [],
      [re]
    );
    D(() => {
      typeof IntersectionObserver < "u" || W(new Set(Xe));
    }, [Xe]);
    const ot = q(
      () => et(b, g, t),
      [b, g, t]
    ), Ye = q(() => {
      const z = /* @__PURE__ */ new Map();
      for (const U of w) {
        const oe = et(U, g, t);
        if (!oe) continue;
        const ye = z.get(oe.box.page) || [];
        ye.push(oe), z.set(oe.box.page, ye);
      }
      return z;
    }, [t, g, w]), at = q(() => {
      const z = /* @__PURE__ */ new Set();
      if (!k) return z;
      for (const [U, oe] of Ye)
        oe.some((ye) => ye.itemId === k) && z.add(U);
      return z;
    }, [k, Ye]), ze = q(() => {
      if (re === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Xe);
      if (Q.size === 0) {
        const ye = Math.min(re, Zr * 2 + 1);
        return new Set(Array.from({ length: ye }, (Pe, be) => be + 1));
      }
      const U = /* @__PURE__ */ new Set(), oe = l === "off" ? Zr : Zr * 2;
      for (const ye of Q)
        for (let Pe = -oe; Pe <= oe; Pe++) {
          const be = ye + Pe;
          be >= 1 && be <= re && U.add(be);
        }
      return U;
    }, [re, Xe, i, a, Q, l]), yt = !n || !!F || !!we, X = n && (F || we) || s;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: te,
        className: `reader-panel ${Ze}${a ? "" : " is-hidden"}`,
        [Ce]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (E == null ? void 0 : E.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          I ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: I }) : null,
          N ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: N })
          ] }) : null,
          yt && !$ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: X }) : null,
          $ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          ne && !F ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${Y}px` },
              children: /* @__PURE__ */ h(
                kd,
                {
                  file: ne,
                  loading: null,
                  error: null,
                  options: C,
                  onLoadSuccess: gt,
                  onLoadError: ct,
                  className: "reader-react-pdf-document",
                  children: Xe.map((z) => {
                    if (ze.has(z))
                      return /* @__PURE__ */ h(
                        ry,
                        {
                          pane: t,
                          pageNumber: z,
                          width: Y,
                          devicePixelRatio: H,
                          active: se.has(z),
                          textLayer: !rt || fe.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: ce.get(z),
                          onAspectChange: Me,
                          sentinelRef: Ke(z),
                          regionHighlight: (ot == null ? void 0 : ot.box.page) === z ? ot : null,
                          regionTargets: Ye.get(z),
                          hoveredRegionId: k && at.has(z) ? k : null,
                          onHoverRegion: T,
                          liveTranslationLayout: E == null ? void 0 : E.layoutByPage.get(z - 1),
                          liveTranslationPage: E == null ? void 0 : E.pagesByPage.get(z - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: Ym(E, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const oe = ce.get(z) ?? Sl, ye = Math.max(120, Math.floor(Y * oe)), Pe = Math.max(ye, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ke(z),
                        [Ae]: z,
                        [Ce]: t,
                        [Ar]: ye,
                        className: `${da} is-placeholder`,
                        style: {
                          width: Y,
                          height: Pe,
                          minHeight: Pe
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Tr,
                            style: { width: Y, height: ye },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${z}`
                    );
                  })
                },
                O
              )
            }
          ) : null
        ]
      }
    );
  }
), Hs = dn(uy), dy = 2e3, fy = 6, hy = 500, Us = "reader-react-resizing";
function my(e, t) {
  const n = P(null), r = P(null);
  Re(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const g = py(e), k = rn(e, g);
      if (!k) return;
      s = { pane: g, progress: k, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, v = 0, y = l;
    const p = /* @__PURE__ */ new WeakMap(), S = typeof ResizeObserver > "u" ? null : new ResizeObserver((g) => {
      let k = !1;
      for (const T of g) {
        const E = Math.round(T.contentRect.height);
        p.has(T.target) && p.get(T.target) !== E && (k = !0), p.set(T.target, E);
      }
      k && Bt(e, c, "auto", i);
    }), b = () => {
      var g;
      d && clearTimeout(d), cancelAnimationFrame(u), S == null || S.disconnect(), e.classList.remove(Us);
      for (const k of js) e.removeEventListener(k, b);
      ((g = r.current) == null ? void 0 : g.stop) === b && (r.current = null);
    }, w = () => {
      Bt(e, c, "auto", i);
      const g = e.scrollHeight;
      v = g === m ? v + 1 : 0, m = g;
      const k = performance.now() - y;
      v >= fy && (g !== f || k > hy) || k > dy ? b() : u = requestAnimationFrame(w);
    };
    for (const g of js) e.addEventListener(g, b, { passive: !0 });
    for (const g of Array.from(e.children)) S == null || S.observe(g);
    e.classList.add(Us), r.current = { ...s, stop: b }, d = setTimeout(() => {
      d = null, y = performance.now(), f = e.scrollHeight, m = f, v = 0, u = requestAnimationFrame(w);
    }, Jc);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function py(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ae}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ce) || null;
  }
  return null;
}
const js = ["wheel", "touchstart", "keydown", "pointerdown"], gy = 3;
function Tl(e, t) {
  let n = null;
  const r = (c) => {
    if (c.button !== 1) return;
    c.stopPropagation();
    const l = n ? null : t(c.target);
    l && (n = { id: c.pointerId, x: c.clientX, y: c.clientY, drag: l, moving: !1 });
  }, o = (c) => {
    if (c.pointerId !== (n == null ? void 0 : n.id)) return;
    if (c.stopPropagation(), !(c.buttons & 4)) {
      a(c);
      return;
    }
    const [l, u] = [c.clientX - n.x, c.clientY - n.y];
    if (!n.moving) {
      if (Math.hypot(l, u) < gy) return;
      n.moving = !0, e.setPointerCapture(c.pointerId), e.style.cursor = n.drag.cursor;
    }
    n.drag.move(l, u);
  }, a = (c) => {
    c.pointerId === (n == null ? void 0 : n.id) && (c.stopPropagation(), n = null, e.style.cursor = "");
  }, i = [["pointerdown", r], ["pointermove", o], ["pointerup", a], ["pointercancel", a], ["mousedown", (c) => {
    c.button === 1 && c.preventDefault();
  }]];
  for (const [c, l] of i) e.addEventListener(c, l, !0);
  return () => {
    e.style.cursor = "";
    for (const [c, l] of i) e.removeEventListener(c, l, !0);
  };
}
function yy(e) {
  D(() => {
    if (e)
      return Tl(e, (t) => {
        var a;
        const n = ((a = t.closest) == null ? void 0 : a.call(t, `.${Ze}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (s, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - s);
          }
        };
      });
  }, [e]);
}
function by(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function wy(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Ze)) && ((n = e.hasAttribute) != null && n.call(e, Ce)));
}
function vy(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!wy(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Ze}[${Ce}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = by(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function ky(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function Sy(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const qs = 12;
function va(e) {
  return Array.from(e.querySelectorAll(`.${Ze}[${Ce}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Ty(e) {
  const t = e.getBoundingClientRect();
  return va(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Ce) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Ey(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function xy(e, t) {
  return e ? va(e).find((n) => n.getAttribute(Ce) === t) ?? null : null;
}
function My({ shellEl: e }) {
  const [t, n] = A([]), r = P(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Ty(e);
      n((i) => Ey(i, s) ? i : s);
    }));
  }, [e]);
  D(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of va(e))
          i.observe(d), d.firstElementChild && i.observe(d.firstElementChild);
      }
    };
    c();
    const l = s && typeof s.MutationObserver < "u" ? new s.MutationObserver(() => {
      c(), o();
    }) : null, u = e.firstElementChild;
    return l && u && l.observe(u, { childList: !0, attributes: !0, attributeFilter: ["class"], subtree: !1 }), () => {
      e.removeEventListener("scroll", o, { capture: !0 }), i == null || i.disconnect(), l == null || l.disconnect(), r.current && cancelAnimationFrame(r.current), r.current = 0;
    };
  }, [e, o]);
  const a = t.filter((s) => s.scrollWidth - s.width > 1);
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(Ry, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function Ry({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - qs * 2), r = ky(e, n), o = P(null);
  if (!r) return null;
  const a = (f) => {
    const m = xy(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, v;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (v = (m = f.currentTarget).setPointerCapture) == null || v.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + Sy(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, v, y;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (y = (v = f.currentTarget).releasePointerCapture) == null || y.call(v, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), v = f.clientX - m.left, y = e.width * 0.8;
    a(e.scrollLeft + (v < r.offset ? -y : y));
  }, u = e.pane === "translated" ? "译文栏左右滚动" : "原文栏左右滚动", d = Math.max(0, e.scrollWidth - e.width);
  return /* @__PURE__ */ h(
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
      style: { left: e.left + qs, width: n },
      onPointerDown: l,
      children: /* @__PURE__ */ h(
        "div",
        {
          className: "reader-pane-scrollbar-thumb",
          style: { width: r.size, transform: `translateX(${r.offset}px)` },
          onPointerDown: s,
          onPointerMove: i,
          onPointerUp: c,
          onPointerCancel: c
        }
      )
    }
  );
}
function El(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Py(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Iy({ compare: e, onDone: t }) {
  return /* @__PURE__ */ L("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(
        G,
        {
          className: "reader-version-compare-item",
          "data-version-id": n.versionId,
          "aria-current": o ? "true" : void 0,
          disabled: r,
          onClick: () => {
            e.choose(n.versionId), t();
          },
          children: [
            /* @__PURE__ */ h("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: El(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(kr, { ...Ie, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(zd, { ...Ie, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ L("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ L(
        G,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(kr, { ...Ie, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ L(
        G,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(mt, { ...Ie, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Ws({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Py(t), a = [e === "compare" ? "对比" : "正在读", r, El(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function Ny({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return Re(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Ce}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Ce}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Ws, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Ws, { role: "reading", ...n }) }) : null
  ] });
}
const Ay = () => () => {
}, Ks = () => null;
function _y({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Ly(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Cy(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function $y(e) {
  const t = We(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, v = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Kn, y = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, S = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), b = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, w = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, g = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, k = (t == null ? void 0 : t.compareVersion) ?? null, T = (k == null ? void 0 : k.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", E = (t == null ? void 0 : t.translatedLayout) ?? null, R = E ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", N = k ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, I = E ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), M = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), $ = t == null ? void 0 : t.onPdfOutline, F = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), B = e.regions ?? (t == null ? void 0 : t.regions) ?? [], V = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), K = (t == null ? void 0 : t.regionHover) ?? null, [ne, Z] = A(null), re = Wt(
    K ? K.subscribe : Ay,
    K ? () => K.get().itemId : Ks,
    K ? () => K.get().itemId : Ks
  ), J = K ? re : ne, me = _((j) => {
    K ? K.set(j, "pdf") : Z(j);
  }, [K]), we = _y({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), ae = Number.isFinite(p) && p > 0 ? Ly(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !we.compareMode && y === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  my(m, ae), vy(m, we.compareMode), yy(m);
  const [te, ue] = A({}), ge = _((j, H) => {
    ue((C) => ({ ...C, [j]: H }));
  }, []), xe = [we.showSource && te.source, we.showTranslated && te.translated].filter((j) => !!j);
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: f,
        className: Wc,
        "data-reader-region-count": B.length,
        "data-reader-structured-region-count": B.filter(Pr).length,
        "data-reader-metadata-ready": V ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${ua} reader-mode-${we.mode}`,
              "data-reader-mode": we.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                b ? /* @__PURE__ */ h(
                  Hs,
                  {
                    pane: "source",
                    url: T,
                    preloadedFile: N,
                    userZoom: v,
                    visible: we.showSource,
                    scrollRoot: m,
                    pageWidthOverride: ae,
                    spread: y,
                    rowHeights: we.compareMode ? S : void 0,
                    onMetrics: x,
                    emptyLabel: g ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: M,
                    onOutline: k ? void 0 : $,
                    onDocument: k ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: O,
                    regions: (k == null ? void 0 : k.regions) ?? B,
                    readerMetadata: V,
                    hoveredRegionId: J,
                    onHoverRegion: me,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Cy(a) : "",
                    paneAction: d && we.showTranslated ? /* @__PURE__ */ L(Ee, { children: [
                      e.sourcePaneAction,
                      /* @__PURE__ */ h(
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
                  k ? `compare:${k.url}` : "source"
                ) : null,
                w ? /* @__PURE__ */ h(
                  Hs,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: I,
                    userZoom: v,
                    visible: we.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: ae,
                    spread: y,
                    rowHeights: we.compareMode ? S : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: M,
                    onOutline: E ? void 0 : $,
                    onDocument: E ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: O,
                    regions: B,
                    readerMetadata: V,
                    hoveredRegionId: J,
                    onHoverRegion: me,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  E ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(My, { shellEl: m }),
          k ? /* @__PURE__ */ h(Ny, { shellEl: m, left: k.left, right: k.right }) : null
        ]
      }
    ),
    xe.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: xe.every((j) => j.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(G, { variant: "ghost", size: "sm", onClick: () => xe.forEach((j) => j.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Oy = 72, tr = 1500, Dy = 2e3, Fy = 1200;
function By(e, t) {
  return e - t < Oy;
}
function zy(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Hy(e, t) {
  const [n, r] = A(!0), o = P(null), a = P(!1), s = P(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var g;
    const u = (g = e.current) == null ? void 0 : g.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (k) => {
      k.pointerType !== "touch" && (By(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(tr)));
    }, v = () => {
      a.current && (a.current = !1, c(tr));
    }, y = (k) => {
      s.current = k.target instanceof Element && zy(k.target), s.current && (i(), r(!0));
    }, p = (k) => {
      var R;
      const T = k.relatedTarget;
      if (T instanceof Node && ((R = e.current) != null && R.contains(T))) return;
      const E = s.current;
      s.current = !1, E && !a.current && c(tr);
    }, S = () => {
      a.current || (r(!0), c(tr));
    }, b = () => {
      s.current = !1;
    }, w = e.current;
    return c(Dy), w == null || w.addEventListener("focusin", y), w == null || w.addEventListener("focusout", p), w == null || w.addEventListener("pointerdown", b), u.addEventListener("scroll", S, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", v), window.addEventListener("resize", f), () => {
      i(), w == null || w.removeEventListener("focusin", y), w == null || w.removeEventListener("focusout", p), w == null || w.removeEventListener("pointerdown", b), u.removeEventListener("scroll", S, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", v), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = P(t);
  return D(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(Fy)));
  }, [t, c]), n;
}
const en = [
  { id: "source", label: "原文", Icon: Sc },
  { id: "compare", label: "对照", Icon: Tc },
  { id: "translated", label: "译文", Icon: Ec }
];
function Uy(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function xl(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Ml({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = Uy(e.state);
    return /* @__PURE__ */ L("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ L(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${n}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(Hd, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ L(
        G,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(Ud, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
    G,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(jd, { ...ve, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function jy(e) {
  const t = We(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = P(null), l = Hy(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: c, "data-revealed": l ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: en.map(({ id: u, label: d, Icon: f }) => {
          const m = n === u, v = xl({
            id: u,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ L(Rr, { children: [
            /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${m ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": m,
                "aria-label": d,
                title: v ? `${d} 需要文档任务` : d,
                disabled: v,
                onClick: () => o(u),
                children: /* @__PURE__ */ h(f, { ...ve, "aria-hidden": !0 })
              }
            ),
            u === "compare" ? e.compareExtra : null
          ] }, u);
        }) }),
        /* @__PURE__ */ h(Ml, { liveTranslation: a, completion: s })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Rl({ children: e }) {
  const [t, n] = A(!1), r = P(null), o = () => n(!1);
  return D(() => {
    if (!t) return;
    const a = (i) => {
      var c;
      (c = r.current) != null && c.contains(i.target) || o();
    }, s = (i) => {
      i.key === "Escape" && o();
    };
    return document.addEventListener("pointerdown", a, !0), document.addEventListener("keydown", s), () => {
      document.removeEventListener("pointerdown", a, !0), document.removeEventListener("keydown", s);
    };
  }, [t]), /* @__PURE__ */ L("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(qd, { ...ve, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function ht({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ L(G, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ L("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(G, { className: r, ...o, children: n });
}
const Pl = [];
function qy() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Pl;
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
function Vs(e, t) {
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
function Wy(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Ky(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Vy(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Xy(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Yy(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Gy(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Jy(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Or = qt(null), Il = qt(null);
function Zy({ api: e, store: t, children: n }) {
  const r = q(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Or.Provider, { value: r, children: n });
}
function Je() {
  const e = Et(Or);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Qy = () => () => {
}, Xs = () => Pl;
function eb(e) {
  return Wt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Dr() {
  var t;
  const e = (t = Et(Or)) == null ? void 0 : t.store;
  return Wt((e == null ? void 0 : e.subscribe) ?? Qy, (e == null ? void 0 : e.getSnapshot) ?? Xs, (e == null ? void 0 : e.getSnapshot) ?? Xs);
}
function pt(e) {
  var a;
  const t = (a = Et(Or)) == null ? void 0 : a.store, n = Et(Il);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class tb extends wd {
  constructor() {
    super(...arguments);
    lt(this, "state", { failed: !1 });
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
const nb = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ee, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(tb, { id: n, children: /* @__PURE__ */ h(rb, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function rb({ id: e, title: t, children: n }) {
  const r = q(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Il.Provider, { value: r, children: n });
}
let nr = null;
function ob() {
  return nr || (nr = import("marked").catch((e) => {
    throw nr = null, e;
  })), nr;
}
function ab(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function sb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, ab(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Nl(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: a } = await ob(), { text: s, slots: i } = Ac(t, { bareLatex: !0 }), c = String(n ? a.parseInline(s, { async: !1 }) : a.parse(s, { async: !1 })), l = i.length ? await _c(c, i) : c;
        o && sb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const At = "draft";
function rr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Al(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function ib({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [a, s] = A(null), [i, c] = A(null), [l, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [m, v] = A(0), y = _(() => v((I) => I + 1), []), p = P(t);
  p.current = t;
  const S = P(r);
  S.current = r, D(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let I = !0;
    return e.list(t).then(
      (x) => {
        I && (o(rr(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!I) return;
        const M = x instanceof Error ? x.message : String(x);
        u(M), f({ status: "failed", message: M });
      }
    ), () => {
      I = !1;
    };
  }, [e, t, n, m]);
  const b = (I) => {
    throw u(I instanceof Error ? I.message : String(I)), I;
  }, w = _(async (I, x, M) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const $ = await e.create({ documentId: t, anchor: I, body: x, ...M ? { source: M } : {} }).catch(b);
    return p.current === t && o((F) => rr([...F.filter((O) => O.id !== $.id), $])), $;
  }, [e, t]), g = _(async (I, x) => {
    if (!e) return null;
    u("");
    const M = await e.update(t, I, { body: x }).catch(b);
    return p.current === t && o(($) => rr($.map((F) => F.id === M.id ? M : F))), M;
  }, [e, t]), k = _(async (I, x) => {
    if (e) {
      if (I === At) {
        if (!i) return;
        const M = await w(i, x);
        c(null), s({ id: M.id, editing: !1 });
        return;
      }
      await g(I, x), s({ id: I, editing: !1 });
    }
  }, [e, i, w, g]), T = _(async (I) => {
    if (I === At) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, I).catch(b), o((x) => x.filter((M) => M.id !== I)), s((x) => (x == null ? void 0 : x.id) === I ? null : x));
  }, [e, t]), E = _(async (I, x) => {
    const M = S.current.find((F) => F.id === I);
    if (!e || !M) return;
    const $ = (F) => o((O) => rr(O.map((B) => B.id === I ? { ...B, anchor: F } : B)));
    u(""), $(x);
    try {
      await e.update(t, I, { anchor: x });
    } catch (F) {
      if (p.current !== t) return;
      $(M.anchor), u(`便签没挪成：${F instanceof Error ? F.message : String(F)}`);
    }
  }, [e, t]), R = _((I) => {
    c(I), s({ id: At, editing: !0 });
  }, []), N = _(() => {
    s(null), c(null);
  }, []);
  return q(
    () => ({
      enabled: !!e,
      notes: r,
      open: a,
      setOpen: s,
      draft: i,
      error: l,
      setError: u,
      load: d,
      reload: y,
      create: w,
      save: k,
      updateBody: g,
      move: E,
      remove: T,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: T,
      startDraft: R,
      close: N
    }),
    [e, r, a, i, l, d, y, w, k, g, E, T, R, N]
  );
}
const cb = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function lb(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(cb, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function ka({ body: e, onCite: t }) {
  const n = P(null);
  return Nl(n, q(() => lb(e), [e])), /* @__PURE__ */ h(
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
function Io({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? At, [i, c] = A((e == null ? void 0 : e.body) ?? ""), [l, u] = A(!1);
  D(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const d = async (f) => {
    u(!0);
    try {
      await f();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Al(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(xc, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(mt, { ...Ie, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            jn,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (f) => c(f.target.value),
              onKeyDown: (f) => {
                f.key === "Enter" && (f.metaKey || f.ctrlKey) && (f.preventDefault(), i.trim() && d(() => r.save(s, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(G, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(G, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(Ee, { children: [
          /* @__PURE__ */ h(ka, { body: e.body, onCite: a }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ L(G, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(ta, { ...Ie, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(Nr, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(kc, { ...Ie, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function ub(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: a } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), s = a.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (s == null ? void 0 : s.role) === "assistant" ? s.text : "";
}
const _l = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), Qr = /* @__PURE__ */ new Map();
function db({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const a = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [s, i] = A(() => Qr.get(a) ?? null), [c, l] = A("");
  D(() => {
    if (Qr.has(a)) return;
    let d = !0;
    return ub(t, n, e).then(
      (f) => {
        f && Qr.set(a, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [a]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ L(Ee, { children: [
    u ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: _l(e) }),
    s ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(ka, { body: s, onCite: o ?? void 0 }) }) : null,
    c || s !== null && !s ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function fb({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: a, onMark: s, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, v = _l(c), y = () => {
      a(null), s(c);
    };
    return {
      key: m,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: v,
      label: `问过：${v.slice(0, 80)}`,
      open: o === m,
      toggle: (S) => a(S ? m : null),
      body: () => /* @__PURE__ */ h(db, { mark: c, port: n, documentId: r, onOpen: y, onCite: i }),
      away: y
    };
  });
}
const hb = 34, mb = 250, pb = 372, gb = 10, yb = 600, No = (e) => e === "wide" || e === "split";
function br(e, t = "right") {
  const n = Math.min(pb, Math.floor(e) - gb);
  return n >= mb ? { room: "wide", side: t, width: n } : n >= hb ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function Ll(e) {
  const t = e == null ? void 0 : e.closest(`.${Ze}`);
  if (!e || !t) return br(0);
  const n = e.closest(".reader-stage");
  if (n && n.clientWidth > 0 && n.clientWidth <= yb && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const r = e.getBoundingClientRect(), o = t.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && r.left + r.width / 2 < o.left + o.width / 2 ? br(r.left - o.left, "left") : br(o.right - r.right);
}
function bb(e, t = null) {
  const n = /* @__PURE__ */ new Map(), r = (s, i) => {
    let c = i;
    for (const { key: l, at: u, height: d } of s) {
      const f = Math.max(u, c);
      n.set(l, f), c = f + d;
    }
    return c;
  }, o = e.findIndex(({ key: s }) => s === t);
  if (o < 0)
    return r(e, 0), n;
  let a = e[o].at;
  for (const { key: s, at: i, height: c } of e.slice(0, o).reverse())
    a = Math.min(i, a - c), n.set(s, a);
  return a < 0 ? r(e, 0) : r(e.slice(o), e[o].at), n;
}
function wb(e, { at: t, gap: n, open: r }) {
  const o = /* @__PURE__ */ new Map(), a = e.findIndex((l, u) => u > r && l.at + l.height / 2 >= t), s = a < 0 ? e.length : a;
  let i = t;
  for (const { key: l, at: u, height: d } of e.slice(0, s).reverse())
    i = Math.min(u, i - d), o.set(l, i);
  let c = t;
  for (const { key: l, at: u, height: d } of e.slice(s)) {
    const f = Math.max(u, c);
    o.set(l, f + n), c = f + d;
  }
  return o;
}
const vb = "retainpdf:reader:favorites:v1:", kb = 500, Sa = 2e3;
function Ta() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Cl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${vb}${t}` : "";
}
function Sb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Sa), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Pn(e, t = Ta()) {
  const n = Cl(e);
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
const Ao = /* @__PURE__ */ new Set();
function Tb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ao.add(n), () => {
    Ao.delete(n);
  };
}
function $l(e, t, n) {
  const r = Cl(e), o = t.slice(0, kb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Ao]) a(e);
  return o;
}
function Eb(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Sa);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function xb(e, t, { storage: n = Ta(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Rb } = {}) {
  const a = Pn(e, n), s = `${t.text || ""}`.trim().slice(0, Sa), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || Eb(a, s, i) ? a : $l(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Mb(e, t, n = Ta()) {
  return $l(e, Pn(e, n).filter((r) => r.id !== t), n);
}
function Rb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Pb(e) {
  const [t, n] = A(() => Pn(e));
  D(() => (n(Pn(e)), Tb(e, () => n(Pn(e)))), [e]);
  const r = _(
    (a) => n(xb(e, a)),
    [e]
  ), o = _((a) => n(Mb(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const or = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Ib(e, t) {
  const [n, r] = A([]), [o, a] = A(""), [s, i] = A({ status: "loading", message: "" }), [c, l] = A(0), u = _(() => l((v) => v + 1), []), d = P(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let v = !1;
    return e.list(t).then(
      (y) => {
        v || (r(y), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (y) => {
        if (v) return;
        const p = (y == null ? void 0 : y.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: or(y) }), p || a(`高亮没读出来：${or(y)}`);
      }
    ), () => {
      v = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const v = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(v);
  }, [o]);
  const f = _(async (v) => {
    if (!e || !t) return null;
    d.current += 1;
    const y = { ...v, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, y]);
    try {
      const p = await e.create(t, v);
      return r((S) => S.map((b) => b.id === y.id ? p : b)), p;
    } catch (p) {
      return r((S) => S.filter((b) => b.id !== y.id)), a(or(p)), null;
    }
  }, [e, t]), m = _(async (v) => {
    if (!e || !t || v.startsWith("pending-")) return !1;
    let y;
    r((p) => (y = p.find((S) => S.id === v), p.filter((S) => S.id !== v)));
    try {
      return await e.remove(t, v), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (y && r((S) => [...S, y]), a(or(p)), !1);
    }
  }, [e, t]);
  return q(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const In = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Ol(e, t) {
  const n = In(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === In(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Dl(e) {
  const t = e.rects[0];
  return {
    page: e.page,
    pane: e.pane,
    ...e.versionId ? { translationVersion: e.versionId } : {},
    itemId: e.itemId,
    point: t ? { x: t.x, y: t.y } : null,
    selectedText: e.text
  };
}
function Nb({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && Ol(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: In(i.text),
      body: (c == null ? void 0 : c.body) ?? "",
      highlight: i,
      note: c,
      favorite: null
    };
  });
  for (const i of t)
    r.has(i.id) || o.push({
      key: `note:${i.id}`,
      kind: "note",
      page: i.anchor.page,
      pane: i.anchor.pane,
      y: ((s = i.anchor.point) == null ? void 0 : s.y) ?? 0,
      quote: In(i.anchor.selectedText),
      body: i.body,
      highlight: null,
      note: i,
      favorite: null
    });
  for (const i of n)
    o.push({
      key: `favorite:${i.id}`,
      kind: "favorite",
      page: i.page,
      pane: i.pane,
      y: 0,
      quote: In(i.text),
      body: "",
      highlight: null,
      note: null,
      favorite: i
    });
  const a = (i) => {
    var c, l, u;
    return ((c = i.highlight) == null ? void 0 : c.createdAt) || ((l = i.note) == null ? void 0 : l.createdAt) || ((u = i.favorite) == null ? void 0 : u.createdAt) || "";
  };
  return o.sort((i, c) => i.page - c.page || i.y - c.y || a(i).localeCompare(a(c)));
}
function BM(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function Ab(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function _b(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function zM(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Ab(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(_b(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const HM = "page", Lb = "retainpdf:reader:annotation-draft:v1:", Ys = /* @__PURE__ */ new Map();
function Cb(e) {
  const t = /* @__PURE__ */ new Map();
  try {
    for (let n = 0; n < localStorage.length; n += 1) {
      const r = localStorage.key(n);
      if (!(r != null && r.startsWith(e))) continue;
      const o = JSON.parse(localStorage.getItem(r) || "null");
      typeof (o == null ? void 0 : o.text) == "string" && typeof o.base == "string" && t.set(r.slice(e.length), { text: o.text, base: o.base });
    }
  } catch {
  }
  return t;
}
function $b(e) {
  const t = Ys.get(e);
  if (t) return t;
  const n = `${Lb}${e}:`, r = e ? Cb(n) : /* @__PURE__ */ new Map(), o = {
    get: (a) => r.get(a) ?? null,
    set: (a, s) => {
      if (s ? r.set(a, s) : r.delete(a), !!e)
        try {
          s ? localStorage.setItem(n + a, JSON.stringify(s)) : localStorage.removeItem(n + a);
        } catch {
        }
    },
    keys: () => [...r.keys()]
  };
  return Ys.set(e, o), o;
}
const eo = (e, t) => e.trim() === t.trim();
function Ob({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = A({}), [u, d] = A({}), f = $b(e), m = P({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const v = P(/* @__PURE__ */ new Map()), y = P(/* @__PURE__ */ new Map()), p = P(/* @__PURE__ */ new Map()), S = P(/* @__PURE__ */ new Set()), b = _((T) => {
    const { key: E } = T, R = () => y.current.has(E) ? y.current.get(E) : (m.current.annotations.find((M) => M.key === E) ?? T).note, N = async () => {
      const M = f.get(E);
      if (!M || S.current.has(E)) return;
      const $ = R(), F = ($ == null ? void 0 : $.body) ?? "";
      let O = M.text.trim(), B = !1;
      if (!(eo(O, M.base) && !p.current.has(E)) && !eo(O, F)) {
        if (F.trim() && !eo(F, M.base) && F.trim() !== p.current.get(E) && (O = O ? `${F.trim()}

${O}` : F.trim(), B = !0), $)
          O ? y.current.set(E, await s($.id, O)) : T.highlight && (await i($), y.current.set(E, null));
        else if (O && T.highlight) {
          const { status: ne } = m.current.notesLoad;
          if (m.current.documentId === e && ne !== "ready") throw new Error(ne === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(E, await a(Dl(T.highlight), O));
        }
        p.current.set(E, O);
      }
      const K = f.get(E);
      K && K.text !== M.text ? f.set(E, { text: B ? `${O}

${K.text}` : K.text, base: O }) : f.set(E, null), B && d((ne) => ({ ...ne, [E]: (ne[E] ?? 0) + 1 }));
    }, I = (v.current.get(E) ?? Promise.resolve()).catch(() => {
    }).then(N).then(
      () => l((M) => {
        if (!(E in M)) return M;
        const { [E]: $, ...F } = M;
        return F;
      }),
      (M) => {
        throw l(($) => ({ ...$, [E]: M instanceof Error ? M.message : String(M) })), M;
      }
    );
    v.current.set(E, I);
    const x = () => {
      v.current.get(E) === I && (v.current.delete(E), y.current.delete(E));
    };
    return I.then(x, x), I;
  }, [e, f, a, s, i]), w = _(async (T) => {
    S.current.add(T.key);
    const E = v.current.get(T.key);
    if (!E) return T.note;
    let R = T.note;
    return await E.catch(() => {
    }).then(() => {
      y.current.has(T.key) && (R = y.current.get(T.key));
    }), R;
  }, []), g = _((T, E) => {
    if (!E) {
      S.current.delete(T);
      return;
    }
    f.set(T, null), l(({ [T]: R, ...N }) => N);
  }, [f]), k = t && o && r.status === "ready";
  return D(() => {
    if (k)
      for (const T of f.keys()) {
        const E = m.current.annotations.find((R) => R.key === T);
        E && b(E).catch(() => {
        });
      }
  }, [k, f]), q(() => ({ drafts: f, failures: c, merges: u, flush: b, close: w, closed: g }), [f, c, u, b, w, g]);
}
const Db = 6e3;
function Fb(e) {
  const [t, n] = A(null), r = P(0), o = P(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Db);
    return () => clearTimeout(i);
  }, [t]);
  const a = _((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = _(() => {
    if (!t) return;
    const i = o.current;
    n(null), (async () => {
      const c = [];
      let l = "";
      for (const d of t.restores)
        try {
          await d();
        } catch (f) {
          c.push(d), l = (f instanceof Error ? f.message : String(f)) || "没存成";
        }
      if (!c.length || o.current !== i) return;
      r.current += 1;
      const u = r.current;
      n((d) => ({ label: t.label, restores: [...c, ...(d == null ? void 0 : d.restores) ?? []], failure: l, serial: u }));
    })();
  }, [t]);
  return { removed: t, offerUndo: a, undo: s };
}
const On = "annotations", Fl = qt(null);
function Yn() {
  const e = Et(Fl);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Bb() {
  var e;
  try {
    const t = Ge();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function zb({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: a } = Je(), s = q(Bb, []), i = Ib(s.highlights, t), c = ib({ port: s.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = Pb(n), f = q(
    () => Nb({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), m = P(0), v = P({}), [y, p] = A(null), [S, b] = A(null), [w, g] = A(null), { removed: k, offerUndo: T, undo: E } = Fb(n), [R, N] = A(""), [I, x] = A(null), [M, $] = A(!1), F = q(() => ({ host: I, setHost: x, taken: M, setTaken: $ }), [I, M]);
  D(() => {
    p(null), b(null), g(null), N("");
  }, [n]), D(() => {
    if (!R) return;
    const Q = setTimeout(() => N(""), 4e3);
    return () => clearTimeout(Q);
  }, [R]);
  const O = _((Q, ie) => {
    m.current += 1, p({ key: Q, from: ie, serial: m.current });
  }, []), { close: B, open: V } = c, K = _((Q) => {
    g(Q), Q && (B(), b(null));
  }, [B]);
  D(() => {
    (V || S) && g(null);
  }, [V, S]);
  const ne = q(() => ({ open: w, setOpen: K }), [w, K]), Z = _((Q) => {
    var W;
    const ie = `highlight:${Q.id}`;
    B(), b(ie);
    const se = (W = a == null ? void 0 : a.closest(".reader-stage")) != null && W.querySelector(":scope > .reader-book") ? null : a;
    o !== On && se && No(Ll(se.querySelector(Dt(Q.page, Q.pane))).room) || (O(ie, "page"), r(On));
  }, [r, O, o, a, B]), re = !!(s.notes && t), { create: J, updateBody: me, remove: we } = c, le = _(async (Q) => {
    await we(Q.id);
    const ie = i.highlights.some((se) => Ol(Q, se)) ? "批注" : "笔记";
    T(ie, async () => {
      await J(Q.anchor, Q.body, Q.source);
    });
  }, [i.highlights, we, J, T]), ae = Ob({
    documentId: t,
    canWrite: re,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: J,
    updateBody: me,
    removeNote: le
  }), { add: te, remove: ue } = i, { drafts: ge, close: xe, closed: j } = ae, H = _(async (Q) => {
    var de;
    const { key: ie, highlight: se, favorite: W } = Q;
    if (W) {
      d(W.id), T("收藏", async () => u(W));
      return;
    }
    let ee = !1;
    try {
      const he = await xe(Q);
      if (!se) {
        he && await le(he), ee = !0;
        return;
      }
      const fe = ((de = ge.get(ie)) == null ? void 0 : de.text.trim()) || (he == null ? void 0 : he.body) || "";
      he && await we(he.id);
      const ke = (he == null ? void 0 : he.anchor) ?? Dl(se);
      ee = await ue(se.id);
      let Ne = !ee;
      if (!ee && !he) return;
      T(ee ? "高亮" : "批注", async () => {
        const { id: Me, createdAt: De, ...Te } = se;
        if (!Ne && !await te(Te)) throw new Error("高亮没存成");
        Ne = !0, fe && await J(ke, fe, he == null ? void 0 : he.source);
      });
    } catch (he) {
      throw N(`没删成：${he instanceof Error ? he.message : String(he)}`), he;
    } finally {
      j(ie, ee);
    }
  }, [d, u, le, ue, we, te, J, T, ge, xe, j]), C = _(async (Q) => {
    const ie = f.find(({ note: se }) => (se == null ? void 0 : se.id) === Q);
    ie != null && ie.note ? ie.highlight ? await le(ie.note) : await H(ie) : await we(Q);
  }, [f, we, le, H]), Y = q(() => ({ ...c, remove: C }), [c, C]), ce = !!(s.highlights && t), pe = q(
    () => ({ canHighlight: ce, canWrite: re, highlights: i, notes: Y, annotations: f, focus: y, point: O, editing: S, setEditing: b, annotate: Z, saver: ae, remove: H, removed: k, undo: E, offerUndo: T, top: F, margin: ne, problem: R, bridge: v }),
    [ce, re, i, Y, f, y, O, S, Z, ae, H, k, E, T, F, ne, R]
  );
  return /* @__PURE__ */ h(Fl.Provider, { value: pe, children: e });
}
const Hb = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(zb, { children: /* @__PURE__ */ h(nb, { extensions: t }) });
});
function Bl([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Ub(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function zl(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Bl(o, t));
}
function jb(e, t, n = 0.06) {
  var v, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (v = e.sentenceBoxes) != null && v.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((p) => p[3] - p[1]).sort((p, S) => p - S), s = (y = e.sentenceBoxes) != null && y.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((p) => p[1])) - s * 2, c = Math.max(...r.map((p) => p[3])) + s * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((p) => p[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((p) => p[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const p = (n - (c - i)) / 2;
    i = Math.max(0, i - p), c = Math.min(1, c + p);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), m = Math.max(0, i - d);
  return { left: f, top: m, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - m };
}
function qb(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Wb = 4200, Kb = 314, Vb = 1.1;
function Xb(e) {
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
function Yb({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? jb(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Kb, Math.round(a.width * r.width * Vb));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Vn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    zl(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: qb(i, a) }, c))
  ] });
}
function Gb({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = P(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return D(() => {
    var l;
    if (!s) return;
    const i = (l = a.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ h("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function Jb({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = P(/* @__PURE__ */ new Map()), [c, l] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = P(/* @__PURE__ */ new Map()), f = P(() => null);
  f.current = (b) => {
    var g, k;
    const w = b.itemId ? n.find((T) => T.itemId === b.itemId) : null;
    return ((g = et(w, r, "source")) == null ? void 0 : g.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((T) => T.page === b.page)) ?? null;
  };
  const m = P(() => null);
  m.current = (b, w) => {
    const g = b.itemId ? n.find((E) => E.itemId === b.itemId) : null, k = et(g, r, "translated"), T = k && k.box.page === w ? nt(k, 1, 1) : null;
    return T ? [T] : null;
  };
  const v = _(async (b) => {
    const w = f.current(b);
    if (w || !b.page || !a) return w;
    const g = b.page;
    return d.current.has(g) || d.current.set(g, a.getPage(g).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [a]);
  D(() => {
    if (!c) return;
    const b = setTimeout(() => l(null), Wb);
    return () => clearTimeout(b);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const y = _((b) => {
    const w = Ub(b, s);
    if (!w) return;
    const { pane: g, page: k } = w;
    o(k, g, "出处");
    const T = Date.now();
    if (g === "translated") {
      const E = m.current(b, k);
      E ? l({ pane: g, page: k, boxes: E, serial: T }) : v(b).then((R) => l({ pane: g, page: k, boxes: R && b.blockBox ? [Bl(b.blockBox, R)] : [], serial: T }));
      return;
    }
    v(b).then((E) => l({ pane: g, page: k, boxes: zl(b, E), serial: T }));
  }, [o, v, s]), p = _(async (b) => {
    let w = i.current.get(b);
    !w && u && t && ([w] = await u(t, [b]).catch(() => []), w && i.current.set(b, w)), w && y(w);
  }, [u, t, y]);
  return { citations: q(() => u && t ? {
    resolve: async (b) => {
      const w = await u(t, b);
      for (const g of w) i.current.set(g.ref, g);
      return w.map(Xb);
    },
    open: (b) => {
      const w = i.current.get(b.ref);
      w && y(w);
    },
    preview: a ? (b) => {
      const w = i.current.get(b.ref);
      return w != null && w.page ? /* @__PURE__ */ h(Yb, { pdf: a, citation: w, sizeOf: v }) : null;
    } : void 0
  } : void 0, [u, t, y, a, v]), flash: c, openRef: u && t ? p : null };
}
async function Ea(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const a = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (a) return Hg(a, t, r);
  const s = o ?? document.querySelector(`[${Ce}="${n}"] [${Ae}="${t}"] canvas`);
  if (!s) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Ug(s, r);
}
const Zb = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Gs = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Qb(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Zb, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => ew(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function ew(e) {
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
    t += Gs.test(o) || Gs.test(a) ? r : ` ${r}`;
  }
  return t;
}
const tw = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Js(e) {
  return tw.test(e);
}
function nw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function rw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Js(c.text) || nw(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) Js(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function ow(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Zs(s) : null;
    i && aw(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Zs(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function Zs(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function aw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const _o = ".textLayer, .reader-layout-page, .reader-html-page", ar = ".reader-layout-page", Qs = "svg.reader-layout-math";
function Lo(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function sw(e) {
  var t, n;
  return ((t = Lo(e.startContainer)) == null ? void 0 : t.closest(_o)) ?? ((n = Lo(e.endContainer)) == null ? void 0 : n.closest(_o)) ?? null;
}
const iw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, cw = /^[\p{Script=Latin}\p{N}(\[$]/u;
function lw(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Qs}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(Qs))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const y = l.textContent || "", p = l.firstChild;
      let S = 0, b = y.length;
      p && p === e.startContainer && (S = e.startOffset), p && p === e.endContainer && (b = e.endOffset), u = y.slice(S, b), m = l.getAttribute("y");
      let w = 0;
      try {
        w = ((s = l.getComputedTextLength) == null ? void 0 : s.call(l)) || 0;
      } catch {
        w = 0;
      }
      f = d + w, S > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const v = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && v !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const y = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > y * 0.2 && iw.test(n) && cw.test(u) && (n += " ");
    }
    n += u, r = m, o = v, a = f;
  }
  return n;
}
function uw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Lo(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(ar)) ?? (n != null && n.querySelector(ar) ? n : null);
  if (r) {
    const o = r.matches(ar) ? [r] : [...r.querySelectorAll(ar)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => lw(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Hl(e) {
  return Qb(uw(e));
}
const dw = 4e3;
function fw(e, t, n) {
  if (e.length) {
    const o = xp(e, n), a = o ? pa(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ei(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ae}]`)) ?? null;
  return r ? { text: Hl(e).slice(0, dw), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Fr(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const c = et(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = nt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function hw({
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
  const c = Number(e.getAttribute(Ae)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Ce) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((v) => v.itemId === r) ?? null : null) ?? (d ? Fr(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: fw(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const mw = 50, Co = 1, pw = 200;
function gw(e, t) {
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
function ti(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function ni(e, t, n) {
  const r = (i) => {
    const c = n ? t.slice(t.length - i) : t.slice(0, i);
    return n ? e.lastIndexOf(c) : e.indexOf(c);
  };
  let o = 0, a = t.length;
  for (; o < a; ) {
    const i = Math.floor((o + a + 1) / 2);
    r(i) >= 0 ? o = i : a = i - 1;
  }
  const s = o ? r(o) : -1;
  return { start: s, end: s + o, length: o };
}
const yw = 8;
function ri(e, t) {
  const n = ti(e), r = ti(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = ni(n.chars, r, !1), s = ni(n.chars, r, !0), i = Math.min(yw, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function oi(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function bw(e, t, n, r, o, a = 0) {
  var l;
  if (!e.length) return null;
  if (n === "translated" && a > 0 && e.every((u) => u.translated)) {
    const u = Math.min(a - 1, Math.max(0, Math.floor(o * a)));
    return ((l = e.find((d) => d.translated[1] > u)) == null ? void 0 : l.index) ?? e[e.length - 1].index;
  }
  if (!t || !e.some((u) => u.boxes.length)) return null;
  const s = t[0] + r * (t[2] - t[0]), i = t[1] + o * (t[3] - t[1]);
  let c = null;
  for (const u of e)
    for (const [d, f, m, v] of u.boxes) {
      const y = i < f ? f - i : i > v ? i - v : 0, p = s < d ? d - s : s > m ? s - m : 0, S = y * 4 + p;
      (!c || S < c.distance) && (c = { index: u.index, distance: S });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function ww(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Co), a = Math.min(r, n[1] + Co);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function vw(e, t, n) {
  if (e.selection) {
    const s = ri(e.sourceText, e.selection);
    if (s) return oi(t, s, "source");
    const i = t.every((c) => c.translated) ? ri(e.translatedText, e.selection) : null;
    return i ? oi(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = bw(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const kw = 1200;
function Sw(e, t, n = kw) {
  return Promise.race([Tw(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Tw(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < pw) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Pr(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Co || i > mw || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (v, y) => `${e.itemId}#${y + 1}`), l = gw(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((v) => ({ ...v, translated: null })), d = et(a, o, e.pane), f = d ? nt(d, 1, 1) : null, m = vw(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? ww(e, u, m) : e;
  } catch {
    return e;
  }
}
function Ew(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ae}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ae)) || 0, i = (o.closest(`[${Ce}]`) ?? o).getAttribute(Ce) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Ul({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = A(null), a = P(null), s = P(null);
  D(() => {
    const l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const i = (l, u) => {
    const d = s.current;
    d && (d.style.pointerEvents = "none");
    try {
      return Ew(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ L(
    "div",
    {
      ref: s,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (l) => {
        l.preventDefault(), t();
      },
      onPointerDown: (l) => {
        var d, f;
        if (l.button !== 0) return;
        const u = i(l.clientX, l.clientY);
        u && (a.current = u, (f = (d = l.currentTarget).setPointerCapture) == null || f.call(d, l.pointerId), o({ from: { x: l.clientX, y: l.clientY }, to: { x: l.clientX, y: l.clientY } }));
      },
      onPointerMove: (l) => {
        r && o({ from: r.from, to: { x: l.clientX, y: l.clientY } });
      },
      onPointerUp: (l) => {
        const u = a.current, d = r == null ? void 0 : r.from;
        if (a.current = null, o(null), !u || !d) return;
        const f = zg(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ L("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const ai = 5e4, xw = 2e4;
function to(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function UM(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Mw(e, t = null) {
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
function Rw(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function jl(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function jM(e, t) {
  var r;
  const n = jl(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function qM(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Pw(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Iw(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Iw(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Nw(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Pw(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Rw(o.selection, n),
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
function Aw(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: to(e.question.text, ai), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: to(e.answer.text, ai),
      thought: e.answer.thought ? to(e.answer.thought, xw) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function _w(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Lw(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Cw(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function $w(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Ow = 50, ql = 2, no = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Dw() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function si(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Fw({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = A(!1), [i, c] = A(no), [l, u] = A(!1), [d, f] = A(""), [m, v] = A("idle"), [y, p] = A(null), [S, b] = A(0), [w, g] = A([]), k = _((j) => {
    p(j), g([]);
  }, []), T = _((j) => g((H) => [...H, j].slice(-ql)), []), [E, R] = A(() => /* @__PURE__ */ new Map()), N = P(/* @__PURE__ */ new Set()), I = P(/* @__PURE__ */ new Map()), x = (j) => {
    if (!j) return null;
    const H = I.current.get(j);
    return H || (M.current.records.some((C) => C.message_id === j) ? j : null);
  }, M = P(i);
  M.current = i;
  const $ = P(t);
  $.current = t;
  const F = P(0), O = _(async (j, H, C, Y = []) => {
    if (!r) return;
    const ce = await r.messages(j.conversation_id, { limit: Ow, ...C ? { beforeSeq: C } : {} }), pe = [...ce.messages, ...Y];
    F.current += 1;
    const Q = {
      conversation: j,
      main: H ?? j,
      records: pe,
      compactions: ce.compactions || [],
      hasMore: ce.has_more,
      key: `${j.conversation_id}:${F.current}`,
      initial: Nw(pe, ce.compactions || [], $.current.documentId)
    };
    M.current = Q, c(Q);
  }, [r]), B = _(async () => {
    s(!0);
    const j = M.current.conversation;
    if (!(!r || (j == null ? void 0 : j.kind) === "main" && j.status !== "archived")) {
      u(!0), f("");
      try {
        const H = await r.main($.current.documentId || void 0);
        await O(H, H);
      } catch (H) {
        f(H instanceof Error ? H.message : String(H));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), V = _((j) => {
    k(j), B();
  }, [B]), K = P(t.documentId);
  D(() => {
    K.current !== t.documentId && (K.current = t.documentId, M.current = no, c(no), k(null), R(/* @__PURE__ */ new Map()), I.current.clear(), a && B());
  }, [t.documentId, a, B]);
  const ne = _(async () => {
    const j = M.current, H = j.records[0];
    if (!(!j.conversation || !H || !j.hasMore)) {
      u(!0);
      try {
        await O(j.conversation, j.main, H.seq, j.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), Z = _(async (j) => {
    const H = () => M.current.records.some((C) => C.message_id === j);
    for (let C = 0; C < 20 && !H() && M.current.hasMore; C += 1) await ne();
    for (const [C, Y] of I.current) if (Y === j) return C;
    return H() ? j : null;
  }, [ne]), re = _(async (j) => {
    const C = M.current.conversation;
    if (!r || !C) return;
    for (const se of j.memoryIds) N.current.add(se);
    let Y = j.memoryIds;
    if (!Y.length && o && j.startedAt) {
      const se = Lw(
        await o.list({ source_conversation_id: C.conversation_id, created_after: _w(j.startedAt) }).catch(() => []),
        N.current
      );
      for (const ee of se) N.current.add(ee.id);
      Y = se.map((ee) => ee.id);
      const W = j.answerId;
      se.length && W && R((ee) => new Map(ee).set(W, se));
    }
    const ce = Aw({ ...j, memoryIds: Y }, $.current.documentId, Dw(), x(j.editedFrom));
    let pe;
    try {
      pe = await r.append(C.conversation_id, ce);
    } catch (se) {
      if (C.kind !== "side" || !/ask_conversation_not_open/.test(si(se))) throw se;
      await r.reopen(C.conversation_id), pe = await r.append(C.conversation_id, ce);
    }
    const [Q, ie] = pe.messages;
    j.questionId && Q && I.current.set(j.questionId, Q.message_id), j.answerId && ie && I.current.set(j.answerId, ie.message_id), c((se) => {
      var W;
      return ((W = se.conversation) == null ? void 0 : W.conversation_id) === C.conversation_id ? { ...se, conversation: pe.conversation, records: [...se.records, ...pe.messages] } : se;
    }), n == null || n(pe.messages), pe.compaction_due && C.kind === "main" && r.compact(C.conversation_id).then(() => b((se) => se + 1), () => {
    });
  }, [r, o, n]), J = _(async (j) => {
    const H = M.current.conversation, C = x(j);
    if (!r || !H || !C) return null;
    try {
      await r.supersede(H.conversation_id, C);
    } catch (pe) {
      if (!/ask_message_superseded/.test(si(pe))) throw pe;
    }
    const Y = M.current.records.find((pe) => pe.message_id === C), ce = M.current.records.findIndex((pe) => pe.message_id === C);
    return c((pe) => ({ ...pe, records: pe.records.map((Q, ie) => ie >= ce && ce >= 0 && !Q.superseded_at ? { ...Q, superseded_at: "now" } : Q) })), (Y == null ? void 0 : Y.selection) ?? null;
  }, [r]), me = _((j) => {
    re(j).catch((H) => f(`这一轮没存上：${H instanceof Error ? H.message : String(H)}`));
  }, [re]), we = _(async (j) => {
    var Y;
    const H = M.current, C = H.main;
    if (!(!r || !C || ((Y = H.conversation) == null ? void 0 : Y.kind) !== "main")) {
      f("");
      try {
        const ce = Cw(H.records, j), pe = await r.fork({
          parent_id: C.conversation_id,
          ...ce ? { forked_from_message_id: ce } : {},
          title: $w(j.text),
          ...$.current.documentId ? { document_id: $.current.documentId } : {}
        });
        await O(pe, C);
      } catch (ce) {
        f(`开不了副对话：${ce instanceof Error ? ce.message : String(ce)}`);
      }
    }
  }, [r, O]), le = _(async (j) => {
    const H = M.current.main;
    if (r)
      try {
        await O(await r.get(j), H);
      } catch (C) {
        f(`打不开副对话：${C instanceof Error ? C.message : String(C)}`);
      }
  }, [r, O]), ae = _(async () => {
    const j = M.current.main;
    j && await O(j, j).catch(() => {
    });
  }, [O]), te = _(async () => {
    const j = M.current.conversation;
    if (!(!r || (j == null ? void 0 : j.kind) !== "side")) {
      v("busy");
      try {
        await r.close(j.conversation_id), v("idle"), await ae();
      } catch {
        v("failed");
      }
    }
  }, [r, ae]), ue = _(async () => r != null && r.archived ? r.archived($.current.documentId) : [], [r]), ge = _(async (j) => {
    f(""), k(null);
    try {
      await O(j, M.current.main);
    } catch (H) {
      f(`打不开这个对话：${H instanceof Error ? H.message : String(H)}`);
    }
  }, [O, k]), xe = _(async () => {
    const j = M.current.main;
    if (!r || !j) return;
    await r.archive(j.conversation_id);
    const H = await r.main($.current.documentId || void 0);
    await O(H, H);
  }, [r, O]);
  return {
    visible: a,
    view: i,
    loading: l,
    error: d,
    pending: y,
    compacted: S,
    setPending: k,
    extras: w,
    addExtra: T,
    closingSide: m,
    notices: E,
    persistent: !!r,
    openMain: B,
    ask: V,
    close: _(() => s(!1), []),
    loadEarlier: ne,
    locate: Z,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: me,
    rewrite: J,
    fork: we,
    openSide: le,
    backToMain: ae,
    closeSide: te,
    archiveMain: xe,
    listArchived: ue,
    viewArchived: ge,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ii(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Mw({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Bw({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = A([]), s = P(0), i = P(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  D(() => {
    var m, v;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && a((p) => [...p, ...y]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (y) => f(y.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (v = e.conversations) == null || v.bookMessages(t).then(
      (y) => f(y.map((p) => ii(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => ii(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((v) => !f.some((y) => y.messageId === v.messageId)), ...f]);
  }, [t]), u = _((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function zw(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Hw(e, t, n) {
  var o;
  const r = jl(e);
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
function Uw({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(qn, { ...Ie, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function jw({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h(qn, { ...Ie, "aria-hidden": !0 }),
    /* @__PURE__ */ L("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ L("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const qw = fn(() => import("./ReaderAskPanel-D2hbAbzu.js"));
function Ww({
  port: e,
  notes: t,
  documentId: n,
  jobId: r,
  versionId: o,
  regions: a,
  metadata: s,
  bookmarks: i,
  hoveredItemId: c,
  resetKey: l,
  goToPage: u,
  pageCount: d,
  editBlock: f,
  jumpToBlock: m,
  pdfDocuments: v,
  loadTranslatedPdf: y,
  currentPage: p,
  visibleMode: S,
  activePanel: b = null,
  panelHost: w = null
}) {
  const g = q(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), k = _((X, z, U) => {
    const oe = X ? a.find((be) => be.itemId === X) : null, ye = oe ? et(oe, s, z) : null, Pe = ye && ye.box.page === U ? nt(ye, 1, 1) : null;
    return Pe ? { x: Pe.left, y: Pe.top } : null;
  }, [a, s]), T = Bw({ port: e, documentId: n, resetKey: l, pointOf: k }), E = Fw({ port: e, book: g, onAppended: T.addRecords }), R = Jb({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: v.source, visibleMode: S }), [N, I] = A(null), [x, M] = A(null), $ = _(
    (X, z, U, oe) => hw({
      pageElement: (X == null ? void 0 : X.closest(`[${Ae}]`)) ?? null,
      clientX: z,
      clientY: U,
      itemId: c(),
      selection: oe,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), F = _(() => {
    var z;
    const X = ei(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !X.text || !X.element || !X.rect ? null : $(X.element, X.rect.left + X.rect.width / 2, X.rect.top + X.rect.height / 2, X.text);
  }, [$]), [O, B] = A(null), [V, K] = A(null), ne = P({ visible: E.visible, pending: E.pending, legacy: x });
  ne.current = { visible: E.visible, pending: E.pending, legacy: x };
  const Z = P(0), re = _((X) => {
    const z = ++Z.current;
    Sw(X, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((U) => {
      z === Z.current && J(U);
    });
  }, [e, r, a, s, E.ask]), J = (X) => {
    const { visible: z, pending: U, legacy: oe } = ne.current;
    if (z && !oe && U && !Kw(U, X)) {
      B(X);
      return;
    }
    B(null), M(null), E.ask(X);
  };
  D(() => {
    (!E.pending || !E.visible) && B(null);
  }, [E.pending, E.visible]);
  const me = q(() => O ? {
    label: Vw(O),
    replace: () => {
      B(null), E.setPending(O);
    },
    ...E.extras.length < ql ? {
      add: () => {
        B(null), E.addExtra(O);
      }
    } : {},
    dismiss: () => B(null)
  } : null, [O, E.extras.length, E.setPending, E.addExtra]);
  D(() => {
    if (!e) return;
    const X = (z) => {
      var ye;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const U = z.target;
      if ((ye = U == null ? void 0 : U.closest) != null && ye.call(U, "input, textarea, select, [contenteditable='true']")) return;
      const oe = F();
      oe && (z.preventDefault(), z.stopImmediatePropagation(), re(oe));
    };
    return window.addEventListener("keydown", X, !0), () => window.removeEventListener("keydown", X, !0);
  }, [e, F, re]);
  const we = P(v);
  we.current = v;
  const le = P(y);
  le.current = y;
  const ae = _(async ({ page: X, pane: z, region: U, canvas: oe }) => {
    const ye = await Ea({ ...we.current, loadTranslated: () => {
      var Pe;
      return ((Pe = le.current) == null ? void 0 : Pe.call(le)) ?? Promise.resolve(null);
    } }, { page: X, pane: z, region: U, canvas: oe });
    return new File([ye], jg(X, U), { type: "image/png" });
  }, []), [te, ue] = A(null), ge = P(E.pending);
  ge.current = E.pending;
  const xe = q(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Wd, { ...Ie, "aria-hidden": !0 }),
    run: () => {
      const X = ge.current, z = (X == null ? void 0 : X.pane) || (S === "translated" ? "translated" : "source");
      return ae({ page: (X == null ? void 0 : X.page) || p() || 1, pane: z, region: $r });
    }
  }], [ae, p, S]), [j, H] = A(!1), [C, Y] = A(""), ce = _(async (X) => {
    H(!1), Y("");
    try {
      const z = await ae(X), U = $(X.point.target, X.point.x, X.point.y, "");
      ue((oe) => ({ id: ((oe == null ? void 0 : oe.id) || 0) + 1, files: [z] })), U ? re({ ...U, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (z) {
      Y(z instanceof Error ? z.message : String(z));
    }
  }, [ae, $, re]), pe = _(() => H(!1), []), Q = _(() => {
    Y(""), H((X) => !X);
  }, []), ie = _(async (X) => {
    if (X.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, X.threadId);
        M({ anchor: z.anchor || X.anchor, messages: z.messages || [], mark: X });
      } catch {
        M({ anchor: X.anchor, messages: [], mark: X });
      }
      return;
    }
    await se(X.messageId);
  }, [e, n]), se = async (X) => {
    M(null), await E.openMain();
    const z = X ? await E.locate(X) : null;
    z && K((U) => ({ id: z, serial: ((U == null ? void 0 : U.serial) || 0) + 1 }));
  }, W = P(se);
  W.current = se;
  const ee = _((X) => {
    var z;
    return void W.current((z = X.source) == null ? void 0 : z.messageId);
  }, []), de = q(() => t.enabled ? Uw({
    anchorOf: (X) => Hw(X, k, S === "translated" ? "translated" : "source"),
    sourceOf: (X) => {
      var oe;
      const z = (oe = E.view.conversation) == null ? void 0 : oe.conversation_id, U = X ? E.storedIdOf(X) : null;
      return z && U ? { conversationId: z, messageId: U } : null;
    },
    save: (X, z, U) => {
      t.create(X, z, U).then(
        (oe) => I((ye) => ({ note: oe, error: "", serial: ((ye == null ? void 0 : ye.serial) || 0) + 1 })),
        (oe) => I((ye) => ({ note: null, error: oe instanceof Error ? oe.message : String(oe), serial: ((ye == null ? void 0 : ye.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, k, S, E.view.conversation, E.storedIdOf]), he = _((X) => {
    u(X.anchor.page, X.anchor.pane, "笔记"), t.setOpen({ id: X.id, editing: !1 }), I(null);
  }, [u, t.setOpen]), fe = _((X) => {
    var oe;
    if (!e) return [];
    const z = ei(((oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) ?? null), U = $(X.target, X.clientX, X.clientY, z.element ? z.text : "");
    return U ? [{
      key: "ask",
      label: U.selection ? "问这段" : "在这里提问",
      hint: U.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: U.selection ? "提问" : void 0,
      onSelect: () => re(U)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        Y(""), H(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !U.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(zw(U, o))
    }] : []] : [];
  }, [e, $, re, t.enabled, t.startDraft, o]), ke = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => M(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), T.removeMark(x.mark.key), M(null);
    } : void 0
  } : null, Ne = q(() => f ? (X, z) => {
    f(X, z ?? void 0), requestAnimationFrame(() => m(X, "translated"));
  } : null, [f, m]), Me = _((X) => ul(a, X), [a]), [De, Te] = A(0), Ke = _(({ mode: X, width: z }) => {
    Te(X === "dock" ? Math.round(z) : 0);
  }, []), rt = !E.persistent || !!E.view.conversation || !!E.error, [gt, ct] = A(0);
  D(() => {
    if (!E.visible) return;
    ct(p());
    let X = 0;
    const z = () => {
      window.clearTimeout(X), X = window.setTimeout(() => ct(p()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(X);
    };
  }, [E.visible, p]);
  const Xe = e && (E.visible && rt || x) ? /* @__PURE__ */ h(Un, { fallback: null, children: /* @__PURE__ */ h(
    qw,
    {
      port: e,
      jobId: r,
      book: g,
      ask: E,
      legacy: ke,
      onShowSelection: ({ page: X, pane: z }) => u(X, z, "提问"),
      onJumpToPage: (X) => u(X, void 0, "提问"),
      pageCount: d,
      onLayout: Ke,
      dockTaken: b !== null,
      dockHost: w,
      onEditBlock: Ne,
      canEditBlock: Me,
      attachTools: xe,
      attachRequest: te,
      reading: gt > 0 ? { page: gt, pane: S === "translated" ? "translated" : "source" } : null,
      contextOffer: me,
      focusMessage: V,
      extraAnswerActions: de ? [de] : void 0,
      citations: R.citations
    }
  ) }) : null, ot = _(() => I(null), []), Ye = j || C || N ? /* @__PURE__ */ L(Ee, { children: [
    j ? /* @__PURE__ */ h(Ul, { onDone: (X) => void ce(X), onCancel: pe }) : null,
    C ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => Y(""), children: [
      "截图没成：",
      C
    ] }) : null,
    /* @__PURE__ */ h(jw, { saved: N, onShow: he, onDone: ot })
  ] }) : null, at = E.visible && rt || !!x, ze = E.close, yt = _(() => {
    if (at) {
      M(null), ze();
      return;
    }
    E.openMain();
  }, [at, ze, E.openMain]);
  return { marks: T.marks, pointOf: k, onMark: ie, menuItems: fe, panel: Xe, overlay: Ye, cropping: j, toggleCrop: Q, open: E.openMain, toggle: yt, showing: at, reserveRight: at ? De : 0, enabled: !!e, backToConversation: ee, citationFlash: R.flash, openCitation: R.openRef };
}
function Kw(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Vw(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Xw = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Yw() {
  const e = Je(), t = q(() => {
    try {
      return Ge().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Yn(), a = Ww({
    port: t,
    notes: n,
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
  }), { marks: s, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: v, toggle: y, showing: p, reserveRight: S, backToConversation: b, citationFlash: w, openCitation: g } = a;
  D(() => (r.current = v ? { backToConversation: b, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, v, b, g]);
  const { documentId: k } = e, T = q(
    () => t ? fb({ marks: s, pointOf: i, port: t, documentId: k, open: o.open, setOpen: o.setOpen, onMark: c, onCite: g }) : [],
    [s, i, t, k, o, c, g]
  ), E = q(() => v ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: ta,
      pressed: p,
      onClick: y
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Kd,
      place: "bottom",
      pressed: f,
      onClick: m
    }],
    menuItems: l,
    margin: T,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: w ? ({ page: R, width: N, height: I, pane: x }) => /* @__PURE__ */ h(Gb, { flash: w, page: R, pane: x, width: N, height: I }) : void 0,
    shortcuts: Xw,
    reserveRight: S,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [v, l, T, y, p, S, f, m, w]);
  return pt(E), /* @__PURE__ */ L(Ee, { children: [
    u,
    d
  ] });
}
const Gw = { id: "ask", title: "提问", Component: Yw };
function Jw({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: a } = t, s = t.failures[e.key], [i, c] = A(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), l = P({ entry: e, flush: a });
  l.current = { entry: e, flush: a };
  const u = P(!1), d = async (f) => {
    try {
      await a(e), f && !o.get(e.key) && r(e.key);
    } catch {
    }
  };
  return D(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      jn,
      {
        autoFocus: n,
        onFocus: (f) => {
          u.current || f.currentTarget.setSelectionRange(i.length, i.length), u.current = !0;
        },
        rows: 3,
        value: i,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": e.highlight ? "批注" : "笔记",
        onChange: (f) => {
          var m;
          c(f.target.value), o.set(e.key, { text: f.target.value, base: ((m = o.get(e.key)) == null ? void 0 : m.base) ?? e.body });
        },
        onBlur: () => void d(document.hasFocus()),
        onKeyDown: (f) => {
          Cr(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    s ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      s
    ] }) : null
  ] });
}
function Zw({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var f;
  const { saver: a, setEditing: s, remove: i, bridge: c, canWrite: l } = r, u = (f = e.note) != null && f.source && c.current.backToConversation ? e.note : null, d = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ L(Ee, { children: [
    d,
    /* @__PURE__ */ h(Jw, { entry: e, saver: a, focused: n, onDone: o }, a.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(Ee, { children: [
    d,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (m) => {
          var v, y;
          !l || m.target.closest("a, sup.reader-note-cite") || ((y = (v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) == null ? void 0 : y.isCollapsed) === !1 || s(e.key);
        },
        children: /* @__PURE__ */ h(ka, { body: e.body, onCite: (m) => {
          var v, y;
          return (y = (v = c.current).openCitation) == null ? void 0 : y.call(v, m);
        } })
      }
    ),
    /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
      l ? /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => s(e.key), children: "改" }) : null,
      /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => void i(e).catch(() => {
      }), children: "删" }),
      u ? /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var m, v;
        return (v = (m = c.current).backToConversation) == null ? void 0 : v.call(m, u);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function Qw({ notes: e }) {
  const [t, n] = A(""), r = P(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(At, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      jn,
      {
        autoFocus: !0,
        rows: 3,
        value: t,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": "笔记",
        onChange: (a) => n(a.target.value),
        onBlur: () => {
          document.hasFocus() && o();
        },
        onKeyDown: (a) => {
          Cr(a.nativeEvent) || (a.key === "Escape" || a.key === "Enter" && (a.metaKey || a.ctrlKey)) && (a.preventDefault(), a.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function ev() {
  const { activePanel: e } = Je(), { annotations: t, notes: n, editing: r, setEditing: o, saver: a, remove: s, bridge: i, canWrite: c } = Yn(), { open: l, draft: u, setOpen: d, close: f } = n, m = e === On;
  return q(() => {
    var b;
    if (!c) return [];
    const v = { saver: a, setEditing: o, remove: s, bridge: i, canWrite: c }, y = (w) => {
      var g, k;
      return (k = (g = i.current).backToConversation) == null ? void 0 : k.call(g, w);
    }, p = (w) => {
      var g, k;
      return (k = (g = i.current).openCitation) == null ? void 0 : k.call(g, w);
    }, S = t.flatMap((w) => {
      var B;
      const { key: g, note: k, page: T, pane: E, y: R } = w, N = !m && r === g, I = !m && !!a.failures[g], x = N || I;
      if (!k && !x) return [];
      const M = x || !!(k && (l == null ? void 0 : l.id) === k.id), $ = () => {
        o((V) => V === g ? null : V), f();
      }, F = k ? Al(k.body, 80) : "正在写", O = (B = w.highlight) == null ? void 0 : B.rects.at(-1);
      return [{
        key: g,
        kind: "note",
        page: T,
        pane: E,
        y: R,
        title: F,
        ...O ? { foot: { x: O.x, y: O.y + O.h } } : null,
        label: `${k ? "笔记" : "批注"}：${F}`,
        open: M,
        toggle: (V) => {
          V ? k && (o(null), d({ id: k.id, editing: !1 })) : $();
        },
        body: (V) => {
          const K = /* @__PURE__ */ h(
            Zw,
            {
              entry: w,
              writing: x,
              focused: N,
              state: v,
              onDone: () => o((ne) => ne === g ? null : ne)
            }
          );
          return V ? k && !x ? /* @__PURE__ */ h(Io, { note: k, anchor: k.anchor, editing: (l == null ? void 0 : l.editing) ?? !1, notes: n, onBack: i.current.backToConversation ? y : void 0, onCite: p }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: K }) : K;
        }
      }];
    });
    return u && S.push({
      key: `note:${At}`,
      kind: "note",
      page: u.page,
      pane: u.pane,
      y: ((b = u.point) == null ? void 0 : b.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (l == null ? void 0 : l.id) === At,
      toggle: (w) => {
        w || f();
      },
      body: (w) => w ? /* @__PURE__ */ h(Io, { note: null, anchor: u, editing: !0, notes: n }) : /* @__PURE__ */ h(Qw, { notes: n })
    }), S;
  }, [t, n, l, u, d, f, r, o, a, s, i, c, m]);
}
function tv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function xa(e) {
  const t = P(!1);
  return e && (t.current = !0), t.current;
}
const nv = fn(() => import("./AnnotationsPanel-zdNEdhok.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Wl = { id: On, label: "批注", short: "批注", Icon: qn, needsJob: !1, width: 340 };
function rv() {
  const e = Je(), t = e.activePanel === Wl.id;
  if (!xa(t)) return null;
  const r = /* @__PURE__ */ h(Un, { fallback: null, children: /* @__PURE__ */ h(nv, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Wn(r, e.panelHost) : r;
}
function ov() {
  const { activePanel: e, versionId: t } = Je(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c } = Yn(), l = ev(), u = q(() => a ? {
    margin: l,
    book: {
      notes: {
        state: s,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (d) => {
          var f, m;
          return (m = (f = c.current).backToConversation) == null ? void 0 : m.call(f, d);
        },
        onCite: (d) => {
          var f, m;
          return (m = (f = c.current).openCitation) == null ? void 0 : m.call(f, d);
        }
      }
    }
  } : {}, [a, l, s, t, i, c]);
  return pt(u), /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h(rv, {}),
    /* @__PURE__ */ h(tv, { removed: n, onUndo: r }),
    o && e !== On ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const av = {
  id: "annotations",
  title: "批注",
  Component: ov,
  panels: [Wl]
};
function $o() {
  try {
    return Ge().translationVersions ?? null;
  } catch {
    return null;
  }
}
function sv(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function iv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function cv(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function lv({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, a] = A(null);
  D(() => {
    r([]);
    const i = $o();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = iv(n, t, o);
  return q(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function uv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = A(null), [s, i] = A(""), [c, l] = A(""), u = P(0);
  D(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = _((v) => {
    const y = $o(), p = n.find((b) => b.versionId === v);
    if (!y || !p || !e) return;
    const S = ++u.current;
    i(v), l(""), (async () => {
      const b = Ge(), w = await y.resolveJob(e, v);
      if (!w) throw new Error("这一份还没有能读的译文。");
      const g = await b.loadReaderPayload(w, { includeOptionalArtifacts: !0 }), k = b.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: v, name: p.name, jobId: w, url: k, regions: sv(bc(g.regionsPayload)) };
    })().then((b) => {
      S === u.current && a(b);
    }).catch((b) => {
      S === u.current && l((b == null ? void 0 : b.message) || "这一份打不开。");
    }).finally(() => {
      S === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = _(async () => {
    var p, S;
    const v = $o();
    if (!v || !o || !e) return;
    try {
      await v.select(e, o.versionId);
    } catch (b) {
      l((b == null ? void 0 : b.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (p = globalThis.location) == null ? void 0 : p.href;
    y && ((S = globalThis.history) == null || S.replaceState(globalThis.history.state, "", cv(y, o.jobId))), a(null);
  }, [o, e]);
  return q(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: s,
    error: c,
    choose: d,
    clear: f,
    adopt: m
  }), [n, r, o, s, c, d, f, m]);
}
function dv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Vd,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Iy, { compare: e, onDone: t })
  } : null;
}
function fv(e) {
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
function hv() {
  var i;
  const e = Je(), t = uv({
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
  const s = q(() => {
    const c = dv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: fv(t) };
  }, [t]);
  return pt(s), null;
}
const mv = { id: "compare", title: "对比版本", Component: hv }, Oo = "data-page-surface", Do = /* @__PURE__ */ new WeakMap();
function pv(e, t) {
  return Do.set(e, t), e.setAttribute(Oo, ""), () => {
    Do.delete(e), e.removeAttribute(Oo);
  };
}
function ln(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${Oo}]`);
  return t ? Do.get(t) ?? null : null;
}
function Ma(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = ln(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Kl(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Vl(e.getRangeAt(0));
}
function Vl(e) {
  var s;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (s = i.parentElement) == null ? void 0 : s.closest(_o);
    if (!c) continue;
    const l = c.closest(`.${Ze}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const m = Math.max(f.left, u.left), v = Math.min(f.right, u.right);
        v - m > 0.5 && r.push({ left: m, top: f.top, right: v, bottom: f.bottom });
      }
  }
  const a = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return ow(r);
}
const sr = (e) => Math.min(1, Math.max(0, e));
function Xl(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = sr((r.left - s.left) / s.width), c = sr((r.top - s.top) / s.height), l = { x: i, y: c, w: sr((r.right - s.left) / s.width) - i, h: sr((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function mn(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Ar)) || 0;
  return {
    page: Number(e.getAttribute(Ae)) || 0,
    pane: e.getAttribute(Ce) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Br(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Kl(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ae}][${Ce}]`)) {
    const a = mn(o);
    a && r.push(a);
  }
  return Xl(n, r);
}
const ci = 4, gv = 0.25;
function yv(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= ci ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const a = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!a.length || i - a[a.length - 1] > n * gv) && a.push(i);
  const s = a.filter((i) => i <= t + ci).pop();
  return s === void 0 ? null : { left: s, first: s === a[0] };
}
const bv = ".textLayer", li = 8, wv = 34, ui = 16, vv = 56, kv = 56, Sv = 28, Tv = 18, Ev = 54;
function Yl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ot(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = sw(n);
  if (!r) return null;
  const o = Hl(e);
  if (!o) return null;
  const a = r.closest(`[${Ae}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ae)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Ce)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Ra(e) {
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
const Gl = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function xv() {
  const e = Ot();
  return e ? [{ key: "copy", label: "复制", hint: Gl ? "⌘C" : "Ctrl+C", onSelect: () => {
    Ra(e.text);
  } }] : [];
}
function Mv(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Rv(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Pv(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function di(e, t) {
  const n = Yl(e), r = n == null ? void 0 : n.closest(bv), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Mv(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = rw(Rv(c), s - i);
  if (!l) return null;
  const u = Pv(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Iv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = di(t.startContainer, "start"), r = di(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Nv(e, t, n) {
  var c, l;
  const r = e.closest(`[${Ae}]`), o = r == null ? void 0 : r.closest(`.${Ze}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const a = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - a.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - a.left] : [];
    });
    n.current = { layer: e, width: a.width, lefts: u };
  }
  const s = yv(n.current.lefts, t - a.left, a.width);
  if (!(s != null && s.first)) return null;
  const i = a.left + s.left - Tv;
  return i - Math.max(a.left, o.getBoundingClientRect().left) >= Ev ? i : null;
}
function Av({ menuItemsAt: e }) {
  const t = P(null), n = P(!1), r = P(!1), o = P(0), a = P(e);
  a.current = e;
  const [s, i] = A(null), c = P(null), l = P(null), u = _(() => {
    var N;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((N = globalThis.getSelection) == null ? void 0 : N.call(globalThis)) ?? null, v = Kl(m), y = v.length && m ? ln(Yl(m.getRangeAt(0).startContainer)) : null, p = y ? v.flatMap((I) => y.project(I) ?? []) : v, S = y ? [] : p, b = f.getBoundingClientRect();
    for (; f.children.length > S.length; ) f.lastElementChild.remove();
    if (S.forEach((I, x) => {
      const M = f.children[x] ?? f.appendChild(document.createElement("div"));
      M.className = "reader-selection-band", M.style.left = `${I.left - b.left}px`, M.style.top = `${I.top - b.top}px`, M.style.width = `${I.right - I.left}px`, M.style.height = `${I.bottom - I.top}px`;
    }), !n.current) return;
    const w = Ot(m);
    if (!w || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const g = p[0], k = p[p.length - 1], T = (Math.min(...p.map((I) => I.left)) + Math.max(...p.map((I) => I.right))) / 2 - b.left, E = g.top - b.top - li - wv, R = y ? null : Nv(w.layer, g.left, l);
    i((I) => {
      var F;
      const x = I && I.text === w.text ? I.actions : a.current({
        target: w.layer,
        clientX: (v[0].left + v[0].right) / 2,
        clientY: (v[0].top + v[0].bottom) / 2,
        page: w.page
      }).filter((O) => O.inSelectionBar), M = R !== null;
      let $ = { left: 0, top: 0 };
      if (M) {
        const O = (x.length + 1) * Sv, B = (g.top + g.bottom) / 2 - b.top;
        $ = { left: R - b.left, top: Math.min(Math.max(B - O / 2, ui), b.height - O - kv) };
      } else {
        const O = ((F = c.current) == null ? void 0 : F.offsetWidth) || 220;
        $ = { left: Math.min(Math.max(T, O / 2 + 8), b.width - O / 2 - 8), top: E >= (y ? vv : ui) ? E : k.bottom - b.top + li };
      }
      return I && I.text === w.text && I.aside === M && Math.abs(I.left - $.left) < 0.5 && Math.abs(I.top - $.top) < 0.5 ? I : { aside: M, ...$, text: w.text, page: w.page, pane: w.pane, actions: x };
    });
  }, []), d = _(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return D(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, v = f == null ? void 0 : f.closest(`.${qc}`);
    if (!f || !m) return;
    const y = () => {
      v && delete v.dataset.selectPane;
    }, p = (g) => {
      var E, R, N;
      const k = g.target;
      if (k && ((E = c.current) != null && E.contains(k))) return;
      n.current = !1, i(null);
      const T = (N = (R = k == null ? void 0 : k.closest) == null ? void 0 : R.call(k, `[${Ae}][${Ce}]`)) == null ? void 0 : N.getAttribute(Ce);
      r.current = !!(T || ln(k)) && g.button === 0, v && T && g.button === 0 && (v.dataset.selectPane = T);
    }, S = (g) => {
      var E;
      y();
      const k = r.current;
      if (r.current = !1, g.button !== 0 || !k) return;
      const T = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null;
      Ot(T) && (Iv(T), n.current = !0, d());
    }, b = (g) => {
      const k = Ot();
      !k || !g.clipboardData || (g.clipboardData.setData("text/plain", k.text), g.preventDefault());
    }, w = (g) => {
      g.key === "Escape" && n.current && (g.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", S), window.addEventListener("pointercancel", y), document.addEventListener("selectionchange", d), document.addEventListener("copy", b), document.addEventListener("keydown", w), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      y(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", S), window.removeEventListener("pointercancel", y), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", b), document.removeEventListener("keydown", w), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      _v,
      {
        ref: c,
        bar: s,
        onDone: () => {
          n.current = !1, i(null);
        }
      }
    ) : null
  ] });
}
function _v({ bar: e, onDone: t, ref: n }) {
  const [r, o] = A(!1);
  return D(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ L(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      "data-aside": e.aside ? "true" : void 0,
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ L(
          G,
          {
            className: "reader-selection-action",
            title: Gl ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Ra(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h(kr, { ...Ie, "aria-hidden": !0 }) : /* @__PURE__ */ h(ea, { ...Ie, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? ta;
          return /* @__PURE__ */ L(
            G,
            {
              className: "reader-selection-action",
              title: a.disabled || (a.hint ? `${a.label}（${a.hint}）` : a.label),
              disabled: !!a.disabled,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ h(s, { ...Ie, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { children: a.inSelectionBar })
              ]
            },
            a.key
          );
        })
      ]
    }
  );
}
function ir(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function fi(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Lv(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Cv = 4e3, $v = 104;
function Jl(e, t) {
  const n = Ot();
  if (!n) return null;
  const r = Br().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Cv), a = r.map((i) => Lv(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const m = u.rects[0], v = Fr(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
      return t.add({
        page: u.page,
        pane: f,
        versionId: f === "translated" ? e.versionId : null,
        itemId: (v == null ? void 0 : v.itemId) ?? null,
        rects: u.rects.slice(0, 200),
        text: o,
        color: "yellow"
      });
    });
    return (l = (c = globalThis.getSelection) == null ? void 0 : c.call(globalThis)) == null || l.removeAllRanges(), i;
  }, sames: a, done: a.every(Boolean) };
}
function Ov(e, t, n = null) {
  const r = Jl(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Xd,
    onSelect: () => {
      o || a();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: qn,
    onSelect: () => void a()[0].then((s) => {
      s && n(s);
    })
  }] : []];
}
function Dv({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = P(null), s = P(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, m, v;
      o.current = u, s.current = u, (v = (m = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || v.call(m, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [c, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ h("div", { ref: a, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ h(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === c ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === c ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function Fv({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = A(!1);
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ L(G, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(qn, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(G, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Ra(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(ea, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(G, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(Nr, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Bv() {
  const e = Je(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = Yn(), [l, u] = A(null), d = P(0), f = P(!1);
  f.current = !!l;
  const { shellEl: m, versionId: v } = e;
  D(() => {
    if (!m || !r) return;
    const E = m.closest(".reader-stage") ?? m, R = (x) => {
      var V, K, ne, Z;
      if (x.button !== 0 || ((K = (V = globalThis.getSelection) == null ? void 0 : V.call(globalThis)) == null ? void 0 : K.isCollapsed) === !1) return;
      const M = Ma(x), $ = (Z = (ne = M.target) == null ? void 0 : ne.closest) == null ? void 0 : Z.call(ne, `[${Ae}][${Ce}]`), F = $ ? mn($) : null;
      if (!F) {
        ln(M.target) && u(null);
        return;
      }
      const O = ir(t.highlights, F.page, F.pane, v), B = fi(O, (M.clientX - F.left) / F.width, (M.clientY - F.top) / F.height);
      u(B ? { highlight: B, left: Math.max($v, x.clientX), top: Math.max(8, x.clientY - 42) } : null), B && s(`highlight:${B.id}`, "page");
    }, N = () => u(null), I = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), N());
    };
    return E.addEventListener("click", R), E.addEventListener("scroll", N, { capture: !0, passive: !0 }), document.addEventListener("keydown", I), () => {
      E.removeEventListener("click", R), E.removeEventListener("scroll", N, { capture: !0 }), document.removeEventListener("keydown", I);
    };
  }, [m, r, t.highlights, v, s]);
  const { highlights: y, add: p, remove: S } = t, { regions: b, metadata: w } = e, g = _(() => Ov({ regions: b, metadata: w, versionId: v }, { highlights: y, add: p }, o ? i : null), [b, w, v, y, p, o, i]), k = q(() => ({
    mark: async () => {
      const E = Jl({ regions: b, metadata: w, versionId: v }, { highlights: y, add: p });
      return E ? (await Promise.all(E.mark())).filter((N, I) => !!N && !E.sames[I]) : [];
    },
    at: (E, R, N, I) => fi(ir(y, E, R, v), N, I),
    erasable: ({ id: E }) => !E.startsWith("pending-") && !n.some(({ highlight: R, note: N }) => (R == null ? void 0 : R.id) === E && N),
    remove: ({ id: E }) => S(E),
    restore: ({ id: E, createdAt: R, ...N }) => p(N)
  }), [b, w, v, y, p, S, n]), T = q(() => r ? {
    menuItems: g,
    pageLayer: ({ page: E, pane: R, width: N, height: I, active: x }) => x && R !== "compare" ? /* @__PURE__ */ h(Dv, { highlights: ir(y, E, R, v), width: N, height: I, focus: a, shown: d }) : null,
    book: {
      marker: k,
      paint: (E, R) => ir(y, E, R, v).map(({ id: N, rects: I }) => ({
        kind: "highlight",
        id: N,
        rects: I,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${N}` ? a.serial : void 0
      }))
    }
  } : {}, [r, g, y, v, a, k]);
  return pt(T), /* @__PURE__ */ L(Ee, { children: [
    l ? /* @__PURE__ */ h(
      Fv,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const E = n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === l.highlight.id);
          E && c(E).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const zv = { id: "highlights", title: "高亮", Component: Bv }, Hv = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', cr = 1.5;
function Uv(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function jv(e) {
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
function qv({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = q(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, v) => (m.readingOrder ?? 0) - (v.readingOrder ?? 0));
    for (const m of d) {
      const v = Uv(m, a);
      if (!v) continue;
      const y = et(m, o, "source");
      if (!y || y.box.page !== e) continue;
      const p = nt(y, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: v.content,
          status: "html",
          kind: v.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && v.kind !== "display_formula" ? { font_family: Hv } : void 0,
          rect: {
            left: p.left - cr,
            top: p.top - cr,
            width: p.width + cr * 2,
            height: p.height + cr * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: l, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ h("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: l, order: u }) => /* @__PURE__ */ h(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": l.itemId,
      "data-html-kind": l.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ h(ya, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Wv = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], hi = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Kv() {
  var T;
  const e = Je(), [t, n] = A(null), [r, o] = A(0), [a, s] = A(!1), i = q(() => jv(e.regions), [e.regions]), c = bh(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((T = l == null ? void 0 : l.source.background) == null ? void 0 : T.url) || "", [v, y] = A(null);
  D(() => {
    if (y(null), !m) return;
    const E = new AbortController();
    return Fc(m, E.signal).then((R) => {
      !E.signal.aborted && R && y(R);
    }).catch((R) => {
      E.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => E.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: S, visibleMode: b, setWorkspace: w, translatedPane: g } = e, k = q(() => {
    const E = (R) => {
      n(R), o(Date.now()), R && b === "translated" && w("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Yd,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Wv.filter((N) => N.value !== "translated" || p).map((N) => /* @__PURE__ */ h(
            G,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === N.value,
              title: N.hint,
              onClick: () => {
                E(N.value), R();
              },
              children: N.label
            },
            N.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              hi[d.reason] || hi.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              G,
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
          t === "translated" && f ? /* @__PURE__ */ L(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ L(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": g.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  g.setUsePdf(!g.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ L(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((N) => !N), t || E("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: N, height: I, pane: x, active: M }) => !M || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        wa,
        {
          source: l.source,
          page: R,
          width: N,
          height: I,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: v
        }
      ) : /* @__PURE__ */ h(
        qv,
        {
          page: R,
          width: N,
          height: I,
          regions: i.get(R) ?? [],
          metadata: S,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, S, p, b, w, l, a, d, f, u, v, g]);
  return pt(k), null;
}
const Vv = { id: "html-page", title: "HTML 页", Component: Kv };
function Zl(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Fo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Zl(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const zr = ["danger", "accent", "ok"], Ql = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Hr(e) {
  return e != null && e.tool ? e.tool === "pen" ? zr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function eu(e, t) {
  !t || t === Hr(e) ? e.setTool(null) : zr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const tu = (e, t) => zr.includes(e) ? Fo(`var(--${e})`, t) : [0, 0, 0];
function Xv({ tool: e, picture: t }) {
  const n = P(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", tu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Pa({ ink: e, titles: t, onPick: n }) {
  const r = Hr(e);
  return /* @__PURE__ */ h(Ee, { children: Ql.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    G,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        eu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(Xv, { tool: o, picture: a })
    },
    o
  )) });
}
function Yv(e) {
  const t = Hr(e), [n, r] = A(null);
  return D(() => {
    var s;
    const o = (s = Ql.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, tu(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Gv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Jv({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h(Pa, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(G, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(na, { ...ve, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Nr, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(mt, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Zv({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(Jv, { ink: e, page: t, onPick: n }) });
}
function Qv(e) {
  const t = P(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Gv(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const e0 = "danger", Bo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function nu(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const mi = 0.015, zo = "retainpdf.reader.ink.v1:";
function pi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(zo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function t0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(zo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(zo + e);
    } catch {
    }
}
function ru(e, t, n, r, o, a) {
  const s = mi * mi;
  return e.filter((i) => Ia(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Ia(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function ou(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function n0(e) {
  const [t, n] = A(null), [r, o] = A(e0), [a, s] = A(() => pi(e)), i = P(a), c = P([]);
  D(() => {
    const p = pi(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = _((p) => {
    i.current = p, s(p), t0(e, p);
  }, [e]), u = _((p) => {
    const S = i.current, b = p(S);
    b !== S && (c.current = [...c.current.slice(-49), S], l(b));
  }, [l]), d = _((p) => {
    if (p.points.length < 1) return "";
    const S = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((b) => [...b, { ...p, id: S }]), S;
  }, [u]), f = _((p) => {
    u((S) => [...S, ...p.filter((b) => !S.some(({ id: w }) => w === b.id))]);
  }, [u]), m = _((p) => {
    p.length && u((S) => S.filter((b) => !p.includes(b.id)));
  }, [u]), v = _((p) => {
    u((S) => S.some((b) => b.page === p) ? S.filter((b) => b.page !== p) : S);
  }, [u]), y = _(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return q(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: y, clearPage: v }),
    [t, r, a, d, f, m, y, v]
  );
}
const r0 = "reader-ink-layer";
function o0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function gi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: o0(e.points, t, n),
      style: { stroke: nu(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function a0({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = A(null), c = P(!1), l = o.strokes.filter((S) => Ia(S, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (S) => {
    const b = S.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (S.clientX - b.left) / Math.max(1, b.width))),
      Math.min(1, Math.max(0, (S.clientY - b.top) / Math.max(1, b.height)))
    ];
  }, m = (S, b) => o.erase(ru(o.strokes, e, t, S, b, r / Math.max(1, n))), v = (S) => {
    if (!o.tool || S.button !== 0) return;
    S.preventDefault(), S.stopPropagation(), S.currentTarget.setPointerCapture(S.pointerId), c.current = !0;
    const [b, w] = f(S);
    o.tool === "eraser" ? m(b, w) : i([[b, w]]);
  }, y = (S) => {
    if (!c.current || !o.tool) return;
    S.stopPropagation();
    const [b, w] = f(S);
    o.tool === "eraser" ? m(b, w) : i((g) => g ? ou(g, b, w) : [[b, w]]);
  }, p = (S) => {
    c.current && (c.current = !1, S.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Bo[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: r0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && a ? { cursor: a } : void 0,
      onPointerDown: v,
      onPointerMove: y,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((S) => /* @__PURE__ */ h(gi, { stroke: S, width: n, height: r }, S.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(gi, { stroke: { tool: o.tool, color: d, width: Bo[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const s0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function i0(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: ls,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(ls, { ...ve }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: nu(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen")
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Zv, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h(a0, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Ia(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: s0
  };
}
function c0() {
  const e = Je(), t = n0(e.resetKey);
  Qv(t);
  const n = Yv(t), r = q(() => i0(t, n), [t, n]);
  return pt(r), null;
}
const l0 = { id: "ink", title: "画笔", Component: c0 }, u0 = fn(() => import("./ReaderMarkdownPanel-qwJwe3if.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), au = { id: "markdown", label: "Markdown", short: "MD", Icon: Gd, needsJob: !0 };
function d0() {
  const e = Je(), t = e.activePanel === au.id;
  if (!xa(t)) return null;
  const r = /* @__PURE__ */ h(Un, { fallback: null, children: /* @__PURE__ */ h(u0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Wn(r, e.panelHost) : r;
}
const f0 = {
  id: "markdown",
  title: "Markdown",
  Component: d0,
  panels: [au]
}, h0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), m0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), su = (e) => `${e.subType || ""}`.toLowerCase();
function iu(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return qe(e) === "formula" && r ? `$$${wc(r)}$$` : r;
}
function p0(e, t) {
  return e.flatMap((n) => {
    const r = su(n);
    if (h0.has(r) || qe(n) === "figure" && !n.source.text.trim()) return [];
    const o = iu(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...m0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function WM(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: su(t) || (t.headingLevel ? "heading" : t.regionType), text: iu(t, "source") }));
}
function cu(e, t, n) {
  const r = et(e, t, n), o = r ? nt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function g0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: a, pane: s, rects: i }) => {
    if (s !== "source" && s !== "translated") return !1;
    const c = cu(r, t, s);
    return (c == null ? void 0 : c.page) === a && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function Na(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", a = r === "compare" ? o : r, s = cu(t.find((i) => i.itemId === e.ref), n, a);
  return { ref: e.ref, pane: a, page: (s == null ? void 0 : s.page) ?? e.page, box: (s == null ? void 0 : s.rect) ?? null, quote: a === o ? e.quote : "" };
}
function y0(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = t(o.id);
    if (a === null || !o.sources.length) continue;
    const s = Na(o.sources[0], n);
    if (!s.box) continue;
    const i = `${s.pane}:${s.ref}`, c = r.get(i) ?? { key: i, page: s.page, pane: s.pane, box: s.box, ids: [], left: 0 };
    a ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += a ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function KM(e, t, n) {
  const r = e.length ? pa(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, a) => {
    if (o.page > n) return [];
    const s = r.slice(a + 1).find((i) => i.level <= o.level);
    return !s || s.page >= n ? [{ title: o.title, from: o.page, to: (s == null ? void 0 : s.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, a) => a.level - o.level || a.from - o.from).map(({ title: o, from: a, to: s }) => ({ title: o, from: a, to: s }));
}
function b0({ body: e, inline: t = !1, className: n = "" }) {
  const r = P(null);
  return Nl(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const w0 = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function v0({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(Ee, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(b0, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function k0({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
  const a = new Map(t.map((s) => [s.id, s]));
  return e.map((s) => {
    var u;
    const i = `quiz:${s.key}`, c = s.ids.flatMap((d) => a.get(d) ?? []), l = () => {
      r(null), o(s);
    };
    return {
      key: i,
      kind: "quiz",
      page: s.page,
      pane: s.pane,
      y: s.box.y,
      title: w0(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      label: `做过 ${s.ids.length} 题${s.left ? `，${s.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(v0, { questions: c, left: s.left, onAgain: l }),
      away: l
    };
  });
}
function S0({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const lr = { questions: [], attempts: [] }, ro = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Xt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const a = new Set(o.map(({ id: s }) => s));
    return [...r.filter(({ id: s }) => !a.has(s)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function T0(e, t, n) {
  const [r, o] = A(lr), [a, s] = A("loading"), [i, c] = A(""), l = P(lr), u = P(null), d = P(t);
  d.current = t;
  const f = _(async () => {
    if (!(!e || !t)) {
      s("loading");
      try {
        const k = await e.load(t);
        if (d.current !== t) return;
        o((T) => Xt(k, T)), s("ready"), c("");
      } catch (k) {
        if (d.current !== t) return;
        s("failed"), c(`以前的题没读出来：${ro(k)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(lr), c(""), f();
  }, [f]);
  const m = _(() => {
    if (!e || u.current) return;
    const k = l.current;
    !k.questions.length && !k.attempts.length || (l.current = lr, u.current = e.save(k).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (T) => {
      u.current = null, l.current = Xt(k, l.current), c(`没存下来：${ro(T)}`);
    }));
  }, [e]), v = _((k) => {
    o((T) => Xt(T, k)), l.current = Xt(l.current, k), m();
  }, [m]), y = P(r);
  y.current = r;
  const p = _((k) => {
    const T = new Set(k), E = (I) => ({ questions: I.questions.filter(({ id: x }) => !T.has(x)), attempts: I.attempts.filter(({ questionId: x }) => !T.has(x)) }), R = { questions: y.current.questions.filter(({ id: I }) => T.has(I)), attempts: y.current.attempts.filter(({ questionId: I }) => T.has(I)) };
    if (!e || !R.questions.length) return;
    const N = t;
    l.current = E(l.current), o(E), (async () => {
      try {
        await u.current;
        for (const I of k) await e.remove(I);
      } catch (I) {
        if (d.current !== N) return;
        o((x) => Xt(x, R)), c(`没删成：${ro(I)}`);
        return;
      }
      d.current === N && n(k.length > 1 ? ` ${k.length} 道题` : "这道题", async () => {
        await e.save(R), d.current === N && o((I) => Xt(R, I));
      });
    })();
  }, [e, t, n]), S = _(() => {
    a === "failed" && f(), m();
  }, [a, f, m]), b = _((k) => v({ questions: [...k] }), [v]), w = _((k) => v({ attempts: [k] }), [v]), g = q(() => wf(r.attempts), [r.attempts]);
  return q(() => ({ ...r, status: a, records: g, problem: i, retry: S, add: b, record: w, remove: p }), [r, a, g, i, S, b, w, p]);
}
const yi = 12, E0 = (e, t, n) => Math.max(t, Math.min(e, n));
function VM({ room: e, page: t, source: n, width: r, height: o }) {
  const a = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return a;
  const s = E0(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, a.top), i = t.right + yi;
  if (i + r <= e.right) return { left: i, top: s };
  const c = t.left - yi - r;
  return c >= e.left ? { left: c, top: s } : a;
}
function x0({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const a = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(a / 2, 120));
}
const M0 = /[\p{L}\p{N}]/u;
function lu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const a of r.normalize("NFKC").toLowerCase()) M0.test(a) && t.push({ char: a, start: n, end: o });
    n = o;
  }
  return t;
}
function R0(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: a, end: s } of lu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: a, end: s });
      t.text += o;
    }
  return t;
}
function P0(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => lu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const ur = 12;
function oo(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < ur * 2) return null;
  const o = e.indexOf(t.slice(0, ur), n);
  if (o < 0) return null;
  const a = e.indexOf(t.slice(-ur), o);
  return a >= 0 && a - o < t.length * 1.5 ? [o, a + ur] : null;
}
function I0(e, t, n = () => !0) {
  const r = P0(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: a } = R0(e), [s, ...i] = r;
  for (let c = 0, l = oo(o, s, c); l; c = l[0] + 1, l = oo(o, s, c)) {
    let u = l[1];
    for (const f of i) {
      const m = oo(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(a[l[0]].node, a[l[0]].start), d.setEnd(a[u - 1].node, a[u - 1].end), n(d)) return d;
  }
  return null;
}
const bi = 30, N0 = 120, uu = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function A0(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function du(e, t) {
  var r;
  const n = uu(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Dt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Dt(t.page, t.pane))) ?? null;
}
const wi = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = ln(e);
  return o ? o.project(r) : r;
};
function vi(e, t, n = []) {
  const r = t && du(e, t), o = r && mn(r), a = o && wi(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!a) return null;
  const s = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => wi(r, o, i) ?? []);
  return {
    page: a,
    source: s.length ? { left: Math.min(...s.map((i) => i.left)), top: Math.min(...s.map((i) => i.top)), right: Math.max(...s.map((i) => i.right)), bottom: Math.max(...s.map((i) => i.bottom)) } : null
  };
}
function _0(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && mn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = Xl(Vl(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, a = t.box, s = I0(n, t.quote, (i) => {
    const c = o(i)[0];
    return !a || !!(c && c.y + c.h > a.y - 0.01 && c.y < a.y + a.h + 0.01);
  });
  return s ? o(s) : [];
}
function L0(e) {
  const t = P(e);
  t.current = e;
  const [n, r] = A([]), o = P(0), a = _(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), s = _(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((v) => Na(v, t.current)), [d] = u;
    if (!d) return;
    vi(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (v) => {
      var w, g, k;
      const { shellEl: y } = t.current, p = uu(t.current), S = (w = vi(t.current, d, v)) == null ? void 0 : w.source;
      if (!y || !p || !S || p.querySelector(":scope > .reader-book")) return;
      const b = x0({ room: A0(p), source: S, card: ((g = c()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      b && ((k = y.scrollTo) == null || k.call(y, { top: y.scrollTop + b, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let v = 0; v <= bi; v += 1) {
      const y = v === bi;
      if (u.forEach((p, S) => {
        if (m[S]) return;
        const b = du(t.current, p), w = p.quote && b ? _0(b, p) : p.quote ? null : [];
        if (w === null && !y) return;
        const g = w != null && w.length ? w : p.box ? [p.box] : [], k = b != null && b.closest(".reader-book") ? b.getAttribute(Ce) : p.pane;
        m[S] = { page: p.page, pane: k, rects: g }, S === 0 && requestAnimationFrame(() => {
          o.current === l && f(g);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (v === 0 && f([]), await new Promise((p) => setTimeout(p, N0)), o.current !== l)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), q(() => ({ marks: n, show: s, clear: a }), [n, s, a]);
}
const C0 = fn(() => import("./QuizCard-BH9Uzy0v.js")), $0 = fn(() => import("./QuizReview-BcR3kXRu.js")), O0 = "(max-width: 899px)";
function D0() {
  try {
    const e = Ge();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? kf() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function F0() {
  const e = Je(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: a, closePanel: s } = e, { offerUndo: i, top: c, margin: l } = Yn(), u = q(D0, []), d = T0(u.learning, t, i), f = L0(e), [m, v] = A(null), y = P(0);
  D(() => v(null), [n]);
  const p = _((F) => {
    y.current += 1, v({ ...F, serial: y.current });
  }, []), S = _(() => v(null), []), b = _((F) => {
    const O = Ot(), B = O ? Br() : [], V = F.target.closest(`[${Ae}]`), K = V && mn(V), ne = (O == null ? void 0 : O.pane) ?? ((K == null ? void 0 : K.pane) === "translated" ? "translated" : "source");
    let Z = O ? g0(r, o, B) : [];
    if (!Z.length && K) {
      const re = Fr(r, o, ne, K.page, { x: (F.clientX - K.left) / K.width, y: (F.clientY - K.top) / K.height });
      Z = re ? [re.itemId] : [];
    }
    return vf(p0(r, ne), Z, { pane: ne, selection: O == null ? void 0 : O.text });
  }, [r, o]), { questions: w, records: g, status: k } = d, T = !!u.learning, E = _((F) => {
    if (!T || !F.target.closest(`[${Ae}]`)) return [];
    const O = r.length ? b(F) : null, B = new Set(O == null ? void 0 : O.focus), V = w.filter((Z) => Z.focus.some((re) => B.has(re))), K = [...V.filter(({ id: Z }) => {
      var re;
      return ((re = g.get(Z)) == null ? void 0 : re.last) !== "right";
    }), ...V.filter(({ id: Z }) => {
      var re;
      return ((re = g.get(Z)) == null ? void 0 : re.last) === "right";
    })].map(({ id: Z }) => Z), ne = t ? r.length ? O ? k === "loading" ? "题库还没读好，等一下" : !K.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: Jd,
      disabled: ne || void 0,
      onSelect: () => {
        var re, J;
        if (!O) return;
        const Z = O.blocks.find((me) => me.ref === O.focus[0]);
        (J = (re = globalThis.getSelection) == null ? void 0 : re.call(globalThis)) == null || J.removeAllRanges(), p({ kind: "ask", ids: K, material: O, spot: Z ? Na({ ref: Z.ref, page: Z.page, quote: "", pane: O.pane }, { regions: r, metadata: o, visibleMode: a }) : null });
      }
    }];
  }, [T, t, r, o, a, b, w, g, k, u, p]), R = q(() => y0(w, (F) => {
    const O = g.get(F);
    return O ? O.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: a }), [w, g, r, o, a]), N = _((F) => p({ kind: "review", ids: F.ids, material: null, spot: null }), [p]), I = q(() => k0({ dots: R, questions: w, open: l.open, setOpen: l.setOpen, onOpen: N }), [R, w, l, N]), { marks: x } = f, M = q(() => ({
    menuItems: E,
    margin: I,
    ...x.length ? {
      pageLayer: ({ page: F, pane: O, width: B, height: V, active: K }) => K ? /* @__PURE__ */ h(S0, { marks: x.filter((ne) => ne.page === F && ne.pane === O), width: B, height: V }) : null
    } : {},
    ...x.length ? {
      book: { paint: (F, O) => x.filter((B) => B.page === F && B.pane === O).map(({ rects: B }, V) => ({ kind: "highlight", id: `quiz-${V}`, rects: B })) }
    } : {}
  }), [E, x, I]);
  pt(M);
  const $ = _((F) => {
    var O;
    (O = globalThis.matchMedia) != null && O.call(globalThis, O0).matches && s(), p({ kind: "review", ids: F, material: null, spot: null });
  }, [p, s]);
  return /* @__PURE__ */ L(Un, { fallback: null, children: [
    m ? /* @__PURE__ */ h(C0, { session: m, book: d, port: u.ask, source: f, onClose: S }, m.serial) : null,
    c.host && T && t ? Wn(/* @__PURE__ */ h($0, { book: d, onStart: $, onTaken: c.setTaken }), c.host) : null
  ] });
}
const B0 = { id: "quiz", title: "考考我", Component: F0 };
function z0() {
  let e = [], t = null;
  return {
    put(n) {
      t ? t(n) : e.push(n);
    },
    take(n) {
      t = n;
      const r = e;
      return e = [], r.forEach(n), () => {
        t === n && (t = null);
      };
    }
  };
}
const ki = { figure: "图", table: "表", formula: "公式", text: "文字" }, Rt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Aa(e, t, n) {
  const r = et(e, t, n), o = r ? nt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = pl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function H0(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = et(u, t, n), f = d ? nt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = pl({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function U0(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function j0(e, t) {
  const n = (o) => {
    const a = qe(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function q0({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var I;
  const c = t.find((x) => x.itemId === e) ?? null, l = q(() => c ? j0(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = A(Rt.indexOf(1)), m = Rt[d], v = P(null), [y, p] = A(0);
  Re(() => {
    const x = v.current;
    if (!x) return;
    const M = () => p(x.clientWidth);
    M();
    const $ = typeof ResizeObserver == "function" ? new ResizeObserver(M) : null;
    return $ == null || $.observe(x), () => $ == null ? void 0 : $.disconnect();
  }, []);
  const S = _((x) => {
    const M = l[u + x];
    M && s(M.itemId);
  }, [l, u, s]);
  D(() => {
    const x = (M) => {
      if (M.key === "Escape")
        M.preventDefault(), i();
      else if (M.key === "ArrowLeft")
        M.preventDefault(), S(-1);
      else if (M.key === "ArrowRight")
        M.preventDefault(), S(1);
      else if (M.key === "+" || M.key === "=")
        M.preventDefault(), f(($) => Math.min(Rt.length - 1, $ + 1));
      else if (M.key === "-" || M.key === "_")
        M.preventDefault(), f(($) => Math.max(0, $ - 1));
      else if (M.key === "0")
        M.preventDefault(), f(Rt.indexOf(1));
      else
        return;
      M.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, S]), D(() => {
    const x = v.current;
    if (!x) return;
    const M = ($) => {
      !$.ctrlKey && !$.metaKey || ($.preventDefault(), f((F) => Math.max(0, Math.min(Rt.length - 1, F + ($.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", M, { passive: !1 }), () => x.removeEventListener("wheel", M);
  }, []);
  const b = P(null);
  if (!c) return null;
  const w = qe(c), g = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && a ? r.source : r[x]) ?? null,
    where: Aa(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), k = 16, T = typeof window > "u" ? 800 : window.innerHeight, E = Math.min(880, T * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), R = g.length ? U0(Math.max(120, (y - k * (g.length - 1) - 32) / g.length), E, g.map((x) => x.where.aspect)) : 0, N = ((I = g[0]) == null ? void 0 : I.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ki[w] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          ki[w] ?? "这一块",
          " · 第 ",
          N,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => S(-1), children: /* @__PURE__ */ h(ra, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => S(1), children: /* @__PURE__ */ h(Mc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ h(Rc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(G, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Rt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Rt.length - 1, onClick: () => f((x) => Math.min(Rt.length - 1, x + 1)), children: /* @__PURE__ */ h(Pc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(mt, { ...ve, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: v,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const M = v.current;
            !M || x.button !== 0 || (b.current = { x: x.clientX, y: x.clientY, left: M.scrollLeft, top: M.scrollTop }, M.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const M = v.current, $ = b.current;
            !M || !$ || (M.scrollLeft = $.left - (x.clientX - $.x), M.scrollTop = $.top - (x.clientY - $.y));
          },
          onPointerUp: () => {
            b.current = null;
          },
          children: g.length && y ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: g.map(({ pane: x, pdf: M, where: $ }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ h("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && a ? /* @__PURE__ */ h(fu, { layout: a, pdf: M, where: $, cssWidth: R * m }) : /* @__PURE__ */ h(
              Vn,
              {
                className: "reader-zoom-canvas",
                pdf: M,
                page: $.page,
                region: $.fraction,
                cssWidth: R * m,
                label: `${x === "source" ? "原文" : "译文"}第 ${$.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function fu({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Vn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          wa,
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
const W0 = 4e3;
function K0(e, t, n, r, o) {
  let a = null, s = 1 / 0;
  for (const i of e) {
    if (!Pr(i)) continue;
    const c = et(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? nt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < s && (a = i, s = l.width * l.height);
  }
  return a;
}
function V0(e, { target: t, clientX: n, clientY: r, page: o }) {
  const a = t.closest(`[${Ae}]`);
  if (!a || o < 1) return null;
  const s = a.getAttribute(Ce) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Pr(i)) return { region: i, pane: s };
  const c = a.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = K0(e.regions, e.metadata, s, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: s } : null;
}
async function X0(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", a = Aa(t, e.metadata, o);
  if (!a) throw new Error("这一块在书页上的位置认不出来");
  return Ea({ source: e.pdfDocuments.source, translated: r }, { page: a.page, pane: o, region: a.fraction });
}
function Y0(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: Ic }, a = Ot();
  if (a) {
    const v = a.text.slice(0, W0), y = (f = Br()[0]) == null ? void 0 : f.rects[0], p = y ? Fr(e.regions, e.metadata, a.pane, a.page, { x: y.x + Math.min(y.w, 0.01), y: y.y + y.h / 2 }) : null, S = { page: a.page, pane: a.pane, ...p ? { itemId: p.itemId } : {} }, b = (w) => {
      var g, k;
      (k = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || k.removeAllRanges(), n(w);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => b({ kind: "quote", text: v, source: S }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => b({ kind: "teach", text: v, source: S }) }
    ];
  }
  const s = V0(e, t);
  if (!s) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = s, l = { page: ((m = Aa(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => X0(e, i, c), d = qe(i) === "formula" ? wc(_d(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const G0 = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, J0 = fn(() => import("./ReaderWhiteboardPanel-rh0XFpXI.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Ho = { id: "whiteboard", label: "白板", short: "白板", Icon: Ic, needsJob: !1 };
function Z0() {
  const e = Je(), t = e.activePanel === Ho.id, n = xa(t), { resetKey: r, regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = q(() => z0(), [r]), d = q(() => {
    try {
      return Ge().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = _((E) => {
    u.put(E), l(Ho.id);
  }, [u, l]), [m, v] = A(!1), y = _(() => v(!1), []);
  D(() => {
    t || v(!1);
  }, [t]);
  const p = ({ page: E, pane: R, region: N, canvas: I }) => {
    v(!1), f({ kind: "picture", source: { page: E, pane: R }, picture: () => Ea({ ...i, loadTranslated: c.loadPdf }, { page: E, pane: R, region: N, canvas: I }) });
  }, S = q(() => ({
    onCrop: () => v(!0),
    ...t && G0() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [b, w] = A(""), g = _((E) => Y0({ regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c }, E, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, a, s, i, c, f, d]), k = q(() => ({ menuItems: g, takesPointer: m }), [g, m]);
  if (pt(k), !n) return null;
  const T = /* @__PURE__ */ h(Un, { fallback: null, children: /* @__PURE__ */ h(J0, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: S, onUnsaved: w }) });
  return /* @__PURE__ */ L(Ee, { children: [
    e.panelHost ? Wn(T, e.panelHost) : T,
    m ? /* @__PURE__ */ h(Ul, { then: "放上白板", onDone: p, onCancel: y }) : null,
    b && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      b,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const Q0 = {
  id: "whiteboard",
  title: "白板",
  Component: Z0,
  panels: [Ho]
}, hu = "reader-xref", Uo = "data-xref", xn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, ek = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${xn})`), tk = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function jo(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function nk(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function rk(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function ok(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = qe(i);
    return c === "figure" || c === "table" || c === "formula";
  }, a = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function ak(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function sk(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = qe(r), s = rk(r);
    if (a === "formula") {
      for (const v of s.matchAll(tk)) {
        const y = jo(v[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = ek.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = nk(i[1]), u = jo(i[2]), d = ok(e, o, l), f = [...d.map((v) => v.itemId), r.itemId], m = new Map(e.map((v, y) => [v.itemId, y]));
    f.sort((v, y) => (m.get(v) ?? 0) - (m.get(y) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: ak(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const ik = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${xn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${xn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${xn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${xn})\s*[）)]`, "g"), kind: () => "equation" }
];
function ck(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of ik) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = jo(s[s.length - 1]), l = `${a(i)}:${c}`;
      if (!t.has(l)) continue;
      const u = s.index ?? 0;
      n.push({ start: u, end: u + s[0].length, key: l });
    }
  }
  n.sort((o, a) => o.start - a.start);
  const r = [];
  for (const o of n)
    (!r.length || o.start >= r[r.length - 1].end) && r.push(o);
  return r;
}
function lk(e, t) {
  return ck(e, t).map((n) => ({ start: n.start, end: n.end, className: hu, attrs: { [Uo]: n.key } }));
}
const uk = { figure: "图", table: "表", equation: "式" };
function Si(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${uk[e.kind]} ${e.label}`;
}
const dk = 380, fk = 320, Yt = 8;
function hk(e, t, n) {
  const r = Math.max(Yt, Math.min(e.left, n.width - t.width - Yt)), o = e.bottom + Yt, a = o + t.height <= n.height - Yt ? o : Math.max(Yt, e.top - Yt - t.height);
  return { left: r, top: a };
}
function mk({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((m) => t.find((v) => v.itemId === m)).filter((m) => !!m);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of s) {
    const v = m === "translated" && !r.translated ? o : null, y = v ? r.source : r[m], p = y ? H0(a, n, m) : null;
    if (y && p) {
      i = { pdf: y, where: p, layout: v };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(dk, fk / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = hk(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: Si(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(fu, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Vn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Si(e.target) })
  ] });
}
const pk = 250;
function gk(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function yk(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function bk({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = A(null), [s, i] = A({ back: [], forward: [] }), c = P(s);
  c.current = s;
  const l = P(null), u = P({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = _(() => {
    const { shellEl: m, primaryPane: v } = u.current;
    return rn(m, v);
  }, []);
  D(() => {
    if (!e) return;
    const m = (w) => {
      var g, k;
      return (k = (g = w.target) == null ? void 0 : g.closest) == null ? void 0 : k.call(g, `.${hu}`);
    }, v = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, y = (w) => {
      var E;
      const g = m(w);
      if (!g) return;
      const k = u.current.index.get(g.getAttribute(Uo) || "");
      if (!k) return;
      const T = ((E = g.closest("[data-reader-pane]")) == null ? void 0 : E.getAttribute("data-reader-pane")) || u.current.primaryPane;
      v(), l.current = window.setTimeout(() => {
        const R = g.getBoundingClientRect();
        a({ target: k, pane: T, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, pk);
    }, p = (w) => {
      const g = m(w);
      !g || g.contains(w.relatedTarget) || (v(), a(null));
    }, S = (w) => {
      var R, N;
      const g = m(w);
      if (!g || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(g.getAttribute(Uo) || "");
      if (!k) return;
      w.preventDefault(), w.stopPropagation(), v(), a(null);
      const T = ((N = g.closest("[data-reader-pane]")) == null ? void 0 : N.getAttribute("data-reader-pane")) || u.current.primaryPane, E = d();
      E && i((I) => gk(I, E)), u.current.follow(k, T);
    }, b = () => {
      v(), a(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", p), e.addEventListener("click", S, !0), e.addEventListener("scroll", b, { passive: !0 }), () => {
      v(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", p), e.removeEventListener("click", S, !0), e.removeEventListener("scroll", b);
    };
  }, [e, d]);
  const f = _((m) => {
    const v = d();
    if (!v) return !1;
    const y = yk(c.current, v, m);
    if (!y) return !1;
    const { shellEl: p, primaryPane: S } = u.current;
    return Bt(p, y.to, "auto", S) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const wk = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function vk() {
  const e = Je(), t = q(() => sk(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((s, i) => n(s.itemId, i, "引用"), [n]), o = bk({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = q(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => lk(s, t) : void 0,
    shortcuts: wk
  }), [t]);
  return pt(a), /* @__PURE__ */ L(Ee, { children: [
    o.preview ? /* @__PURE__ */ h(mk, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(G, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(vc, { ...Ie, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const kk = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: vk }, Ti = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), mu = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Sk = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Tk(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function ao([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function it(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Tk(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function ut(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ei(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Ek(e) {
  return e.role === "reviewer" ? `审校${ao(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${ao(e.range)}` : `翻译${ao(e.range)}`;
}
function xk(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${mu[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = it(l, r, u.map((d) => d.id), (d) => ut(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = it(c, r, [l], (d) => ut(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return it({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: Ek(l) }, r, o, (m) => ut(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return it(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return it(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => ut(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = it(a, r, t.ok_ids, (f) => ut(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = it(u, r, d, (f) => ut(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = it(a, r, o, (u) => ut(u, n, `${Sk[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = it(a, r, o.slice(0, 1), (l) => ut(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ei(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = it(a, r, o.slice(0, 1), (l) => ut(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ei(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = it(a, r, o.slice(0, 1), (l) => ut(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function Mk(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Rk(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Pk = mu, Ik = 1800;
function Nk() {
  let e = Ti, t = [];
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
      s && t.push(a), e = xk(e, a), o();
    },
    finish() {
      e = Mk(e), o();
    },
    reset(a = !0) {
      e = Ti, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Ak(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), Ik) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function pu(e, t) {
  return Wt(e.subscribe, () => e.get().pages[t]);
}
function _k(e) {
  return Wt(e.subscribe, e.get);
}
function Lk({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = q(() => Nk(), [r]), a = Wt(o.subscribe, () => o.get().started), [s, i] = A(!0), [c, l] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = P(null), [m, v] = A("");
  D(() => {
    n && v(r);
  }, [n, r]);
  const y = m === r;
  D(() => {
    if (!e || !t || !y) return;
    const S = new AbortController();
    return e.stream(t, { signal: S.signal, onEvent: (b) => o.push(b) }).then(() => {
      S.signal.aborted || o.finish();
    }, () => {
    }), () => S.abort();
  }, [e, t, y, o]), D(() => {
    if (!a || !t) return;
    const S = Cc();
    if (!S) return;
    const b = new AbortController();
    return S.fetchLayout(t, { signal: b.signal }).then(
      (w) => l(new Map(w.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => b.abort();
  }, [a, t]), D(() => () => {
    var S;
    return (S = f.current) == null ? void 0 : S.call(f);
  }, [o]);
  const p = _((S) => {
    var b;
    (b = f.current) == null || b.call(f), i(!0), d(!0), f.current = Ak(o, S, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const Ck = 58;
function $k(e) {
  const [t, n] = A(null);
  return Re(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + Ck, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Ok({ trace: e, shellEl: t, total: n }) {
  const r = _k(e.store), o = $k(t), [a, s] = A(0);
  if (D(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const v of Object.values(m.items)) (v.status === "done" || v.status === "skipped" || v.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Wn(
    /* @__PURE__ */ L(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ L("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${a}`),
            /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ L(Ee, { children: [
              /* @__PURE__ */ L(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(Zd, { ...oa, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(mt, { ...Ie, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Dk = 45, Fk = 0.9;
function Bk() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function zk(e, t = !0) {
  const n = [...e], r = !t || Bk() || typeof requestAnimationFrame != "function", [o, a] = A(r ? n.length : 0), s = P(e), i = P(o);
  return D(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, a(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const m = (f - u) / 1e3;
      u = f;
      const v = c - i.current, y = Math.max(Dk, v / Fk);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(y * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const xi = {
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
function Hk(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Uk({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = zk(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ L("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ L("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function jk({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(mt, { ...Ie, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function qk({ store: e, pageIdx: t }) {
  const n = pu(e, t);
  if (!n) return null;
  const { done: r, active: o } = Rk(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${Pk[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Wk({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Hk(t) ? /* @__PURE__ */ h(Uk, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(G, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${xi.skipped} · ${t.note}` : xi[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(jk, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Kk({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = pu(e, o), [s, i] = A(null), c = P(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(Wk, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(qk, { store: e, pageIdx: o })
  ] });
}
function Vk() {
  const e = Je(), t = q(() => {
    try {
      return Ge().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Lk({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = q(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = q(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Qd,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(Kk, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return pt(l), o && a ? /* @__PURE__ */ h(Ok, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const Xk = { id: "translation-trace", title: "翻译过程", Component: Vk }, Ur = [l0, f0, av, mv, kk, zv, Gw, B0, Q0, Xk, Vv];
function _a(e = Ur) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Yk(e, t = Ur) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function Gk(e) {
  const t = We(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ee, { children: (e.tabs ?? _a()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
    const u = n === s, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      ht,
      {
        name: e.close ? i : void 0,
        note: d ? "需打开任务阅读" : void 0,
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => {
          var m;
          u ? a() : o(s), (m = e.close) == null || m.call(e);
        },
        children: /* @__PURE__ */ h(c, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function Jk(e) {
  const t = We(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = _a().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ L("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: v }) => /* @__PURE__ */ L(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${l} 需打开任务阅读` : l,
        disabled: d,
        onClick: v,
        children: [
          /* @__PURE__ */ h(u, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { className: "reader-assistant-dock-tab-label", children: l }),
          m ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: m }) : null
        ]
      },
      c
    )) }),
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: s,
        children: /* @__PURE__ */ h(mt, { ...ve, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Zk(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Qk(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function eS(e) {
  return e / 100 * window.innerHeight;
}
function tS(e) {
  return e / 100 * window.innerWidth;
}
function nS(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function Mn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = nS(n);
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
      r = Qk(t, o);
      break;
    }
    case "em": {
      r = Zk(t, o);
      break;
    }
    case "vh": {
      r = eS(o);
      break;
    }
    case "vw": {
      r = tS(o);
      break;
    }
  }
  return r;
}
function Ve(e) {
  return parseFloat(e.toFixed(3));
}
function un({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function qo(e) {
  const { panels: t } = e, n = un({ group: e });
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
      const u = Mn({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Ve(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = Mn({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Ve(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = Mn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Ve(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = Mn({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      l = Ve(u / n * 100);
    }
    return {
      groupResizeBehavior: a.groupResizeBehavior,
      collapsedSize: s,
      collapsible: a.collapsible === !0,
      defaultSize: i,
      disabled: a.disabled,
      minSize: c,
      maxSize: l,
      panelId: r.id
    };
  });
}
function Le(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Wo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? rS : oS
  );
}
function rS(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function oS(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function gu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function yu(e, t) {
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
function aS({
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
    const { x: i, y: c } = yu(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Le(o, "No rect found"), o;
}
let dr;
function sS() {
  return dr === void 0 && (typeof matchMedia == "function" ? dr = !!matchMedia("(pointer:coarse)").matches : dr = !1), dr;
}
function bu(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Wo(
    n,
    Array.from(t.children).filter(gu).map((v) => ({ element: v }))
  ).map(({ element: v }) => v), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let v = -1;
    for (const y of a)
      y.hasAttribute("data-panel") && (v++, y.hasAttribute("data-disabled") || (d++, l === -1 && (l = v), u = v));
  }
  if (d > 1) {
    let v = -1;
    for (const y of a)
      if (y.hasAttribute("data-panel")) {
        v++;
        const p = r.find(
          (S) => S.element === y
        );
        if (p) {
          if (f) {
            const S = f.element.getBoundingClientRect(), b = y.getBoundingClientRect();
            let w;
            if (c) {
              const g = n === "horizontal" ? new DOMRect(
                S.right,
                S.top,
                0,
                S.height
              ) : new DOMRect(
                S.left,
                S.bottom,
                S.width,
                0
              ), k = n === "horizontal" ? new DOMRect(b.left, b.top, 0, b.height) : new DOMRect(b.left, b.top, b.width, 0);
              switch (m.length) {
                case 0: {
                  w = [
                    g,
                    k
                  ];
                  break;
                }
                case 1: {
                  const T = m[0], E = aS({
                    orientation: n,
                    rects: [S, b],
                    targetRect: T.element.getBoundingClientRect()
                  });
                  w = [
                    T,
                    E === S ? k : g
                  ];
                  break;
                }
                default: {
                  w = m;
                  break;
                }
              }
            } else
              m.length ? w = m : w = [
                n === "horizontal" ? new DOMRect(
                  S.right,
                  b.top,
                  b.left - S.right,
                  b.height
                ) : new DOMRect(
                  b.left,
                  S.bottom,
                  b.width,
                  b.top - S.bottom
                )
              ];
            for (const g of w) {
              let k = "width" in g ? g : g.element.getBoundingClientRect();
              const T = sS() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < T) {
                const R = T - k.width;
                k = new DOMRect(
                  k.x - R / 2,
                  k.y,
                  k.width + R,
                  k.height
                );
              }
              if (k.height < T) {
                const R = T - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - R / 2,
                  k.width,
                  k.height + R
                );
              }
              const E = v <= l || v > u;
              !i && !E && s.push({
                group: e,
                groupSize: un({ group: e }),
                panels: [f, p],
                separator: "width" in g ? void 0 : g,
                rect: k
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (S) => S.element === y
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return s;
}
var It;
class wu {
  constructor() {
    ss(this, It, {});
  }
  addListener(t, n) {
    const r = pn(this, It)[t];
    return r === void 0 ? pn(this, It)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = pn(this, It)[t];
    if (r !== void 0)
      if (r.length === 1)
        r[0].call(null, n);
      else {
        let o = !1, a = null;
        const s = Array.from(r);
        for (let i = 0; i < s.length; i++) {
          const c = s[i];
          try {
            c.call(null, n);
          } catch (l) {
            a === null && (o = !0, a = l);
          }
        }
        if (o)
          throw a;
      }
  }
  removeAllListeners() {
    is(this, It, {});
  }
  removeListener(t, n) {
    const r = pn(this, It)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
It = new WeakMap();
let on = {
  cursorFlags: 0,
  state: "inactive"
};
const La = new wu();
function Ht() {
  return on;
}
function iS(e) {
  return La.addListener("change", e);
}
function cS(e) {
  const t = on, n = { ...on };
  n.cursorFlags = e, on = n, La.emit("change", {
    prev: t,
    next: n
  });
}
function an(e) {
  const t = on;
  on = e, La.emit("change", {
    prev: t,
    next: e
  });
}
const lS = (e) => e, so = () => {
}, vu = 1, ku = 2, Su = 4, Tu = 8, Mi = 3, Ri = 12;
let fr;
function Pi() {
  return fr === void 0 && (fr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (fr = !0)), fr;
}
function uS({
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
        if (e && Pi()) {
          const a = (e & vu) !== 0, s = (e & ku) !== 0, i = (e & Su) !== 0, c = (e & Tu) !== 0;
          if (a)
            return i ? "se-resize" : c ? "ne-resize" : "e-resize";
          if (s)
            return i ? "sw-resize" : c ? "nw-resize" : "w-resize";
          if (i)
            return "s-resize";
          if (c)
            return "n-resize";
        }
        break;
      }
    }
    return Pi() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ii = /* @__PURE__ */ new WeakMap();
function Ca(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ii.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ht();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = uS({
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
  Ii.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ft = /* @__PURE__ */ new Map();
const Eu = new wu();
function dS(e) {
  ft = new Map(ft), ft.delete(e);
}
function Ni(e, t) {
  for (const [n] of ft)
    if (n.id === e)
      return n;
}
function _t(e, t) {
  for (const [n, r] of ft)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Kt() {
  return ft;
}
function $a(e, t) {
  return Eu.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function xt(e, t, n) {
  const r = ft.get(e);
  ft = new Map(ft), ft.set(e, t), Eu.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function xu(e) {
  const t = Ht();
  let n = !1;
  switch (t.state) {
    case "active":
      an({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Ca(e), n = !0, t.hitRegions.forEach((r) => {
        const o = _t(r.group.id, !0);
        xt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ai(e) {
  e.defaultPrevented || xu(e.currentTarget);
}
function fS(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = yu(n, a.rect);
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
function hS(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function mS(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Ci(e),
    b: Ci(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Le(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Li(_i(n.a)),
    b: Li(_i(n.b))
  };
  if (o.a === o.b) {
    const a = r.childNodes, s = {
      a: n.a.at(-1),
      b: n.b.at(-1)
    };
    let i = a.length;
    for (; i--; ) {
      const c = a[i];
      if (c === s.a) return 1;
      if (c === s.b) return -1;
    }
  }
  return Math.sign(o.a - o.b);
}
const pS = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function gS(e) {
  const t = getComputedStyle(Mu(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function yS(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || gS(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || pS.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function _i(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Le(n, "Missing node"), yS(n)) return n;
  }
  return null;
}
function Li(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Ci(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Mu(e);
  return t;
}
function Mu(e) {
  const { parentNode: t } = e;
  return hS(t) ? t.host : t;
}
function bS(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function wS({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!gu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (mS(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (bS(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Oa(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = bu(o), s = fS(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && wS({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function vS(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function He(e, t, n = 0) {
  return Math.abs(Ve(e) - Ve(t)) <= n;
}
function dt(e, t) {
  return He(e, t) ? 0 : e > t ? 1 : -1;
}
function tn({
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
    minSize: c = 0
  } = t;
  if (s && !e)
    return n;
  if (dt(r, c) < 0)
    if (a) {
      const l = (o + c) / 2;
      dt(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ve(r), r;
}
function Dn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (He(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Le(u != null, "Invalid first pivot index"), Le(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const y = e < 0 ? d : u, p = n[y];
        Le(
          p,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: S = 0,
          collapsible: b,
          minSize: w = 0
        } = p;
        if (b) {
          const g = i[y];
          if (Le(
            g != null,
            `Previous layout not found for panel index ${y}`
          ), He(g, S)) {
            const k = w - g;
            dt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const y = e < 0 ? u : d, p = n[y];
        Le(
          p,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: S = 0,
          collapsible: b,
          minSize: w = 0
        } = p;
        if (b) {
          const g = i[y];
          if (Le(
            g != null,
            `Previous layout not found for panel index ${y}`
          ), He(g, w)) {
            const k = g - S;
            dt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, p = n[y];
      Le(
        p,
        `Panel constraints not found for index ${y}`
      );
      const S = i[y], { collapsible: b, collapsedSize: w, minSize: g } = p;
      if (b && dt(S, g) < 0)
        if (e > 0) {
          const k = g - w, T = k / 2, E = S + e;
          dt(E, g) < 0 && (e = dt(e, T) <= 0 ? 0 : k);
        } else {
          const k = g - w, T = 100 - k / 2, E = S - e;
          dt(E, g) < 0 && (e = dt(100 + e, T) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, S = 0;
    for (; ; ) {
      const w = i[p];
      Le(
        w != null,
        `Previous layout not found for panel index ${p}`
      );
      const g = tn({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: w,
        size: 100
      }) - w;
      if (S += g, p += y, p < 0 || p >= n.length)
        break;
    }
    const b = Math.min(Math.abs(e), Math.abs(S));
    e = e < 0 ? 0 - b : b;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), S = i[y];
      Le(
        S != null,
        `Previous layout not found for panel index ${y}`
      );
      const b = S - p, w = tn({
        overrideDisabledPanels: s,
        panelConstraints: n[y],
        prevSize: S,
        size: b
      });
      if (!He(S, w) && (f += S - w, l[y] = w, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (vS(c, l))
    return o;
  {
    const y = e < 0 ? d : u, p = i[y];
    Le(
      p != null,
      `Previous layout not found for panel index ${y}`
    );
    const S = p + f, b = tn({
      overrideDisabledPanels: s,
      panelConstraints: n[y],
      prevSize: p,
      size: S
    });
    if (l[y] = b, !He(b, S)) {
      let w = S - b, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const k = l[g];
        Le(
          k != null,
          `Previous layout not found for panel index ${g}`
        );
        const T = k + w, E = tn({
          overrideDisabledPanels: s,
          panelConstraints: n[g],
          prevSize: k,
          size: T
        });
        if (He(k, E) || (w -= E - k, l[g] = E), He(w, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (y, p) => p + y,
    0
  );
  if (!He(m, 100, 0.1))
    return o;
  const v = Object.keys(o);
  return l.reduce((y, p, S) => (y[v[S]] = p, y), {});
}
function Ut(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || dt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function jt({
  layout: e,
  panelConstraints: t
}) {
  const n = Object.values(e), r = [...n], o = r.reduce(
    (i, c) => i + c,
    0
  );
  if (r.length !== t.length)
    throw Error(
      `Invalid ${t.length} panel layout: ${r.map((i) => `${i}%`).join(", ")}`
    );
  if (!He(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Le(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Le(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Le(l != null, `No layout data found for index ${i}`);
    const u = tn({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (a += l - u, r[i] = u);
  }
  if (!He(a, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Le(c != null, `No layout data found for index ${i}`);
      const l = c + a, u = tn({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (a -= u - c, r[i] = u, He(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, c, l) => (i[s[l]] = c, i), {});
}
function Ru({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Kt();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: m,
        separatorToPanels: v
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: m,
          layout: f,
          separatorToPanels: v
        };
    throw Error(`Group ${e} not found`);
  }, r = () => {
    const c = n().derivedPanelConstraints.find(
      (l) => l.panelId === t
    );
    if (c !== void 0)
      return c;
    throw Error(`Panel constraints not found for Panel ${t}`);
  }, o = () => {
    const c = n().group.panels.find((l) => l.id === t);
    if (c !== void 0)
      return c;
    throw Error(`Layout not found for Panel ${t}`);
  }, a = () => {
    const c = n().layout[t];
    if (c !== void 0)
      return c;
    throw Error(`Layout not found for Panel ${t}`);
  }, s = ({
    nextSize: c,
    panels: l,
    prevLayout: u,
    derivedPanelConstraints: d
  }) => {
    const f = a(), m = l.findIndex((p) => p.id === t), v = m === 0, y = m === l.length - 1;
    if (y && c < f && (v || l.slice(0, m).every((p, S) => {
      const b = d[S];
      return (b == null ? void 0 : b.collapsible) && He(b.collapsedSize, u[b.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((S, b) => S + u[b.id], 0);
      return {
        ...u,
        [t]: Ve(100 - p)
      };
    }
    return Dn({
      delta: y ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [m - 1, m] : [m, m + 1],
      prevLayout: u,
      trigger: "imperative-api"
    });
  }, i = (c) => {
    const l = a();
    if (c === l)
      return;
    const {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      group: f,
      groupSize: m,
      layout: v,
      separatorToPanels: y
    } = n(), p = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: v,
      derivedPanelConstraints: d
    }), S = jt({
      layout: p,
      panelConstraints: d
    });
    Ut(v, S) || xt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: S,
      separatorToPanels: y
    });
  };
  return {
    collapse: () => {
      const { collapsible: c, collapsedSize: l } = r(), { mutableValues: u } = o(), d = a();
      c && d !== l && (u.expandToSize = d, i(l));
    },
    expand: () => {
      const { collapsible: c, collapsedSize: l, minSize: u } = r(), { mutableValues: d } = o(), f = a();
      if (c && f === l) {
        let m = d.expandToSize ?? u;
        m === 0 && (m = 1), i(m);
      }
    },
    getSize: () => {
      const { group: c } = n(), l = a(), { element: u } = o(), d = c.orientation === "horizontal" ? u.offsetWidth : u.offsetHeight;
      return {
        asPercentage: l,
        inPixels: d
      };
    },
    isCollapsed: () => {
      const { collapsible: c, collapsedSize: l } = r(), u = a();
      return c && He(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = un({ group: l }), f = Mn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ve(f / d * 100);
      i(m);
    }
  };
}
function $i(e) {
  if (e.defaultPrevented)
    return;
  const t = Kt();
  Oa(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Ru({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function wr(e) {
  const t = Kt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Pu({
  groupId: e
}) {
  const t = () => {
    const n = Kt();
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
        separatorToPanels: c
      } = t(), l = jt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Ut(i, l) || xt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Ct(e, t) {
  const n = wr(e), r = _t(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Le(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Le(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Pu({ groupId: n.id }).getLayout(), c = Dn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), l = jt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Ut(i, l) || xt(
    n,
    {
      defaultLayoutDeferred: r.defaultLayoutDeferred,
      derivedPanelConstraints: r.derivedPanelConstraints,
      groupSize: r.groupSize,
      layout: l,
      separatorToPanels: r.separatorToPanels
    },
    // Keyboard resizes (arrow keys, Home/End, Enter collapse/expand) originate
    // from a real DOM event on the separator, so they are user interactions
    // just like pointer drags. This function is only reached from
    // onDocumentKeyDown. See #716.
    { isUserInteraction: !0 }
  );
}
function Oi(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = wr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Ct(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Ct(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Ct(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Ct(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Ct(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = wr(t), o = _t(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Le(c, "Matching separator not found");
        const l = i.get(c);
        Le(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Le(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Ct(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = wr(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        Le(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), Ct(t, -100);
        break;
      }
    }
}
function Di(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Kt(), n = Oa(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), an({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Iu({
  document: e,
  event: t,
  hitRegions: n,
  initialLayoutMap: r,
  mountedGroups: o,
  pointerDownAtPoint: a,
  prevCursorFlags: s
}) {
  let i = 0;
  n.forEach((l) => {
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: v } = u.mutableState;
    let y = 0;
    a ? f === "horizontal" ? y = (t.clientX - a.x) / d * 100 : y = (t.clientY - a.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), S = o.get(u);
    if (!p || !S)
      return;
    const {
      defaultLayoutDeferred: b,
      derivedPanelConstraints: w,
      groupSize: g,
      layout: k,
      separatorToPanels: T
    } = S;
    if (w && k && T) {
      const E = Dn({
        delta: y,
        initialLayout: p,
        panelConstraints: w,
        pivotIndices: l.panels.map((R) => m.indexOf(R)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (Ut(E, k)) {
        if (y !== 0 && !v)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? vu : ku;
              break;
            }
            case "vertical": {
              i |= y < 0 ? Su : Tu;
              break;
            }
          }
      } else
        xt(l.group, {
          defaultLayoutDeferred: b,
          derivedPanelConstraints: w,
          groupSize: g,
          layout: E,
          separatorToPanels: T
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & Mi : c |= i & Mi, t.movementY === 0 ? c |= s & Ri : c |= i & Ri, cS(c), Ca(e);
}
function Fi(e) {
  const t = Kt(), n = Ht();
  switch (n.state) {
    case "active":
      Iu({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Bi(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Ht(), n = Kt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        an({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = _t(a.group.id, !0);
          xt(a.group, s, {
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
      Iu({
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
      const a = Oa(e, n);
      a.length === 0 ? t.state !== "inactive" && an({
        cursorFlags: 0,
        state: "inactive"
      }) : an({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Ca(e.currentTarget);
      break;
    }
  }
}
function zi(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ht().state) {
      case "hover":
        an({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Hi(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || xu(e.currentTarget) && e.preventDefault();
}
function Ui(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Ve(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Ve((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function kS(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = un({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Ve(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function SS(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function TS({
  group: e,
  nextGroupSize: t,
  prevGroupSize: n,
  prevLayout: r
}) {
  if (n <= 0 || t <= 0 || n === t)
    return r;
  let o = 0, a = 0, s = !1;
  const i = /* @__PURE__ */ new Map(), c = [];
  for (const d of e.panels) {
    const f = r[d.id] ?? 0;
    switch (d.panelConstraints.groupResizeBehavior) {
      case "preserve-pixel-size": {
        s = !0;
        const m = f / 100 * n, v = Ve(
          m / t * 100
        );
        i.set(d.id, v), o += v;
        break;
      }
      case "preserve-relative-size":
      default: {
        c.push(d.id), a += f;
        break;
      }
    }
  }
  if (!s || c.length === 0)
    return r;
  const l = 100 - o, u = { ...r };
  if (i.forEach((d, f) => {
    u[f] = d;
  }), a > 0)
    for (const d of c) {
      const f = r[d] ?? 0;
      u[d] = Ve(
        f / a * l
      );
    }
  else {
    const d = Ve(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function ES(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Gt = /* @__PURE__ */ new Map();
function xS(e) {
  let t = !0;
  Le(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((v) => {
    for (const y of v) {
      const { borderBoxSize: p, target: S } = y;
      if (S === e.element) {
        if (t) {
          const b = un({ group: e });
          if (b === 0)
            return;
          const w = _t(e.id);
          if (!w)
            return;
          const g = qo(e), k = w.defaultLayoutDeferred ? Ui(g) : w.layout, T = TS({
            group: e,
            nextGroupSize: b,
            prevGroupSize: w.groupSize,
            prevLayout: k
          }), E = jt({
            layout: T,
            panelConstraints: g
          });
          if (!w.defaultLayoutDeferred && Ut(w.layout, E) && SS(
            w.derivedPanelConstraints,
            g
          ) && w.groupSize === b)
            return;
          xt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: b,
            layout: E,
            separatorToPanels: w.separatorToPanels
          });
        }
      } else
        kS(e, S, p);
    }
  });
  a.observe(e.element), e.panels.forEach((v) => {
    Le(
      !r.has(v.id),
      `Panel ids must be unique; id "${v.id}" was used more than once`
    ), r.add(v.id), v.onResize && a.observe(v.element);
  });
  const s = un({ group: e }), i = qo(e), c = e.panels.map(({ id: v }) => v).join(",");
  let l = e.mutableState.defaultLayout;
  l && (ES(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Ui(i), d = jt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Gt.set(
    f,
    (Gt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return bu(e).forEach((v) => {
    v.separator && m.set(v.separator, v.panels);
  }), xt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((v) => {
    Le(
      !o.has(v.id),
      `Separator ids must be unique; id "${v.id}" was used more than once`
    ), o.add(v.id), v.element.addEventListener("keydown", Oi);
  }), Gt.get(f) === 1 && (f.addEventListener("contextmenu", Ai, !0), f.addEventListener("dblclick", $i, !0), f.addEventListener("pointerdown", Di, !0), f.addEventListener("pointerleave", Fi), f.addEventListener("pointermove", Bi), f.addEventListener("pointerout", zi), f.addEventListener("pointerup", Hi, !0)), function() {
    t = !1, Gt.set(
      f,
      Math.max(0, (Gt.get(f) ?? 0) - 1)
    ), dS(e), e.separators.forEach((v) => {
      v.element.removeEventListener("keydown", Oi);
    }), Gt.get(f) || (f.removeEventListener(
      "contextmenu",
      Ai,
      !0
    ), f.removeEventListener(
      "dblclick",
      $i,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Di,
      !0
    ), f.removeEventListener("pointerleave", Fi), f.removeEventListener("pointermove", Bi), f.removeEventListener("pointerout", zi), f.removeEventListener("pointerup", Hi, !0)), a.disconnect();
  };
}
function MS() {
  const [e, t] = A({}), n = _(() => t({}), []);
  return [e, n];
}
function Da(e) {
  const t = Qo();
  return `${e ?? t}`;
}
const Vt = typeof window < "u" ? Re : D;
function Nn(e) {
  const t = P(e);
  return Vt(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Fa(...e) {
  return Nn((t) => {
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
function Ba(e) {
  const t = P({ ...e });
  return Vt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Nu = qt(null);
function RS(e, t) {
  const n = P({
    getLayout: () => ({}),
    setLayout: lS
  });
  Zo(t, () => n.current, []), Vt(() => {
    Object.assign(
      n.current,
      Pu({ groupId: e })
    );
  });
}
function Au({
  children: e,
  className: t,
  defaultLayout: n,
  disableCursor: r,
  disabled: o,
  elementRef: a,
  groupRef: s,
  id: i,
  onLayoutChange: c,
  onLayoutChanged: l,
  orientation: u = "horizontal",
  resizeTargetMinimumSize: d = {
    coarse: 20,
    fine: 10
  },
  style: f,
  ...m
}) {
  const v = P({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = Nn((x) => {
    Ut(v.current.onLayoutChange, x) || (v.current.onLayoutChange = x, c == null || c(x));
  }), p = Nn(
    (x, M) => {
      Ut(v.current.onLayoutChanged, x) || (v.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: M }));
    }
  ), S = Da(i), b = P(null), [w, g] = MS(), k = P({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), T = Fa(b, a);
  RS(S, s);
  const E = Nn(
    (x, M) => {
      const $ = Ht(), F = Ni(x), O = _t(x);
      if (O) {
        let B = !1;
        switch ($.state) {
          case "active": {
            B = $.hitRegions.some(
              (V) => V.group === F
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[M] ?? 1,
          pointerEvents: B ? "none" : void 0
        };
      }
      if (n != null && n[M])
        return {
          flexGrow: n == null ? void 0 : n[M]
        };
    }
  ), R = Ba({
    defaultLayout: n,
    disableCursor: r
  }), N = q(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: E,
      id: S,
      orientation: u,
      registerPanel: (x) => {
        const M = k.current;
        return M.panels = Wo(u, [
          ...M.panels,
          x
        ]), g(), () => {
          M.panels = M.panels.filter(
            ($) => $ !== x
          ), g();
        };
      },
      registerSeparator: (x) => {
        const M = k.current;
        return M.separators = Wo(u, [
          ...M.separators,
          x
        ]), g(), () => {
          M.separators = M.separators.filter(
            ($) => $ !== x
          ), g();
        };
      },
      updatePanelProps: (x, { disabled: M }) => {
        const $ = k.current.panels.find(
          (B) => B.id === x
        );
        $ && ($.panelConstraints.disabled = M);
        const F = Ni(S), O = _t(S);
        F && O && xt(F, {
          ...O,
          derivedPanelConstraints: qo(F)
        });
      },
      updateSeparatorProps: (x, {
        disabled: M,
        disableDoubleClick: $
      }) => {
        const F = k.current.separators.find(
          (O) => O.id === x
        );
        F && (F.disabled = M, F.disableDoubleClick = $);
      }
    }),
    [E, S, g, u, R]
  ), I = P(null);
  return Vt(() => {
    const x = b.current;
    if (x === null)
      return;
    const M = k.current;
    let $;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === M.panels.length) {
      $ = {};
      for (const Z of M.panels) {
        const re = R.defaultLayout[Z.id];
        re !== void 0 && ($[Z.id] = re);
      }
    }
    const F = {
      disabled: !!o,
      element: x,
      id: S,
      mutableState: {
        defaultLayout: $,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: M.panels,
      resizeTargetMinimumSize: M.resizeTargetMinimumSize,
      separators: M.separators
    };
    I.current = F;
    const O = xS(F), { defaultLayoutDeferred: B, derivedPanelConstraints: V, layout: K } = _t(F.id, !0);
    !B && V.length > 0 && (y(K), p(K, !1));
    const ne = $a(S, (Z) => {
      const { defaultLayoutDeferred: re, derivedPanelConstraints: J, layout: me } = Z.next;
      if (re || J.length === 0)
        return;
      const we = F.panels.map(({ id: ae }) => ae).join(",");
      F.mutableState.layouts[we] = me, J.forEach((ae) => {
        if (ae.collapsible) {
          const { layout: te } = Z.prev ?? {};
          if (te) {
            const ue = He(
              ae.collapsedSize,
              me[ae.panelId]
            ), ge = He(
              ae.collapsedSize,
              te[ae.panelId]
            );
            ue && !ge && (F.mutableState.expandedPanelSizes[ae.panelId] = te[ae.panelId]);
          }
        }
      });
      const le = Ht().state !== "active";
      y(me), le && p(me, Z.isUserInteraction);
    });
    return () => {
      I.current = null, O(), ne();
    };
  }, [
    o,
    S,
    p,
    y,
    u,
    w,
    R
  ]), D(() => {
    const x = I.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Nu.Provider, { value: N, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": S,
      id: S,
      ref: T,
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
Au.displayName = "Group";
function za() {
  const e = Et(Nu);
  return Le(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function PS(e, t) {
  const { id: n } = za(), r = P({
    collapse: so,
    expand: so,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: so
  });
  Zo(t, () => r.current, []), Vt(() => {
    Object.assign(
      r.current,
      Ru({ groupId: n, panelId: e })
    );
  });
}
function Ko({
  children: e,
  className: t,
  collapsedSize: n = "0%",
  collapsible: r = !1,
  defaultSize: o,
  disabled: a,
  elementRef: s,
  groupResizeBehavior: i = "preserve-relative-size",
  id: c,
  maxSize: l = "100%",
  minSize: u = "0%",
  onResize: d,
  panelRef: f,
  style: m,
  ...v
}) {
  const y = !!c, p = Da(c), S = Ba({
    disabled: a
  }), b = P(null), w = Fa(b, s), {
    getPanelStyles: g,
    id: k,
    orientation: T,
    registerPanel: E,
    updatePanelProps: R
  } = za(), N = d !== null, I = Nn(
    (F, O, B) => {
      d == null || d(F, c, B);
    }
  );
  Vt(() => {
    const F = b.current;
    if (F !== null) {
      const O = {
        element: F,
        id: p,
        idIsStable: y,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: N ? I : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: S.disabled,
          maxSize: l,
          minSize: u
        }
      };
      return E(O);
    }
  }, [
    i,
    n,
    r,
    o,
    N,
    p,
    y,
    l,
    u,
    I,
    E,
    S
  ]), D(() => {
    R(p, { disabled: a });
  }, [a, p, R]), PS(p, f);
  const x = () => {
    const F = g(k, p);
    if (F)
      return JSON.stringify(F);
  }, M = Wt(
    (F) => $a(k, F),
    x,
    x
  );
  let $;
  return M ? $ = JSON.parse(M) : o !== void 0 ? $ = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : $ = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...v,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: w,
      style: {
        ...IS,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...$
      },
      children: /* @__PURE__ */ h(
        "div",
        {
          className: t,
          style: {
            maxHeight: "100%",
            maxWidth: "100%",
            flexGrow: 1,
            overflow: "auto",
            ...m,
            // Inform the browser that the library is handling touch events for this element
            // but still allow users to scroll content within panels in the non-resizing direction
            // NOTE This is not an inherited style
            // See github.com/bvaughn/react-resizable-panels/issues/662
            touchAction: T === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Ko.displayName = "Panel";
const IS = {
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
function NS({
  layout: e,
  panelConstraints: t,
  panelId: n,
  panelIndex: r
}) {
  let o, a;
  const s = e[n], i = t.find(
    (c) => c.panelId === n
  );
  if (i) {
    const c = i.maxSize, l = i.collapsible ? i.collapsedSize : i.minSize, u = [r, r + 1];
    a = jt({
      layout: Dn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = jt({
      layout: Dn({
        delta: c - s,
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
function _u({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = Da(a), l = Ba({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, m] = A("inactive"), [v, y] = A(!1), p = P(null), S = Fa(p, o), {
    disableCursor: b,
    id: w,
    orientation: g,
    registerSeparator: k,
    updateSeparatorProps: T
  } = za(), E = g === "horizontal" ? "vertical" : "horizontal";
  Vt(() => {
    const I = p.current;
    if (I !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: I,
        id: c
      }, M = k(x), $ = iS(
        (O) => {
          m(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (B) => B.separator === x
            ) ? O.next.state : "inactive"
          );
        }
      ), F = $a(
        w,
        (O) => {
          const { derivedPanelConstraints: B, layout: V, separatorToPanels: K } = O.next, ne = K.get(x);
          if (ne) {
            const Z = ne[0], re = ne.indexOf(Z);
            d(
              NS({
                layout: V,
                panelConstraints: B,
                panelId: Z.id,
                panelIndex: re
              })
            );
          }
        }
      );
      return () => {
        $(), F(), M();
      };
    }
  }, [w, c, k, l]), D(() => {
    T(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, T]);
  let R;
  n && !b && (R = "not-allowed");
  let N;
  if (n)
    N = "disabled";
  else
    switch (f) {
      case "active": {
        N = "active";
        break;
      }
      default:
        v ? N = "focus" : N = f;
    }
  return /* @__PURE__ */ h(
    "div",
    {
      ...i,
      "aria-controls": u.valueControls,
      "aria-disabled": n || void 0,
      "aria-orientation": E,
      "aria-valuemax": u.valueMax,
      "aria-valuemin": u.valueMin,
      "aria-valuenow": u.valueNow,
      children: e,
      className: t,
      "data-separator": N,
      "data-testid": c,
      id: c,
      onBlur: () => y(!1),
      onFocus: () => y(!0),
      ref: S,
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
_u.displayName = "Separator";
const Ha = 30, Ua = 65, Fn = 50, AS = 100 - Ua, _S = 100 - Ha;
function LS(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ua, Math.max(Ha, t)) : Fn;
}
function ja(e) {
  return 100 - e;
}
function Jt(e) {
  return `${e}%`;
}
const qa = "reader-document", Bn = "reader-assistant", Lu = "retainpdf.reader.ai-split-layout.v1", CS = {
  [qa]: ja(Fn),
  [Bn]: Fn
};
function Wa(e) {
  const t = LS(e == null ? void 0 : e[Bn]);
  return {
    [qa]: ja(t),
    [Bn]: t
  };
}
function $S() {
  try {
    const e = JSON.parse(localStorage.getItem(Lu) || "null");
    return Wa(e);
  } catch {
    return CS;
  }
}
function OS(e) {
  try {
    localStorage.setItem(Lu, JSON.stringify(Wa(e)));
  } catch {
  }
}
function io(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Wa(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Bn]}vw`
  );
}
function DS() {
  const e = P(null), [t] = A($S);
  Re(() => {
    const o = e.current;
    return io(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    io(e.current, o);
  }, []), r = _((o, a) => {
    io(e.current, o), a.isUserInteraction && OS(o);
  }, []);
  return /* @__PURE__ */ L(
    Au,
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
        /* @__PURE__ */ h(
          Ko,
          {
            id: qa,
            defaultSize: Jt(ja(Fn)),
            minSize: Jt(AS),
            maxSize: Jt(_S)
          }
        ),
        /* @__PURE__ */ h(
          _u,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Ko,
          {
            id: Bn,
            defaultSize: Jt(Fn),
            minSize: Jt(Ha),
            maxSize: Jt(Ua)
          }
        )
      ]
    }
  );
}
function FS({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = A(!1);
  if (D(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ L("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ L("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ h(G, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
    /* @__PURE__ */ h(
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
function BS({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(FS, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ L(Ee, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ L("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ L("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ h(G, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function zS(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function HS(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function Cu() {
  const [e, t] = A(!1), n = Qo(), r = P(null), o = Dr(), a = q(() => [...cp, ...Jy(o)], [o]);
  return D(() => {
    if (!e) return;
    const s = (c) => {
      const l = r.current;
      l && c.target instanceof Node && !l.contains(c.target) && t(!1);
    }, i = (c) => {
      c.key === "Escape" && (c.preventDefault(), t(!1));
    };
    return document.addEventListener("mousedown", s), window.addEventListener("keydown", i), () => {
      document.removeEventListener("mousedown", s), window.removeEventListener("keydown", i);
    };
  }, [e]), D(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || zS(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ L("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((s) => !s),
        children: /* @__PURE__ */ h(aa, { ...ve, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ L(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ L("div", { className: "reader-react-shortcuts-head", children: [
            /* @__PURE__ */ h("strong", { children: "快捷键" }),
            /* @__PURE__ */ h(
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ L("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ L("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: HS(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const US = ["source", "sideBySide", "translated"], jS = { source: "", translated: "", sideBySide: "" };
function qS(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = vr(e.sourceUrl), n = vr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Nf({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function WS(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = q(
    () => e ? qS(e) : jS,
    [e]
  ), o = q(
    () => US.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = _(async (s) => {
    if (!e) return;
    const i = vr(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? If(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Af(
          e.fetchProtected,
          i,
          c,
          c,
          null,
          (l) => n((u) => {
            const d = new Set(u);
            return l ? d.add(s) : d.delete(s), d;
          })
        );
      } catch (c) {
        const l = c instanceof Error ? c.message : "下载失败";
        _f(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const KS = {
  source: Sc,
  sideBySide: Tc,
  translated: Ec
}, VS = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Vo(e) {
  const t = We(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = WS(n), i = P(null);
  return D(() => {
    const c = () => {
      var d;
      (d = i.current) != null && d.open && (i.current.open = !1);
    }, l = (d) => {
      i.current && !i.current.contains(d.target) && c();
    }, u = (d) => {
      d.key === "Escape" && c();
    };
    return document.addEventListener("pointerdown", l), document.addEventListener("keydown", u), () => {
      document.removeEventListener("pointerdown", l), document.removeEventListener("keydown", u);
    };
  }, []), /* @__PURE__ */ L("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ L("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(ef, { ...ve, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Ed[c], u = vr(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : xd(c, r), v = KS[c];
      return /* @__PURE__ */ L(
        "button",
        {
          type: "button",
          id: `reader-download-${c}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${l.label}` : m,
          onClick: () => {
            i.current && (i.current.open = !1), s(c);
          },
          children: [
            /* @__PURE__ */ h(v, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
                VS[c],
                " PDF"
              ] }),
              m ? /* @__PURE__ */ h("span", { className: "reader-download-action-reason", children: m }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const XS = "retainpdf:reader:bookmarks:v1:", YS = 200;
function Ka() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function $u(e) {
  const t = `${e || ""}`.trim();
  return t ? `${XS}${t}` : "";
}
function GS(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function An(e, t = Ka()) {
  const n = $u(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = GS(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Xo = /* @__PURE__ */ new Set();
function JS(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Xo.add(n), () => {
    Xo.delete(n);
  };
}
function Yo(e, t, n) {
  const r = $u(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, YS);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Xo]) a(e);
  return o;
}
function ZS(e, t, n = "", { storage: r = Ka(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = An(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Yo(e, a.filter((i) => i.page !== s), r) : Yo(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function QS(e, t, n = Ka()) {
  return Yo(e, An(e, n).filter((r) => r.page !== t), n);
}
function Ou(e, t) {
  var r, o, a, s;
  let n = null;
  for (const i of e || []) {
    if (`${(i == null ? void 0 : i.regionType) || ""}` != "heading") continue;
    const c = Number(((r = i.source) == null ? void 0 : r.page) ?? ((o = i.translated) == null ? void 0 : o.page));
    if (!Number.isFinite(c) || c > t) continue;
    const l = `${((a = i.translated) == null ? void 0 : a.text) || i.markdown || ((s = i.source) == null ? void 0 : s.text) || ""}`.replace(/\s+/g, " ").trim();
    if (!l) continue;
    const u = Number(i.readingOrder) || 0;
    (!n || c > n.page || c === n.page && u >= n.order) && (n = { page: c, order: u, text: l });
  }
  return n ? n.text.slice(0, 60) : "";
}
function Gn(e, t) {
  const [n, r] = A(() => An(e));
  D(() => (r(An(e)), JS(e, () => r(An(e)))), [e]);
  const o = _((s) => {
    r(ZS(e, s, Ou(t, s)));
  }, [e, t]), a = _((s) => r(QS(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function eT({ filled: e }) {
  return e ? /* @__PURE__ */ h(tf, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(nf, { ...ve, "aria-hidden": !0 });
}
function Du({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o, close: a }) {
  const { bookmarks: s, toggle: i } = Gn(e, o);
  if (!e || r <= 0) return null;
  const c = Math.min(Math.max(t, 1), r), l = s.find((f) => f.page >= c && f.page <= Math.max(c, n)), u = !!l, d = (l == null ? void 0 : l.page) ?? c;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    ht,
    {
      name: a ? u ? "取消书签" : "加书签" : void 0,
      className: `reader-react-hud-btn reader-bookmark-mark${u ? " is-marked" : ""}`,
      "aria-pressed": u,
      "aria-label": u ? `取消第 ${d} 页的书签` : `给第 ${d} 页加书签`,
      title: u ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => {
        i(d), a == null || a();
      },
      children: /* @__PURE__ */ h(eT, { filled: u })
    }
  ) });
}
const ji = ["ask"];
function tT(e) {
  const t = (n) => {
    const r = ji.indexOf(n.id);
    return r < 0 ? ji.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const zn = qt(null), nT = ["ink"];
function Nt({
  place: e,
  active: t = null,
  extensions: n = Ur,
  without: r,
  only: o,
  off: a
}) {
  const s = e === "side" ? tT(n) : n, [i, c] = A(null), l = Dr(), u = Et(zn), d = e === "compare" || u == null ? void 0 : u.part, f = (b) => e !== "bottom" || !d || nT.includes(b) === (d === "bar"), m = (b) => {
    var w;
    return (((w = l.find((g) => g.id === b)) == null ? void 0 : w.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, v = () => c(null), y = (() => {
    if (!i) return null;
    for (const { id: b } of s)
      for (const w of m(b))
        if (`${b}:${w.key}` === i && w.popup) return w.popup(v);
    return null;
  })(), p = P(null);
  D(() => {
    if (!i) return;
    const b = (g) => {
      var k;
      (k = p.current) != null && k.contains(g.target) || v();
    }, w = (g) => {
      g.key === "Escape" && v();
    };
    return document.addEventListener("pointerdown", b, !0), document.addEventListener("keydown", w), () => {
      document.removeEventListener("pointerdown", b, !0), document.removeEventListener("keydown", w);
    };
  }, [i]);
  const S = s.map((b) => {
    const w = m(b.id), g = e === "side" && !o ? _a([b]) : [];
    return !w.length && !g.length ? null : /* @__PURE__ */ L(Rr, { children: [
      w.map((k) => {
        var R;
        const T = `${b.id}:${k.key}`, E = k.Icon;
        return /* @__PURE__ */ h("span", { className: "reader-bar-tool-group", children: /* @__PURE__ */ h(
          ht,
          {
            name: d === "more" ? k.label : void 0,
            note: (R = a == null ? void 0 : a[k.key]) == null ? void 0 : R.split("：").pop(),
            className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
            "aria-label": k.label,
            title: (a == null ? void 0 : a[k.key]) ?? (k.title || k.label),
            disabled: !!(a != null && a[k.key]),
            "aria-pressed": !!k.pressed || i === T,
            "aria-expanded": k.popup ? i === T : void 0,
            "data-bar-tool": k.key,
            onClick: () => {
              var N, I;
              if (k.popup) {
                c((x) => x === T ? null : T);
                return;
              }
              (N = k.onClick) == null || N.call(k), v(), (I = u == null ? void 0 : u.close) == null || I.call(u);
            },
            children: e === "compare" ? /* @__PURE__ */ h(Nc, { ...bo, "aria-hidden": !0 }) : k.mark ?? /* @__PURE__ */ h(E, { ...ve, "aria-hidden": !0 })
          }
        ) }, T);
      }),
      g.length ? /* @__PURE__ */ h(Gk, { active: t, tabs: g, close: d === "more" ? (u == null ? void 0 : u.close) ?? (() => {
      }) : void 0 }) : null
    ] }, b.id);
  }).filter(Boolean);
  return S.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    S,
    y ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: y }) : null
  ] }) : null;
}
function rT(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function xr({ close: e, ...t }) {
  var s, i;
  const n = We(), r = (s = t.book) != null && s.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, a = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      ht,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : rT(t.spread),
        disabled: !t.spread.available,
        onClick: a(t.spread.onToggle),
        children: /* @__PURE__ */ h(rf, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      ht,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: a(t.book.onToggle),
        children: /* @__PURE__ */ h(of, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      ht,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: a(n.toggleDocDark),
        children: n.docDark ? /* @__PURE__ */ h(af, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(sf, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Fu({ mode: e = "compare", ...t }) {
  var d;
  const n = We(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Kn, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), a = (d = t.book) != null && d.on ? t.book : null, s = a ? Math.round(a.zoom * 100) : Oh(r), i = a ? !a.shut && a.zoom > 0.86 : r > Vc + 1e-3, c = a ? !a.shut && a.zoom < 3.99 : r < Er - 1e-3, l = Qt(e, nn()), u = a ? "恢复整本刚好放下" : l >= Er ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => a ? a.onZoom(-1) : o(Cn(r, -1)),
        children: /* @__PURE__ */ h(Rc, { ...ve, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ L(
      G,
      {
        className: "reader-react-hud-btn reader-react-hud-zoom-label",
        "aria-label": `${s}%，点击${u}`,
        title: u,
        onClick: () => a ? a.onZoomReset() : o(l),
        children: [
          s,
          "%"
        ]
      }
    ),
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => a ? a.onZoom(1) : o(Cn(r, 1)),
        children: /* @__PURE__ */ h(Pc, { ...ve, "aria-hidden": !0 })
      }
    )
  ] });
}
function Bu({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r, onPress: o, title: a = "点击输入页码跳转", ...s }) {
  const [i, c] = A(!1), [l, u] = A(`${e}`);
  D(() => {
    i || u(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, i]);
  const d = () => {
    if (c(!1), !r || n <= 0)
      return;
    const f = Number(`${l}`.trim());
    r(al(f, n));
  };
  return i ? /* @__PURE__ */ L(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (f) => {
        f.preventDefault(), d();
      },
      children: [
        /* @__PURE__ */ h(
          Ir,
          {
            size: "sm",
            className: "reader-react-hud-page-input",
            type: "text",
            inputMode: "numeric",
            pattern: "[0-9]*",
            "aria-label": "跳转到页码",
            value: l,
            autoFocus: !0,
            onChange: (f) => u(f.target.value.replace(/[^\d]/g, "")),
            onBlur: d,
            onKeyDown: (f) => {
              f.key === "Escape" && (f.preventDefault(), c(!1), u(`${e}`));
            }
          }
        ),
        /* @__PURE__ */ L("span", { className: "reader-react-hud-page-suffix", children: [
          "/ ",
          n || "—"
        ] })
      ]
    }
  ) : /* @__PURE__ */ h(
    G,
    {
      className: "reader-react-hud-page reader-react-hud-page-btn",
      "aria-label": n > 0 ? `跳转页码，当前第 ${e} 页，共 ${n} 页` : "页码",
      title: n > 0 ? a : void 0,
      disabled: !r || n <= 0,
      ...s,
      onClick: () => {
        !r || n <= 0 || o != null && o() || (u(`${e}`), c(!0));
      },
      children: n > 0 ? `${Math.min(e, n)}${t > e ? `–${t}` : ""} / ${n}` : "—"
    }
  );
}
const oT = 14;
function aT(e, t, n) {
  return t + 2 * (Math.max(e, n) + oT);
}
function sT(e, t, n, r = 2) {
  if (e < r && (t[e] ?? 0) > n) return e + 1;
  for (let o = 0; o < e; o += 1) {
    const a = t[o];
    if (a !== void 0 && a <= n) return o;
  }
  return e;
}
function zu(e, t, n = "reader-bottombar", r = 2) {
  const [o, a] = A(0), s = P([]);
  Re(() => {
    s.current = [], a(0);
  }, [t]);
  const i = () => {
    const l = e.current;
    if (!l) return;
    const u = (d) => {
      var f;
      return ((f = l.querySelector(`:scope > .${n}-${d}`)) == null ? void 0 : f.offsetWidth) ?? 0;
    };
    s.current[o] = aT(u("start"), u("center"), u("end")), a(sT(o, s.current, l.clientWidth, r));
  }, c = P(i);
  return c.current = i, Re(() => {
    c.current();
  }), Re(() => {
    const l = e.current;
    if (!l || typeof ResizeObserver > "u") return;
    const u = new ResizeObserver(() => c.current());
    for (const d of [l, ...l.children]) u.observe(d);
    return () => u.disconnect();
  }, [e]), o;
}
function iT(e) {
  var m;
  const t = We(), n = Xn(), { mode: r = "compare", modeControls: o } = e, a = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, s = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = P(null), u = P(null), d = zu(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(Fu, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Du,
        {
          scope: e.bookmarkScope,
          currentPage: a,
          pageTo: c == null ? void 0 : c.pageTo,
          numPages: s,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      d > 1 ? e.askSlot : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: a <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(ra, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(Bu, { currentPage: a, pageTo: c == null ? void 0 : c.pageTo, numPages: s, onGoToPage: i }),
        c ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= s, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(Mc, { ...ve, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(xr, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(zn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(Rl, { children: (v) => /* @__PURE__ */ L(Ee, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(xr, { spread: e.spread, book: e.book, close: v }),
        /* @__PURE__ */ h(zn.Provider, { value: { part: "more", close: v }, children: e.toolsSlot }),
        /* @__PURE__ */ h(ht, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var y, p;
          v(), (p = (y = u.current) == null ? void 0 : y.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(aa, { ...ve, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(Cu, {}) })
    ] })
  ] });
}
const qi = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, cT = [];
function Hu({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(G, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(sa, { ...ve, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function lT({
  tab: e,
  onTab: t,
  onClose: n,
  onJump: r,
  query: o,
  onQuery: a,
  term: s,
  focusSignal: i = 0,
  pinned: c = !1,
  bookmarkPane: l,
  visitedPane: u,
  issuesPane: d,
  issueCount: f = 0
}) {
  var R;
  const m = ((R = We()) == null ? void 0 : R.regions) ?? cT, v = q(() => $p(m, s), [m, s]), [y, p] = A(-1);
  D(() => p(-1), [s]);
  const S = P(null), b = P(null), w = P(n);
  w.current = n, D(() => {
    if (c) return;
    const N = (x) => {
      var $, F;
      const M = x.target;
      !M || ($ = b.current) != null && $.contains(M) || (F = M.closest) != null && F.call(M, ".reader-finder-toggles, [data-finder-toggle]") || w.current();
    }, I = (x) => {
      x.key === "Escape" && w.current();
    };
    return document.addEventListener("pointerdown", N, !0), document.addEventListener("keydown", I), () => {
      document.removeEventListener("pointerdown", N, !0), document.removeEventListener("keydown", I);
    };
  }, [c]);
  const g = P(null);
  D(() => {
    var N;
    e === "search" && ((N = S.current) == null || N.focus());
  }, [e, i]), D(() => {
    var N, I, x;
    e === "search" && y >= 0 && ((x = (I = (N = g.current) == null ? void 0 : N.querySelector('[aria-current="true"]')) == null ? void 0 : I.scrollIntoView) == null || x.call(I, { block: "nearest" }));
  }, [e, y]);
  const k = (N) => {
    const I = v[N];
    I && (p(N), r(I.itemId));
  }, T = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], E = T.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: b, className: "reader-finder", "data-finder-tab": E, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${qi[E]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((N) => /* @__PURE__ */ L(G, { className: "reader-finder-tab", role: "tab", "aria-selected": E === N, onClick: () => t(N), children: [
        qi[N],
        N === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, N)) }),
      /* @__PURE__ */ h(G, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(mt, { ...ve, "aria-hidden": !0 }) })
    ] }),
    E === "bookmarks" ? l : E === "visited" ? u : E === "issues" ? d : null,
    E !== "search" ? null : /* @__PURE__ */ L(Ee, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Ir,
          {
            ref: S,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (N) => a(N.target.value),
            onKeyDown: (N) => {
              Cr(N.nativeEvent) || (N.key === "Enter" ? (N.preventDefault(), k(Op(y, v.length, N.shiftKey))) : N.key === "Escape" && (N.preventDefault(), c ? N.currentTarget.blur() : n())), N.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: v.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${v.length >= 200 ? "200+ 处，只列前 200 处" : `${v.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: g, className: "reader-finder-list", children: v.map((N, I) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(G, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": I === y ? "true" : void 0, onClick: () => k(I), children: [
        /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
          N.snippet.slice(0, N.at),
          /* @__PURE__ */ h("mark", { children: N.snippet.slice(N.at, N.at + N.length) }),
          N.snippet.slice(N.at + N.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: N.page })
      ] }) }, N.itemId)) })
    ] })
  ] });
}
const co = "零一二三四五六七八九";
function uT(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? co.indexOf(n) : 1) * 10 + (o ? co.indexOf(o) : 0)) : n && !o ? String(co.indexOf(n)) : "";
}
const dT = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function Uu(e) {
  const t = e.trim();
  for (const n of dT) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], a = /^[一二三四五六七八九十]/u.test(o) ? uT(o) : o.toUpperCase();
    if (a) return { number: a, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function fT(e) {
  const t = e.map(Uu), n = t.some(({ number: r }) => r);
  return t.map(({ number: r, name: o }, a) => {
    var s;
    return {
      mark: r || (n ? ((s = [...o][0]) == null ? void 0 : s.toUpperCase()) ?? "" : String(a + 1)),
      name: o || e[a].trim()
    };
  });
}
function ju(e, t = []) {
  for (const n of e)
    t.push(n), ju(n.children, t);
  return t;
}
const Wi = 15;
function hT(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const Ki = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function Vi(e, t) {
  const n = Ki(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((a) => {
    if (Math.abs(a.page - r) > 1) return !1;
    const s = Ki(a.original ?? a.text);
    return s === n || Math.min(s.length, n.length) >= 16 && (s.startsWith(n) || n.startsWith(s));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function mT(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((s) => s.level > 1))) return { entries: e, depth: (s) => e[s].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((s) => !!Uu(s.text).number), o = r.indexOf(!0), a = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (s) => /^\d+[.．]\d/u.test(n[s].text) || !r[s] && s > o && s < a && o >= 0 ? 2 : 1
  };
}
function pT(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((s) => ({
      id: s.id,
      title: Vi(s, t),
      page: s.page,
      depth: 1,
      children: ju(s.children).map((i) => ({ id: i.id, title: Vi(i, t), page: i.page, depth: i.level - s.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = mT(t);
  return r.forEach((a, s) => {
    const i = { id: a.itemId, title: a.text, page: a.page, itemId: a.itemId }, c = n[n.length - 1];
    o(s) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function qu(e, t) {
  let n = null, r = null, o = !1;
  for (const a of e) {
    const s = (i, c) => {
      if (i.page === null || i.page > t) return;
      const l = !c && o && (r == null ? void 0 : r.id) === a.id;
      (!r || i.page > (r.page ?? 0) || i.page === r.page && l) && (r = i, o = c, n = a.id);
    };
    s(a, !0);
    for (const i of a.children) s(i, !1);
  }
  return { chapterId: n, nodeId: (r == null ? void 0 : r.id) ?? null };
}
function gT(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
function yT({ start: e, from: t, x: n, left: r, right: o, pages: a }) {
  const s = n < t ? t - r : o - t, i = s > 0 ? Math.min(1, Math.abs(n - t) / s) : 1, c = n < t ? e - i * (e - 1) : e + i * (a - e);
  return Math.min(Math.max(Math.round(c), 1), Math.max(a, 1));
}
function Rn(e, t, n) {
  return t > 1 ? (Math.min(Math.max(e, 1), t) - 1) / (t - 1) * n : 0;
}
function bT(e, t) {
  const n = t / Math.max(e - 1, 1);
  return [1, 2, 5, 10, 20, 50, 100].find((r) => r * n >= 5) ?? 200;
}
function wT(e, t, n, r) {
  const i = e.flatMap(({ id: u, title: d, page: f }) => f === null ? [] : [{ id: u, title: d, x: Rn(f, n, r) }]), c = i.findIndex((u) => u.id === t), l = c < 0 ? null : { ...i[c], width: Math.min(180, r) };
  return l && (l.x = Math.max(0, Math.min(l.x, r - Math.min(l.width, l.title.length * 14)))), i.flatMap((u, d) => {
    var p;
    if (l && d === c) return [{ ...l, current: !0 }];
    const f = ((p = i[d + 1]) == null ? void 0 : p.x) ?? r, m = l && d < c ? Math.min(f, l.x) : f, v = Math.min(180, m - u.x - 12), y = l && d > c && u.x < l.x + Math.min(l.width, l.title.length * 14) + 12;
    return v < 44 || y ? [] : [{ ...u, width: v, current: !1 }];
  });
}
const vT = 7, Xi = 14;
function kT({ from: e, start: t, pages: n, chapters: r, bookmarkScope: o, onDone: a }) {
  const s = P(null), [i, c] = A(0), [l, u] = A(t), { bookmarks: d } = Gn(o);
  Re(() => {
    var b;
    c(((b = s.current) == null ? void 0 : b.clientWidth) ?? 0);
  }, []);
  const f = P(a);
  f.current = a;
  const m = P(t);
  D(() => {
    var E;
    const b = (E = s.current) == null ? void 0 : E.getBoundingClientRect(), w = (R) => {
      b && (m.current = yT({ start: t, from: e, x: R.clientX, left: b.left, right: b.right, pages: n }), u(m.current));
    }, g = () => f.current(m.current), k = () => f.current(null), T = (R) => {
      R.key === "Escape" && (R.preventDefault(), R.stopPropagation(), f.current(null));
    };
    return window.addEventListener("pointermove", w), window.addEventListener("pointerup", g), window.addEventListener("pointercancel", k), window.addEventListener("keydown", T, !0), () => {
      window.removeEventListener("pointermove", w), window.removeEventListener("pointerup", g), window.removeEventListener("pointercancel", k), window.removeEventListener("keydown", T, !0);
    };
  }, [e, t, n]);
  const v = q(() => {
    const b = bT(n, i);
    let w = "";
    for (let g = 1; g <= n; g += b) w += `M${Rn(g, n, i).toFixed(1)} 0v${vT}`;
    return w;
  }, [n, i]), y = q(
    () => r.map((b) => b.page === null ? "" : `M${Rn(b.page, n, i).toFixed(1)} 0v${Xi}`).join(""),
    [r, n, i]
  ), { chapterId: p } = q(() => qu(r, l), [r, l]), S = q(() => wT(r, p, n, i), [r, p, n, i]);
  return /* @__PURE__ */ L("div", { className: "reader-ruler", children: [
    /* @__PURE__ */ h("output", { className: "reader-ruler-page", style: { minWidth: `${String(n).length * 0.58}em` }, children: l }),
    /* @__PURE__ */ L("div", { className: "reader-ruler-scale", ref: s, children: [
      /* @__PURE__ */ L("svg", { className: "reader-ruler-ticks", width: i, height: Xi, "aria-hidden": !0, children: [
        /* @__PURE__ */ h("path", { d: v }),
        /* @__PURE__ */ h("path", { className: "reader-ruler-chapter-ticks", d: y })
      ] }),
      d.filter((b) => b.page <= n).map((b) => /* @__PURE__ */ h("span", { className: "reader-ruler-flag", style: { left: Rn(b.page, n, i) }, "aria-hidden": !0 }, b.page)),
      S.map((b) => /* @__PURE__ */ h("span", { className: "reader-ruler-chapter", "data-current": b.current ? "true" : void 0, style: { left: b.x, maxWidth: b.width }, children: b.title }, b.id)),
      /* @__PURE__ */ h("span", { className: "reader-ruler-cursor", style: { left: Rn(l, n, i) }, "aria-hidden": !0 })
    ] })
  ] });
}
const ST = 16, TT = 40, ET = 2, xT = 32, Yi = 12;
function MT(e, t) {
  const n = fT(e.map(({ title: s }) => s)), r = e.findIndex(({ id: s }) => s === t), o = e.length > ST, a = Math.ceil(e.length / TT);
  return e.flatMap((s, i) => {
    const c = !o || Math.abs(i - Math.max(r, 0)) <= ET;
    return c || i % a === 0 ? [{ chapter: s, ...n[i], thin: !c, current: i === r }] : [];
  });
}
function RT(e, t) {
  const n = We(), [r, o] = A(!0);
  return Re(() => {
    var c;
    const a = (c = e.current) == null ? void 0 : c.closest(".reader-stage");
    if (!a) return;
    const s = () => {
      const l = [t - 1, t].flatMap((u) => [...a.querySelectorAll(`.${Ze}[data-reader-visible="true"] [${Ae}="${u}"]`)]).map((u) => u.getBoundingClientRect()).filter(({ width: u }) => u > 0).map(({ left: u }) => u);
      o(!l.length || Math.min(...l) - a.getBoundingClientRect().left < xT);
    };
    if (s(), typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(s);
    for (const l of [a, ...a.querySelectorAll(`.${Ze}, .${Ze} > *`)]) i.observe(l);
    return () => i.disconnect();
  }, [e, t, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.spread, n == null ? void 0 : n.userZoom]), r;
}
function PT({ chapters: e, current: t, page: n, tucked: r = !1, onJump: o }) {
  const a = P(null), s = P(null), i = Qo(), c = RT(a, n) || r, l = q(() => MT(e, t.chapterId), [e, t.chapterId]), [u, d] = A(null), f = l.find(({ chapter: y }) => y.id === u) ?? null;
  Re(() => {
    var g, k, T;
    const y = s.current, p = (g = a.current) == null ? void 0 : g.querySelector(`[aria-describedby="${i}"]`), S = (T = (k = a.current) == null ? void 0 : k.closest(".reader-stage")) == null ? void 0 : T.getBoundingClientRect();
    if (!y || !p || !S || !a.current) return;
    const b = p.getBoundingClientRect().top, w = S.bottom - Yi - y.offsetHeight;
    y.style.top = `${Math.round(Math.max(S.top + Yi, Math.min(b, w)) - a.current.getBoundingClientRect().top)}px`;
  }, [u, i, l]);
  const m = (y) => {
    y.currentTarget.contains(y.relatedTarget) || d(null);
  }, v = (y, p) => /* @__PURE__ */ L(
    G,
    {
      className: "reader-chapter-slip-row",
      "data-reader-peek": "",
      "data-depth": Math.min(y.depth, 3),
      "aria-current": y.id === t.nodeId ? "location" : void 0,
      disabled: !y.itemId && y.page === null,
      onClick: () => o(y),
      children: [
        /* @__PURE__ */ h("span", { children: p }),
        y.page !== null ? /* @__PURE__ */ h("span", { className: "reader-chapter-slip-page", children: y.page }) : null
      ]
    },
    y.id
  );
  return /* @__PURE__ */ L(
    "div",
    {
      ref: a,
      className: "reader-chapter-tabs",
      "data-tight": c ? "true" : void 0,
      onPointerLeave: () => d(null),
      onBlur: m,
      onKeyDown: (y) => {
        y.key !== "Escape" || !u || (y.stopPropagation(), d(null));
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-chapter-column", "data-dense": l.some(({ thin: y }) => y) ? "true" : void 0, children: l.map(({ chapter: y, mark: p, name: S, thin: b, current: w }) => /* @__PURE__ */ L(
          G,
          {
            className: "reader-chapter-tab",
            "data-reader-peek": "",
            "data-thin": b ? "true" : void 0,
            "aria-current": w ? "true" : void 0,
            "aria-label": y.title,
            "aria-describedby": y.id === u ? i : void 0,
            disabled: !y.itemId && y.page === null,
            onPointerEnter: (g) => {
              g.pointerType !== "touch" && d(y.id);
            },
            onFocus: (g) => {
              g.currentTarget.matches(":focus-visible") && d(y.id);
            },
            onClick: () => o(y),
            children: [
              b ? null : /* @__PURE__ */ h("span", { className: "reader-chapter-mark", children: p }),
              w ? /* @__PURE__ */ h("span", { className: "reader-chapter-name", children: S }) : null
            ]
          },
          y.id
        )) }),
        f ? /* @__PURE__ */ h("div", { ref: s, id: i, className: "reader-chapter-slip", children: /* @__PURE__ */ L("div", { className: "reader-chapter-slip-paper", children: [
          v(f.chapter, f.chapter.title),
          f.chapter.children.map((y) => v(y, y.title))
        ] }) }) : null
      ]
    }
  );
}
const IT = [];
function Wu(e) {
  var n;
  const t = ((n = We()) == null ? void 0 : n.regions) ?? IT;
  return q(() => pT(e, _p(t)), [e, t]);
}
function Gi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a, called: s = !1, onCalledChange: i, tucked: c = !1 }) {
  var O;
  const l = ((O = Xn()) == null ? void 0 : O.currentPage) ?? 1, u = Wu(e), d = q(() => qu(u, l), [u, l]), f = hT(u), [m, v] = A(""), y = q(() => gT(u, m), [u, m]), [p, S] = A(() => /* @__PURE__ */ new Set()), b = P(null), w = P(!1), g = () => {
    d.chapterId && !p.has(d.chapterId) && S((B) => new Set(B).add(d.chapterId)), w.current = !0;
  };
  D(() => {
    (r || o || s) && g();
  }, [r, o, s]);
  const k = P(null), T = P(i);
  if (T.current = i, D(() => {
    if (!s) return;
    const B = (K) => {
      var Z, re, J;
      const ne = K.target;
      !((Z = k.current) != null && Z.contains(ne)) && !((re = ne.closest) != null && re.call(ne, "[data-toc-key]")) && ((J = T.current) == null || J.call(T, !1));
    }, V = (K) => {
      var ne;
      K.key === "Escape" && ((ne = T.current) == null || ne.call(T, !1));
    };
    return document.addEventListener("pointerdown", B, !0), document.addEventListener("keydown", V), () => {
      document.removeEventListener("pointerdown", B, !0), document.removeEventListener("keydown", V);
    };
  }, [s]), Re(() => {
    var B, V, K;
    w.current && (w.current = !1, (K = (V = (B = b.current) == null ? void 0 : B.querySelector('[aria-current="location"]')) == null ? void 0 : V.scrollIntoView) == null || K.call(V, { block: "center" }));
  }), !u.length) return null;
  const E = (B) => S((V) => {
    const K = new Set(V);
    return K.has(B) ? K.delete(B) : K.add(B), K;
  }), R = (B) => {
    B.itemId ? n(B.itemId) : B.page !== null && t(B.page);
  }, N = (B, V) => {
    S((K) => K.has(V) ? K : new Set(K).add(V)), R(B), s && (i == null || i(!1));
  }, I = !!m.trim(), x = (B, V) => /* @__PURE__ */ L(
    G,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(B.depth, 3),
      "aria-current": B.id === d.nodeId ? "location" : void 0,
      disabled: !B.itemId && B.page === null,
      title: B.page === null ? "这条书签没有指到页" : `${B.title}（第 ${B.page} 页）`,
      onClick: () => N(B, V),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: B.title }),
        B.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          B.page
        ] }) : null
      ]
    }
  ), M = r ? "取消固定" : "固定在左边", $ = /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-toc-pin", "aria-label": M, title: M, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(cf, { ...Ie, "aria-hidden": !0 }) : /* @__PURE__ */ h(lf, { ...Ie, "aria-hidden": !0 }) })
    ] }),
    f > Wi ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(sa, { ...Ie, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Ir,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: m,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (B) => v(B.target.value),
          onKeyDown: (B) => {
            B.stopPropagation(), B.key === "Escape" && (m ? v("") : (B.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      m ? /* @__PURE__ */ h(G, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => v(""), children: /* @__PURE__ */ h(mt, { ...oa, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: b, children: y.length ? y.map((B) => {
      const V = I || p.has(B.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          B.children.length ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-toc-caret",
              "aria-expanded": V,
              "aria-label": `${V ? "收起" : "展开"}「${B.title}」`,
              onClick: () => E(B.id),
              children: V ? /* @__PURE__ */ h(Nc, { ...bo, "aria-hidden": !0 }) : /* @__PURE__ */ h(uf, { ...bo, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          x(B, B.id)
        ] }),
        V ? B.children.map((K) => /* @__PURE__ */ h("div", { children: x(K, B.id) }, K.id)) : null
      ] }, B.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: $ }) : /* @__PURE__ */ h(
    "nav",
    {
      ref: k,
      className: "reader-toc",
      "aria-label": "目录",
      onKeyDown: (B) => {
        r && B.key === "Escape" && (a == null || a(!1));
      },
      children: r || s ? /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": f <= Wi ? "true" : void 0, children: $ }) : /* @__PURE__ */ h(PT, { chapters: u, current: d, page: l, tucked: c, onJump: R })
    }
  );
}
const NT = 72, Ji = 900, AT = 1200, _T = 600, Zi = { open: !0, near: !1, keyboard: !1, flash: "" };
function LT(e, t) {
  return t - e < NT;
}
function CT(e, t) {
  const n = e.near || e.keyboard;
  switch (t) {
    case "near":
      return { state: { ...e, open: !0, near: !0, flash: "" }, wait: null };
    case "away":
      return e.near ? { state: { ...e, near: !1 }, wait: e.keyboard ? null : Ji } : { state: e };
    case "focus":
      return { state: { ...e, open: !0, keyboard: !0 }, wait: null };
    case "blur":
      return e.keyboard ? { state: { ...e, keyboard: !1 }, wait: e.near ? null : Ji } : { state: e };
    case "read":
      return n || e.flash ? { state: e } : { state: { ...e, open: !1 }, wait: null };
    case "mode":
      return n ? { state: e } : { state: { ...e, open: !0, flash: e.open && e.flash !== "show" ? "keep" : "show" }, wait: AT };
    case "tap":
      return { state: { ...e, open: !0, flash: "" }, wait: null };
    case "outside":
      return n ? { state: e } : { state: { ...e, open: !1, flash: "" }, wait: null };
    case "timeout":
      return { state: { ...e, open: n || e.flash === "keep", flash: "" }, wait: null };
  }
}
function $T(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function OT(e, t) {
  const [n, r] = A(Zi.open), o = P(Zi), a = P(null), s = _((c) => {
    const l = CT(o.current, c);
    o.current = l.state, r(l.state.open), l.wait !== void 0 && (a.current !== null && window.clearTimeout(a.current), a.current = l.wait === null ? null : window.setTimeout(() => {
      a.current = null, s("timeout");
    }, l.wait));
  }, []);
  D(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    let u = l.getBoundingClientRect().bottom;
    const d = () => {
      u = l.getBoundingClientRect().bottom;
    };
    let f = 0;
    const m = () => {
      f = performance.now();
    }, v = (T) => {
      if (T.buttons && m(), T.pointerType === "touch") return;
      const E = LT(T.clientY, u);
      E !== o.current.near && s(E ? "near" : "away");
    }, y = (T) => {
      T.pointerType !== "touch" && s("away");
    }, p = (T) => {
      T.target instanceof Element && T.target.classList.contains("reader-react-scroll-shell") && performance.now() - f < _T && s("read");
    }, S = (T) => {
      T.pointerType !== "mouse" && !c.contains(T.target) && s("outside");
    }, b = (T) => {
      T.target instanceof Element && $T(T.target) && s("focus");
    }, w = (T) => {
      T.relatedTarget instanceof Node && c.contains(T.relatedTarget) || s("blur");
    }, g = () => s("blur"), k = { capture: !0, passive: !0 };
    for (const T of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(T, m, k);
    return l.addEventListener("scroll", p, k), l.addEventListener("pointerenter", d), l.addEventListener("pointermove", v, { passive: !0 }), l.addEventListener("pointerleave", y), l.addEventListener("pointerdown", S), c.addEventListener("focusin", b), c.addEventListener("focusout", w), c.addEventListener("pointerdown", g), window.addEventListener("resize", d), () => {
      a.current !== null && window.clearTimeout(a.current), a.current = null;
      for (const T of ["wheel", "touchmove", "keydown", "pointerdown"]) window.removeEventListener(T, m, k);
      l.removeEventListener("scroll", p, k), l.removeEventListener("pointerenter", d), l.removeEventListener("pointermove", v), l.removeEventListener("pointerleave", y), l.removeEventListener("pointerdown", S), c.removeEventListener("focusin", b), c.removeEventListener("focusout", w), c.removeEventListener("pointerdown", g), window.removeEventListener("resize", d);
    };
  }, [e, s]);
  const i = P(t);
  return D(() => {
    i.current !== t && (i.current = t, s("mode"));
  }, [t, s]), { open: n, tap: _(() => s("tap"), [s]) };
}
const DT = 5, FT = 350;
function BT(e, t) {
  const n = en.map(({ id: o }) => o), r = n.indexOf(e);
  return [...n.slice(r + 1), ...n.slice(0, r)].find((o) => !t(o)) ?? e;
}
function zT(e) {
  var we, le, ae;
  const { mode: t, documentReady: n, onModeChange: r, liveTranslation: o = null, bookmarkScope: a, spread: s, book: i, finder: c, toc: l } = e, u = We(), d = Xn(), f = (d == null ? void 0 : d.currentPage) ?? 1, m = (d == null ? void 0 : d.numPages) ?? 0, v = e.sourceViewOnly ?? (u == null ? void 0 : u.sourceViewOnly) ?? !1, y = Wu(l.bookmarks), p = Dr().map((te) => {
    var ue;
    return (ue = te.contribution.book) == null ? void 0 : ue.ink;
  }).find(Boolean) ?? null, S = p != null && p.tool ? p : null, b = P(null), w = P(null), g = P(null), { open: k, tap: T } = OT(b, t), E = zu(w, S ? "pens" : "line", "reader-line", 3), [R, N] = A(null), I = P(null), x = P(!1), M = P(void 0), $ = P(!1), F = () => {
    I.current = null, clearTimeout(M.current), M.current = setTimeout(() => {
      x.current = !1;
    }, FT);
  }, O = {
    onPointerDown: (te) => {
      var ue, ge;
      $.current = te.pointerType !== "mouse", x.current = !1, !(te.button || m < 2) && (I.current = { x: te.clientX }, (ge = (ue = te.currentTarget).setPointerCapture) == null || ge.call(ue, te.pointerId));
    },
    onPointerMove: (te) => {
      !I.current || x.current || Math.abs(te.clientX - I.current.x) < DT || (x.current = !0, N({ from: I.current.x, start: Math.min(Math.max(f, 1), m) }));
    },
    onPointerUp: F,
    onPointerCancel: F
  }, B = () => x.current ? !0 : !$.current || k || S || E > 2 ? !1 : (T(), !0), V = (te) => xl({ id: te, documentReady: n, sourceViewOnly: v, liveTranslationAvailable: !!o }), K = BT(t, V), ne = E < 2 ? /* @__PURE__ */ h("div", { className: "reader-line-views", role: "tablist", "aria-label": "阅读工作区", children: en.map(({ id: te, label: ue }) => /* @__PURE__ */ L("span", { className: "reader-line-view-group", children: [
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-line-view",
        role: "tab",
        "aria-selected": t === te,
        title: V(te) ? `${ue} 需要文档任务` : void 0,
        disabled: V(te),
        onClick: () => r(te),
        children: ue
      }
    ),
    te === "compare" ? e.compareExtra : null
  ] }, te)) }) : /* @__PURE__ */ L("div", { className: "reader-line-views", "aria-label": "阅读工作区", children: [
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-line-view",
        "aria-selected": !0,
        "aria-label": `现在看${(we = en.find(({ id: te }) => te === t)) == null ? void 0 : we.label}，点一下换成${(le = en.find(({ id: te }) => te === K)) == null ? void 0 : le.label}`,
        disabled: K === t,
        onClick: () => r(K),
        children: (ae = en.find(({ id: te }) => te === t)) == null ? void 0 : ae.label
      }
    ),
    t === "compare" ? e.compareExtra : null
  ] }), Z = y.length ? void 0 : "这本书没有目录", re = (te) => /* @__PURE__ */ h(
    ht,
    {
      name: te ? "目录" : void 0,
      note: Z,
      className: "reader-react-hud-btn",
      "aria-label": "目录",
      "aria-pressed": l.open,
      title: Z ?? "目录",
      disabled: !!Z,
      "data-toc-key": "",
      onClick: () => {
        l.onToggle(), te == null || te();
      },
      children: /* @__PURE__ */ h(df, { ...ve, "aria-hidden": !0 })
    }
  ), J = (te) => /* @__PURE__ */ h(Du, { scope: a, currentPage: f, numPages: m, regions: u == null ? void 0 : u.regions, close: te }), me = /* @__PURE__ */ h(Fu, { mode: t });
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ L("div", { className: "reader-line-notice", children: [
      /* @__PURE__ */ h(Ml, { liveTranslation: o, completion: e.completion }),
      e.notice
    ] }),
    /* @__PURE__ */ L(
      "footer",
      {
        className: "reader-line",
        ref: b,
        "data-reader-hud": "true",
        "data-fit": E,
        "data-open": k || S || E > 2 ? "true" : "false",
        "data-pens": S ? "true" : void 0,
        "data-ruler": R ? "true" : void 0,
        children: [
          /* @__PURE__ */ h("span", { className: "reader-line-rule", "aria-hidden": !0 }),
          S ? /* @__PURE__ */ h("div", { className: "reader-line-pens", role: "group", "aria-label": "画笔", children: /* @__PURE__ */ h(Pa, { ink: S }) }) : null,
          /* @__PURE__ */ L("div", { className: "reader-line-row", ref: w, children: [
            /* @__PURE__ */ h("div", { className: "reader-line-start", children: S ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: S.undo, children: /* @__PURE__ */ h(na, { ...ve, "aria-hidden": !0 }) }) : /* @__PURE__ */ L(Ee, { children: [
              /* @__PURE__ */ L("div", { className: "reader-line-group", children: [
                e.start,
                E < 3 ? re() : null,
                E < 3 ? /* @__PURE__ */ h(Hu, { open: c.open, onToggle: c.onToggle, issueCount: c.issueCount }) : null,
                E < 3 ? J() : null
              ] }),
              ne,
              E < 1 ? /* @__PURE__ */ h(xr, { spread: s, book: i }) : null,
              E < 2 ? me : null
            ] }) }),
            /* @__PURE__ */ h("div", { className: "reader-line-center", children: /* @__PURE__ */ h(Bu, { currentPage: f, numPages: m, onGoToPage: u == null ? void 0 : u.goToPage, onPress: B, title: "点一下输页码，按住左右拖着找", ...O }) }),
            /* @__PURE__ */ L("div", { className: "reader-line-end", children: [
              S ? /* @__PURE__ */ h(G, { className: "reader-line-view", "aria-selected": !0, title: "放下笔（Esc）", onClick: () => S.setTool(null), children: "放下" }) : /* @__PURE__ */ L(Ee, { children: [
                /* @__PURE__ */ h(zn.Provider, { value: E ? { part: "bar" } : null, children: /* @__PURE__ */ h(Nt, { place: "bottom" }) }),
                E < 3 ? /* @__PURE__ */ h(Nt, { place: "side", active: e.panel }) : null,
                E ? /* @__PURE__ */ h(Rl, { children: (te) => /* @__PURE__ */ L(zn.Provider, { value: { part: "more", close: te }, children: [
                  E > 1 ? me : null,
                  E > 2 ? /* @__PURE__ */ L(Ee, { children: [
                    re(te),
                    /* @__PURE__ */ h(
                      ht,
                      {
                        name: "搜索",
                        note: c.issueCount ? `待改 ${c.issueCount} 处` : void 0,
                        className: "reader-react-hud-btn",
                        "aria-pressed": !!c.open,
                        onClick: () => {
                          c.onToggle(), te();
                        },
                        children: /* @__PURE__ */ h(sa, { ...ve, "aria-hidden": !0 })
                      }
                    ),
                    J(te)
                  ] }) : null,
                  /* @__PURE__ */ h(xr, { spread: s, book: i, close: te }),
                  /* @__PURE__ */ h(Nt, { place: "bottom" }),
                  E > 2 ? /* @__PURE__ */ h(Nt, { place: "side", active: e.panel }) : null,
                  /* @__PURE__ */ h(Vo, {}),
                  /* @__PURE__ */ h(ht, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
                    var ue, ge;
                    te(), (ge = (ue = g.current) == null ? void 0 : ue.querySelector("button")) == null || ge.click();
                  }, children: /* @__PURE__ */ h(aa, { ...ve, "aria-hidden": !0 }) })
                ] }) }) : null
              ] }),
              /* @__PURE__ */ L("div", { className: "reader-line-group", children: [
                S || E ? null : /* @__PURE__ */ h(Vo, {}),
                /* @__PURE__ */ h("div", { className: "reader-react-hud-help", ref: g, children: /* @__PURE__ */ h(Cu, {}) })
              ] })
            ] })
          ] }),
          R ? /* @__PURE__ */ h(
            kT,
            {
              from: R.from,
              start: R.start,
              pages: m,
              chapters: y,
              bookmarkScope: a,
              onDone: (te) => {
                N(null), I.current = null, te !== null && te !== R.start && (u == null || u.goToPage(te));
              }
            }
          ) : null
        ]
      }
    )
  ] });
}
function Qi(e) {
  var t, n;
  return Zc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function HT(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: Qi(je(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Qi(je(e))
    });
  }, [e]), D(() => {
    t.scope === e && Ft(t.scope, {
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
const Go = "download-toast";
function UT({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ L("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ L("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function jT(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    wo.dismiss(Go);
    return;
  }
  wo.custom(
    () => /* @__PURE__ */ h(UT, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Go, duration: 1 / 0 }
  );
}
function qT() {
  const e = _((t) => {
    t && (t.setState = jT, t.hide = () => wo.dismiss(Go));
  }, []);
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h(Sf, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const ec = { itemId: null, origin: null };
function WT() {
  let e = ec;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? ec : { itemId: n, origin: r };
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
const KT = 0.06, VT = 600;
function XT(e, t, n) {
  return t > 0 && e + t * KT < n;
}
function YT(e, t) {
  const [n, r] = A(!1), o = P(0);
  return Re(() => {
    const a = e.current, s = a == null ? void 0 : a.parentElement;
    if (!a || !s) return;
    const i = () => {
      const l = s.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (o.current = l.right - a.getBoundingClientRect().left), s.querySelector(":scope > .reader-book")) {
        r(l.width <= VT);
        return;
      }
      const u = [...s.querySelectorAll(_r())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(XT(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(s);
    for (const l of s.querySelectorAll(`.${ua}, .${Ze}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const GT = 300;
function JT({ active: e }) {
  const t = We(), n = P(null), r = YT(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, a] = A(!1), s = P(void 0), i = P(!1), c = r && !o;
  return D(() => {
    if (!r || !o) return;
    const d = () => a(!1), f = (v) => {
      var y;
      (y = n.current) != null && y.contains(v.target) || d();
    }, m = (v) => {
      v.key === "Escape" && d();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      clearTimeout(s.current), document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [r, o]), /* @__PURE__ */ L(
    "div",
    {
      ref: n,
      className: "reader-side-rail",
      role: "toolbar",
      "aria-orientation": "vertical",
      "aria-label": "面板和下载",
      "data-tight": r ? "true" : void 0,
      "data-folded": c ? "true" : void 0,
      onPointerDown: (d) => {
        i.current = d.pointerType !== "mouse";
      },
      onPointerEnter: r ? (d) => {
        d.pointerType === "mouse" && (clearTimeout(s.current), a(!0));
      } : void 0,
      onPointerLeave: r ? (d) => {
        d.pointerType === "mouse" && (clearTimeout(s.current), s.current = setTimeout(() => {
          var f;
          (f = n.current) != null && f.querySelector("details[open], .reader-bar-tools-popup") || a(!1);
        }, GT));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && a(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(G, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => a(!0), children: /* @__PURE__ */ h(ra, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ L("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(Nt, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(Vo, {})
        ] })
      ]
    }
  );
}
function ZT(e) {
  const [t, n] = A([]);
  return D(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Ge().loadIssues;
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
function QT(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const eE = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, tE = ["failed", "content", "layout"];
function nE(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function rE(e, t, n) {
  const r = ZT(e), [o, a] = A(-1);
  D(() => a(-1), [r]);
  const s = _((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = P({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || nE(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, v = QT(u, d, f, l.shiftKey);
      v < 0 || (l.preventDefault(), m(v));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function oE(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function aE(e) {
  var r, o;
  if (e.shiftKey || oE(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Wc}`)) && !ln(t)) return null;
  const n = Number((o = (r = Ma(e).target) == null ? void 0 : r.closest(`[${Ae}]`)) == null ? void 0 : o.getAttribute(Ae)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function sE({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = P(null);
  if (D(() => {
    if (!e) return;
    const c = (u) => {
      var d;
      (d = o.current) != null && d.contains(u.target) || t();
    }, l = (u) => {
      u.key === "Escape" && (u.stopPropagation(), t());
    };
    return document.addEventListener("pointerdown", c, !0), document.addEventListener("keydown", l), () => {
      document.removeEventListener("pointerdown", c, !0), document.removeEventListener("keydown", l);
    };
  }, [e, t]), Re(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ L("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ L(
      G,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: c.disabled || c.hint,
        disabled: !!c.disabled,
        onClick: () => {
          c.onSelect(), t();
        },
        children: [
          c.label,
          c.hint ? /* @__PURE__ */ h("kbd", { children: c.hint }) : null
        ]
      },
      c.key
    )) }) : null,
    r.map((c) => /* @__PURE__ */ h(Rr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function tc({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ L("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
      G,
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
const Ku = "retainpdf:reader:doc-theme:v1", nc = "data-reader-doc";
function Vu() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function iE(e = Vu()) {
  try {
    return (e == null ? void 0 : e.getItem(Ku)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function cE(e, t = Vu()) {
  try {
    t == null || t.setItem(Ku, e);
  } catch {
  }
}
function rc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(nc, "dark") : t.removeAttribute(nc));
}
function lE() {
  const [e, t] = A(() => iE());
  D(() => {
    rc(e);
  }, [e]), D(() => () => rc("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return cE(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function uE({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Gn(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ L("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ L(
      G,
      {
        className: "reader-finder-entry reader-bookmark-jump",
        "data-reader-peek": "",
        "aria-current": i.page === n ? "location" : void 0,
        onClick: () => o(r > 0 ? Math.min(i.page, r) : i.page),
        children: [
          /* @__PURE__ */ h("span", { className: "reader-finder-entry-text", children: i.label || `第 ${i.page} 页` }),
          /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: i.page })
        ]
      }
    ),
    /* @__PURE__ */ h(G, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function dE({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    tE.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          eE[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(G, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ L("span", { className: "reader-issues-page", children: [
            "第 ",
            s.page,
            " 页"
          ] }),
          s.detail ? /* @__PURE__ */ h("span", { className: "reader-issues-detail", children: s.detail }) : null
        ] }) }, `${s.kind}:${s.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function fE(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function hE(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function mE({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = fE(t, a.page);
      return /* @__PURE__ */ h("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ L(
        G,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ L("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                hE(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function pE({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, v = We(), y = Xn(), p = (y == null ? void 0 : y.currentPage) ?? 1, S = n.issues.length;
  return /* @__PURE__ */ h(Ee, { children: a ? /* @__PURE__ */ h(
    lT,
    {
      tab: a,
      onTab: s,
      onClose: () => s(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: m,
      bookmarkPane: t ? /* @__PURE__ */ h(
        uE,
        {
          scope: t,
          regions: v == null ? void 0 : v.regions,
          currentPage: p,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        mE,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (b) => {
            r.mark("去过"), r.restore(b);
          }
        }
      ) : void 0,
      issuesPane: S ? /* @__PURE__ */ h(dE, { nav: n }) : void 0,
      issueCount: S
    }
  ) : null });
}
function gE({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Ee, { children: n ? /* @__PURE__ */ h(
    q0,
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
function yE(e) {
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
const bE = 720;
function wE(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= bE;
}
function vE(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function kE(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = A(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = yE({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Vm({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  D(() => {
    a(!1);
  }, [e.viewStateKey]), D(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = P(null);
  return D(() => {
    d.current !== e.viewStateKey && Gm({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function SE(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Xm(e.liveTranslation), i = _(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = A(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && Jm({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = q(() => r.sourcePaneToggle ? /* @__PURE__ */ h(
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
  return { latestLivePage: s, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: l, sourcePaneAction: d };
}
const Xu = 36, oc = 0.2;
function TE(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * oc, bottom: c - (c - i) * oc, width: l })), o = Math.min(n, t + Xu);
  let a = Math.min(t, n), s = 1 / 0;
  for (let i = a; i <= o; i += 1) {
    const c = r.reduce((l, u) => u.top < i && u.bottom > i ? l + u.width : l, 0);
    if (!(c >= s) && (a = i, s = c, !c)) {
      const l = Math.min(...r.filter((u) => u.top >= i).map((u) => u.top), i + 10);
      return Math.min(n, Math.round((i + l) / 2));
    }
  }
  return a;
}
const EE = ".reader-layout-line, .textLayer span:not(.markedContent)";
function xE(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(EE)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), a = o.top - n.top, s = o.bottom - n.top;
    return o.width > 0 && s > t - 60 && a < t + 60 + Xu ? [{ top: a, bottom: s, width: o.width }] : [];
  });
}
const Yu = 240, ME = 9, RE = 96, PE = 84, Gu = ".reader-margin, .reader-split, .reader-text-hover-layer";
function Jo(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function ac(e, t) {
  Jo(t);
  for (const n of e.children) {
    if (n.matches(Gu)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((s) => s instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((s) => s instanceof HTMLCanvasElement).forEach((s, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = s.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function IE({ y: e, foot: t, height: n, kind: r, closing: o, children: a, onClose: s, onGap: i }) {
  const c = P(null), l = P(null), u = P(null), [d, f] = A(null), [m, v] = A(0), [y, p] = A({ left: 0, width: 0 }), S = o ? 0 : m;
  Re(() => {
    var N;
    const g = (N = c.current) == null ? void 0 : N.parentElement, k = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !k) return;
    const T = t ? t.y * n : e * n + ME;
    f(TE(xE(g, T), T, n));
    const E = g.getBoundingClientRect(), R = k.getBoundingClientRect();
    p({ left: R.left - E.left, width: R.width });
  }, [e, t == null ? void 0 : t.y, n]), Re(() => {
    const g = l.current;
    if (!g || d === null) return;
    const k = () => v(g.offsetHeight), T = requestAnimationFrame(k);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(T);
    const E = new ResizeObserver(k);
    return E.observe(g), () => {
      cancelAnimationFrame(T), E.disconnect();
    };
  }, [d]), Re(() => {
    var R;
    const g = (R = c.current) == null ? void 0 : R.parentElement, k = u.current;
    if (!g || !k || d === null) return;
    if (ac(g, k), typeof MutationObserver > "u") return () => Jo(k);
    let T = 0;
    const E = new MutationObserver((N) => {
      T || N.every(({ target: I }) => {
        var x;
        return I === g || ((x = I instanceof Element ? I : I.parentElement) == null ? void 0 : x.closest(Gu));
      }) || (T = requestAnimationFrame(() => {
        T = 0, ac(g, k);
      }));
    });
    return E.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(T), E.disconnect(), Jo(k);
    };
  }, [d]);
  const b = P(i);
  b.current = i, Re(() => {
    var k;
    const g = (k = c.current) == null ? void 0 : k.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${S}px)`, b.current({ at: d, height: S }));
  }, [d, S]), Re(() => {
    var k;
    const g = (k = c.current) == null ? void 0 : k.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), b.current(null);
    };
  }, []);
  const w = d !== null && m > 0 && !o;
  return D(() => {
    if (!w) return;
    const g = setTimeout(() => {
      var x, M;
      const k = (x = c.current) == null ? void 0 : x.closest(".reader-react-scroll-shell"), T = (M = l.current) == null ? void 0 : M.getBoundingClientRect();
      if (!k || !T) return;
      const E = k.getBoundingClientRect(), R = T.bottom - (E.bottom - PE), N = T.top - E.top - RE, I = N < 0 ? N : Math.min(R, N);
      (I > 0 || N < 0) && k.scrollBy({ top: I, behavior: "smooth" });
    }, Yu);
    return () => clearTimeout(g);
  }, [w]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: y.left, width: y.width, height: S }, children: /* @__PURE__ */ L(
          "div",
          {
            ref: l,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (g) => g.stopPropagation(),
            onKeyDown: (g) => {
              g.key === "Escape" && (g.stopPropagation(), s());
            },
            children: [
              a,
              /* @__PURE__ */ h(G, { className: "reader-margin-word reader-split-close", onClick: s, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": S ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (g) => {
          g.stopPropagation(), s();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const sc = 22, NE = 3, AE = 14, _E = br(0);
function LE(e, t) {
  const [n, r] = A(_E);
  return Re(() => {
    var c;
    const o = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, a = () => r((l) => {
      const u = Ll(o);
      return u.room === l.room && u.side === l.side && u.width === l.width ? l : u;
    });
    a();
    const s = o == null ? void 0 : o.closest(`.${Ze}`);
    if (!s || typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(() => bf(a));
    return i.observe(s), () => i.disconnect();
  }, [e, t]), n;
}
function CE(e) {
  const t = P(null), [n, r] = A(0);
  return Re(() => {
    const o = t.current;
    if (!o) {
      r(0);
      return;
    }
    const a = () => r(o.offsetHeight);
    if (a(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(a);
    return s.observe(o), () => s.disconnect();
  }, [e]), [t, n];
}
function $E(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, a) => o.y - a.y);
}
function OE(e) {
  const t = P(null), [, n] = A(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return D(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((a) => a + 1);
    }, Yu + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const DE = 18;
function FE(e, t, n, r) {
  const o = P({ entries: n, height: r });
  o.current = { entries: n, height: r }, D(() => {
    var i;
    const a = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !a) return;
    const s = (c) => {
      var m, v;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((v = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : v.isCollapsed) === !1) return;
      const u = c.clientY - a.getBoundingClientRect().top, d = o.current.entries.find(({ y, foot: p }) => u >= y * o.current.height - 2 && u <= Math.max(y * o.current.height + DE, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((y) => y.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return a.addEventListener("click", s), () => a.removeEventListener("click", s);
  }, [e, t]);
}
function BE({ entries: e, height: t, width: n }) {
  const r = P(null), { room: o, side: a, width: s } = LE(r, n), i = e.find((p) => p.open) ?? null, c = o === "wide" ? (i == null ? void 0 : i.key) ?? null : null, [l, u] = CE(c), d = o === "split", f = OE(d ? i : null), [m, v] = A(null);
  FE(r, d, e, t);
  const y = q(() => {
    const p = e.map(({ key: b, y: w }) => ({
      key: b,
      at: Math.max(0, Math.round(w * t) - NE),
      height: b === c ? Math.max(sc, u) + AE : sc
    })), S = d && m ? p.findIndex(({ key: b }) => b === (f == null ? void 0 : f.key)) : -1;
    return m && S >= 0 ? wb(p, { at: m.at, gap: m.height, open: S }) : bb(p, c);
  }, [e, t, c, u, d, m, f == null ? void 0 : f.key]);
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h(
      "div",
      {
        ref: r,
        className: "reader-margin",
        role: "group",
        "aria-label": "这一页的旁注",
        "data-room": o,
        "data-side": a,
        "data-open": c ? "true" : void 0,
        style: o === "wide" ? { width: s } : void 0,
        children: e.map((p, S) => {
          const { key: b, kind: w, title: g, label: k, away: T, toggle: E } = p, R = p.open && (No(o) || !T);
          return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-kind": w, "data-open": R ? "true" : void 0, style: { top: y.get(b) }, children: [
            /* @__PURE__ */ L(
              G,
              {
                className: "reader-margin-head",
                "aria-expanded": R,
                "aria-label": k,
                title: o === "wide" ? void 0 : k,
                onPointerDown: (N) => N.stopPropagation(),
                onClick: () => !No(o) && T ? T() : E(!R),
                children: [
                  /* @__PURE__ */ h("span", { className: "reader-margin-number", children: S + 1 }),
                  o === "wide" && !R ? /* @__PURE__ */ h("span", { className: "reader-margin-line", children: g }) : null
                ]
              }
            ),
            R && !d ? /* @__PURE__ */ h(
              "div",
              {
                ref: o === "wide" ? l : void 0,
                className: "reader-margin-body",
                onPointerDown: (N) => N.stopPropagation(),
                onKeyDown: (N) => {
                  N.key === "Escape" && (N.stopPropagation(), E(!1));
                },
                children: p.body(o !== "wide")
              }
            ) : null
          ] }, b);
        })
      }
    ),
    d && f ? /* @__PURE__ */ h(
      IE,
      {
        y: f.y,
        foot: f.foot,
        height: t,
        kind: f.kind,
        closing: !i,
        onClose: () => f.toggle(!1),
        onGap: v,
        children: f.body(!1)
      },
      f.key
    ) : null
  ] });
}
function zE(e, t) {
  const n = e.flatMap(({ contribution: r }) => r.margin ?? []);
  return n.length ? [{
    id: "margin",
    render: ({ page: r, pane: o, width: a, height: s }) => {
      const i = $E(n, r, o, t);
      return i.length ? /* @__PURE__ */ h(BE, { entries: i, width: a, height: s }) : null;
    }
  }] : [];
}
function HE({ page: e, onRemove: t }) {
  return /* @__PURE__ */ h(
    G,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function UE(e, t) {
  const { bookmarks: n, remove: r } = Gn(e);
  return q(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: a }) => a));
    return {
      id: "ribbon",
      render: ({ page: a, pane: s }) => o.has(a) && (t || s === "translated") ? /* @__PURE__ */ h(HE, { page: a, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function jE() {
  const [e] = A(qy), t = eb(e), n = Yy(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function qE(e, t, n) {
  const r = P(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function WE(e, t, {
  translationVersions: n,
  bookmarks: r,
  regionHover: o,
  assistantPanel: a,
  closeAssistant: s,
  openAssistant: i,
  visiblePdfMode: c,
  changeWorkspace: l,
  jumpToBlockIn: u,
  zoomDocuments: d,
  editBlock: f,
  translatedPane: m,
  panelHost: v = null,
  goToPage: y
}) {
  const { session: p, panes: S } = e, b = P(e.currentPage);
  b.current = e.currentPage;
  const w = _(() => b.current, []), g = q(() => ({
    documentId: p.documentId || "",
    jobId: p.jobId,
    title: p.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: p.regions,
    metadata: p.readerMetadata,
    bookmarks: r,
    pageCount: S.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    openPanel: i,
    panelHost: v,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: w,
    translatedPane: m
  }), [
    p.documentId,
    p.jobId,
    p.title,
    n,
    p.regions,
    p.readerMetadata,
    r,
    S.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    y,
    e.sourceOnly,
    e.liveTranslationAvailable,
    a,
    s,
    i,
    c,
    l,
    u,
    e.shell.shellEl,
    e.panes.primaryPane,
    d,
    f,
    v,
    m
  ]), { contributionStore: k, contributions: T, reserveRight: E } = t, R = c !== "compare", N = UE(e.viewStateKey, R), I = q(
    () => [...Wy(T), ...zE(T, R), ...N ? [N] : []],
    [T, R, N]
  ), x = q(() => Gy(T), [T]), M = q(() => Xy(T), [T]), $ = q(() => Ky(T), [T]), F = Vy(T);
  return { readerApi: g, contributionStore: k, contributions: T, pageLayers: I, compareVersion: x, textMarks: M, menuSections: $, pointerTakenId: F, reserveRight: E };
}
function KE() {
  try {
    return Ge().translationEdit ?? null;
  } catch {
    return null;
  }
}
const VE = "这本书正在处理（翻译或排版），处理完才能改。", XE = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function YE({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = KE(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = Bp(s), l = !t || Ln(t), u = Wp(n), [d, f] = A(""), [m, v] = A(null), [y, p] = A(() => /* @__PURE__ */ new Map()), [S, b] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [w, g] = A(() => /* @__PURE__ */ new Map()), [k, T] = A({ phase: "idle" }), E = P({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    v(null), E.drafts.clear(), E.generation.current = null, g(/* @__PURE__ */ new Map()), T({ phase: "idle" });
  }, [s]), D(() => {
    if (f(""), !i || c || !a) return;
    let O = !1;
    return a.resolveOwnerJobId(s).then((B) => {
      O || f(`${B || s}`.trim() || s);
    }).catch(() => {
      O || f(s);
    }), () => {
      O = !0;
    };
  }, [i, c, a, s]), D(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let O = !1;
    return a.fetchRevisions(d).then((B) => {
      O || p(Kp(B, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [a, d, u, l]);
  const R = k.phase === "running" && k.seenActive;
  D(() => {
    if (k.phase === "running") {
      if (!l) {
        R || T({ phase: "running", seenActive: !0 });
        return;
      }
      R && T(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, R, l, t]);
  const N = q(() => {
    const O = new Map(y);
    if (S.renderedAt === u)
      for (const [B, V] of S.edits) O.set(B, V);
    return O;
  }, [y, S, u]), I = _((O) => {
    const B = `${O || ""}`.trim();
    B && v({ itemId: B, page: zp(B) });
  }, []), x = _(() => v(null), []), M = _((O, B) => {
    b((V) => {
      const K = new Map(V.renderedAt === u ? V.edits : []);
      return K.set(O, B), { renderedAt: u, edits: K };
    }), g((V) => new Map(V).set(O, (V.get(O) || 0) + 1));
  }, [u]), $ = _(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      T({ phase: "submitting" });
      try {
        await a.rerender(s), T({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        T({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), F = c ? XE : !l || k.phase === "running" || k.phase === "submitting" ? VE : "";
  return q(() => ({
    available: i,
    blockedReason: F,
    port: a,
    ownerJobId: d,
    target: m,
    select: I,
    close: x,
    memory: E,
    pendingEdits: N,
    savedCounts: w,
    markSaved: M,
    rerender: k,
    startRerender: $
  }), [i, F, a, d, m, I, x, E, N, w, M, k, $]);
}
function GE(e, t) {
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
function JE(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = YE({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = _((f, m) => {
    ul(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  GE(a.available ? u : null, n);
  const d = q(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, v] of a.savedCounts) f.set(m, (f.get(m) || 0) + v);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const ZE = "reader-finder-input";
function QE(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function ex(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!QE(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(ZE) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Ju = "retainpdf.reader.sidebar.v1", tx = ["search", "bookmarks", "visited", "issues"], nx = 900;
function rx() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Ju)) || "{}");
    return { tab: tx.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function ox(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Ju, JSON.stringify(e));
  } catch {
  }
}
function ax() {
  const e = `(min-width: ${nx}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function sx(e, t) {
  const [n] = A(rx), [r, o] = A(null), [a, s] = A(n.tab), c = ax(), l = _((T) => {
    o(T), T && s(T);
  }, []);
  D(() => {
    ox({ tab: r || a });
  }, [r, a]);
  const u = _(() => o((T) => T ? null : a), [a]), d = _((T) => {
    o((E) => E === T ? null : T), s(T);
  }, []), [f, m] = A(""), [v, y] = A("");
  D(() => {
    const T = f.replace(/\s+/gu, " ").trim(), E = window.setTimeout(() => y(T), T ? 150 : 0);
    return () => window.clearTimeout(E);
  }, [f]);
  const [p, S] = A(0), b = _(() => {
    l("search"), S((T) => T + 1);
  }, [l]);
  ex(b);
  const w = _(() => {
    c || o(null);
  }, [c]), g = _((T) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: T }), w();
  }, [e.jumpToAnchor, w, t]), k = _((T) => {
    t == null || t("书签"), e.goToPage(T), w();
  }, [e.goToPage, w, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: m,
    findTerm: v,
    findFocus: p,
    jumpFromFinder: g,
    jumpToPageFromFinder: k
  };
}
const ix = 1500, cx = 30, lx = 450, ic = { back: [], forward: [], visited: [] };
function Zu(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, cx);
}
function ux(e, t, n) {
  const r = Zu(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function dx(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function fx(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function hx({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(ic), a = P({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = P(0), i = P(0), c = P(null);
  D(() => {
    o(ic), s.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => rn(a.current.shellEl, a.current.pane), []), u = _((y) => Bt(a.current.shellEl, y, "auto", a.current.pane), []), d = _((y) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const S = Date.now(), b = S - s.current < ix;
    s.current = S, o((w) => ux(w, { ...p, at: S, source: "跳走前" }, b)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const w = l();
      w && !i.current && o((g) => ({ ...g, visited: Zu(g.visited, { ...w, at: Date.now(), source: y }) }));
    }, lx);
  }, [l]), f = _((y, p) => (...S) => {
    d(y), p(...S);
  }, [d]), m = _((y) => {
    const p = l();
    if (!p) return !1;
    const S = dx(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, y);
    return !S || !u(S.to) ? !1 : (s.current = 0, o(S.history), !0);
  }, [l, u]);
  D(() => {
    const y = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || fx(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [m]);
  const v = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: v };
}
const mx = 250, px = 6, gx = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function yx(e) {
  const [t, n] = A(null), r = P(e);
  return r.current = e, D(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: p, release: S } = s;
      s = null;
      let b = 0;
      const w = () => {
        if (!r.current.restore(p) && b < 6) {
          b += 1, requestAnimationFrame(w);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), S();
        });
      };
      w(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var b, w;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const S = (w = (b = p.target) == null ? void 0 : b.closest) == null ? void 0 : w.call(b, gx);
      S && (S.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: S }, l(), o = window.setTimeout(() => {
        var T, E;
        o = null;
        const g = r.current.here();
        if (!a || !g) return;
        const k = r.current.pause();
        s = { from: g, release: k }, n(g.page), (E = (T = window.getSelection) == null ? void 0 : T.call(window)) == null || E.removeAllRanges(), a.target.click();
      }, mx));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > px && (l(), a = null);
    }, m = () => {
      s ? u() : (l(), a = null);
    }, v = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, y = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", v, !0), window.addEventListener("keydown", y, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", v, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function bx({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function wx(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Yc(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function vx(e, t) {
  return t === null || e !== t;
}
function kx(e, t) {
  const { boot: n } = e, r = P(null), o = P(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = je(e.viewStateKey), s = wx({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: nn()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      vx(e.mode, o.current) && (o.current = null, Ft(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Sx = [];
function Tx(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = P({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = _((p, S) => {
    r((b) => ({ ...b, [S]: { url: o.current[S], nodes: p } }));
  }, []), s = q(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const S = n.translated;
    return S && S.url === t.translatedUrl && S.nodes.length ? S.nodes : Sx;
  }, [n, t.sourceUrl, t.translatedUrl]), i = P({}), [c, l] = A(0), u = _((p, S) => {
    i.current[S] = { url: o.current[S], pdf: p }, l((b) => b + 1);
  }, []), [d, f] = A(null), m = _((p) => f(p), []), v = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const y = q(() => {
    const p = (S, b) => {
      const w = i.current[S];
      return w && w.url === b ? w.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: v, zoomDocuments: y };
}
const Qu = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Va = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], XM = (e) => {
  var t;
  return ((t = Qu.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, YM = (e) => {
  var t;
  return ((t = Va.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, Ex = fa.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), cc = Qu.map(({ key: e, label: t }) => ({ value: e, label: t })), lc = Va.map(({ key: e, label: t }) => ({ value: e, label: t }));
function xx({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [a, s] = A(!1), i = P(null);
  return D(() => {
    if (!a) return;
    const c = (u) => {
      var d;
      u.target instanceof Node && ((d = i.current) != null && d.contains(u.target)) || s(!1);
    }, l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), s(!1));
    };
    return document.addEventListener("pointerdown", c, !0), window.addEventListener("keydown", l, !0), () => {
      document.removeEventListener("pointerdown", c, !0), window.removeEventListener("keydown", l, !0);
    };
  }, [a]), /* @__PURE__ */ L("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(ff, { ...ve, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(qr, { label: "纸", value: e, options: Ex, columns: fa.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(qr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: cc, columns: cc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(qr, { label: "灯", value: r ? n.lamp : "", options: lc, columns: lc.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function ed() {
  const e = Dr();
  return q(() => {
    var n, r, o;
    const t = e.flatMap(({ contribution: a }) => a.book ?? []);
    return {
      ink: ((n = t.find((a) => a.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((a) => a.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((a) => a.notes)) == null ? void 0 : o.notes) ?? null,
      paint: (a, s) => t.flatMap((i) => {
        var c;
        return [...((c = i.paint) == null ? void 0 : c.call(i, a, s)) ?? []];
      })
    };
  }, [e]);
}
const Mx = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function Rx({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = ed();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Pa, { ink: f, titles: Mx }),
    t || !m ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(xc, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(na, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(hf, { ...ve, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(mf, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(xx, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(pf, { ...ve, "aria-hidden": !0 }) })
  ] }) : null;
}
const Px = 120, uc = 12, Ix = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function hr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [a, s] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - a) * (n - s) - (c - s) * (t - a));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function Nx(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > uc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > uc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (hr(t, o, e.top) || hr(t, o, e.bottom) || hr(t, e.left, a) || hr(t, e.right, a)) return !0;
  }
  return !1;
}
function Ax(e, t, n) {
  const r = () => e.querySelectorAll(Ix);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, Nx(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, Px));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const _x = 5, lo = [
  { key: "cup", thing: "cup", label: "笔筒", title: "笔筒：按住能挪" },
  { key: "lamp", thing: "lamp", label: "台灯", title: "" },
  { key: "shade", thing: "lamp", label: "", title: "" },
  { key: "pad", thing: "pad", label: "便签", title: "便签：拿一张，点在书上哪里就贴在哪里；按住能挪" },
  { key: "eraser", thing: "eraser", label: "橡皮", title: "橡皮：擦笔迹和高亮（写了批注的高亮不擦），按住能挪" },
  { key: "pencil", thing: "cup", label: "铅笔", title: "铅笔" },
  { key: "accent", thing: "cup", label: "墨色钢笔", title: "墨色钢笔" },
  { key: "highlighter", thing: "cup", label: "荧光笔", title: "荧光笔：顺着字划就是高亮，空白处随手画" },
  { key: "danger", thing: "cup", label: "红色钢笔", title: "红色钢笔" },
  { key: "ok", thing: "cup", label: "绿色钢笔", title: "绿色钢笔" }
], dc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function Lx({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = P(null), u = P(null), d = s ? "pad" : Hr(t);
  D(() => {
    const g = () => {
      var T, E;
      const k = new Map((((T = e.current) == null ? void 0 : T.desk.spots()) ?? []).map((R) => [R.key, R]));
      for (const R of ((E = l.current) == null ? void 0 : E.querySelectorAll("[data-desk]")) ?? []) {
        const N = k.get(R.dataset.desk ?? "");
        if (R.hidden = !N, !N) continue;
        const I = `translate(${(N.x - N.w / 2).toFixed(1)}px, ${(N.y - N.h / 2).toFixed(1)}px) rotate(${N.turn.toFixed(3)}rad)`;
        R.style.transform !== I && Object.assign(R.style, { transform: I, width: `${N.w.toFixed(1)}px`, height: `${N.h.toFixed(1)}px` });
      }
    };
    return g(), c(g);
  }, [c, e, a]), D(() => {
    var g;
    return (g = e.current) == null ? void 0 : g.desk.lay(a);
  }, [e, a]), D(() => {
    var g, k;
    (g = e.current) == null || g.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const g = () => {
      var I;
      const T = l.current;
      if (!T) return;
      const [E, R, N] = Fo("var(--bg)", T);
      (I = e.current) == null || I.desk.dress(Object.fromEntries(zr.map((x) => [x, Fo(`var(--${x})`, T)])), E + R + N < 300);
    };
    g();
    const k = new MutationObserver(g);
    return k.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => k.disconnect();
  }, [e]);
  const f = (g) => {
    if (g === "lamp" || g === "shade") {
      o();
      return;
    }
    if (g === "pad") {
      i(!s);
      return;
    }
    i(!1), t && eu(t, g === "cup" ? null : g);
  }, m = (g) => {
    const k = l.current.getBoundingClientRect();
    return [g.clientX - k.left, g.clientY - k.top];
  }, v = (g) => (k) => {
    var I;
    const T = (I = e.current) == null ? void 0 : I.desk;
    if (k.button > 0 || !T) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [E, R] = m(k), N = T.footOf(g);
    u.current = { thing: g, x: E, y: R, dx: N[0] - E, dy: N[1] - R, moved: !1 };
  }, y = (g) => {
    var R, N, I;
    const k = u.current, [T, E] = m(g);
    if (!k || !g.buttons) {
      const x = b(g.currentTarget.dataset.desk ?? "", [T, E]);
      g.currentTarget.title = w(x), (R = e.current) == null || R.desk.hover(x);
      return;
    }
    !k.moved && Math.hypot(T - k.x, E - k.y) < _x || (k.moved = !0, (N = l.current) == null || N.setAttribute("data-dragging", "true"), (I = e.current) == null || I.desk.drag(k.thing, T + k.dx, E + k.dy));
  }, p = () => {
    var g, k, T;
    (g = l.current) == null || g.removeAttribute("data-dragging"), (k = u.current) != null && k.moved && ((T = e.current) == null || T.desk.settle(u.current.thing));
  }, S = (g) => () => {
    const k = u.current;
    u.current = null, k != null && k.moved || f(k ? b(g, [k.x, k.y]) : g);
  }, b = (g, [k, T]) => {
    var E, R;
    return ((E = lo.find((N) => N.key === g)) == null ? void 0 : E.thing) === "cup" ? ((R = e.current) == null ? void 0 : R.desk.penAt(k, T)) ?? g : g;
  }, w = (g) => {
    var k;
    return g === "lamp" || g === "shade" ? `${n ? dc[r][1] : dc[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((k = lo.find((T) => T.key === g)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: lo.filter(({ thing: g }) => g === "pad" ? a : t || g === "lamp").map(({ key: g, thing: k, label: T }) => {
    var R;
    const E = k === "lamp";
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (R = Va.find((N) => N.key === r)) == null ? void 0 : R.label : T || void 0,
        "aria-hidden": T ? void 0 : !0,
        tabIndex: T ? void 0 : -1,
        "aria-pressed": E ? n : g === "cup" ? void 0 : d === g,
        title: w(g),
        onPointerDown: v(k),
        onPointerMove: y,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var N;
          return (N = e.current) == null ? void 0 : N.desk.hover(null);
        },
        onClick: S(g)
      },
      g
    );
  }) });
}
function Cx({ stage: e, onFrame: t }) {
  var u;
  const n = (u = We()) == null ? void 0 : u.regions, [r, o] = A(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = Ou(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function $x({ stage: e, bookmarks: t, onFrame: n }) {
  const r = P(null), o = t.map(({ page: s }) => s).join();
  D(() => {
    var s;
    (s = e.current) == null || s.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), D(() => {
    const s = () => {
      var i, c;
      for (const l of ((i = r.current) == null ? void 0 : i.querySelectorAll("[data-flag]")) ?? []) {
        const u = (c = e.current) == null ? void 0 : c.flagBox(l.dataset.flag);
        if (l.hidden = !u, !u) continue;
        const d = `translate(${(u.l - 3).toFixed(1)}px, ${(u.t - 3).toFixed(1)}px)`;
        l.style.transform !== d && Object.assign(l.style, { transform: d, width: `${(u.r - u.l + 6).toFixed(1)}px`, height: `${Math.max(0, u.b - u.t + 3).toFixed(1)}px` });
      }
    };
    return s(), n(s);
  }, [e, n, o]);
  const a = (s) => () => {
    var i;
    return (i = e.current) == null ? void 0 : i.raiseFlag(s);
  };
  return /* @__PURE__ */ h("div", { ref: r, className: "reader-book-desk", role: "group", "aria-label": "书签", children: t.map(({ page: s, label: i }) => {
    const c = `b${s}`, l = `第 ${s} 页${i ? ` · ${i}` : ""}`;
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-flag": c,
        "aria-label": `书签：${l}`,
        title: l,
        onPointerEnter: a(c),
        onPointerLeave: a(null),
        onFocus: a(c),
        onBlur: a(null),
        onClick: () => {
          var u;
          return (u = e.current) == null ? void 0 : u.openAt(s);
        }
      },
      c
    );
  }) });
}
const Ue = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, mr = 0.03, Ox = 5e-3, uo = { wide: 0.03, high: 0.034 }, td = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Xa = (e) => !e.source && !e.anchor.selectedText, Dx = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function nd(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const Fx = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function rd(e, t, n = (Ue.wide - 2 * Ue.pad) / Ue.font, r = Ue.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(Fx) ?? []) {
      if (!c || t((c + l).trimEnd()) <= n) {
        for (c += l; t(c.trimEnd()) > n && [...c].length > 1; ) {
          let u = [...c].length - 1;
          for (; u > 1 && t([...c].slice(0, u).join("")) > n; ) u -= 1;
          o.push([...c].slice(0, u).join("")), c = [...c].slice(u).join("");
        }
        continue;
      }
      o.push(c.trimEnd()), c = l.trimStart();
    }
    if (o.push(c.trimEnd()), o.length > r) break;
  }
  if (o.length <= r) return o;
  const a = o.slice(0, r);
  let s = [...a[r - 1]];
  for (; s.length && t(`${s.join("")}…`) > n; ) s = s.slice(0, -1);
  return a[r - 1] = `${s.join("")}…`, a;
}
const Hn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function od(e, t, n) {
  const r = (2 * Ue.pad + Math.max(Ue.minLines, t) * Ue.font * Ue.line) / n, o = e ?? { x: 1 - Ue.wide / 2 - 0.02, y: 0.04 };
  return { x: Hn(o.x - Ue.wide / 2, 0, 1 - Ue.wide), y: Hn(o.y, 0, 1 - r), w: Ue.wide, h: r };
}
function ad(e, t, n) {
  const r = uo.high / t;
  return { x: n ? 1 - uo.wide : 0, y: Hn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: uo.wide, h: r };
}
function Bx({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Xa(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: ad(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = rd(nd(u.body), o), v = od(d ? s : u.anchor.point, m.length, n), y = c(u.id), p = y > 0 ? { up: y, box: { ...v, h: Math.max(Ox / n, v.h * Math.cos(y * Math.PI / 2)) } } : { box: v, corner: { x: v.x + v.w - mr, y: v.y + v.h - mr / n, w: mr, h: mr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function zx(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function Hx({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function Ux(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Hn(e.x, 0, 1), y: Hn(e.y, 0, 1) },
    selectedText: ""
  };
}
let pr;
const gr = /* @__PURE__ */ new Map();
function sd(e) {
  const t = gr.get(e);
  if (t !== void 0) return t;
  if (pr ?? (pr = document.createElement("canvas").getContext("2d")), !pr) return [...e].length;
  pr.font = `100px ${td}`;
  const n = pr.measureText(e).width / 100;
  return gr.size > 5e3 && gr.clear(), gr.set(e, n), n;
}
const fc = 900;
class jx {
  constructor(t, n, r) {
    lt(this, "pages", /* @__PURE__ */ new Map());
    lt(this, "wanted", "");
    lt(this, "serial", 0);
    this.host = t, this.pane = n, this.pdf = r;
  }
  /** 眼前换成这几页；翻走的那几页连同上面的选区一起拿掉。 */
  async show(t) {
    const n = t.join(",");
    if (n === this.wanted) return;
    this.wanted = n;
    const r = ++this.serial;
    for (const [o, a] of this.pages)
      t.includes(o) || (a.slot.remove(), this.pages.delete(o));
    for (const o of t) {
      if (this.pages.has(o)) continue;
      const a = await this.lay(o);
      if (r !== this.serial) return;
      this.pages.set(o, a);
      const s = [...this.pages.values()].find((i) => i.page > o);
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (fc + 40)}px`, a.pieces = Wx(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = fc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute(Ae, `${t}`), a.setAttribute(Ce, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
    const s = document.createElement("div");
    s.className = "textLayer", s.style.setProperty("--scale-factor", `${r}`), a.append(s);
    const i = await n.getTextContent();
    return await new _n.TextLayer({ textContentSource: i, container: s, viewport: o }).render(), { page: t, slot: a, width: o.width, height: o.height, pieces: [] };
  }
  slotOf(t) {
    return this.pages.get(t) ?? null;
  }
  pageOfSlot(t) {
    for (const n of this.pages.values()) if (n.slot === t) return n;
    return null;
  }
  /** 这一处（页宽高的比例）压着字；行和行之间、紧挨着字的也算（从那里起手拖是要选字，不是翻页）。 */
  onText(t, n, r) {
    const o = this.pages.get(t);
    if (!o) return !1;
    const a = n * o.width, s = r * o.height;
    return o.pieces.some((i) => {
      const c = i.bottom - i.top;
      return a >= i.left - c && a <= i.right + c && s >= i.top - 0.6 * c && s <= i.bottom + 0.6 * c;
    });
  }
  /** 离这一处最近的字缝。同一行里先认近的那一段（双栏时不跳到另一栏），没有同一行的再认上下最近的。 */
  caretAt(t, n, r) {
    const o = this.pages.get(t);
    if (!(o != null && o.pieces.length)) return null;
    const a = n * o.width, s = r * o.height;
    let i = null, c = 1 / 0;
    for (const l of o.pieces) {
      const u = Math.max(0, l.left - a, a - l.right), d = Math.max(0, l.top - s, s - l.bottom), f = d === 0 && u < o.width / 4 ? u / 100 : u + 3 * d;
      f < c && ([i, c] = [l, f]);
    }
    return i ? { node: i.node, offset: Kx(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = qx(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function qx(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function hc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function Wx(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function Kx(e, t) {
  var c;
  const n = document.createRange(), r = (l) => (n.setStart(e, 0), n.setEnd(e, l), n.getBoundingClientRect().right);
  let o = 0, a = e.length;
  for (; a - o > 1; ) {
    const l = o + a >> 1;
    r(l) <= t ? o = l : a = l;
  }
  const s = o ? r(o) : ((c = e.parentElement) == null ? void 0 : c.getBoundingClientRect().left) ?? 0, i = t > (s + r(a)) / 2 ? a : o;
  return /[\uDC00-\uDFFF]/.test(e.data[i] ?? "") ? i + 1 : i;
}
const Vx = 420, fo = 3, ho = 9, id = 5, Xx = 16, Yx = 28, Gx = 34, mc = (e) => e.pointerType === "mouse" ? id : Xx;
class Jx {
  constructor(t, n, r, o) {
    lt(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    lt(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    lt(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    lt(this, "touch", !1);
    lt(this, "start", [0, 0]);
    this.stage = t, this.text = n, this.tools = r, this.changed = o;
  }
  /** 荧光笔正顺着字走：选区画成黄的。 */
  get marking() {
    var t;
    return ((t = this.doing) == null ? void 0 : t.kind) === "select" && this.doing.mark;
  }
  down(t) {
    if (this.dragged = !1, this.start = [t.clientX, t.clientY], this.doing) {
      const f = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null, m = this.doing.kind === "draw";
      if (!f && !m || (this.drop(), m)) return;
      f && this.stage.pointerDown(f), this.stage.pointerDown(t);
      return;
    }
    if (this.stage.phase !== "reading") {
      this.doing = { kind: "cover", id: t.pointerId };
      return;
    }
    const { ink: n, marker: r, notes: o } = this.tools();
    if (o != null && o.leave()) {
      this.doing = { kind: "idle", id: t.pointerId };
      return;
    }
    const a = (n == null ? void 0 : n.tool) ?? null, s = t.pointerId, i = !!(a || o != null && o.sheet);
    if (i && this.stage.flying) {
      this.doing = { kind: "idle", id: s };
      return;
    }
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], mc(t))) {
      Zt(), this.doing = { kind: "edge", id: s, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      Zt(), this.doing = { kind: "stick", id: s };
      return;
    }
    const l = c && !a ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      Zt(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || Hx(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && a && n) {
      if (Zt(), a === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (a === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: s, page: c.page, from: f, words: !0, mark: !0 }, mo(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: a, color: a === "highlighter" ? "gold" : n.color, width: Bo[a], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!a) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: s, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = Zt(), d = c && !a && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: s, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), Vx)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > fo && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? fo : ho)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], mc(t), Yx) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const a = t.pointerType === "mouse" ? fo : ho;
      if (n.note.kind !== "sheet" || !n.moved && Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) <= a) return;
      const s = this.stage.spotAt(t.clientX, t.clientY);
      if (!s) return;
      n.moved = !0, (o = this.tools().notes) == null || o.drag({ id: n.note.id, page: s.page, x: s.x - n.grab[0], y: s.y - n.grab[1] });
      return;
    }
    const r = this.stage.spotAt(t.clientX, t.clientY, n.kind === "draw" ? n.page : null);
    if (r) {
      if (n.kind === "erase") return this.erase(r);
      if (this.live) {
        const { stroke: a } = this.live;
        a.points = ou(a.points, pc(r.x), pc(r.y)), this.changed();
      }
    }
  }
  up(t) {
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerUp(t);
      return;
    }
    const r = t.type === "pointercancel";
    if (n.kind === "maybe") {
      this.drop();
      const o = this.stage.spotAt(t.clientX, t.clientY), { marker: a, pane: s } = this.tools(), i = o && (a == null ? void 0 : a.at(o.page, s, o.x, o.y));
      if (r || n.quiet || i) return;
      this.stage.pointerDown(n.down), this.stage.pointerUp(t);
      return;
    }
    if (this.doing = null, n.kind === "edge") {
      const { edge: o } = this.stage;
      this.dragged = !0, this.stage.pointEdge(null), o && !r && this.stage.goToPage(o.page);
      return;
    }
    if (n.kind === "cover") {
      const o = Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]);
      !r && o <= ho && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
      return;
    }
    if (n.kind === "stick" || n.kind === "note" || n.kind === "idle") {
      this.dragged = !0;
      const { notes: o } = this.tools();
      n.kind === "note" && n.moved ? r ? o == null || o.drag(null) : o == null || o.drop() : n.kind === "note" && !r && (o == null || o[n.flip ? "flip" : "open"](n.note.id));
      const a = n.kind === "stick" && !r ? this.stage.spotAt(t.clientX, t.clientY) : null;
      a && (o == null || o.stick(a));
      return;
    }
    if (n.kind === "select") {
      const { marker: o } = this.tools();
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && Zt();
    }
    n.kind === "draw" && this.finishStroke(!r), n.kind === "erase" && this.finishErase(n), this.changed();
  }
  /** 鼠标离开了画布。 */
  leave() {
    this.doing || this.stage.pointEdge(null);
  }
  /** 离开书本、换了书：手里的都放下。 */
  drop() {
    var t, n, r, o;
    ((t = this.doing) == null ? void 0 : t.kind) === "maybe" && clearTimeout(this.doing.timer), ((n = this.doing) == null ? void 0 : n.kind) === "note" && ((r = this.tools().notes) == null || r.drag(null)), ((o = this.doing) == null ? void 0 : o.kind) === "edge" && this.stage.pointEdge(null), this.doing = null, this.live && (this.live = null, this.changed());
  }
  /** 鼠标在字上：光标换成选字的，页角也不翘起来。 */
  hover(t) {
    const { stage: n } = this, { style: r } = n.app.canvas;
    if (n.phase !== "reading") {
      r.cursor = n.onCover(t.clientX, t.clientY) ? "pointer" : "default";
      return;
    }
    if (n.pointEdge([t.clientX, t.clientY], id)) {
      n.hover.target = 0, r.cursor = "pointer";
      return;
    }
    const { ink: o, marker: a, pane: s, notes: i } = this.tools(), c = !!(o != null && o.tool || i != null && i.sheet);
    c && (n.hover.target = 0);
    const l = (c ? n.flying : n.inTheAir) ? null : n.spotAt(t.clientX, t.clientY);
    if (i != null && i.sheet) {
      r.cursor = n.desk.follows ? "none" : l ? "copy" : "default";
      return;
    }
    if (!(o != null && o.tool) && l && (i != null && i.at(l))) {
      n.hover.target = 0, r.cursor = "pointer";
      return;
    }
    if (o != null && o.tool) {
      r.cursor = n.desk.follows ? "none" : l ? o.tool === "eraser" ? "cell" : "crosshair" : "default";
      return;
    }
    !l || !this.text.onText(l.page, l.x, l.y) || (n.hover.target = 0, r.cursor = a != null && a.at(l.page, s, l.x, l.y) ? "pointer" : "text");
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, mo(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = hc(a.start, n.from.start) ? a.start : n.from.start, i = hc(n.from.end, a.end) ? a.end : n.from.end;
    mo(s, i);
  }
  /** 按在选区的把手上：另一头不动。 */
  gripAt(t, n) {
    var i, c;
    const r = (i = globalThis.getSelection) == null ? void 0 : i.call(globalThis);
    if (!(r != null && r.rangeCount) || r.isCollapsed) return null;
    const o = r.getRangeAt(0);
    if (o.startContainer.nodeType !== 3 || o.endContainer.nodeType !== 3) return null;
    const a = { node: o.startContainer, offset: o.startOffset }, s = { node: o.endContainer, offset: o.endOffset };
    for (const [l, u] of [[s, a], [a, s]]) {
      const d = (c = l.node.parentElement) == null ? void 0 : c.closest(".reader-book-flat-page"), f = d && this.text.pageOfSlot(d);
      if (!f) return null;
      const m = l.node.parentElement.getBoundingClientRect(), v = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(l.node, l.offset), y.collapse(!0);
      const p = y.getBoundingClientRect().left || m.right, S = this.stage.pointOf(f.page, (p - v.left) / f.width, ((l === a ? m.top : m.bottom) - v.top) / f.height);
      if (S && Math.hypot(S[0] - t, S[1] - n) < Gx) return { page: f.page, from: { start: u, end: u } };
    }
    return null;
  }
  async mark(t) {
    let n = await t.mark();
    n.length && this.tools().history.push({
      undo: async () => {
        await Promise.all(n.map((r) => {
          var o;
          return (o = this.tools().marker) == null ? void 0 : o.remove(r);
        }));
      },
      redo: async () => {
        n = (await Promise.all(n.map((r) => {
          var o;
          return (o = this.tools().marker) == null ? void 0 : o.restore(r);
        }))).flatMap((r) => r ?? []);
      }
    });
  }
  finishStroke(t) {
    const { live: n } = this;
    this.live = null;
    const { ink: r, history: o } = this.tools();
    if (!n || !t || !r) return;
    const a = { ...n.stroke, page: n.page }, s = r.add(a);
    o.push({ undo: () => {
      var i;
      return (i = this.tools().ink) == null ? void 0 : i.erase([s]);
    }, redo: () => {
      var i;
      return (i = this.tools().ink) == null ? void 0 : i.restore([{ ...a, id: s }]);
    } });
  }
  erase(t) {
    var c;
    const { ink: n, marker: r, pane: o } = this.tools();
    if (((c = this.doing) == null ? void 0 : c.kind) !== "erase" || !n) return;
    const a = this.text.slotOf(t.page), s = ru(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
    if (s.length) {
      const l = new Set(this.doing.strokes.map(({ id: u }) => u));
      this.doing.strokes.push(...n.strokes.filter(({ id: u }) => s.includes(u) && !l.has(u))), n.erase(s);
    }
    const i = r == null ? void 0 : r.at(t.page, o, t.x, t.y);
    i && (r != null && r.erasable(i)) && !this.doing.highlights.some(({ id: l }) => l === i.id) && (this.doing.highlights.push(i), r.remove(i));
  }
  finishErase({ strokes: t, highlights: n }) {
    if (!t.length && !n.length) return;
    let r = n;
    this.tools().history.push({
      undo: async () => {
        var o;
        (o = this.tools().ink) == null || o.restore(t), r = (await Promise.all(r.map((a) => {
          var s;
          return (s = this.tools().marker) == null ? void 0 : s.restore(a);
        }))).flatMap((a) => a ?? []);
      },
      redo: async () => {
        var o;
        (o = this.tools().ink) == null || o.erase(t.map(({ id: a }) => a)), await Promise.all(r.map((a) => {
          var s;
          return (s = this.tools().marker) == null ? void 0 : s.remove(a);
        }));
      }
    });
  }
}
const pc = (e) => Math.min(1, Math.max(0, e));
function mo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Zt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const Zx = 206, sn = 10, cd = 60;
function Qx({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  D(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === At ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(tM, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h(eM, { ...f, sheet: Xa(u), children: /* @__PURE__ */ h(Io, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function ld(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? od(t.point, n, o) : ad(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const Mr = (e, t, n) => Math.max(t, Math.min(e, n));
function eM({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = P(null);
  return Re(() => {
    const s = () => {
      const l = a.current, u = ld(e.current, t, Ue.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Mr(m, sn, d.clientWidth - l.offsetWidth - sn)}px`, l.style.top = `${Mr(u.y, sn, d.clientHeight - l.offsetHeight - cd)}px`;
    };
    s();
    const i = new ResizeObserver(s);
    a.current && i.observe(a.current);
    const c = n(s);
    return () => {
      i.disconnect(), c();
    };
  }, [e, t, n, r]), /* @__PURE__ */ h("div", { ref: a, className: "reader-book-note", children: o });
}
function tM({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = P(null), l = P(null), [u, d] = A((r == null ? void 0 : r.body) ?? ""), f = P(!1), m = P(!1), v = P(r);
  v.current = r;
  const y = P({ text: u, state: i, shown: s });
  y.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: w, state: g } = y.current, k = w.trim();
    try {
      if (!r && k) {
        let { id: T } = await g.create(t, k);
        a.push({ undo: () => g.drop(T), redo: async () => {
          ({ id: T } = await g.create(t, k));
        } });
      } else r && !k ? await g.remove(r.id) : r && k !== r.body && await g.updateBody(r.id, k);
      m.current || g.close();
    } catch {
      f.current = !1;
    }
  }, S = P(p);
  S.current = p;
  const b = P(!1);
  return D(() => {
    s ? b.current = !0 : b.current && S.current();
  }, [s]), D(() => (m.current = !1, () => {
    var w;
    m.current = !0, y.current.text.trim() !== (((w = v.current) == null ? void 0 : w.body) ?? "") && S.current();
  }), []), Re(() => {
    const w = l.current;
    w && (w.style.height = "0", w.style.height = `${w.scrollHeight}px`);
  }, [u]), Re(() => {
    const w = rd(nd((r == null ? void 0 : r.body) ?? ""), sd).length;
    let g = !0;
    const k = () => {
      var $, F, O;
      const R = c.current, N = R == null ? void 0 : R.parentElement, I = ld(e.current, t, w, !0);
      if (!R || !N || (R.style.visibility = I ? "" : "hidden", !I)) return;
      const x = Math.max(I.w, Zx);
      if (R.style.width = `${x}px`, R.style.fontSize = `${x / Ue.wide * Ue.font}px`, R.style.left = `${Mr(I.x + (I.w - x) / 2, sn, N.clientWidth - x - sn)}px`, R.style.top = `${Mr(I.y, sn, N.clientHeight - R.offsetHeight - cd)}px`, !g) return;
      g = !1, R.style.setProperty("--from", `${I.w / x}`), ($ = l.current) == null || $.focus({ preventScroll: !0 });
      const M = ((F = l.current) == null ? void 0 : F.value.length) ?? 0;
      (O = l.current) == null || O.setSelectionRange(M, M);
    };
    k();
    const T = new ResizeObserver(k);
    c.current && T.observe(c.current);
    const E = n(k);
    return () => {
      T.disconnect(), E();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: td },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (w) => w.stopPropagation(),
      onMouseDown: (w) => {
        w.target === w.currentTarget && w.preventDefault();
      },
      onContextMenu: (w) => w.stopPropagation(),
      onWheel: (w) => w.stopPropagation(),
      children: [
        /* @__PURE__ */ h(
          jn,
          {
            ref: l,
            rows: Ue.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (w) => d(w.target.value),
            onBlur: (w) => {
              var g;
              (g = c.current) != null && g.contains(w.relatedTarget) || p();
            },
            onKeyDown: (w) => {
              w.key !== "Escape" && !(w.key === "Enter" && (w.metaKey || w.ctrlKey)) || (w.preventDefault(), w.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (w) => w.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Nr, { ...oa, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const ud = "retainpdf.reader.notes-up.v1", nM = 260;
function rM() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(ud)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function oM(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(ud, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function aM(e) {
  var p, S;
  const t = P(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = P(null), [s] = A(rM), i = P(/* @__PURE__ */ new Map()), c = _((b, w) => {
    if ((s.get(b) ?? 0) === w) return;
    cancelAnimationFrame(i.current.get(b) ?? 0);
    const g = s.get(b) ?? 0, k = performance.now(), T = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : nM, E = () => {
      const R = T ? Math.min(1, (performance.now() - k) / T) : 1, N = g + (w - g) * R * R * (3 - 2 * R);
      N > 0 ? s.set(b, N) : s.delete(b), R < 1 ? i.current.set(b, requestAnimationFrame(E)) : (i.current.delete(b), oM([...s.keys()])), t.current.refresh();
    };
    E();
  }, [s]);
  D(() => () => {
    for (const b of i.current.values()) cancelAnimationFrame(b);
  }, []);
  const l = (p = e.notes) == null ? void 0 : p.pointed;
  D(() => {
    l && c(l.id, 0);
  }, [l, c]);
  const u = (n == null ? void 0 : n.tool) ?? null, d = n == null ? void 0 : n.setTool;
  D(() => {
    r && (d == null || d(null));
  }, [r, d]), D(() => {
    u && o(!1);
  }, [u, o]), D(() => {
    if (!r) return;
    const b = (w) => {
      w.key !== "Escape" || $n(w.target) || (w.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", b, !0), () => window.removeEventListener("keydown", b, !0);
  }, [r, o]);
  const f = !!((S = e.notes) != null && S.state.open && !e.notes.state.open.editing);
  D(() => {
    var w;
    if (!f) return;
    if (r) {
      (w = t.current.notes) == null || w.state.close();
      return;
    }
    const b = (g) => {
      var k;
      g.key !== "Escape" || g.defaultPrevented || $n(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (k = t.current.notes) == null || k.state.close());
    };
    return window.addEventListener("keydown", b, !0), () => window.removeEventListener("keydown", b, !0);
  }, [f, r]);
  const m = _((b, w = () => !1) => {
    var R;
    const { notes: g, stage: k } = t.current, T = (R = k.current) == null ? void 0 : R.aspectOf(b);
    if (!g || !T) return [];
    const { open: E } = g.state;
    return Bx({
      notes: g.state.notes,
      page: b,
      aspect: T,
      right: k.current.onRightHand(b),
      measure: sd,
      hidden: E != null && E.editing ? E.id : null,
      moved: a.current,
      up: (N) => s.get(N) ?? 0,
      pointed: g.pointed && w(g.pointed.serial) ? g.pointed : null
    });
  }, [s]), v = q(() => ({
    at: (b) => zx(m(b.page), b.x, b.y),
    leave: () => {
      var w, g, k;
      const b = (w = t.current.notes) == null ? void 0 : w.state;
      return b != null && b.open ? (b.open.editing ? (k = (g = document.activeElement) == null ? void 0 : g.blur) == null || k.call(g) : b.close(), !0) : !1;
    },
    open: (b) => {
      var k;
      const w = (k = t.current.notes) == null ? void 0 : k.state, g = w == null ? void 0 : w.notes.find((T) => T.id === b);
      g && w.setOpen({ id: b, editing: Xa(g) && !Dx(g.body) });
    },
    flip: (b) => c(b, s.get(b) ? 0 : 1),
    stick: (b) => {
      const { notes: w, pane: g, setSheet: k } = t.current;
      k(!1), w == null || w.state.startDraft(Ux(b, g, w.versionId));
    },
    drag: (b) => {
      a.current = b, t.current.refresh();
    },
    drop: () => {
      var N, I;
      const b = a.current, { notes: w, history: g } = t.current, k = b && ((N = w == null ? void 0 : w.state.notes.find((x) => x.id === b.id)) == null ? void 0 : N.anchor), T = b && ((I = m(b.page).find((x) => x.id === b.id)) == null ? void 0 : I.box);
      if (a.current = null, !b || !k || !T) {
        t.current.refresh();
        return;
      }
      const E = { ...k, page: b.page, itemId: null, point: { x: T.x + T.w / 2, y: T.y } }, R = (x) => {
        var M;
        return (M = t.current.notes) == null ? void 0 : M.state.move(b.id, x);
      };
      R(E), g.push({ undo: () => R(k), redo: () => R(E) });
    }
  }), [m, c, s]), y = _(() => t.current.notes ? { ...v, sheet: t.current.sheet } : null, [v]);
  return { on: m, forHand: y };
}
const gc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), yc = 1600;
function po(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function sM(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function iM({ book: e }) {
  var xe, j;
  const t = ((xe = Xn()) == null ? void 0 : xe.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: v, page: y, pageTo: p, paper: S, title: b, shut: w, onShut: g } = e, { bookmarks: k } = Gn(e.scope), T = P(null), E = P(null), R = P(null), N = P(null), I = ed(), x = P({ tools: I, history: a, pane: r });
  x.current = { tools: I, history: a, pane: r };
  const M = P(/* @__PURE__ */ new Set()), $ = _((H) => (M.current.add(H), () => {
    M.current.delete(H);
  }), []), F = P({ serial: 0, over: 0 }), O = P(null), B = P(null), V = P(e.page);
  V.current = e.page;
  const K = P(S);
  K.current = S;
  const ne = P(b);
  ne.current = b;
  const [Z, re] = A("loading"), J = _((H) => (H !== F.current.serial && (F.current = { serial: H, over: performance.now() + yc }, setTimeout(() => me.current(), yc + 20)), performance.now() < F.current.over), []), me = P(() => {
  }), { on: we, forHand: le } = aM({ notes: I.notes, ink: I.ink, pane: r, history: a, sheet: i, setSheet: c, stage: B, refresh: () => me.current() }), ae = _(() => {
    var W;
    const H = B.current, C = O.current;
    if (!H || !C) return;
    const Y = N.current, ce = E.current, pe = ((W = globalThis.getSelection) == null ? void 0 : W.call(globalThis)) ?? null, ie = !!(ce && (pe != null && pe.rangeCount) && !pe.isCollapsed && ce.contains(pe.getRangeAt(0).startContainer)) ? Br(pe) : [], se = Y != null && Y.marking ? "mark" : "pick";
    H.setMarks((ee) => {
      var Me, De;
      const de = we(ee, J), he = x.current.tools.paint(ee, x.current.pane).map((Te) => Te.kind === "highlight" && Te.pointed && !J(Te.pointed) ? { ...Te, pointed: void 0 } : Te);
      ((Me = Y == null ? void 0 : Y.live) == null ? void 0 : Me.page) === ee && he.push({ kind: "stroke", id: `live-${Y.live.stroke.points.length}`, ...Y.live.stroke });
      const fe = (De = ie.find((Te) => Te.page === ee)) == null ? void 0 : De.rects;
      if (!he.length && !fe && !de.length) return null;
      const ke = !!(Y != null && Y.touch && !Y.marking && ie.length === 1), Ne = JSON.stringify([
        he.map((Te) => Te.kind === "highlight" ? [Te.id, Te.pointed ?? 0, Te.rects.length] : [Te.id, Te.color, Te.points.length]),
        (fe == null ? void 0 : fe.map((Te) => [Te.x, Te.y, Te.w, Te.h].map((Ke) => +Ke.toFixed(5)))) ?? null,
        se,
        ke,
        de
      ]);
      return { paints: he, notes: de, selection: fe ? { rects: fe, tone: se, ends: ke } : null, key: Ne };
    }, (ee) => Zl(`var(--${ee})`, C));
  }, [we, J]);
  me.current = ae, D(() => {
    const H = O.current;
    if (!H || !n || t < 1) return;
    let C = null, Y = !1;
    re("loading");
    const ce = gc(H.clientWidth), pe = new ResizeObserver(() => {
      Object.assign(ce, gc(H.clientWidth)), C == null || C.resize();
    }), Q = Ax(T.current.parentElement, H, () => C && {
      book: C.outline(),
      things: C.desk.spots().map(({ x: fe, y: ke, w: Ne, h: Me }) => ({ left: fe - Ne / 2, right: fe + Ne / 2, top: ke - Me / 2, bottom: ke + Me / 2 }))
    }), ie = () => C == null ? void 0 : C.setBackground(getComputedStyle(H).backgroundColor), se = new MutationObserver(ie);
    (async () => {
      const [{ BookStage: fe }, ke] = await Promise.all([import("./book-stage-DWxZlD6y.js"), sM(n, t)]);
      if (Y) return;
      C = B.current = new fe({
        canvas: H,
        pdf: n,
        numPages: t,
        aspect: ke,
        room: ce,
        onPage: m,
        onZoom: v,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Me;
          return (Me = T.current) == null ? void 0 : Me.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Me of M.current) Me();
          d(!!(C != null && C.desk.on)), C && f({ lit: C.desk.lit, lamp: C.desk.lamp, window: C.desk.window }), Q.check();
        },
        page: V.current,
        onShut: g,
        paper: K.current,
        title: ne.current,
        bookId: e.scope,
        background: getComputedStyle(H).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ne = R.current = new jx(E.current, x.current.pane, n);
      N.current = new Jx(C, Ne, () => ({
        notes: le(),
        ink: x.current.tools.ink,
        marker: x.current.tools.marker,
        history: x.current.history,
        pane: x.current.pane
      }), ae), o.current = {
        goToPage: (Me) => C == null ? void 0 : C.goToPage(Me),
        turn: (Me) => C == null ? void 0 : C.turn(Me),
        zoomBy: (Me) => C == null ? void 0 : C.zoomBy(Me),
        zoomReset: () => C == null ? void 0 : C.zoomReset(),
        toggleLamp: () => C == null ? void 0 : C.desk.toggleLamp(),
        setLight: (Me) => C == null ? void 0 : C.desk.setLight(Me),
        toggleShut: () => (C == null ? void 0 : C.phase) === "shut" || (C == null ? void 0 : C.phase) === "closing" ? C.unshut() : C == null ? void 0 : C.shut()
      }, C.reportAgain(), ae(), pe.observe(H), se.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), re("ready");
    })().catch((fe) => {
      Y || (console.warn("[reader] 书本没打开：", fe), re("failed"));
    });
    const W = (fe) => {
      fe.preventDefault();
      const { deltaX: ke, deltaY: Ne, deltaMode: Me, ctrlKey: De, metaKey: Te } = fe;
      C == null || C.wheel({ ...po(fe, H), deltaX: ke, deltaY: Ne, deltaMode: Me, ctrlKey: De, metaKey: Te });
    }, ee = (fe) => {
      var Ne;
      if (fe.defaultPrevented || fe.metaKey || fe.ctrlKey || fe.altKey || fe.shiftKey || fe.key !== "ArrowLeft" && fe.key !== "ArrowRight") return;
      const ke = fe.target;
      (Ne = ke == null ? void 0 : ke.closest) != null && Ne.call(ke, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || $n(ke) || (fe.preventDefault(), C == null || C.turn(fe.key === "ArrowRight" ? 1 : -1));
    }, de = T.current;
    de == null || de.addEventListener("wheel", W, { passive: !1 });
    const he = de ? Tl(de, () => {
      if (!(C != null && C.zoomed) || C.pointers.size) return null;
      const fe = C.takeHold();
      return { move: (ke, Ne) => C == null ? void 0 : C.carry(fe, ke, Ne), cursor: C.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", ee), () => {
      var fe, ke;
      Y = !0, pe.disconnect(), se.disconnect(), Q.stop(), de == null || de.removeEventListener("wheel", W), he == null || he(), window.removeEventListener("keydown", ee), o.current = null, g(!1), (fe = N.current) == null || fe.drop(), N.current = null, (ke = R.current) == null || ke.clear(), R.current = null, B.current = null, C == null || C.dispose();
    };
  }, [n, t, o, d, f, m, g, v, ae, le, e.scope]), D(() => {
    var H;
    Z === "ready" && ((H = B.current) == null || H.setPaper(S));
  }, [Z, S]), D(() => {
    var H;
    Z === "ready" && ((H = B.current) == null || H.setTitle(b));
  }, [Z, b]);
  const te = (j = I.ink) == null ? void 0 : j.setTool;
  D(() => {
    var H, C, Y;
    w && ((H = N.current) == null || H.drop(), te == null || te(null), c(!1), R.current && ((Y = (C = globalThis.getSelection) == null ? void 0 : C.call(globalThis)) == null || Y.removeAllRanges()));
  }, [w, te, c]), D(() => {
    var H;
    Z === "ready" && ((H = R.current) == null || H.show(y === p ? [y] : [y, p]).catch(() => {
    }));
  }, [Z, y, p, n]), D(ae, [ae, I, Z]), D(() => {
    let H = 0;
    const C = () => {
      cancelAnimationFrame(H), H = requestAnimationFrame(ae);
    };
    return document.addEventListener("selectionchange", C), () => {
      cancelAnimationFrame(H), document.removeEventListener("selectionchange", C);
    };
  }, [ae]), D(() => {
    const H = T.current;
    if (H)
      return pv(H, {
        flatten: (C, Y) => {
          var W, ee;
          const ce = O.current, pe = ce == null ? void 0 : ce.getBoundingClientRect(), Q = pe && ((W = B.current) == null ? void 0 : W.spotAt(C - pe.left, Y - pe.top)), ie = Q && ((ee = R.current) == null ? void 0 : ee.slotOf(Q.page));
          if (!ie) return null;
          const se = ie.slot.getBoundingClientRect();
          return { target: ie.slot, clientX: se.left + Q.x * se.width, clientY: se.top + Q.y * se.height };
        },
        project: (C) => {
          var W, ee, de;
          const Y = [...((W = E.current) == null ? void 0 : W.children) ?? []].find((he) => {
            const fe = he.getBoundingClientRect();
            return C.left < fe.right && C.right > fe.left;
          }), ce = Y && mn(Y), pe = (ee = O.current) == null ? void 0 : ee.getBoundingClientRect();
          if (!ce || !pe) return null;
          const Q = [];
          for (const he of [C.left, C.right])
            for (const fe of [C.top, C.bottom]) {
              const ke = (de = B.current) == null ? void 0 : de.pointOf(ce.page, (he - ce.left) / ce.width, (fe - ce.top) / ce.height);
              if (!ke) return null;
              Q.push(ke);
            }
          const ie = Q.map((he) => he[0] + pe.left), se = Q.map((he) => he[1] + pe.top);
          return { left: Math.min(...ie), right: Math.max(...ie), top: Math.min(...se), bottom: Math.max(...se) };
        }
      });
  }, []), D(() => {
    const H = O.current, C = (Y) => {
      var ce;
      (ce = N.current) != null && ce.dragged && Y.stopPropagation();
    };
    return H == null || H.addEventListener("click", C), () => H == null ? void 0 : H.removeEventListener("click", C);
  }, [n]);
  const ue = (H) => (C) => {
    var de;
    const Y = N.current;
    if (!Y || C.button > 0) return;
    if (H === "down" && C.currentTarget.setPointerCapture(C.pointerId), C.pointerType === "touch") {
      const { clientX: he, clientY: fe } = po(C, C.currentTarget);
      (de = B.current) == null || de.desk.point(H === "up" ? null : [he, fe]);
    }
    const { pointerId: ce, pointerType: pe, buttons: Q, width: ie, height: se, timeStamp: W, type: ee } = C;
    Y[H]({ pointerId: ce, pointerType: pe, buttons: Q, width: ie, height: se, timeStamp: W, type: ee, ...po(C, C.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { ref: T, className: "reader-book", "data-reader-book": Z, onPointerMoveCapture: (H) => {
    var Y, ce;
    const C = H.pointerType === "touch" ? null : (Y = O.current) == null ? void 0 : Y.getBoundingClientRect();
    C && ((ce = B.current) == null || ce.desk.point([H.clientX - C.left, H.clientY - C.top]));
  }, onPointerLeave: () => {
    var H, C;
    !((H = I.ink) != null && H.tool) && !i && ((C = B.current) == null || C.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: O,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": w ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ue("down"),
        onMouseDown: (H) => {
          var C;
          (C = N.current) != null && C.dragged && H.preventDefault();
        },
        onPointerMove: ue("move"),
        onPointerUp: ue("up"),
        onPointerCancel: ue("up"),
        onPointerLeave: () => {
          var H;
          return (H = N.current) == null ? void 0 : H.leave();
        }
      },
      yr(n)
    ),
    Z === "ready" ? /* @__PURE__ */ h($x, { stage: B, bookmarks: k, onFrame: $ }, `flags-${yr(n)}`) : null,
    Z === "ready" ? /* @__PURE__ */ h(Lx, { stage: B, ink: I.ink, lit: s, lamp: u, onLamp: l, pad: !!I.notes, sheet: i, onSheet: c, onFrame: $ }, `desk-${yr(n)}`) : null,
    Z === "ready" ? /* @__PURE__ */ h(Cx, { stage: B, onFrame: $ }, `edge-${yr(n)}`) : null,
    Z === "ready" && I.notes ? /* @__PURE__ */ h(Qx, { stage: B, notes: I.notes, history: a, pages: [y, p], onFrame: $ }) : null,
    /* @__PURE__ */ h("div", { ref: E, className: "reader-book-flat" }),
    Z === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: Z === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const go = /* @__PURE__ */ new WeakMap();
let cM = 1;
function yr(e) {
  return e ? (go.has(e) || go.set(e, cM++), go.get(e)) : 0;
}
function lM(e, t = "", n = "") {
  const [r, o] = A({ documentId: "", title: "" });
  D(() => {
    var i, c;
    if (!e || !t) return;
    let s = !1;
    return Promise.resolve((c = (i = Ge()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      s || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]);
  const a = r.documentId === t ? r.title : "";
  return (Bc(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function uM(e, t) {
  const n = P([]), r = P([]), o = P(Promise.resolve()), [, a] = A(0), s = _(() => a((m) => m + 1), []);
  D(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = _((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = _((m, v, y) => {
    const p = m.current.pop();
    p && (v.current.push(p), o.current = o.current.then(() => p[y]()).catch(() => {
    }), s());
  }, [s]), l = _(() => c(n, r, "undo"), [c]), u = _(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const m = (v) => {
      !(v.metaKey || v.ctrlKey) || v.altKey || v.key.toLowerCase() !== "z" || v.target instanceof Element && v.target.closest("input, textarea, select, [contenteditable='true']") || $n(v.target) || !(v.shiftKey ? r : n).current.length || (v.preventDefault(), v.stopImmediatePropagation(), v.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return q(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const dM = 350, fM = 300, hM = 1200;
function mM({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = A(() => {
    var C;
    return ((C = je(n)) == null ? void 0 : C.book) === !0;
  });
  D(() => {
    var C;
    return d(((C = je(n)) == null ? void 0 : C.book) === !0);
  }, [n]);
  const f = u && r, m = lM(f, e, t), [v, y] = A(() => {
    var C;
    return ((C = je(n)) == null ? void 0 : C.bookPaper) ?? ks;
  });
  D(() => {
    var C;
    return y(((C = je(n)) == null ? void 0 : C.bookPaper) ?? ks);
  }, [n]);
  const p = _((C) => {
    Ft(n, { bookPaper: C }), y(C);
  }, [n]), [S, b] = A(i), w = P(S);
  w.current = S;
  const [g, k] = A(i), [T, E] = A(1), [R, N] = A(!1), [I, x] = A(!1), [M, $] = A("desk"), [F, O] = A("day"), [B, V] = A(!1);
  D(() => V(!1), [f, o, n]);
  const [K, ne] = A(!1), Z = _(() => {
    var C;
    return (C = l.current) == null ? void 0 : C.toggleShut();
  }, [l]), re = _(() => {
    var C;
    return (C = l.current) == null ? void 0 : C.toggleLamp();
  }, [l]), J = _((C) => {
    var Y;
    return (Y = l.current) == null ? void 0 : Y.setLight(C);
  }, [l]), me = _((C) => {
    x(C.lit), $(C.lamp), O(C.window);
  }, []), we = uM(f, `${n}:${o}`), le = P({ page: i, goToPage: c, syncedAt: -1 / 0 });
  le.current.page = i, le.current.goToPage = c;
  const ae = P(void 0), te = _((C) => {
    C ? (b(le.current.page), E(1)) : ae.current && (clearTimeout(ae.current), ae.current = void 0, b((Y) => (queueMicrotask(() => le.current.goToPage(Y)), Y))), Ft(n, { book: C }), d(C);
  }, [n]), ue = _(() => te(!u), [te, u]), ge = _((C, Y) => {
    b(C), k(Y);
    const ce = Sn(C, "cover") === Sn(w.current, "cover");
    w.current = C, !ce && (clearTimeout(ae.current), ae.current = setTimeout(() => {
      ae.current = void 0, Sn(C, "cover") !== Sn(le.current.page, "cover") && (le.current.syncedAt = performance.now(), le.current.goToPage(C));
    }, dM));
  }, []);
  D(() => () => clearTimeout(ae.current), []), D(() => {
    if (!f) return;
    l.current || b(i);
    const C = setTimeout(() => {
      var Y;
      ae.current || performance.now() - le.current.syncedAt < hM || (Y = l.current) == null || Y.goToPage(i);
    }, fM);
    return () => clearTimeout(C);
  }, [i, f, l]);
  const xe = a[o], [j, H] = A(null);
  return D(() => {
    if (H(null), !f || xe || o !== "translated") return;
    let C = !1;
    return s().then((Y) => {
      C || H(Y);
    }), () => {
      C = !0;
    };
  }, [f, xe, o, s]), q(
    () => ({ on: f, title: m, pane: o, pdf: xe ?? j, page: S, pageTo: Math.max(S, g), zoom: T, desk: R, lit: I, sheet: B, setSheet: V, shut: K, onShut: ne, toggleShut: Z, scope: n, paper: v, setPaper: p, history: we, handle: l, setOn: te, toggle: ue, toggleLamp: re, onPage: ge, onZoom: E, onDesk: N, lamp: M, window: F, setLight: J, onLight: me }),
    [f, m, o, xe, j, S, g, T, R, I, B, K, Z, n, v, p, we, l, te, ue, re, ge, M, F, J, me]
  );
}
const pM = ["ask"], gM = ["ink"], yM = { crop: "截图：书本里还不能用" };
function bM() {
  const e = sp(), { boot: t, panes: n, session: r } = e, o = hx({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = yx(o), i = P(null), c = _((Se, Fe, Mt = "跳转") => {
    var rs;
    a(Mt), (rs = i.current) == null || rs.goToPage(Se), e.goToPage(Se, Fe);
  }, [a, e.goToPage]), l = _((Se, Fe, Mt = "跳转") => {
    a(Mt), e.jumpToAnchor({ block_id: Se }, Fe);
  }, [a, e.jumpToAnchor]), u = _((Se) => c(Se, void 0, "目录"), [c]), d = _((Se) => l(Se, void 0, "目录"), [l]), f = _((Se) => c(Se, void 0, "页码"), [c]), m = HT(e.viewStateKey), v = m.panel, y = m.setPanel, p = v !== null, S = jE(), { reserveRight: b } = S, w = p || b > 0, g = v ? Yk(v) : 0, k = p ? g : b, T = sx(e, a), { finder: E, findTerm: R } = T, N = !!E && T.pinned, [I, x] = A(!1), M = I && T.pinned, [$, F] = A(!1), O = _(() => {
    I ? x(!1) : F((Se) => !Se);
  }, [I]), B = _((Se) => {
    x(Se), F(!1);
  }, []), V = _(() => {
    y(null);
  }, []);
  qE(b, v, V);
  const { liveTranslationVisible: K, setLiveTranslationVisible: ne, paneComposition: Z, liveToggles: re, sourceViewOnly: J, visiblePdfMode: me } = kE(
    e,
    p,
    wE(e.shell.shellWidth, w || N || M)
  );
  kx(e, J);
  const we = v || (e.mode === "compare" ? "compare" : "reading"), { docDark: le, toggleDocDark: ae } = lE(), { latestLivePage: te, jumpToLatestLivePage: ue, offerCompletion: ge, setCompletionDismissedKey: xe, sourcePaneAction: j } = SE(e, {
    liveTranslationVisible: K,
    setLiveTranslationVisible: ne,
    liveToggles: re,
    sourceViewOnly: J,
    visiblePdfMode: me
  }), H = _((Se) => {
    const Fe = vE(Se, e.liveTranslationAvailable);
    Fe !== null && ne(Fe), e.setModeKeepingPage(Se);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), C = _((Se) => {
    y(Se);
  }, []), [Y] = A(WT), ce = _((Se) => e.jumpToAnchor({ block_id: Se }), [e.jumpToAnchor]), pe = _((Se) => l(Se, void 0, "待改"), [l]), Q = rE(e.sourceOnly ? "" : r.jobId, e.currentPage, pe), [ie, se] = A(null), W = l, { bookmarks: ee, onPdfOutline: de, onPdfDocument: he, zoomItem: fe, setZoomItem: ke, zoomBlock: Ne, closeZoom: Me, zoomDocuments: De } = Tx(e), { blockEdit: Te, editBlock: Ke, revisedBlocks: rt } = JE(e, me, Y), [gt, ct] = A(null), Xe = _(() => ct(null), []), ot = lv({ documentId: r.documentId, jobId: r.jobId }), [Ye, at] = A(!1), ze = Ye ? null : r.translatedLayout, yt = e.sessionFiles.translatedUrl, X = P(null), z = _(() => {
    var Se;
    if (!yt) return Promise.resolve(null);
    if (((Se = X.current) == null ? void 0 : Se.url) !== yt) {
      const Fe = Fc(yt).catch((Mt) => (console.warn("[reader] 译文 PDF 没读到：", Mt), X.current = null, null));
      X.current = { url: yt, promise: Fe };
    }
    return X.current.promise;
  }, [yt]), U = mM({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: me !== "compare" && e.showHud,
    pane: me === "translated" ? "translated" : "source",
    documents: De,
    loadTranslatedPdf: z,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), oe = _(() => {
    U.on && U.setOn(!1), (!U.on || e.spread === "off") && e.toggleSpread();
  }, [U, e.spread, e.toggleSpread]);
  fp({
    toggleDocDark: U.on ? void 0 : ae,
    mode: me,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: U.on ? i : void 0,
    currentPage: U.on ? U.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: U.on ? "cover" : e.layoutSpread,
    toggleSpread: oe,
    enabled: e.showHud
  });
  const ye = q(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ye,
      setUsePdf: at,
      layout: ze,
      loadPdf: z
    }),
    [r.translatedLayout, Ye, ze, z]
  ), {
    readerApi: Pe,
    contributionStore: be,
    contributions: _e,
    pageLayers: Be,
    compareVersion: Ya,
    textMarks: Ga,
    menuSections: Ja,
    pointerTakenId: Za
  } = WE(e, S, {
    translationVersions: ot,
    bookmarks: ee,
    regionHover: Y,
    assistantPanel: v,
    closeAssistant: V,
    openAssistant: C,
    visiblePdfMode: me,
    changeWorkspace: H,
    jumpToBlockIn: W,
    zoomDocuments: De,
    editBlock: Te.available && !Te.blockedReason ? Ke : null,
    translatedPane: ye,
    panelHost: ie,
    goToPage: c
  }), Qa = !!Za, [dd, fd] = A([]), hd = q(() => ({
    bindShell: e.shell.bindShell,
    shellEl: e.shell.shellEl,
    shellWidth: e.shell.shellWidth,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    spread: e.layoutSpread,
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
    regionHover: Y,
    jumpToBlock: ce,
    revisedBlocks: rt,
    onPdfOutline: de,
    onPdfDocument: he,
    zoomBlock: Ne,
    textMarks: Ga,
    pageLayers: Be,
    editBlock: Te.available ? Ke : void 0,
    blockEdit: Te,
    editShowsSource: me !== "compare",
    findTerm: E === "search" ? R : "",
    compareVersion: Ya,
    translatedLayout: ze,
    pointerTaken: Qa,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: J,
    download: e.download,
    goToPage: f,
    assistant: { select: C, close: V },
    docDark: le,
    toggleDocDark: ae
  }), [
    e.shell,
    e.userZoom,
    e.onZoomChange,
    e.layoutSpread,
    e.rowHeights,
    e.panes,
    e.sessionFiles,
    r.regions,
    r.readerMetadata,
    e.activeRegion,
    Y,
    ce,
    rt,
    de,
    he,
    Ne,
    Ga,
    Be,
    Te,
    Ke,
    me,
    E,
    R,
    Ya,
    ze,
    Qa,
    e.sourceOnly,
    J,
    e.download,
    f,
    C,
    V,
    le,
    ae
  ]), md = q(() => ({
    currentPage: U.on ? U.page : e.currentPage,
    numPages: n.hudNumPages
  }), [U.on, U.page, e.currentPage, n.hudNumPages]), pd = [
    qc,
    `is-workspace-${we}`,
    p ? "is-assistant-open" : "",
    E ? "is-finder-open" : "",
    N ? "is-sidebar-pinned" : "",
    M ? "is-toc-docked" : "",
    Z.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), es = {
    mode: me,
    documentReady: !!r.jobId,
    sourceViewOnly: J,
    onModeChange: H,
    compareExtra: /* @__PURE__ */ h(Nt, { place: "compare" }),
    liveTranslation: re.topBarPill ? {
      visible: K,
      state: e.liveTranslation,
      onToggle: () => ne((Se) => !Se),
      latestPage: K ? te : null,
      currentPage: e.currentPage,
      onJumpToLatest: ue
    } : null,
    completion: ge ? {
      onOpenCompare: () => {
        xe(e.viewStateKey), H("compare");
      }
    } : null,
    start: /* @__PURE__ */ h(wp, { onBeforeClose: r.prepareClose })
  }, ts = { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: me !== "compare", onToggle: oe }, ns = {
    on: U.on,
    available: me !== "compare",
    zoom: U.zoom,
    pageTo: U.pageTo,
    shut: U.shut,
    tray: /* @__PURE__ */ h(Rx, { history: U.history, desk: U.desk, lit: U.lit, onLamp: U.toggleLamp, sheet: U.sheet, onSheet: U.setSheet, light: { lamp: U.lamp, window: U.window }, onLight: U.setLight, paper: U.paper, onPaper: U.setPaper, shut: U.shut, onShut: U.toggleShut }),
    onTurn: (Se) => {
      var Fe;
      return (Fe = i.current) == null ? void 0 : Fe.turn(Se);
    },
    onToggle: U.toggle,
    onZoom: (Se) => {
      var Fe;
      return (Fe = i.current) == null ? void 0 : Fe.zoomBy(Se);
    },
    onZoomReset: () => {
      var Se;
      return (Se = i.current) == null ? void 0 : Se.zoomReset();
    }
  };
  return /* @__PURE__ */ h(Zy, { api: Pe, store: be, children: /* @__PURE__ */ h(ty, { value: hd, hud: md, children: /* @__PURE__ */ L(
    "div",
    {
      className: pd,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": we,
      "data-pointer-taken": Za || void 0,
      onContextMenu: (Se) => {
        const Fe = aE(Se);
        if (!Fe) return;
        const Mt = [
          ...xv(),
          ...Vs(_e, { ...Ma(Se), page: Fe.page })
        ];
        !Mt.length && !Ja.length || (Se.preventDefault(), fd(Mt), ct(Fe));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          M ? /* @__PURE__ */ h(Gi, { bookmarks: ee, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: B }) : null,
          /* @__PURE__ */ h(pE, { state: T, bookmarkScope: e.viewStateKey, issues: Q, journal: o, outline: ee }),
          /* @__PURE__ */ L("div", { className: "reader-stage", children: [
            U.on ? /* @__PURE__ */ h(jy, { ...es }) : null,
            M ? null : /* @__PURE__ */ h(Gi, { bookmarks: ee, onJumpPage: u, onJumpBlock: d, pinned: I, onPinChange: B, called: $, onCalledChange: F, tucked: U.on }),
            U.on ? /* @__PURE__ */ h(JT, { active: v }) : null,
            /* @__PURE__ */ h(Av, { menuItemsAt: (Se) => Vs(_e, Se) }),
            /* @__PURE__ */ h(
              $y,
              {
                paneComposition: Z,
                markdownSplit: p,
                assistantSplit: w,
                fixedPanelWidth: g,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: j
              }
            ),
            U.on ? /* @__PURE__ */ h(iM, { book: U }) : null,
            /* @__PURE__ */ h(BS, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            U.on ? /* @__PURE__ */ h(
              iT,
              {
                mode: me,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(Hu, { open: E, onToggle: T.toggleSidebar, issueCount: Q.issues.length }),
                leftSlot: /* @__PURE__ */ h(tc, { edit: Te }),
                askSlot: /* @__PURE__ */ h(Nt, { place: "side", only: pM }),
                toolsSlot: /* @__PURE__ */ h(Nt, { place: "bottom", without: gM, off: yM }),
                spread: ts,
                book: ns
              }
            ) : /* @__PURE__ */ h(
              zT,
              {
                ...es,
                bookmarkScope: e.viewStateKey,
                spread: ts,
                book: ns,
                panel: v,
                finder: { open: E, onToggle: T.toggleSidebar, issueCount: Q.issues.length },
                toc: { open: I || $, onToggle: O, bookmarks: ee },
                notice: /* @__PURE__ */ h(tc, { edit: Te })
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !w,
              "data-dock": k ? "extension" : p ? "panel" : void 0,
              style: k ? { "--reader-dock-width": `${k}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(Jk, { active: v }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: se })
              ]
            }
          )
        ] }),
        p && !g ? /* @__PURE__ */ h(DS, {}) : null,
        /* @__PURE__ */ h(
          gE,
          {
            session: r,
            zoomDocuments: De,
            translatedLayout: ze,
            zoomItem: fe,
            setZoomItem: ke,
            closeZoom: Me,
            visiblePdfMode: me
          }
        ),
        /* @__PURE__ */ h(sE, { menu: gt, onClose: Xe, actions: dd, sections: Ja }),
        /* @__PURE__ */ h(Hb, { extensions: Ur }),
        /* @__PURE__ */ h(qT, {}),
        /* @__PURE__ */ h(bx, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function GM() {
  return /* @__PURE__ */ h(bM, {});
}
export {
  Jw as A,
  FM as B,
  OM as C,
  We as D,
  As as E,
  YM as F,
  XM as G,
  Ue as H,
  Bo as I,
  td as J,
  ka as N,
  HM as P,
  b0 as Q,
  GM as R,
  bM as a,
  iu as b,
  G0 as c,
  Na as d,
  WM as e,
  uu as f,
  vi as g,
  _b as h,
  Cr as i,
  Ab as j,
  Yn as k,
  BM as l,
  zM as m,
  UM as n,
  jM as o,
  VM as p,
  qM as q,
  A0 as r,
  KM as s,
  DM as t,
  Je as u,
  Mw as v,
  jl as w,
  ds as x,
  ob as y,
  sb as z
};
//# sourceMappingURL=ReaderApp-DjLGq3VL.js.map

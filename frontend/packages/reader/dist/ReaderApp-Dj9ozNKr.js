var ld = Object.defineProperty;
var ns = (e) => {
  throw TypeError(e);
};
var ud = (e, t, n) => t in e ? ld(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var lt = (e, t, n) => ud(e, typeof t != "symbol" ? t + "" : t, n), rs = (e, t, n) => t.has(e) || ns("Cannot " + n);
var pn = (e, t, n) => (rs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), os = (e, t, n) => t.has(e) ? ns("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), as = (e, t, n, r) => (rs(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as h, Fragment as Ee } from "react/jsx-runtime";
import { useState as A, useEffect as D, useMemo as q, useCallback as _, useRef as R, useLayoutEffect as Ne, memo as dn, createContext as qt, useContext as Et, Fragment as Rr, forwardRef as dd, useImperativeHandle as Go, useSyncExternalStore as Wt, Component as fd, Suspense as Un, lazy as fn, useId as Jo } from "react";
import { pdfjs as _n, Page as hd, Document as md } from "react-pdf";
import { requireAdapter as hn, getReaderAdapters as tt } from "./adapters.js";
import { resolveReaderDownloadName as pd, resolveReaderDownloadUrls as gd, READER_PROGRESS_COPY as bt, trimString as vr, READER_DOWNLOAD_ACTIONS as yd, disabledReason as bd } from "./runtime/state.js";
import { r as wd, b as vd } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as yo, isFinishedJobStatus as Ln } from "@retainpdf/domain/job";
import { n as mc, d as kd, f as jr, k as ss, b as Sd, c as Td, j as qe, p as nt, g as Ed, l as et, i as Pr, e as pc, r as xd } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Md } from "@retainpdf/api/documents";
import { isReaderTransportError as Rd, createReaderTransportError as Pd } from "./contracts.js";
import { Button as G, Textarea as jn, IconButton as $t, Input as Ir, SegmentedControl as qr } from "@retainpdf/ui";
import { BackIcon as gc, BAR_ICON as ve, EditIcon as yc, ITEM_ICON as Pe, EnlargeIcon as Id, DoneIcon as kr, CloseIcon as mt, CopyIcon as Zo, UpIcon as Nd, DownIcon as Ad, HistoryIcon as _d, LoadingIcon as Ld, SourceIcon as bc, CompareIcon as wc, TranslatedIcon as vc, LiveIcon as Cd, ArrowDownIcon as $d, FinishedIcon as Od, MoreIcon as Dd, StickyIcon as kc, AskIcon as Qo, DeleteIcon as Nr, AnnotateIcon as qn, AttachPageIcon as Fd, CropIcon as Bd, VersionsIcon as zd, HighlightIcon as Hd, HtmlPageIcon as Ud, UndoIcon as ea, InkIcon as is, MarkdownIcon as jd, QuizIcon as qd, PrevIcon as ta, NextIcon as Sc, ZoomOutIcon as Tc, ZoomInIcon as Ec, BoardIcon as xc, PlayIcon as Wd, SMALL_ICON as na, TraceIcon as Kd, HelpIcon as ra, DownloadIcon as Vd, BookmarkedIcon as Xd, BookmarkIcon as Yd, CaretIcon as Mc, CARET_ICON as bo, SpreadIcon as Gd, BookIcon as Jd, DocDarkOnIcon as Zd, DocDarkIcon as Qd, SearchIcon as oa, PinnedIcon as ef, PinIcon as tf, CaretRightIcon as nf, OutlineIcon as rf, PapersIcon as of, RedoIcon as af, LampIcon as sf, ClosedBookIcon as cf } from "@retainpdf/icons";
import { e as Rc, m as lf, a as Pc, c as uf } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Wn, flushSync as df } from "react-dom";
import { recordsOf as ff, buildMaterial as hf, createIndexedDbStore as mf } from "@retainpdf/quiz";
import { toast as wo, Toaster as pf } from "sonner";
const gf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, yf = "", bf = Object.freeze({
  progress: "retainpdf-reader-progress"
}), aa = (e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, yM = (...e) => {
  var n;
  return (((n = tt()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, bM = () => {
  var e, t;
  return ((t = (e = tt()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, wt = () => hn("defaultReaderDataPort"), cs = () => hn("defaultReaderPageConfigPort"), ls = {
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
}, Ic = {
  messageTargetOrigin: () => cs().messageTargetOrigin(),
  readerJobId: () => cs().readerJobId()
}, Nc = () => {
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
}, wf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, vf = () => {
  var e, t;
  return ((t = (e = tt()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, kf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Sf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? pd(...e);
}, Tf = (...e) => {
  var t, n;
  return ((n = (t = tt()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? gd(...e);
}, Ef = (...e) => hn("downloadProtectedResource")(...e), xf = (...e) => hn("failDownloadToast")(...e), wM = (e, t) => hn("resolveMarkdownAssetUrl")(e, t), us = "/api/v1", Ac = 2 * 1024 * 1024, Mf = [500, 2e3];
function _c(e, { onFailure: t, retryDelays: n = Mf } = {}) {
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
let ds = !1;
function Lc() {
  if (ds)
    return;
  const e = cn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (_n.GlobalWorkerOptions.workerSrc = e, ds = !0);
}
const Rf = 48 * 1024 * 1024;
function Pf(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const If = 2, Qe = /* @__PURE__ */ new Map();
function vo(e, t) {
  Qe.delete(e), Qe.set(e, t);
}
function fs(e) {
  if (Qe.size < If) return;
  const t = Qe.keys().next().value;
  t && Qe.delete(t);
}
async function Nf(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function sa(e, t = cn().fetchProtected, n = {}) {
  var u, d, f, m, v, g, p, k, y;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Qe.has(r)) {
    const b = Qe.get(r);
    return vo(r, b), b;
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
    const b = new Error(`读取 PDF 失败 (${s.status})`);
    b.status = s.status;
    const w = await Nf(s);
    throw w && (b.reason = w), b;
  }
  const i = Af(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return fs(), Qe.set(r, b), b;
  }
  (p = (g = n.signal) == null ? void 0 : g.addEventListener) == null || p.call(g, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (y = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || y.call(k, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Qe.has(r) ? vo(r, l) : (fs(), Qe.set(r, l)), l;
}
function Af(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Rf ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const _f = { file: null, loading: !1, error: "" }, Lf = { file: null, loading: !0, error: "" };
function Cf(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (D(() => {
    if (t || !n) return;
    const s = Qe.get(n);
    if (s) {
      vo(n, s);
      return;
    }
    const i = new AbortController();
    return sa(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return _f;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Qe.get(n);
  return a ? { file: a, loading: !1, error: "" } : Lf;
}
async function Cc(e, t) {
  Lc();
  const n = await sa(aa(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = cn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Ac,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await _n.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = _n.getDocument({ ...o, range: _c(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function $f() {
  const e = () => {
    var r;
    return wd(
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
function Of() {
  const e = $f(), t = q(() => kf(Ic), [e]), n = q(() => vf(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Df(e) {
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
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", v = n || f, [g, p] = A({
    jobId: "",
    documentId: ""
  }), k = g.jobId === v ? g.documentId : "", y = t || k, b = !!t && !v, [w, S] = A(null), E = (w == null ? void 0 : w.sessionIdentity) === r && w.documentId === y ? w : null, T = b || !!E, P = _((I) => {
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
    S({
      documentId: x,
      revision: M,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((I) => I && I.sessionIdentity !== r ? null : I);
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
        S({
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
    resolvedJobDocument: g,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: y,
    sourceOnly: b,
    committedDocumentSource: w,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: E,
    sourceViewOnly: T,
    refreshCommittedDocument: P,
    applyIdentityEvent: N
  };
}
function hs(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Ff(e) {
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
function ms(e, t) {
  return aa(yo(e, t));
}
function $c(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Bf(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !$c(a, t))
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
        type: bf.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ic.messageTargetOrigin()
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
function zf(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = A(null), [l, u] = A(null), [d, f] = A(""), [m, v] = A(0), g = d === n ? i : null, p = d === n ? l : null, k = hs(g), y = Ln(k), b = _(() => {
    v((N) => N + 1);
  }, []), w = _((N) => {
    c(N.jobPayload), u(N.manifestPayload), f(N.sessionIdentity);
  }, []), S = _((N) => {
    c(null), u(null), f(N);
  }, []), E = R(""), T = R(""), P = _(async () => {
    const N = o.current;
    if (!N || E.current === N) return;
    const I = Ge().loadJobPayload;
    if (typeof I != "function") return;
    const x = a.current.value;
    E.current = N;
    try {
      const M = await I(N);
      if (s.current || a.current.value !== x || o.current !== N || !M || typeof M != "object")
        return;
      const $ = hs(M);
      c(M), f(r.current), !Ln($) && T.current === N && (T.current = ""), $ === "succeeded" && T.current !== N && (T.current = N, v((F) => F + 1));
    } catch {
    } finally {
      E.current === N && (E.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || y || !g) return;
    const N = window.setInterval(() => {
      document.visibilityState !== "hidden" && P();
    }, 1e3);
    return () => window.clearInterval(N);
  }, [y, P, g, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: g,
    scopedManifestPayload: p,
    jobStatus: k,
    jobTerminal: y,
    jobRefreshRevision: m,
    refreshJobArtifacts: b,
    refreshJobStatus: P,
    publishPayload: w,
    clearPayload: S
  };
}
function So(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Hf(e, t) {
  e(t), So(t);
}
function Uf(e) {
  const [t, n] = A(e ? "source" : "compare"), r = _((a) => {
    e && a !== "source" || (n(a), So(a));
  }, [e]), o = _((a) => {
    Hf(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), So(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ps(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function jf(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ps(n.active_job_id),
    activeVersionId: ps(n.active_version_id)
  };
}
function qf(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Wf(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Kf(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Vf = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Xf(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Vf.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Yf(e) {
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
  const i = await sa(t, cn().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Sr(s, o, n, "download"), i);
}
async function Gf(e) {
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
function Jf(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Zf({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Md,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Jf(o.href, t, a)), !0);
}
function Qf(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const $e = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, ia = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [$e(t[0]), $e(t[1]), $e(t[2])];
};
function gn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Oc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor($e(t.index));
  if (n < 0 || !($e(t.width) > 0) || !($e(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map($e) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: ia(c.fill) }] : [];
  }), o = gs(t.blocks), a = Wr(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Wr([c.cover])[0] ?? null, rules: Wr(c.rules), blocks: gs(c.blocks) }] : [];
  });
  return { index: n, width: $e(t.width), height: $e(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Wr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map($e) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: ia(n.fill) }] : [];
  });
}
function gs(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: ia(n.color), lines: o }];
  });
}
function eh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Oc(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function th(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: $e(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return eh(a, o);
}
const nh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), rh = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function oh(e) {
  const t = `${e || ""}`.trim();
  return nh.has(t) ? t : "not_kept";
}
const ys = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, ah = (e) => `RPR ${e}`;
async function Eo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = ys(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: oh(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(a.pages) ? a.pages : []) {
    const y = k, b = Math.floor($e(y.index));
    b >= 0 && c.set(b + 1, `${y.url || `${r}/pages/${b}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((k) => {
    const y = k;
    return y.family && y.url ? [{ key: `${y.key || ""}` || void 0, family: ah(`${y.family}`), weight: $e(y.weight) || 400, url: `${y.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((k) => `${k}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor($e(k))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const y = f.indexOf(k - 1);
      return y >= 0 ? y + 1 : null;
    }
  } : null, v = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(k) {
      const y = c.get(k);
      if (!y) return Promise.resolve(null);
      let b = v.get(k);
      return b || (b = n(y).then(async (w) => w.ok ? Oc(ys(await w.json())) : null).catch(() => null), v.set(k, b)), b;
    },
    loadMath(k) {
      let y = g.get(k);
      return y || (y = n(`${r}/${k.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), g.set(k, y)), y;
    },
    async loadFont(k) {
      const y = await n(k.url);
      if (!y.ok) throw new Error(`字体 HTTP ${y.status}`);
      return y.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function sh(e, t = fetch) {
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
function Dc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const bs = /* @__PURE__ */ new Set();
async function ih(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (bs.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), bs.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Fc(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await ih(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function ch() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const lh = 5e3, uh = 360;
function Bc() {
  try {
    const e = ls.fetchProtected;
    return {
      apiPrefix: ls.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? aa(t) : t, n))
    };
  } catch {
    return null;
  }
}
function dh(e, t) {
  const [n, r] = A({ status: "idle" }), [o, a] = A(0), s = R(ch()).current, i = R(Bc()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const v = await th(s);
        d = v ? sh(v) : null;
      } else {
        const v = await Eo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!v.source) {
          if (u) {
            const g = rh.has(v.reason || "");
            r((p) => p.status === "generating" || g ? { status: "generating" } : { status: "unavailable", reason: v.reason || "not_kept", generate: v.generate });
          }
          return;
        }
        d = v.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await Fc(f.fonts, (v) => f.loadFont(v));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Dc(f.fonts) });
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
      if (u += 1, u > uh) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Eo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, lh);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const fh = 3e3, hh = ["erase", "tables"];
function mh(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function ph(e) {
  return !!(e && e.fonts.length && hh.every((t) => e.features.has(t)));
}
async function gh(e, { signal: t, waitMs: n = fh } = {}) {
  const r = Bc();
  if (!e || !r || mh()) return null;
  const o = (async () => {
    const c = (await Eo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !ph(c) || t != null && t.aborted ? null : await Fc(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Dc(c.fonts) } : null;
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
function yh(e) {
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
    sessionEpochRef: g,
    closingRef: p,
    activeLoadAbortRef: k
  } = e, [y, b] = A(""), [w, S] = A(""), [E, T] = A(null), [P, N] = A(null), [I, x] = A(null), [M, $] = A(!1), [F, O] = A(""), [B, V] = A([]), [K, ne] = A(!1), [Z, re] = A(() => ({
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
    const ae = new AbortController(), te = g.current.value, ue = Yf({
      sessionEpochRef: g,
      closingRef: p,
      abort: ae,
      sessionEpoch: te
    });
    k.current = ae;
    const ge = Ge();
    if (p.current)
      return ae.abort(), () => {
        k.current === ae && (k.current = null);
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
      return l != null && l.documentId ? ms(
        l.documentId,
        l.revision
      ) : gf() ? yf : ge.resolveResourceUrl(yo(r));
    }
    async function Y() {
      var ee;
      let Q = { activeJobId: "", activeVersionId: "" };
      try {
        const de = await ((ee = ge.fetchDocument) == null ? void 0 : ee.call(ge, r));
        de && (Q = jf(de));
      } catch {
      }
      const ie = qf({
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
      b(se), S(""), O(""), f(c);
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
        T(W), H();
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
            de = await ge.fetchDocumentByJobId(us, t);
          } catch {
          }
          if (ue.isInactive()) return;
        }
      const he = Ff(ee.jobPayload) || `${(de == null ? void 0 : de.document_id) || ""}`.trim();
      he && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: he
      });
      const fe = Wf({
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
      const ke = ge.resolveReaderSourcePdf(ee.manifestPayload), Ie = ge.resolveReaderTranslatedPdfUrl(ee.jobPayload, ee.manifestPayload), Me = typeof ke == "string" ? ke : ge.resolveReaderArtifactUrl(ke), De = r || he, Te = l != null && l.documentId ? ms(
        l.documentId,
        l.revision
      ) : Me || (De ? ge.resolveResourceUrl(yo(De)) : ""), Ke = l ? "" : Ie || "";
      b(Te || ""), S(Ke), O(Bf(ee.jobPayload, t)), d({
        jobPayload: ee.jobPayload || null,
        manifestPayload: ee.manifestPayload || null,
        sessionIdentity: c
      });
      let rt = null;
      const gt = () => (rt = Ke ? gh(t, { signal: ue.signal }) : Promise.resolve(null), Gf({
        sourceFinal: Te || "",
        translatedFinal: rt.then((ze) => ze ? "" : Ke),
        fence: ue,
        setBoot: le
      })), ct = !!(Te || Ke), Xe = se && ct ? gt() : null;
      Xe == null || Xe.catch(() => {
      });
      const ot = (ze) => {
        ue.isInactive() || (V(l ? [] : mc(ze.regionsPayload)), re(l ? { source: null, translated: null } : kd(ze.readerMetadata)), me(l ? Jn : ze.readerErrors ?? Jn), ne(!0));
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
        T(Ye.sourceBytes), N(Ye.translatedBytes), x(await rt ?? null), H();
      }
    }
    async function pe() {
      $(!1), T(null), N(null), x(null), V([]), ne(!1), re({ source: null, translated: null }), me(Jn), Sr(le, 8, bt.metadata, "metadata");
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
        const ie = Number(Q == null ? void 0 : Q.status), se = `${(Q == null ? void 0 : Q.reason) || ""}`, W = Xf({ status: ie, reason: se, sessionJobId: t });
        if (W && (await Zf({
          apiPrefix: us,
          documentId: W,
          expiredJobId: t
        }) || ue.isClosedOrStale()))
          return;
        if (Kf({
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
      ae.abort(), k.current === ae && (k.current = null);
    };
  }, [t, r, o, a, s, i, l, v, n, c, u, d, f, m]), {
    sourceUrl: y,
    translatedUrl: w,
    sourceFile: E,
    translatedFile: P,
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
function bh() {
  const e = R(!1), t = R(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Of(), s = R({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = R(a), c = R(""), l = R(""), u = R(() => {
  }), d = _(() => u.current(), []), f = Df({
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
    sourceOnly: g,
    sourceViewOnly: p
  } = f, { mode: k, setMode: y, switchSessionMode: b } = Uf(p);
  u.current = () => {
    b("source");
  }, i.current = a, c.current = v, l.current = m;
  const w = zf({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: E,
    jobStatus: T,
    jobTerminal: P,
    jobRefreshRevision: N,
    refreshJobArtifacts: I,
    refreshJobStatus: x
  } = w, M = yh({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: g,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: w.publishPayload,
    clearPayload: w.clearPayload,
    switchSessionMode: b,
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
      jobPayload: S,
      manifestPayload: E,
      sourceUrl: M.sourceUrl,
      translatedUrl: M.translatedUrl,
      sourceOnly: p
    }),
    [m, S, E, M.sourceUrl, M.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: T,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: P,
    documentId: v,
    sessionIdentity: a,
    sourceOnly: g,
    mode: k,
    setMode: y,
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
const wh = 160, vh = 8, kh = 0;
function Sh() {
  const e = R(null), [t, n] = A(null), [r, o] = A(kh), a = _((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < wh || o((u) => Math.abs(u - l) < vh ? u : l);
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
function Th(e) {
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
function Eh(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = R(l);
  u.current = l;
  const [d, f] = A(() => ({
    identity: l,
    pages: Kr
  })), [m, v] = A(() => ({ identity: l, tick: 0 })), g = d.identity === l ? d.pages : Kr, p = m.identity === l ? m.tick : 0, k = Th({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: y } = k, b = _((x, M) => {
    u.current === l && f(($) => {
      const F = $.identity === l ? $.pages : Kr;
      return F[M] === x && $.identity === l ? $ : {
        identity: l,
        pages: { ...F, [M]: x }
      };
    });
  }, [l]), w = R(null), S = _(() => {
    w.current && clearTimeout(w.current);
    const x = l;
    w.current = setTimeout(() => {
      w.current = null, u.current === x && v((M) => ({
        identity: x,
        tick: M.identity === x ? M.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (w.current && (clearTimeout(w.current), w.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), v((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    w.current && (clearTimeout(w.current), w.current = null);
  }), [l]);
  const E = q(
    () => Math.max(g.source, g.translated),
    [g]
  ), T = y === "translated" ? g.translated : g.source || g.translated, P = t == null ? void 0 : t.userZoom, N = t == null ? void 0 : t.shellWidth, I = `${l}-${p}-${P}-${n}-${g.source}-${g.translated}-${N}`;
  return {
    ...k,
    numPagesByPane: g,
    hudNumPages: E,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: b,
    onMetrics: S,
    rowSyncRevision: I
  };
}
const Ae = "data-reader-page", Ce = "data-reader-pane", Ar = "data-natural-height", zc = "reader-react-root", ca = "reader-react-grid", Hc = "reader-react-scroll-shell", Ze = "reader-react-pdf-pane", Uc = "reader-react-pdf-page", Tr = "reader-react-pdf-page-placeholder", la = "reader-react-pdf-page-slot";
function Dt(e, t) {
  const n = e != null ? `[${Ae}="${e}"]` : `[${Ae}]`;
  return t ? `${n}[${Ce}="${t}"]` : n;
}
function _r() {
  return `.${la}[${Ae}]`;
}
function Lr(e) {
  return Number(e.getAttribute(Ae));
}
const jc = 0.25, Er = 1, xh = 0.05, Kn = 0.5, Mh = 16, Rh = 8, qc = Mh + Rh, Ph = 720;
function nn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Wc(e) {
  return Number.isFinite(e) && e < Ph;
}
function Qt(e, t = Number.POSITIVE_INFINITY) {
  return Wc(t) && (e === "source" || e === "translated") ? Er : Kn;
}
function Tt(e) {
  return Number.isFinite(e) ? Math.min(Er, Math.max(jc, e)) : Kn;
}
function Cn(e, t) {
  const n = Tt(Number(e) + t * xh);
  return Math.round(n * 100) / 100;
}
function Ih(e) {
  return Math.round(Tt(e) * 100);
}
function Kc(e) {
  const n = (Number(e) || 0) - qc;
  return Math.max(160, Math.floor(n));
}
function Nh(e, t = Kn) {
  const n = Tt(t);
  return Kc((Number(e) || 0) * n);
}
function Ah(e, t) {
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
const _h = 8;
function Lh(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < _h ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Vc = 200, ua = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ws = "wove";
function Ch(e) {
  var t;
  return (t = ua.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const $h = 960;
function Oh(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Dh(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < $h ? "off" : e;
}
function Sn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Fh(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function vs(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Fh(Sn(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Bh = [
  "markdown",
  "annotations",
  "whiteboard"
], zh = Bh;
function Xc(e) {
  return zh.includes(e);
}
const Hh = "retainpdf:reader:view:v1:", ks = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Uh = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Yc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function xo(e) {
  return `${e || ""}`.trim();
}
function jh({
  documentId: e,
  jobId: t
}) {
  const n = xo(e);
  if (n) return `document:${n}`;
  const r = xo(t);
  return r ? `job:${r}` : "";
}
function Gc(e) {
  const t = xo(e);
  return t ? `${Hh}${t}` : "";
}
function qh(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Wh(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!ks.has(t) || !ks.has(n) || t === n))
    return { left: t, right: n };
}
function Kh(e) {
  return e === null ? null : Xc(e) ? e : void 0;
}
function Vh(e) {
  return Uh.has(e) ? e : void 0;
}
function Jc(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = qh(t.anchor), r = Number(t.zoom), o = Vh(t.mode), a = Oh(t.spread), s = Ch(t.bookPaper), i = Wh(t.splitLayout), c = Kh(t.assistantPanel);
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
function je(e, t = Yc()) {
  const n = Gc(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Jc(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Ft(e, t, n = Yc()) {
  const r = Gc(e);
  if (!r || !n) return null;
  const o = je(e, n), a = Jc({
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
function Xh(e, t, n = "") {
  var f;
  const [r, o] = A(() => {
    var m;
    return ((m = je(n)) == null ? void 0 : m.zoom) ?? Qt(e, nn());
  }), a = R(r), s = R(n);
  a.current = r;
  const i = R(1), c = R(((f = je(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var g;
    if (s.current === n) return;
    s.current = n;
    const m = (g = je(n)) == null ? void 0 : g.zoom;
    c.current = m !== void 0;
    const v = m ?? Qt(e, nn());
    i.current = 1, a.current = v, o(v);
  }, [e, n]), D(() => {
    if (c.current) return;
    const m = Qt(e, nn()), v = a.current;
    Math.abs(m - v) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = _((m, v) => {
    const g = Tt(m), p = a.current;
    Math.abs(g - p) < 5e-4 || (i.current = (v == null ? void 0 : v.keepScroll) === !1 ? 1 : g / (p || 1), a.current = g, c.current = !0, Ft(s.current, { zoom: g }), o(g));
  }, []), u = _((m) => {
    l(Cn(a.current, m));
  }, [l]), d = _((m) => {
    l(Qt(m));
  }, [l]);
  return Ne(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Ah(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Yh(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = je(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = R(n === "off" ? "cover" : n), a = R(e), s = R(n);
  s.current = n;
  const i = R(t);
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
const Gh = 160, Jh = 3e-3, Ss = 50, Zh = 16, Qh = 800;
function em(e, t = 0) {
  const n = t === 1 ? Zh : t === 2 ? Qh : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ss, Math.min(Ss, r));
  return Math.exp(-o * Jh);
}
function tm(e, t, n = 0) {
  return Tt(e * em(t, n));
}
function nm(e) {
  return Math.round(Tt(e) * 100) / 100;
}
function rm(e, t, n) {
  const r = Tt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return Tt(t) / r;
  const a = (o + qc) / r;
  return Kc(a * Tt(t)) / o;
}
function om(e) {
  return Array.from(e.querySelectorAll(_r()));
}
function am(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function sm(e, t, n) {
  let r = null;
  for (const s of om(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = am(i, t, n);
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
function im(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Zc(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${_r()}[${Ae}="${t.page}"][${Ce}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (im(n, e).scrollLeft += a);
}
function cm(e, t, n, r) {
  const o = e.querySelector(`.${ca}`);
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
const lm = 600, um = 1e3;
function dm(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Zc(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), um);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function fm(e, t, n) {
  const r = R(t);
  r.current = t;
  const o = R(n);
  o.current = n;
  const a = R(null), s = R(null), i = R(null);
  D(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = nm(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        yn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, yn(f.grid));
      }, lm), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, v;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const g = s.current;
        g && (g.fallback && clearTimeout(g.fallback), s.current = null, yn(g.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: sm(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = tm(d.target, u.deltaY, u.deltaMode);
      const f = rm(d.start, d.target, ((v = d.anchor) == null ? void 0 : v.pageWidth) ?? 0);
      d.grid = cm(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Gh);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), yn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ne(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), yn(c.grid), !(!e || !c.anchor) && (Zc(e, c.anchor), (l = i.current) == null || l.call(i), i.current = dm(e, c.anchor)));
  }, [t, e]);
}
function hm(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = R(t), a = R(n), s = R(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const da = 16;
function Qc(e, t = da) {
  return e.getBoundingClientRect().top + t;
}
function el(e, t) {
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
function rn(e, t, n = da) {
  if (!e)
    return null;
  const r = Dt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Qc(e, n), i = el(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Bt(e, t, n = "auto", r, o = da) {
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
function mm(e, t, n = "smooth", r) {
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
function pm(e, t, n) {
  return Mo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function tl(e, t) {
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
function gm(e, t, n = !0, r = "", o) {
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
      const g = Array.from(i.querySelectorAll(d));
      if (!g.length)
        return;
      const p = Qc(i), k = el(g, p);
      k && s(k.page);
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
const ym = `canvas, .react-pdf__Page, .${Uc}, .${Tr}`, Ts = /* @__PURE__ */ new WeakMap();
function bm(e) {
  const t = Number(e.getAttribute(Ar));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Ts.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(ym), Ts.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function wm(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function vm(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(_r()).forEach((r) => {
    const o = Lr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = bm(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function km(e, t, n = "", r) {
  const [o, a] = A(() => /* @__PURE__ */ new Map()), s = R(o), i = R(r);
  return i.current = r, Ne(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const b = e.current;
      if (!b) return;
      const w = vm(b);
      wm(s.current, w) || (s.current = w, a(w)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const v = window.setTimeout(m, 100), g = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), k = e.current;
    let y = null;
    return k && typeof ResizeObserver < "u" && (y = new ResizeObserver(() => m()), y.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(v), window.clearTimeout(g), window.clearTimeout(p), y == null || y.disconnect();
    };
  }, [e, t, n]), o;
}
const Sm = [0, 48, 140, 320, 560], Tm = 700, Em = [80, 200, 400], xm = 500, Mm = 50, Rm = /* @__PURE__ */ new Set([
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
]), Pm = 180, Es = [0, 48, 140, 320, 700, 1200];
function Im(e, t) {
  var M;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = R(
    ((M = je(a)) == null ? void 0 : M.anchor) || { page: 1, fraction: 0 }
  ), c = R(null), l = R(!1), u = R(r), d = R(null), f = R(null), m = R(null), v = R(null), g = R(a), p = R(""), k = R(n);
  k.current = n;
  const y = _(() => {
    var $;
    ($ = d.current) == null || $.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = _(() => {
    !l.current && c.current == null || (y(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [y]), w = _(($ = !1) => {
    v.current != null && (clearTimeout(v.current), v.current = null);
    const F = () => {
      v.current = null, Ft(g.current, {
        anchor: st(i.current)
      });
    };
    $ ? F() : v.current = setTimeout(F, Pm);
  }, []), S = _(($) => {
    i.current = st($), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, Mm);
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
        const ne = rn(F, k.current);
        ne && (i.current = ne, w());
      }, F.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return V(), () => {
      $ = !0, B != null && clearTimeout(B), F && O && F.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, w]), D(() => {
    if (!o) return;
    const $ = e.current;
    if (!$) return;
    const F = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || Rm.has(O.key) && b();
    };
    return $.addEventListener("wheel", b, { passive: !0 }), $.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", F), () => {
      $.removeEventListener("wheel", b), $.removeEventListener("touchmove", b), window.removeEventListener("keydown", F);
    };
  }, [o, e, b]), Ne(() => {
    var F;
    if (g.current === a) return;
    w(!0), y(), m.current != null && (clearTimeout(m.current), m.current = null), g.current = a, p.current = "";
    const $ = (F = je(a)) == null ? void 0 : F.anchor;
    i.current = $ ? st($) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, w, y]), D(() => {
    var F;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const $ = st(
      ((F = je(a)) == null ? void 0 : F.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = $, c.current = $, l.current = !0, y(), d.current = Mo(
      () => e.current,
      $,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: Es,
        onDone: () => S($)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S($);
    }, Math.max(...Es) + 160), () => y();
  }, [o, s, a, e, S, y]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, y();
      return;
    }
    const $ = c.current ? st(c.current) : st(i.current);
    return l.current = !0, c.current = $, i.current = $, y(), d.current = Mo(
      () => e.current,
      $,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Sm,
        onDone: () => S($)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S($);
    }, Tm), () => {
      y();
    };
  }, [r, o, n, e, S, y]), D(() => () => {
    y(), m.current != null && (clearTimeout(m.current), m.current = null), w(!0);
  }, [y, w]);
  const E = _(() => {
    const $ = rn(
      e.current,
      k.current
    );
    return st($ || i.current);
  }, [e]), T = _(() => {
    l.current = !0;
    const $ = rn(
      e.current,
      k.current
    ), F = st($ ?? i.current);
    return i.current = F, c.current = F, w(), F;
  }, [e, w]), P = _(($, F, O) => {
    const B = O || k.current, V = tl($, F || 1), K = { page: V, fraction: 0 };
    i.current = K, l.current = !0, c.current = K, w(), y(), mm(e.current, V, "smooth", B), d.current = pm(
      () => e.current,
      V,
      {
        behavior: "auto",
        pane: B,
        delaysMs: Em,
        onDone: () => S(K)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(K);
    }, xm);
  }, [e, S, y, w]), N = _(() => st(i.current), []), I = _(() => l.current, []), x = _(() => {
    if (!l.current || !c.current)
      return;
    const $ = st(c.current);
    Bt(
      e.current,
      $,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: T,
    goToPage: P,
    getAnchor: N,
    isRestoring: I,
    repinIfRestoring: x
  };
}
function Nm(e, t) {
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
function nl(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Am = [0, 80, 200, 400, 800], _m = 120, Lm = 400;
function Cm(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = R(a);
  d.current = a;
  const f = R(s);
  f.current = s;
  const m = R(i);
  m.current = i;
  const v = R(n);
  v.current = n, D(() => {
    var w, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const g = wf(), p = Nm(g, f.current);
    if (p == null && (g != null && g.blockId) && !u) return;
    const k = nl(g, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (w = v.current) == null || w.call(v);
      return;
    }
    t.current = k, g && ((S = m.current) == null || S.call(m, g, p));
    const y = [];
    let b = 0;
    for (const E of Am)
      b = Math.max(b, E), y.push(
        setTimeout(() => {
          d.current(p);
        }, E)
      );
    return y.push(
      setTimeout(() => {
        var E;
        (E = v.current) == null || E.call(v);
      }, b + _m)
    ), () => {
      for (const E of y) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function $m(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Om(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Lm,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = R(a);
  u.current = a;
  const d = R(l);
  d.current = l;
  const f = R(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var k;
      const v = ((k = globalThis.location) == null ? void 0 : k.search) || "", g = vd(v, o, u.current);
      if (f.current = o, g === null) return;
      const p = `${new URLSearchParams(g).get("block_id") || ""}`.trim();
      t.current = nl(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || $m)(g);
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
function Dm(e) {
  const t = R(""), [n, r] = A(!1), o = _(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Cm(a, t, o), Om(e, t, n);
}
const bn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Fm(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function xs(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function rl(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = xs(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = xs(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Bm(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = rl(r, t, n);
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
function zm(e) {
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
function Hm(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Um(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function jm(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function qm(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ms = [250, 500, 1e3, 2e3, 4e3], Vr = [80, 160, 320, 640, 1e3, 1500], Rs = [250, 500, 1e3, 2e3, 4e3, 5e3];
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
function fa(e) {
  return Rd(e) ? `${e.code || ""}`.trim() : "";
}
function Zn(e, t) {
  const n = fa(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Wm(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (rl(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = Pd(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = fa(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = Vr[Math.min(s, Vr.length - 1)];
    if (await Ro(i, r), s >= Vr.length + 2) throw a;
  }
}
function Km({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = A(bn), s = R(o), i = R("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Ln(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", s.current = bn, a(bn);
      return;
    }
    const d = r === void 0 ? Nc() : r, f = i.current === c;
    if (i.current = c, !d) {
      const b = {
        ...f ? s.current : bn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = b, a(b);
      return;
    }
    const m = new AbortController();
    let v = !1;
    const g = {
      ...f ? s.current : bn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = g, a(g);
    const p = (b) => {
      m.signal.aborted || a((w) => {
        const S = b(w);
        return s.current = S, S;
      });
    }, k = async () => {
      let b = 0;
      for (; !m.signal.aborted; )
        try {
          const w = await d.fetchLayout(c, { signal: m.signal });
          v = !0, p((S) => ({
            ...S,
            layoutByPage: Fm(w),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (w) {
          if ((w == null ? void 0 : w.name) === "AbortError") return;
          const S = fa(w);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Zn(w, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            p((T) => ({
              ...T,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          p((T) => ({
            ...T,
            connection: "connecting",
            jobStatus: l,
            error: Zn(w, "正在等待 OCR 版面数据")
          })), await Ro(Ms[Math.min(b, Ms.length - 1)], m.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await k(), !v || m.signal.aborted) return;
      let b = 0;
      for (; !m.signal.aborted; ) {
        u || p((w) => ({
          ...w,
          connection: w.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: w.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (w) => {
              if (w.seq <= s.current.lastSeq) return;
              let S;
              try {
                S = await Wm(
                  c,
                  w,
                  s.current,
                  m.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || m.signal.aborted) throw E;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, w.seq),
                  error: Zn(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((E) => {
                const T = Bm(E, w, S);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...T,
                  jobStatus: l
                };
              }), b = 0;
            }
          });
        } catch (w) {
          if ((w == null ? void 0 : w.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Zn(w, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((w) => ({
            ...w,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Ro(Rs[Math.min(b, Rs.length - 1)], m.signal).catch(() => {
        }), b += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function Vm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function Xm(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ge().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Vm(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Ym = 4500;
function Gm(e) {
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
const Jm = /* @__PURE__ */ new Set(["book", "translate"]);
function ol(e) {
  return !!(e.jobId && e.sourceUrl && Jm.has(e.workflow));
}
function Zm(e) {
  return !!(ol(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Qm() {
  const e = bh(), t = ol({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Zm({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = R({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Ln(o) && (r.current.running = !0);
  const a = Km({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = Sh(), u = Xm(e.jobId, !e.sourceOnly), d = jh({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: v } = Xh(e.mode, s, d);
  fm(i, m, v);
  const g = Eh(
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
  ), p = R(null), { spread: k, toggleSpread: y } = Yh(d, () => {
    var J;
    return (J = p.current) == null ? void 0 : J.call(p);
  }), b = Dh(k, g.compareMode, c), w = b === "off" ? e.mode : `${e.mode}:${b}`, {
    beginModeSwitch: S,
    goToPage: E,
    repinIfRestoring: T
  } = Im(s, {
    primaryPane: g.primaryPane,
    mode: w,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: g.primaryNumPages > 0
  });
  p.current = S, D(() => {
    T();
  }, [c, T]);
  const P = km(
    s,
    g.compareMode,
    g.rowSyncRevision,
    T
  ), N = gm(
    s,
    g.primaryNumPages,
    !e.boot.loading,
    `${w}-${m}-${g.metricsTick}`,
    g.primaryPane
  ), I = _((J, me) => {
    var le, ae;
    const we = Math.max(
      Number(g.hudNumPages) || 0,
      Number(g.primaryNumPages) || 0,
      Number((le = g.numPagesByPane) == null ? void 0 : le.source) || 0,
      Number((ae = g.numPagesByPane) == null ? void 0 : ae.translated) || 0
    );
    E(J, we, me);
  }, [E, g.hudNumPages, g.primaryNumPages, g.numPagesByPane]), [x, M] = A(null), $ = R(null), F = _((J) => {
    $.current && clearTimeout($.current), M(J), J && ($.current = setTimeout(() => M(null), Ym));
  }, []);
  D(() => () => {
    $.current && clearTimeout($.current);
  }, []);
  const O = _((J) => {
    const me = jr(e.regions, J);
    return me ? ss(me, g.primaryPane).page : null;
  }, [e.regions, g.primaryPane]), B = _((J, me) => {
    const we = me || g.primaryPane, le = typeof J == "object" && J ? `${J.block_id || ""}`.trim() : "", ae = typeof J == "object" && J ? `${J.image_url || ""}`.trim() : "", te = typeof J == "object" && J ? J.page_idx != null ? Number(J.page_idx) + 1 : J.page != null ? Number(J.page) : null : typeof J == "number" ? J + 1 : null, ue = Sd(e.regions, ae, te) || jr(e.regions, le) || (typeof J == "object" ? Td(e.regions, J) : null);
    let ge = ue ? ss(ue, we).page : null;
    ge == null && (ge = Gm(J)), !(ge == null || ge < 1) && (F(ue), I(ge, we));
  }, [F, I, g.primaryPane, e.regions]);
  Dm({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: g.hudNumPages || 0,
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
  const { setModeKeepingPage: V } = hm({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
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
    spread: k,
    layoutSpread: b,
    toggleSpread: y,
    shell: ne,
    panes: g,
    sessionFiles: Z,
    rowHeights: P,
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
  }), [e, ne, g, Z, P, I, x, B, V, K, m, v, k, b, y, d, a, n, u]);
  return q(() => ({
    ...re,
    currentPage: N
  }), [re, N]);
}
const ep = [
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
], tp = [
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
function np(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of ep)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function rp(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const op = ".reader-notes-panel";
function $n(e) {
  return e instanceof Element ? !!e.closest(op) : !1;
}
function ap(e) {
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
    const v = (g) => {
      var y, b;
      if (g.defaultPrevented || g.metaKey || g.ctrlKey || g.altKey || rp(g.target) || $n(g.target))
        return;
      const p = g.key, k = np(p);
      if (k) {
        if (k.mode) {
          if (n && k.mode !== "source")
            return;
          g.preventDefault(), r(k.mode);
          return;
        }
        if (k.action === "spread") {
          if (!d || t === "compare" || g.repeat) return;
          g.preventDefault(), d();
          return;
        }
        if (k.action === "doc-dark") {
          if (!l || g.repeat) return;
          g.preventDefault(), l();
          return;
        }
        if (!(k.requiresPages && i <= 0)) {
          if (g.preventDefault(), f && k.action.startsWith("zoom-")) {
            k.action === "zoom-reset" ? (y = f.current) == null || y.zoomReset() : (b = f.current) == null || b.zoomBy(k.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (k.action) {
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
              c(vs(s, 1, u, i));
              return;
            case "prev-page":
              c(vs(s, -1, u, i));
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
const sp = "retainpdf:soft-reader-close";
function ip() {
  return new URL("./index.html", window.location.href).href;
}
function cp() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: sp },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function lp(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function up() {
  if (!(typeof window > "u") && !cp()) {
    if (lp(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(ip());
  }
}
function dp({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function fp({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(dp, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), up();
  }, children: [
    /* @__PURE__ */ h(gc, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const hp = 3e3, mp = 8;
async function pp(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function gp(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function yp(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = hp;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = gp(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, v = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: v, dest: d.dest }), l.push(v), i < mp && Array.isArray(d.items) && d.items.length && (v.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await pp(e, i);
  })), a;
}
function ha(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function bp(e, t) {
  let n = null;
  for (const r of ha(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function wp(e, t) {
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
const kt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), vp = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, kp = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Sp = {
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
}, Ps = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Is(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Ps(o ?? a ?? "", vp)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Ps(o ?? a ?? "", kp)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Sp[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Tp(e) {
  return kt(e.translatedBlockText) || kt(e.translated.text) || kt(e.source.text);
}
const Ep = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function xp(e) {
  const t = [];
  for (const n of e) {
    if (!Ep(n)) continue;
    const r = Is(Tp(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    if (a && a.text === r && a.page === o) continue;
    const s = Is(kt(n.source.text));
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
const Mp = 24, Rp = 60;
function Ns(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Mp), o = Math.min(e.length, n + t.length + Rp), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Pp(e, t, n = 200) {
  const r = kt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = kt(a.translatedBlockText) || kt(a.translated.text), c = i ? Ns(i, r) : null, l = c ?? Ns(kt(a.source.text), r);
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
function Ip(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Np = /^data-[a-z0-9-]+$/;
function As(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Ap(e, t, n = "") {
  if (!t.length) return Tn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += Tn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Np.test(c)).map(([c, l]) => ` ${c}="${As(l)}"`).join("");
    o += `<mark class="${As(s.className)}"${i}>${Tn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + Tn(e.slice(a), n);
}
function Oe(e) {
  return typeof e == "string" ? e : "";
}
function _p(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Lp(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Cp(e) {
  return {
    source: Oe(e == null ? void 0 : e.source_text) || Oe(e == null ? void 0 : e.unit_source_text),
    translated: Oe(e == null ? void 0 : e.protected_translated_text) || Oe(e == null ? void 0 : e.translated_text)
  };
}
const $p = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function al(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Op(e) {
  const t = al(e).sort((r, o) => Oe(r.ts).localeCompare(Oe(o.ts)));
  return t.length ? [
    { text: Oe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Oe(r.new_text),
      label: $p[Oe(r.source)] || Oe(r.source) || "修订",
      ts: Oe(r.ts),
      reason: Oe(r.reason)
    }))
  ].reverse() : [];
}
function Dp(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Fp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Oe(r.finished_at) || Oe(n.finished_at) || "";
}
function Bp(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = al(e).sort((a, s) => Oe(a.ts).localeCompare(Oe(s.ts)));
  for (const a of o) {
    const s = new Date(Oe(a.ts)).getTime(), i = Oe(a.reader_item_id) || Oe(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Oe(a.new_text));
  }
  return n;
}
const zp = {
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
function Hp(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = zp[Oe(n.kind)] || Oe(n.kind) || "问题", o = Oe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Up = /* @__PURE__ */ new Set(["text", "formula"]);
function ma(e) {
  return Up.has(e);
}
function sl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || ma(qe(n));
}
function jp(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !ma(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const qp = 300, Wp = 72;
function Kp(e, t) {
  if (e.width >= qp && e.height >= Wp)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Vp = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Xp(e, t, n) {
  return e.flatMap((r) => {
    if (!Vp.has(qe(r.region))) return [];
    const o = nt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function _s(e, t, n) {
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
async function Yp(e) {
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
const Gp = "reader-text-hover-copy", Jp = "reader-text-hover-edit", Zp = "reader-text-hover-zoom", Qp = "reader-text-hover-id";
function eg(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const il = "reader-text-hover-tools";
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
const tg = 26, ng = 220;
function rg(e, t = ng) {
  return e.height < tg * 2 || e.width < t;
}
function og({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? kr : e === "failed" ? mt : Zo, { ...Pe, "aria-hidden": !0 });
}
function ag({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = A("idle"), [u, d] = A("idle"), [f] = A(() => eg()), m = R([]), v = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = m.current;
    return () => {
      S.forEach((E) => window.clearTimeout(E)), m.current = [];
    };
  }, [v]), !e) return null;
  const g = Ed(e.highlight.region, t), p = qe(e.highlight.region), k = (S, E) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const P = await Yp(S);
    E(P ? "copied" : "failed"), m.current.push(window.setTimeout(() => E("idle"), 1200));
  }, y = p === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, w = s || (rg(b) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: b,
      children: /* @__PURE__ */ L(
        "div",
        {
          className: il,
          "data-placement": w,
          style: w === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              er,
              {
                className: Qp,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && ma(p) ? /* @__PURE__ */ h(
              er,
              {
                className: Jp,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(yc, { ...Pe, "aria-hidden": !0 })
              }
            ) : null,
            g ? /* @__PURE__ */ h(
              er,
              {
                className: Gp,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : y,
                onClick: k(g, l),
                children: /* @__PURE__ */ h(og, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              er,
              {
                className: Zp,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Id, { ...Pe, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function sg(e, t) {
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
function ig(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = nt(
      sg(e, a),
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
const cg = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', lg = 256, wn = /* @__PURE__ */ new Map();
function ug(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function cl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Rc(t, { bareLatex: !0 }), o = ug(n), a = lf(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = wn.get(t);
  if (!s && (s = Pc(o, r), wn.set(t, s), wn.size > lg)) {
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
function dg(e, t) {
  const n = e.typography, r = vt(t) || 1, o = vt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Xr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = vt(n == null ? void 0 : n.fit_min_font_size_pt), u = vt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, v = vt(n == null ? void 0 : n.leading_em), g = [
    vt(n == null ? void 0 : n.padding_top_pt) || 0,
    vt(n == null ? void 0 : n.padding_right_pt) || 0,
    vt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    vt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || cg,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: v ? 1 + v : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Xr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Xr(e.kind) ? "center" : "justify",
    padding: g,
    exact: !!o
  };
}
function fg(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: v } = e(d), g = m <= t + 0.5 && v <= n + 0.5;
    return s.set(d, g), g;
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
const hg = 512, vn = /* @__PURE__ */ new Map();
let Po = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Po += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Po += 1;
}));
function mg(e, t, n, r) {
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
function pa({ item: e, pageScale: t }) {
  const n = R(null), r = q(
    () => cl(e.translatedText),
    [e.translatedText]
  ), [o, a] = A(r.fallbackHtml), s = q(
    () => dg(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ne(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, v, g] = s.padding, p = Math.max(1, e.rect.width - g - m), k = Math.max(1, e.rect.height - f - v), y = mg(o, p, k, s);
    let b = vn.get(y);
    if (b === void 0 && (b = fg(
      (w) => (d.style.fontSize = `${w}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), vn.set(y, b), vn.size > hg)) {
      const w = vn.keys().next().value;
      w !== void 0 && vn.delete(w);
    }
    d.style.fontSize = `${b.toFixed(2)}px`;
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
function pg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = q(
    () => ig(e, t, n, r),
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
        pa,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const gg = dn(pg);
function yg({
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
        pa,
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
const bg = dn(yg), ll = 24, Pt = ll * 2 + 4, St = 24, wg = 4, vg = 6, zt = (e) => e.left + e.width, Lt = (e) => e.top + e.height;
function En(e, t) {
  const n = Math.min(zt(e), zt(t)) - Math.max(e.left, t.left), r = Math.min(Lt(e), Lt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ls = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= zt(t) && r >= t.top && r <= Lt(t);
}, kg = (e) => e.height > 40 && e.height > e.width * 2.5;
function Sg(e, t, n) {
  if (!t.length || e.height < St || e.width < n + 8) return null;
  const r = Math.max(...t.map(Lt)), o = zt(e) - 4 - n;
  for (const a of [r, Lt(e) - 2]) {
    const s = Math.max(e.top, a - St), i = { left: o, top: s, width: n, height: St };
    if (!t.some((c) => En(i, c) > 0)) return s - e.top;
  }
  return null;
}
function Tg(e, t) {
  const n = [], r = (a) => {
    const s = ll + wg, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: zt(e), top: i, width: s, height: Pt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: Pt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - St - 3, width: Pt, height: St + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Lt(e), width: Pt, height: St + 3 } }), r(!0);
  const o = Sg(e, t, Pt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: zt(e) - 4 - Pt, top: e.top + o, width: Pt, height: St } }), n;
}
function Eg(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((y) => y.width > 0 && y.height > 0 && !kg(y)), i = s.filter((y) => Ls(y, t)), c = s.filter((y) => !Ls(y, t)), l = n.filter((y) => y !== t && En(y, t) < t.width * t.height * 0.5), u = Tg(t, i).filter(({ box: y, overhang: b }) => {
    const w = b ? vg : 0;
    return y.left >= -w && zt(y) <= r + w && y.top >= 0 && Lt(y) <= o;
  }), d = ({ placement: y, tailTop: b }) => b === void 0 ? { placement: y } : { placement: y, tailTop: b }, f = ({ box: y }) => !c.some((b) => En(y, b) > 0), m = u.filter((y) => y.placement !== "tail"), v = m.find((y) => f(y) && !l.some((b) => En(y.box, b) > 0));
  if (v) return d(v);
  const g = m.find(f) || u.find((y) => y.placement === "tail" && f(y));
  if (g) return d(g);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const y of u) {
    const b = c.reduce((w, S) => w + En(y.box, S), 0);
    b < k && (p = y, k = b);
  }
  return p ? d(p) : { placement: "outside" };
}
function xg(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - St - 3 : Lt(r);
  return t >= r.left - 4 && t <= r.left + Pt + 4 && n >= a && n <= a + St + 3;
}
const Yr = (e) => e.left + e.width, Gr = (e) => e.top + e.height;
function Mg(e, t, n = 3, r = 6) {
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
function Rg(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Pg(e, t, n, r) {
  const [o, a] = A(null);
  return Ne(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Rg(s) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? Mg(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...Eg({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Cr(e) {
  return e.isComposing || e.keyCode === 229;
}
function Ig({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = A(null), [i, c] = A(!1), [l, u] = A([]), [d, f] = A(""), [m, v] = A(""), [g, p] = A(!1), [k, y] = A(null), [b, w] = A([]), S = r.drafts, E = r.generation, T = _(async (x, M) => {
    if (e)
      try {
        u(Op(await e.fetchRevisions(x, M)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), y(null), w([]), v(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((M) => {
      if (x) return;
      const $ = M == null ? void 0 : M.item;
      if (!$) throw new Error("找不到这一段的译文。");
      const F = `${(M == null ? void 0 : M.item_id) || n}`, { source: O, translated: B } = Cp($);
      s({ readerItemId: n, itemId: F, source: O, current: B }), f(S.get(n) ?? B);
    }).catch((M) => {
      x || y({ tone: "error", message: (M == null ? void 0 : M.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const P = _((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), N = _(async (x, M) => {
    if (!e || !a || g) return !1;
    const $ = x ?? d;
    if (!$.trim()) return !1;
    p(!0), y(null), w([]);
    try {
      const F = await e.revise(t, a.itemId, {
        translated_text: $,
        source: "user",
        reason: (M ?? m).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), O = Number(F == null ? void 0 : F.generation);
      return Number.isFinite(O) && (E.current = O), S.delete(a.readerItemId), s({ ...a, current: $ }), f($), v(""), (F == null ? void 0 : F.changed) === !1 ? y({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, $), y({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, a.readerItemId), !0;
    } catch (F) {
      const O = F;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (E.current = null), y({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), w(Hp(O == null ? void 0 : O.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, g, d, m, t, o, T, S, E]), I = _(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: P,
    reason: m,
    setReason: v,
    saving: g,
    status: k,
    issues: b,
    save: N,
    discardDraft: I
  };
}
const ul = "reader-inline-edit";
function Ng({ text: e }) {
  const [t, n] = A("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = cl(e);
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
function Ag({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var I;
  const s = e.itemId, i = Ig({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = A(!1), [u, d] = A(!1), f = R(null), m = Kp(e.rect, t), v = q(() => jp(o), [o]), g = v.indexOf(s), { loaded: p } = i, k = i.saving || i.loading, y = n.blockedReason, b = !p || i.draft === p.current, { close: w, select: S } = n, E = _((x) => {
    const M = v[g + x];
    M && (S(M), a == null || a(M));
  }, [v, g, S, a]), T = _(() => {
    i.discardDraft(), w();
  }, [i, w]), P = _(async (x, M) => {
    await i.save(x, M) && w();
  }, [i, w]);
  D(() => {
    const x = (M) => {
      !M.altKey || M.key !== "ArrowUp" && M.key !== "ArrowDown" || (M.preventDefault(), E(M.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [E]), Ne(() => {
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
        className: `${ul} is-${m.mode}`,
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
          y ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: y }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            jn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: k || !!y,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), b || P()) : x.key === "Escape" && (x.preventDefault(), T());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Ng, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: g <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(Nd, { ...Pe, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: g < 0 || g >= v.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(Ad, { ...Pe, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Ir,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!y || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  Cr(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), b || P()) : x.key === "Escape" && (x.preventDefault(), T()));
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
                  /* @__PURE__ */ h(_d, { ...Pe, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(G, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: k || !!y || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  P();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ h("li", { children: x }, x)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, M) => {
            const $ = x.text === p.current, F = [Dp(x.ts), x.label].filter(Boolean).join(" · ");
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
                    disabled: k || !!y,
                    onClick: () => {
                      P(x.text, `回到「${F.replace(" · ", " ")}」那一版`);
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
const Cs = 6e3;
function dl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function fl(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Cs && (s *= Cs / i), {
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
  const s = R(null), [i, c] = A({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), v = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), g = fl(n, m, r, v), p = s.current, k = p == null ? void 0 : p.getContext("2d");
        if (!p || !k) return;
        p.width = g.canvasWidth, p.height = g.canvasHeight, c({ status: "loading", cssHeight: g.cssHeight });
        const y = f.getViewport({ scale: g.scale, offsetX: g.offsetX, offsetY: g.offsetY }), b = f.render({ canvasContext: k, viewport: y });
        d = b, await b.promise, u || c({ status: "ready", cssHeight: g.cssHeight });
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
const _g = 1600, $r = { left: 0, top: 0, width: 1, height: 1 };
function hl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Lg(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function Cg(e, t, n = $r, r = _g) {
  const o = await e.getPage(t), a = fl(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, hl(s);
}
async function $g(e, t = $r) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), hl(s);
}
function Og(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function ml(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const kn = /* @__PURE__ */ new Map(), Dg = 512;
function $s(e) {
  let t = kn.get(e);
  if (!t && (t = uf(e, !1).then(ml), kn.set(e, t), kn.size > Dg)) {
    const n = kn.keys().next().value;
    n !== void 0 && kn.delete(n);
  }
  return t;
}
function Fg(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Os = "rgb(40, 110, 215)", Bg = 70, zg = 1400, Hg = 520, Ug = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function jg(e) {
  if (Ug() || typeof e.animate != "function") return;
  const t = Fg(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Os }, { color: Os, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function qg(e, t, n) {
  return !t || !n ? $s(e) : n(t).then((r) => ml(r) ?? $s(e));
}
function Wg({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = q(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((y) => y.blocks)];
    for (const y of k) for (const b of y.lines) for (const w of b.items) "tex" in w && p.set(w.tex, w.svg);
    return [...p];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, y]) => [k, await qg(k, y, s)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, v = R(null);
  D(() => {
    const p = v.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const w of k) w.removeAttribute("data-risen");
    const y = /* @__PURE__ */ new Set(), b = new IntersectionObserver((w) => {
      for (const S of w) {
        if (!S.isIntersecting) continue;
        const E = S.target;
        E.setAttribute("data-risen", "run"), b.unobserve(E);
        const T = E.querySelectorAll(".reader-layout-line").length, P = setTimeout(() => {
          y.delete(P), E.setAttribute("data-risen", "done");
        }, Math.min(T * Bg, zg) + Hg + 100);
        y.add(P);
      }
    }, { threshold: 0.2 });
    for (const w of k) b.observe(w);
    return () => {
      b.disconnect();
      for (const w of y) clearTimeout(w);
    };
  }, [a, e]);
  const g = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || jg(p.currentTarget);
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
        e.erase.map((p, k) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: gn(p.fill) }, `erase:${k}`)),
        e.covers.map((p, k) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: gn(p.fill)
          },
          `${p.block}:${k}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((k) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: gn(k.fill) }, `${p.id}:cover`)),
          ...p.rules.map((k, y) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: gn(k.fill) }, `${p.id}:rule:${y}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const y = gn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: y,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: y },
              children: p.lines.map((b, w) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": w }, children: [
                c ? Kg(b, c).map(([S, E], T) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: b.baseline - p.fontSize * 0.9,
                    width: E - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                b.items.map((S, E) => {
                  const T = `${w}:${E}`;
                  if ("tex" in S) {
                    const P = d.get(S.tex);
                    if (!P) return null;
                    const N = Qf(S, b.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: N.y,
                        width: N.width,
                        height: N.height,
                        viewBox: P.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": b.baseline,
                        onClick: g,
                        dangerouslySetInnerHTML: { __html: P.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: S.x,
                      y: b.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    T
                  );
                }),
                l ? Vg(b, l).map(({ mark: S, x0: E, x1: T }, P) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: E, y: b.baseline - p.fontSize * 0.9, width: T - E, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: E, x2: T, y1: b.baseline + p.fontSize * 0.18, y2: b.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${P}`
                )) : null
              ] }, w))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Kg(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = ga(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(pl(e, s, s + n.length));
  return a;
}
function ga(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function pl(e, t, n) {
  const { starts: r } = ga(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Vg(e, t) {
  if (!e.items.length) return [];
  const { text: n } = ga(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = pl(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function ya({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = A(null), m = e.pages.has(t);
  D(() => {
    if (!m) return;
    let w = !0;
    return e.loadPage(t).then((S) => {
      w && f({ source: e, page: t, data: S });
    }), () => {
      w = !1;
    };
  }, [e, t, m]);
  const v = q(() => new Map(e.fonts.flatMap((w) => w.key ? [[w.key, w.family]] : [])), [e]), g = q(() => (w) => e.loadMath(w), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const y = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Ee, { children: [
    i && y ? /* @__PURE__ */ h(Vn, { pdf: i, page: y, region: $r, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Wg,
      {
        page: k,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: g,
        fontByKey: v,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const gl = qt(null), yl = qt(null);
function Xg({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(gl.Provider, { value: e, children: /* @__PURE__ */ h(yl.Provider, { value: t, children: n }) });
}
function We() {
  return Et(gl);
}
function Xn() {
  return Et(yl);
}
const bl = 1.414;
function Yg({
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
  liveTranslationLayout: g,
  liveTranslationPage: p,
  showLiveTranslation: k = r === "source",
  liveTranslationMissing: y = !1
}) {
  var ie, se;
  const b = We(), w = b == null ? void 0 : b.revisedBlocks, S = b == null ? void 0 : b.blockEdit, E = S == null ? void 0 : S.pendingEdits, T = b == null ? void 0 : b.editBlock, P = (b == null ? void 0 : b.findTerm) || "", N = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", I = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, x = !!(I != null && I.source.pages.has(e)), M = b == null ? void 0 : b.textMarks, $ = q(
    () => M ? ({ str: W }) => Ap(W, M(W), P) : P ? ({ str: W }) => Tn(W, P) : void 0,
    [P, M]
  ), F = R(c ?? bl), [O, B] = A(F.current);
  D(() => {
    c != null && Math.abs(c - F.current) >= 1e-3 && (F.current = c, B(c));
  }, [c]);
  const V = R(u);
  V.current = u;
  const K = R(null), ne = R((W) => {
    var ee;
    K.current = W, (ee = V.current) == null || ee.call(V, W);
  }).current, Z = R(null), re = R(`${t}@${n}`);
  Ne(() => {
    const W = `${t}@${n}`;
    re.current !== W && (re.current = W, o && Jg(K.current, Z.current));
  }, [o, n, t]), D(() => {
    o || Jr(Z.current);
  }, [o]), D(() => () => Jr(Z.current), []);
  const J = Math.max(120, Math.floor(t * O)), me = Math.max(J, Math.ceil(s || 0)), we = nt(d, t, J), le = q(
    () => Xp(f, t, J),
    [J, f, t]
  ), [ae, te] = A(null), ue = typeof v == "function", ge = ue ? m ?? null : ae, xe = (W) => {
    ue ? W !== (m ?? null) && (v == null || v(W)) : te((ee) => ee === W ? ee : W);
  }, j = q(
    () => le.find((W) => W.itemId === ge) || null,
    [ge, le]
  ), H = r === "translated" && ((ie = S == null ? void 0 : S.target) == null ? void 0 : ie.itemId) || "", C = q(
    () => H && le.find((W) => W.itemId === H) || null,
    [H, le]
  ), Y = Pg(K, o ? j : null, le, t), ce = (W) => {
    var ke, Ie, Me, De;
    if (W.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      xe(null);
      return;
    }
    if (W.buttons !== 0) {
      xe(null);
      return;
    }
    if ((Ie = (ke = W.target) == null ? void 0 : ke.closest) != null && Ie.call(ke, `.${il}`) || (De = (Me = W.target) == null ? void 0 : Me.closest) != null && De.call(Me, `.${ul}`)) return;
    const ee = W.currentTarget.getBoundingClientRect(), de = W.clientX - ee.left, he = W.clientY - ee.top;
    if (xg(Y, de, he)) return;
    const fe = _s(le, de, he);
    xe((fe == null ? void 0 : fe.itemId) || null);
  }, pe = (W) => {
    if (W.pointerType === "mouse") return;
    const ee = W.currentTarget.getBoundingClientRect(), de = _s(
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
      className: la,
      onPointerMoveCapture: ce,
      onPointerDown: pe,
      onDoubleClick: (W) => {
        const ee = b == null ? void 0 : b.zoomBlock;
        !ee || b != null && b.pointerTaken || !j || qe(j.highlight.region) === "figure" && (W.preventDefault(), ee(j.itemId));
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
          hd,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !x,
            customTextRenderer: $,
            renderAnnotationLayer: !1,
            className: Uc,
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
        o && a && k ? /* @__PURE__ */ h(
          gg,
          {
            layoutPage: g,
            pageState: p,
            width: t,
            height: J
          }
        ) : null,
        o && k && y ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(bg, { targets: le, edits: E, width: t, excludeId: C == null ? void 0 : C.itemId }) : null,
        o && C && S ? /* @__PURE__ */ h(
          Ag,
          {
            target: C,
            page: { width: t, height: J },
            edit: S,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (w != null && w.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: le.filter((W) => w.has(W.itemId)).map((W) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": W.itemId,
            style: { left: W.rect.left, top: W.rect.top, height: W.rect.height }
          },
          W.itemId
        )) }) : null,
        o && I && x ? /* @__PURE__ */ h(
          ya,
          {
            source: I.source,
            page: e,
            width: t,
            height: J,
            fontFamily: I.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: P,
            textMarks: M,
            coverWhileLoading: !0
          }
        ) : null,
        (se = b == null ? void 0 : b.pageLayers) == null ? void 0 : se.map((W) => /* @__PURE__ */ h(Rr, { children: W.render({ page: e, width: t, height: J, pane: N, active: o }) }, W.id)),
        /* @__PURE__ */ h(
          ag,
          {
            target: o && !(b != null && b.pointerTaken) && (j == null ? void 0 : j.itemId) !== (C == null ? void 0 : C.itemId) ? j : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: j && (w == null ? void 0 : w.get(j.itemId)) || 0,
            onEdit: T,
            onZoom: b == null ? void 0 : b.zoomBlock,
            frameRect: Y == null ? void 0 : Y.rect,
            placement: Y == null ? void 0 : Y.placement,
            tailTop: Y == null ? void 0 : Y.tailTop
          }
        )
      ]
    }
  );
}
const Gg = dn(Yg);
function Jg(e, t) {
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
const Zr = 5, Zg = "120% 0px", Qg = 120, ey = "25% 0px";
let Ds = 1;
const Fs = /* @__PURE__ */ new WeakMap();
function ty(e) {
  if (!e) return 0;
  const t = Fs.get(e);
  if (t) return t;
  const n = Ds;
  return Ds += 1, Fs.set(e, n), n;
}
function ny() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const ry = dd(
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
    onMissingPart: g,
    onLoadError: p,
    onNumPagesChange: k,
    activeRegion: y = null,
    regions: b = [],
    readerMetadata: w = null,
    hoveredRegionId: S = null,
    onHoverRegion: E,
    liveTranslation: T,
    showLiveTranslation: P = t === "source",
    liveTranslationPendingLabel: N = "",
    paneAction: I
  }, x) {
    Lc();
    const { file: M, loading: $, error: F } = Cf(n, r), O = `${n}\0${ty(M)}`, B = R(O);
    B.current = O;
    const [V, K] = A(null), ne = q(() => {
      const z = Pf(M);
      if (!z) return null;
      if ("ranged" in z) {
        const U = _c(z.ranged, {
          onFailure: () => K({ identity: O, retry: U.retry })
        });
        return { range: U };
      }
      return z;
    }, [M, n]), Z = (V == null ? void 0 : V.identity) === O ? V : null, [re, J] = A(0), me = re > 0;
    D(() => {
      if (!(!Z || !g))
        return g(t, { opened: me, retry: () => {
          K(null), Z.retry();
        } }), () => g(t, null);
    }, [Z, g, me, t]);
    const [we, le] = A(""), [ae, te] = A(null), [ue, ge] = A(480), xe = R(null), j = R(0), H = q(() => ny(), []), C = q(() => ({
      cMapUrl: cn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: cn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Ac,
      disableAutoFetch: !0
    }), []);
    Go(x, () => ae, [ae]), D(() => {
      const z = (be) => {
        j.current = be, ge(be);
      }, U = (be) => {
        const _e = Lh(be, j.current);
        if (_e !== "ignore") {
          if (xe.current && clearTimeout(xe.current), _e === "immediate") {
            z(be);
            return;
          }
          xe.current = setTimeout(() => z(be), Vc);
        }
      }, oe = !!(c && c >= 80);
      U(oe ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Re = !oe && i && typeof ResizeObserver < "u" ? new ResizeObserver((be) => {
        var _e, Be;
        U(((Be = (_e = be[0]) == null ? void 0 : _e.contentRect) == null ? void 0 : Be.width) ?? i.clientWidth);
      }) : null;
      return Re && i && Re.observe(i), () => {
        Re == null || Re.disconnect(), xe.current && clearTimeout(xe.current);
      };
    }, [c, i, a]);
    const Y = q(
      () => Nh(ue, o),
      [ue, o]
    ), [ce, pe] = A(() => /* @__PURE__ */ new Map()), [Q, ie] = A(() => /* @__PURE__ */ new Set()), [se, W] = A(() => /* @__PURE__ */ new Set()), ee = R(/* @__PURE__ */ new Map()), de = R(null), he = R(null), [fe, ke] = A(() => /* @__PURE__ */ new Set()), Ie = R(/* @__PURE__ */ new Map()), Me = _((z, U) => {
      pe((oe) => {
        if (oe.get(z) === U) return oe;
        const ye = new Map(oe);
        return ye.set(z, U), ye;
      });
    }, []), De = _((z, U) => {
      const oe = ee.current, ye = oe.get(z), Re = [de.current, he.current];
      if (ye)
        for (const be of Re)
          try {
            be == null || be.unobserve(ye);
          } catch {
          }
      if (U) {
        oe.set(z, U);
        for (const be of Re)
          try {
            be == null || be.observe(U);
          } catch {
          }
      } else
        oe.delete(z);
    }, []), Te = R(/* @__PURE__ */ new Map()), Ke = _((z) => {
      const U = Te.current;
      let oe = U.get(z);
      return oe || (oe = (ye) => De(z, ye), U.set(z, oe)), oe;
    }, [De]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Ie.current, U = new IntersectionObserver(
        (oe) => {
          const { entering: ye, leaving: Re } = wp(oe, (be) => ee.current.get(be));
          if ((ye.length || Re.length) && ie((be) => {
            let _e = null;
            for (const Be of ye)
              be.has(Be) || (_e = _e || new Set(be), _e.add(Be));
            for (const Be of Re)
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
          for (const be of Re)
            z.has(be) || z.set(be, setTimeout(() => {
              z.delete(be), W((_e) => {
                if (!_e.has(be)) return _e;
                const Be = new Set(_e);
                return Be.delete(be), Be;
              });
            }, Qg));
        },
        { root: i, rootMargin: Zg, threshold: 0 }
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
            for (const Re of U) {
              const be = Lr(Re.target);
              !Number.isFinite(be) || Re.isIntersecting === oe.has(be) || (ye = ye || new Set(oe), Re.isIntersecting ? ye.add(be) : ye.delete(be));
            }
            return ye || oe;
          });
        },
        { root: i, rootMargin: ey, threshold: 0 }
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
    Ne(() => {
      J(0), le(""), ie(/* @__PURE__ */ new Set()), W(/* @__PURE__ */ new Set()), pe(/* @__PURE__ */ new Map()), ee.current.clear();
      const z = Ie.current;
      for (const U of z.values()) clearTimeout(U);
      z.clear(), k == null || k(0, t);
    }, [O, k, t]);
    const gt = _(
      (z) => {
        if (B.current !== O) return;
        const U = z.numPages;
        J(U), le(""), k == null || k(U, t), f == null || f({ numPages: U, pane: t }), v && typeof z.getPage == "function" && v(z, t), m && typeof z.getOutline == "function" && yp(z).then((oe) => {
          B.current === O && m(oe, t);
        }, () => {
        });
      },
      [O, f, m, v, k, t]
    ), ct = _(
      (z) => {
        if (B.current !== O) return;
        const U = (z == null ? void 0 : z.message) || "PDF 解析失败";
        le(U), J(0), k == null || k(0, t), p == null || p(z, t);
      },
      [O, p, k, t]
    ), Xe = q(
      () => re > 0 ? Array.from({ length: re }, (z, U) => U + 1) : [],
      [re]
    );
    D(() => {
      typeof IntersectionObserver < "u" || W(new Set(Xe));
    }, [Xe]);
    const ot = q(
      () => et(y, w, t),
      [y, w, t]
    ), Ye = q(() => {
      const z = /* @__PURE__ */ new Map();
      for (const U of b) {
        const oe = et(U, w, t);
        if (!oe) continue;
        const ye = z.get(oe.box.page) || [];
        ye.push(oe), z.set(oe.box.page, ye);
      }
      return z;
    }, [t, w, b]), at = q(() => {
      const z = /* @__PURE__ */ new Set();
      if (!S) return z;
      for (const [U, oe] of Ye)
        oe.some((ye) => ye.itemId === S) && z.add(U);
      return z;
    }, [S, Ye]), ze = q(() => {
      if (re === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Xe);
      if (Q.size === 0) {
        const ye = Math.min(re, Zr * 2 + 1);
        return new Set(Array.from({ length: ye }, (Re, be) => be + 1));
      }
      const U = /* @__PURE__ */ new Set(), oe = l === "off" ? Zr : Zr * 2;
      for (const ye of Q)
        for (let Re = -oe; Re <= oe; Re++) {
          const be = ye + Re;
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
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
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
                md,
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
                        Gg,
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
                          hoveredRegionId: S && at.has(z) ? S : null,
                          onHoverRegion: E,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: P,
                          liveTranslationMissing: Um(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const oe = ce.get(z) ?? bl, ye = Math.max(120, Math.floor(Y * oe)), Re = Math.max(ye, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ke(z),
                        [Ae]: z,
                        [Ce]: t,
                        [Ar]: ye,
                        className: `${la} is-placeholder`,
                        style: {
                          width: Y,
                          height: Re,
                          minHeight: Re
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
), Bs = dn(ry), oy = 2e3, ay = 6, sy = 500, zs = "reader-react-resizing";
function iy(e, t) {
  const n = R(null), r = R(null);
  Ne(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const w = cy(e), S = rn(e, w);
      if (!S) return;
      s = { pane: w, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, v = 0, g = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((w) => {
      let S = !1;
      for (const E of w) {
        const T = Math.round(E.contentRect.height);
        p.has(E.target) && p.get(E.target) !== T && (S = !0), p.set(E.target, T);
      }
      S && Bt(e, c, "auto", i);
    }), y = () => {
      var w;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(zs);
      for (const S of Hs) e.removeEventListener(S, y);
      ((w = r.current) == null ? void 0 : w.stop) === y && (r.current = null);
    }, b = () => {
      Bt(e, c, "auto", i);
      const w = e.scrollHeight;
      v = w === m ? v + 1 : 0, m = w;
      const S = performance.now() - g;
      v >= ay && (w !== f || S > sy) || S > oy ? y() : u = requestAnimationFrame(b);
    };
    for (const w of Hs) e.addEventListener(w, y, { passive: !0 });
    for (const w of Array.from(e.children)) k == null || k.observe(w);
    e.classList.add(zs), r.current = { ...s, stop: y }, d = setTimeout(() => {
      d = null, g = performance.now(), f = e.scrollHeight, m = f, v = 0, u = requestAnimationFrame(b);
    }, Vc);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function cy(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ae}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ce) || null;
  }
  return null;
}
const Hs = ["wheel", "touchstart", "keydown", "pointerdown"], ly = 3;
function wl(e, t) {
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
      if (Math.hypot(l, u) < ly) return;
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
function uy(e) {
  D(() => {
    if (e)
      return wl(e, (t) => {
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
function dy(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function fy(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Ze)) && ((n = e.hasAttribute) != null && n.call(e, Ce)));
}
function hy(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!fy(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Ze}[${Ce}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = dy(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function my(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function py(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const Us = 12;
function ba(e) {
  return Array.from(e.querySelectorAll(`.${Ze}[${Ce}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function gy(e) {
  const t = e.getBoundingClientRect();
  return ba(e).map((n) => {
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
function yy(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function by(e, t) {
  return e ? ba(e).find((n) => n.getAttribute(Ce) === t) ?? null : null;
}
function wy({ shellEl: e }) {
  const [t, n] = A([]), r = R(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = gy(e);
      n((i) => yy(i, s) ? i : s);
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
        for (const d of ba(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(vy, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function vy({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Us * 2), r = my(e, n), o = R(null);
  if (!r) return null;
  const a = (f) => {
    const m = by(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, v;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (v = (m = f.currentTarget).setPointerCapture) == null || v.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + py(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, v, g;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (g = (v = f.currentTarget).releasePointerCapture) == null || g.call(v, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), v = f.clientX - m.left, g = e.width * 0.8;
    a(e.scrollLeft + (v < r.offset ? -g : g));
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
      style: { left: e.left + Us, width: n },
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
function vl(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function ky(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Sy({ compare: e, onDone: t }) {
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: vl(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(kr, { ...Pe, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(Ld, { ...Pe, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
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
            /* @__PURE__ */ h(kr, { ...Pe, "aria-hidden": !0 }),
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
            /* @__PURE__ */ h(mt, { ...Pe, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function js({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = ky(t), a = [e === "compare" ? "对比" : "正在读", r, vl(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function Ty({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return Ne(() => {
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
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(js, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(js, { role: "reading", ...n }) }) : null
  ] });
}
const Ey = () => () => {
}, qs = () => null;
function xy({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function My(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Ry(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Py(e) {
  const t = We(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, v = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Kn, g = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), y = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, b = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, E = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, P = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", N = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, I = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), M = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), $ = t == null ? void 0 : t.onPdfOutline, F = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), B = e.regions ?? (t == null ? void 0 : t.regions) ?? [], V = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), K = (t == null ? void 0 : t.regionHover) ?? null, [ne, Z] = A(null), re = Wt(
    K ? K.subscribe : Ey,
    K ? () => K.get().itemId : qs,
    K ? () => K.get().itemId : qs
  ), J = K ? re : ne, me = _((j) => {
    K ? K.set(j, "pdf") : Z(j);
  }, [K]), we = xy({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), ae = Number.isFinite(p) && p > 0 ? My(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !we.compareMode && g === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  iy(m, ae), hy(m, we.compareMode), uy(m);
  const [te, ue] = A({}), ge = _((j, H) => {
    ue((C) => ({ ...C, [j]: H }));
  }, []), xe = [we.showSource && te.source, we.showTranslated && te.translated].filter((j) => !!j);
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: f,
        className: Hc,
        "data-reader-region-count": B.length,
        "data-reader-structured-region-count": B.filter(Pr).length,
        "data-reader-metadata-ready": V ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${ca} reader-mode-${we.mode}`,
              "data-reader-mode": we.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                y ? /* @__PURE__ */ h(
                  Bs,
                  {
                    pane: "source",
                    url: E,
                    preloadedFile: N,
                    userZoom: v,
                    visible: we.showSource,
                    scrollRoot: m,
                    pageWidthOverride: ae,
                    spread: g,
                    rowHeights: we.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: w ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: M,
                    onOutline: S ? void 0 : $,
                    onDocument: S ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: O,
                    regions: (S == null ? void 0 : S.regions) ?? B,
                    readerMetadata: V,
                    hoveredRegionId: J,
                    onHoverRegion: me,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Ry(a) : "",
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
                  S ? `compare:${S.url}` : "source"
                ) : null,
                b ? /* @__PURE__ */ h(
                  Bs,
                  {
                    pane: "translated",
                    url: P,
                    preloadedFile: I,
                    userZoom: v,
                    visible: we.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: ae,
                    spread: g,
                    rowHeights: we.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: M,
                    onOutline: T ? void 0 : $,
                    onDocument: T ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: O,
                    regions: B,
                    readerMetadata: V,
                    hoveredRegionId: J,
                    onHoverRegion: me,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(wy, { shellEl: m }),
          S ? /* @__PURE__ */ h(Ty, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    xe.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: xe.every((j) => j.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(G, { variant: "ghost", size: "sm", onClick: () => xe.forEach((j) => j.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Iy = 72, tr = 1500, Ny = 2e3, Ay = 1200;
function _y(e, t) {
  return e - t < Iy;
}
function Ly(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Cy(e, t) {
  const [n, r] = A(!0), o = R(null), a = R(!1), s = R(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var w;
    const u = (w = e.current) == null ? void 0 : w.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (_y(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(tr)));
    }, v = () => {
      a.current && (a.current = !1, c(tr));
    }, g = (S) => {
      s.current = S.target instanceof Element && Ly(S.target), s.current && (i(), r(!0));
    }, p = (S) => {
      var P;
      const E = S.relatedTarget;
      if (E instanceof Node && ((P = e.current) != null && P.contains(E))) return;
      const T = s.current;
      s.current = !1, T && !a.current && c(tr);
    }, k = () => {
      a.current || (r(!0), c(tr));
    }, y = () => {
      s.current = !1;
    }, b = e.current;
    return c(Ny), b == null || b.addEventListener("focusin", g), b == null || b.addEventListener("focusout", p), b == null || b.addEventListener("pointerdown", y), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", v), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", g), b == null || b.removeEventListener("focusout", p), b == null || b.removeEventListener("pointerdown", y), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", v), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = R(t);
  return D(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(Ay)));
  }, [t, c]), n;
}
const en = [
  { id: "source", label: "原文", Icon: bc },
  { id: "compare", label: "对照", Icon: wc },
  { id: "translated", label: "译文", Icon: vc }
];
function $y(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function kl(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Sl({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = $y(e.state);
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
            /* @__PURE__ */ h(Cd, { ...ve, "aria-hidden": !0 }),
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
            /* @__PURE__ */ h($d, { ...ve, "aria-hidden": !0 }),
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
        /* @__PURE__ */ h(Od, { ...ve, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Oy(e) {
  const t = We(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = R(null), l = Cy(c, n);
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
          const m = n === u, v = kl({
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
        /* @__PURE__ */ h(Sl, { liveTranslation: a, completion: s })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Tl({ children: e }) {
  const [t, n] = A(!1), r = R(null), o = () => n(!1);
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
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(Dd, { ...ve, "aria-hidden": !0 }) }),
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
const El = [];
function Dy() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = El;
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
function Ws(e, t) {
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
function Fy(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function By(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function zy(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Hy(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Uy(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function jy(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function qy(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Or = qt(null), xl = qt(null);
function Wy({ api: e, store: t, children: n }) {
  const r = q(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Or.Provider, { value: r, children: n });
}
function Je() {
  const e = Et(Or);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Ky = () => () => {
}, Ks = () => El;
function Vy(e) {
  return Wt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Dr() {
  var t;
  const e = (t = Et(Or)) == null ? void 0 : t.store;
  return Wt((e == null ? void 0 : e.subscribe) ?? Ky, (e == null ? void 0 : e.getSnapshot) ?? Ks, (e == null ? void 0 : e.getSnapshot) ?? Ks);
}
function pt(e) {
  var a;
  const t = (a = Et(Or)) == null ? void 0 : a.store, n = Et(xl);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Xy extends fd {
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
const Yy = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ee, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Xy, { id: n, children: /* @__PURE__ */ h(Gy, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Gy({ id: e, title: t, children: n }) {
  const r = q(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(xl.Provider, { value: r, children: n });
}
let nr = null;
function Jy() {
  return nr || (nr = import("marked").catch((e) => {
    throw nr = null, e;
  })), nr;
}
function Zy(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Qy(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Zy(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Ml(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: a } = await Jy(), { text: s, slots: i } = Rc(t, { bareLatex: !0 }), c = String(n ? a.parseInline(s, { async: !1 }) : a.parse(s, { async: !1 })), l = i.length ? await Pc(c, i) : c;
        o && Qy(r, l, "");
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
function Rl(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function eb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [a, s] = A(null), [i, c] = A(null), [l, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [m, v] = A(0), g = _(() => v((I) => I + 1), []), p = R(t);
  p.current = t;
  const k = R(r);
  k.current = r, D(() => {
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
  const y = (I) => {
    throw u(I instanceof Error ? I.message : String(I)), I;
  }, b = _(async (I, x, M) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const $ = await e.create({ documentId: t, anchor: I, body: x, ...M ? { source: M } : {} }).catch(y);
    return p.current === t && o((F) => rr([...F.filter((O) => O.id !== $.id), $])), $;
  }, [e, t]), w = _(async (I, x) => {
    if (!e) return null;
    u("");
    const M = await e.update(t, I, { body: x }).catch(y);
    return p.current === t && o(($) => rr($.map((F) => F.id === M.id ? M : F))), M;
  }, [e, t]), S = _(async (I, x) => {
    if (e) {
      if (I === At) {
        if (!i) return;
        const M = await b(i, x);
        c(null), s({ id: M.id, editing: !1 });
        return;
      }
      await w(I, x), s({ id: I, editing: !1 });
    }
  }, [e, i, b, w]), E = _(async (I) => {
    if (I === At) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, I).catch(y), o((x) => x.filter((M) => M.id !== I)), s((x) => (x == null ? void 0 : x.id) === I ? null : x));
  }, [e, t]), T = _(async (I, x) => {
    const M = k.current.find((F) => F.id === I);
    if (!e || !M) return;
    const $ = (F) => o((O) => rr(O.map((B) => B.id === I ? { ...B, anchor: F } : B)));
    u(""), $(x);
    try {
      await e.update(t, I, { anchor: x });
    } catch (F) {
      if (p.current !== t) return;
      $(M.anchor), u(`便签没挪成：${F instanceof Error ? F.message : String(F)}`);
    }
  }, [e, t]), P = _((I) => {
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
      reload: g,
      create: b,
      save: S,
      updateBody: w,
      move: T,
      remove: E,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: E,
      startDraft: P,
      close: N
    }),
    [e, r, a, i, l, d, g, b, S, w, T, E, P, N]
  );
}
const tb = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function nb(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(tb, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function wa({ body: e, onCite: t }) {
  const n = R(null);
  return Ml(n, q(() => nb(e), [e])), /* @__PURE__ */ h(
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
      "aria-label": e ? `笔记：${Rl(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(kc, { ...Pe, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(mt, { ...Pe, "aria-hidden": !0 }) })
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
          /* @__PURE__ */ h(wa, { body: e.body, onCite: a }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ L(G, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Qo, { ...Pe, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(Nr, { ...Pe, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(yc, { ...Pe, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function rb(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: a } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), s = a.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (s == null ? void 0 : s.role) === "assistant" ? s.text : "";
}
const Pl = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), Qr = /* @__PURE__ */ new Map();
function ob({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const a = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [s, i] = A(() => Qr.get(a) ?? null), [c, l] = A("");
  D(() => {
    if (Qr.has(a)) return;
    let d = !0;
    return rb(t, n, e).then(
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
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: Pl(e) }),
    s ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(wa, { body: s, onCite: o ?? void 0 }) }) : null,
    c || s !== null && !s ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function ab({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: a, onMark: s, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, v = Pl(c), g = () => {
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
      toggle: (k) => a(k ? m : null),
      body: () => /* @__PURE__ */ h(ob, { mark: c, port: n, documentId: r, onOpen: g, onCite: i }),
      away: g
    };
  });
}
const sb = 34, ib = 250, cb = 372, lb = 10;
function br(e, t = "right") {
  const n = Math.min(cb, Math.floor(e) - lb);
  return n >= ib ? { room: "wide", side: t, width: n } : n >= sb ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function Il(e) {
  const t = e == null ? void 0 : e.closest(`.${Ze}`);
  if (!e || !t) return br(0);
  const n = e.getBoundingClientRect(), r = t.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && n.left + n.width / 2 < r.left + r.width / 2 ? br(n.left - r.left, "left") : br(r.right - n.right);
}
function ub(e, t = null) {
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
const db = "retainpdf:reader:favorites:v1:", fb = 500, va = 2e3;
function ka() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Nl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${db}${t}` : "";
}
function hb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, va), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Pn(e, t = ka()) {
  const n = Nl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = hb(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const No = /* @__PURE__ */ new Set();
function mb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return No.add(n), () => {
    No.delete(n);
  };
}
function Al(e, t, n) {
  const r = Nl(e), o = t.slice(0, fb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...No]) a(e);
  return o;
}
function pb(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, va);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function gb(e, t, { storage: n = ka(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = bb } = {}) {
  const a = Pn(e, n), s = `${t.text || ""}`.trim().slice(0, va), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || pb(a, s, i) ? a : Al(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function yb(e, t, n = ka()) {
  return Al(e, Pn(e, n).filter((r) => r.id !== t), n);
}
function bb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function wb(e) {
  const [t, n] = A(() => Pn(e));
  D(() => (n(Pn(e)), mb(e, () => n(Pn(e)))), [e]);
  const r = _(
    (a) => n(gb(e, a)),
    [e]
  ), o = _((a) => n(yb(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const or = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function vb(e, t) {
  const [n, r] = A([]), [o, a] = A(""), [s, i] = A({ status: "loading", message: "" }), [c, l] = A(0), u = _(() => l((v) => v + 1), []), d = R(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let v = !1;
    return e.list(t).then(
      (g) => {
        v || (r(g), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (g) => {
        if (v) return;
        const p = (g == null ? void 0 : g.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: or(g) }), p || a(`高亮没读出来：${or(g)}`);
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
    const g = { ...v, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, g]);
    try {
      const p = await e.create(t, v);
      return r((k) => k.map((y) => y.id === g.id ? p : y)), p;
    } catch (p) {
      return r((k) => k.filter((y) => y.id !== g.id)), a(or(p)), null;
    }
  }, [e, t]), m = _(async (v) => {
    if (!e || !t || v.startsWith("pending-")) return !1;
    let g;
    r((p) => (g = p.find((k) => k.id === v), p.filter((k) => k.id !== v)));
    try {
      return await e.remove(t, v), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (g && r((k) => [...k, g]), a(or(p)), !1);
    }
  }, [e, t]);
  return q(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const In = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function _l(e, t) {
  const n = In(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === In(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Ll(e) {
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
function kb({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && _l(u, i)) ?? null;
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
function vM(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function Sb(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Tb(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function kM(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Sb(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(Tb(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const SM = "page", Eb = "retainpdf:reader:annotation-draft:v1:", Vs = /* @__PURE__ */ new Map();
function xb(e) {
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
function Mb(e) {
  const t = Vs.get(e);
  if (t) return t;
  const n = `${Eb}${e}:`, r = e ? xb(n) : /* @__PURE__ */ new Map(), o = {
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
  return Vs.set(e, o), o;
}
const eo = (e, t) => e.trim() === t.trim();
function Rb({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = A({}), [u, d] = A({}), f = Mb(e), m = R({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const v = R(/* @__PURE__ */ new Map()), g = R(/* @__PURE__ */ new Map()), p = R(/* @__PURE__ */ new Map()), k = R(/* @__PURE__ */ new Set()), y = _((E) => {
    const { key: T } = E, P = () => g.current.has(T) ? g.current.get(T) : (m.current.annotations.find((M) => M.key === T) ?? E).note, N = async () => {
      const M = f.get(T);
      if (!M || k.current.has(T)) return;
      const $ = P(), F = ($ == null ? void 0 : $.body) ?? "";
      let O = M.text.trim(), B = !1;
      if (!(eo(O, M.base) && !p.current.has(T)) && !eo(O, F)) {
        if (F.trim() && !eo(F, M.base) && F.trim() !== p.current.get(T) && (O = O ? `${F.trim()}

${O}` : F.trim(), B = !0), $)
          O ? g.current.set(T, await s($.id, O)) : E.highlight && (await i($), g.current.set(T, null));
        else if (O && E.highlight) {
          const { status: ne } = m.current.notesLoad;
          if (m.current.documentId === e && ne !== "ready") throw new Error(ne === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          g.current.set(T, await a(Ll(E.highlight), O));
        }
        p.current.set(T, O);
      }
      const K = f.get(T);
      K && K.text !== M.text ? f.set(T, { text: B ? `${O}

${K.text}` : K.text, base: O }) : f.set(T, null), B && d((ne) => ({ ...ne, [T]: (ne[T] ?? 0) + 1 }));
    }, I = (v.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(N).then(
      () => l((M) => {
        if (!(T in M)) return M;
        const { [T]: $, ...F } = M;
        return F;
      }),
      (M) => {
        throw l(($) => ({ ...$, [T]: M instanceof Error ? M.message : String(M) })), M;
      }
    );
    v.current.set(T, I);
    const x = () => {
      v.current.get(T) === I && (v.current.delete(T), g.current.delete(T));
    };
    return I.then(x, x), I;
  }, [e, f, a, s, i]), b = _(async (E) => {
    k.current.add(E.key);
    const T = v.current.get(E.key);
    if (!T) return E.note;
    let P = E.note;
    return await T.catch(() => {
    }).then(() => {
      g.current.has(E.key) && (P = g.current.get(E.key));
    }), P;
  }, []), w = _((E, T) => {
    if (!T) {
      k.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: P, ...N }) => N);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const E of f.keys()) {
        const T = m.current.annotations.find((P) => P.key === E);
        T && y(T).catch(() => {
        });
      }
  }, [S, f]), q(() => ({ drafts: f, failures: c, merges: u, flush: y, close: b, closed: w }), [f, c, u, y, b, w]);
}
const Pb = 6e3;
function Ib(e) {
  const [t, n] = A(null), r = R(0), o = R(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Pb);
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
const On = "annotations", Cl = qt(null);
function Yn() {
  const e = Et(Cl);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Nb() {
  var e;
  try {
    const t = Ge();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Ab({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: a } = Je(), s = q(Nb, []), i = vb(s.highlights, t), c = eb({ port: s.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = wb(n), f = q(
    () => kb({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), m = R(0), v = R({}), [g, p] = A(null), [k, y] = A(null), [b, w] = A(null), { removed: S, offerUndo: E, undo: T } = Ib(n), [P, N] = A(""), [I, x] = A(null), [M, $] = A(!1), F = q(() => ({ host: I, setHost: x, taken: M, setTaken: $ }), [I, M]);
  D(() => {
    p(null), y(null), w(null), N("");
  }, [n]), D(() => {
    if (!P) return;
    const Q = setTimeout(() => N(""), 4e3);
    return () => clearTimeout(Q);
  }, [P]);
  const O = _((Q, ie) => {
    m.current += 1, p({ key: Q, from: ie, serial: m.current });
  }, []), { close: B, open: V } = c, K = _((Q) => {
    w(Q), Q && (B(), y(null));
  }, [B]);
  D(() => {
    (V || k) && w(null);
  }, [V, k]);
  const ne = q(() => ({ open: b, setOpen: K }), [b, K]), Z = _((Q) => {
    var W;
    const ie = `highlight:${Q.id}`;
    B(), y(ie);
    const se = (W = a == null ? void 0 : a.closest(".reader-stage")) != null && W.querySelector(":scope > .reader-book") ? null : a;
    o !== On && se && Il(se.querySelector(Dt(Q.page, Q.pane))).room === "wide" || (O(ie, "page"), r(On));
  }, [r, O, o, a, B]), re = !!(s.notes && t), { create: J, updateBody: me, remove: we } = c, le = _(async (Q) => {
    await we(Q.id);
    const ie = i.highlights.some((se) => _l(Q, se)) ? "批注" : "笔记";
    E(ie, async () => {
      await J(Q.anchor, Q.body, Q.source);
    });
  }, [i.highlights, we, J, E]), ae = Rb({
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
      d(W.id), E("收藏", async () => u(W));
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
      const ke = (he == null ? void 0 : he.anchor) ?? Ll(se);
      ee = await ue(se.id);
      let Ie = !ee;
      if (!ee && !he) return;
      E(ee ? "高亮" : "批注", async () => {
        const { id: Me, createdAt: De, ...Te } = se;
        if (!Ie && !await te(Te)) throw new Error("高亮没存成");
        Ie = !0, fe && await J(ke, fe, he == null ? void 0 : he.source);
      });
    } catch (he) {
      throw N(`没删成：${he instanceof Error ? he.message : String(he)}`), he;
    } finally {
      j(ie, ee);
    }
  }, [d, u, le, ue, we, te, J, E, ge, xe, j]), C = _(async (Q) => {
    const ie = f.find(({ note: se }) => (se == null ? void 0 : se.id) === Q);
    ie != null && ie.note ? ie.highlight ? await le(ie.note) : await H(ie) : await we(Q);
  }, [f, we, le, H]), Y = q(() => ({ ...c, remove: C }), [c, C]), ce = !!(s.highlights && t), pe = q(
    () => ({ canHighlight: ce, canWrite: re, highlights: i, notes: Y, annotations: f, focus: g, point: O, editing: k, setEditing: y, annotate: Z, saver: ae, remove: H, removed: S, undo: T, offerUndo: E, top: F, margin: ne, problem: P, bridge: v }),
    [ce, re, i, Y, f, g, O, k, Z, ae, H, S, T, E, F, ne, P]
  );
  return /* @__PURE__ */ h(Cl.Provider, { value: pe, children: e });
}
const _b = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ab, { children: /* @__PURE__ */ h(Yy, { extensions: t }) });
});
function $l([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Lb(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Ol(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => $l(o, t));
}
function Cb(e, t, n = 0.06) {
  var v, g;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (v = e.sentenceBoxes) != null && v.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((p) => p[3] - p[1]).sort((p, k) => p - k), s = (g = e.sentenceBoxes) != null && g.length ? a[Math.floor(a.length / 2)] : 0;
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
function $b(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Ob = 4200, Db = 314, Fb = 1.1;
function Bb(e) {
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
function zb({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Cb(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Db, Math.round(a.width * r.width * Fb));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Vn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Ol(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: $b(i, a) }, c))
  ] });
}
function Hb({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = R(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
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
function Ub({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = R(/* @__PURE__ */ new Map()), [c, l] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = R(/* @__PURE__ */ new Map()), f = R(() => null);
  f.current = (y) => {
    var w, S;
    const b = y.itemId ? n.find((E) => E.itemId === y.itemId) : null;
    return ((w = et(b, r, "source")) == null ? void 0 : w.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((E) => E.page === y.page)) ?? null;
  };
  const m = R(() => null);
  m.current = (y, b) => {
    const w = y.itemId ? n.find((T) => T.itemId === y.itemId) : null, S = et(w, r, "translated"), E = S && S.box.page === b ? nt(S, 1, 1) : null;
    return E ? [E] : null;
  };
  const v = _(async (y) => {
    const b = f.current(y);
    if (b || !y.page || !a) return b;
    const w = y.page;
    return d.current.has(w) || d.current.set(w, a.getPage(w).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(w);
  }, [a]);
  D(() => {
    if (!c) return;
    const y = setTimeout(() => l(null), Ob);
    return () => clearTimeout(y);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const g = _((y) => {
    const b = Lb(y, s);
    if (!b) return;
    const { pane: w, page: S } = b;
    o(S, w, "出处");
    const E = Date.now();
    if (w === "translated") {
      const T = m.current(y, S);
      T ? l({ pane: w, page: S, boxes: T, serial: E }) : v(y).then((P) => l({ pane: w, page: S, boxes: P && y.blockBox ? [$l(y.blockBox, P)] : [], serial: E }));
      return;
    }
    v(y).then((T) => l({ pane: w, page: S, boxes: Ol(y, T), serial: E }));
  }, [o, v, s]), p = _(async (y) => {
    let b = i.current.get(y);
    !b && u && t && ([b] = await u(t, [y]).catch(() => []), b && i.current.set(y, b)), b && g(b);
  }, [u, t, g]);
  return { citations: q(() => u && t ? {
    resolve: async (y) => {
      const b = await u(t, y);
      for (const w of b) i.current.set(w.ref, w);
      return b.map(Bb);
    },
    open: (y) => {
      const b = i.current.get(y.ref);
      b && g(b);
    },
    preview: a ? (y) => {
      const b = i.current.get(y.ref);
      return b != null && b.page ? /* @__PURE__ */ h(zb, { pdf: a, citation: b, sizeOf: v }) : null;
    } : void 0
  } : void 0, [u, t, g, a, v]), flash: c, openRef: u && t ? p : null };
}
async function Sa(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const a = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (a) return Cg(a, t, r);
  const s = o ?? document.querySelector(`[${Ce}="${n}"] [${Ae}="${t}"] canvas`);
  if (!s) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return $g(s, r);
}
const jb = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Xs = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function qb(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(jb, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Wb(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Wb(e) {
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
    t += Xs.test(o) || Xs.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Kb = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Ys(e) {
  return Kb.test(e);
}
function Vb(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Xb(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Ys(c.text) || Vb(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) Ys(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Yb(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Gs(s) : null;
    i && Gb(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Gs(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function Gs(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Gb(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Ao = ".textLayer, .reader-layout-page, .reader-html-page", ar = ".reader-layout-page", Js = "svg.reader-layout-math";
function _o(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Jb(e) {
  var t, n;
  return ((t = _o(e.startContainer)) == null ? void 0 : t.closest(Ao)) ?? ((n = _o(e.endContainer)) == null ? void 0 : n.closest(Ao)) ?? null;
}
const Zb = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Qb = /^[\p{Script=Latin}\p{N}(\[$]/u;
function ew(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Js}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(Js))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const g = l.textContent || "", p = l.firstChild;
      let k = 0, y = g.length;
      p && p === e.startContainer && (k = e.startOffset), p && p === e.endContainer && (y = e.endOffset), u = g.slice(k, y), m = l.getAttribute("y");
      let b = 0;
      try {
        b = ((s = l.getComputedTextLength) == null ? void 0 : s.call(l)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, k > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const v = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && v !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const g = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > g * 0.2 && Zb.test(n) && Qb.test(u) && (n += " ");
    }
    n += u, r = m, o = v, a = f;
  }
  return n;
}
function tw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = _o(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(ar)) ?? (n != null && n.querySelector(ar) ? n : null);
  if (r) {
    const o = r.matches(ar) ? [r] : [...r.querySelectorAll(ar)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => ew(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Dl(e) {
  return qb(tw(e));
}
const nw = 4e3;
function rw(e, t, n) {
  if (e.length) {
    const o = bp(e, n), a = o ? ha(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Zs(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ae}]`)) ?? null;
  return r ? { text: Dl(e).slice(0, nw), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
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
function ow({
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
    section: rw(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const aw = 50, Lo = 1, sw = 200;
function iw(e, t) {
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
function Qs(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function ei(e, t, n) {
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
const cw = 8;
function ti(e, t) {
  const n = Qs(e), r = Qs(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = ei(n.chars, r, !1), s = ei(n.chars, r, !0), i = Math.min(cw, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function ni(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function lw(e, t, n, r, o, a = 0) {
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
      const g = i < f ? f - i : i > v ? i - v : 0, p = s < d ? d - s : s > m ? s - m : 0, k = g * 4 + p;
      (!c || k < c.distance) && (c = { index: u.index, distance: k });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function uw(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Lo), a = Math.min(r, n[1] + Lo);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function dw(e, t, n) {
  if (e.selection) {
    const s = ti(e.sourceText, e.selection);
    if (s) return ni(t, s, "source");
    const i = t.every((c) => c.translated) ? ti(e.translatedText, e.selection) : null;
    return i ? ni(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = lw(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const fw = 1200;
function hw(e, t, n = fw) {
  return Promise.race([mw(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function mw(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < sw) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Pr(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Lo || i > aw || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (v, g) => `${e.itemId}#${g + 1}`), l = iw(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((v) => ({ ...v, translated: null })), d = et(a, o, e.pane), f = d ? nt(d, 1, 1) : null, m = dw(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? uw(e, u, m) : e;
  } catch {
    return e;
  }
}
function pw(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ae}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ae)) || 0, i = (o.closest(`[${Ce}]`) ?? o).getAttribute(Ce) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Fl({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = A(null), a = R(null), s = R(null);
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
      return pw(l, u);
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
        const f = Lg(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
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
const ri = 5e4, gw = 2e4;
function to(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function TM(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function yw(e, t = null) {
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
function bw(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Bl(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function EM(e, t) {
  var r;
  const n = Bl(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function xM(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function ww(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? vw(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function vw(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function kw(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = ww(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: bw(o.selection, n),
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
function Sw(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: to(e.question.text, ri), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: to(e.answer.text, ri),
      thought: e.answer.thought ? to(e.answer.thought, gw) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Tw(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Ew(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function xw(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Mw(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Rw = 50, zl = 2, no = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Pw() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function oi(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Iw({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = A(!1), [i, c] = A(no), [l, u] = A(!1), [d, f] = A(""), [m, v] = A("idle"), [g, p] = A(null), [k, y] = A(0), [b, w] = A([]), S = _((j) => {
    p(j), w([]);
  }, []), E = _((j) => w((H) => [...H, j].slice(-zl)), []), [T, P] = A(() => /* @__PURE__ */ new Map()), N = R(/* @__PURE__ */ new Set()), I = R(/* @__PURE__ */ new Map()), x = (j) => {
    if (!j) return null;
    const H = I.current.get(j);
    return H || (M.current.records.some((C) => C.message_id === j) ? j : null);
  }, M = R(i);
  M.current = i;
  const $ = R(t);
  $.current = t;
  const F = R(0), O = _(async (j, H, C, Y = []) => {
    if (!r) return;
    const ce = await r.messages(j.conversation_id, { limit: Rw, ...C ? { beforeSeq: C } : {} }), pe = [...ce.messages, ...Y];
    F.current += 1;
    const Q = {
      conversation: j,
      main: H ?? j,
      records: pe,
      compactions: ce.compactions || [],
      hasMore: ce.has_more,
      key: `${j.conversation_id}:${F.current}`,
      initial: kw(pe, ce.compactions || [], $.current.documentId)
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
    S(j), B();
  }, [B]), K = R(t.documentId);
  D(() => {
    K.current !== t.documentId && (K.current = t.documentId, M.current = no, c(no), S(null), P(/* @__PURE__ */ new Map()), I.current.clear(), a && B());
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
      const se = Ew(
        await o.list({ source_conversation_id: C.conversation_id, created_after: Tw(j.startedAt) }).catch(() => []),
        N.current
      );
      for (const ee of se) N.current.add(ee.id);
      Y = se.map((ee) => ee.id);
      const W = j.answerId;
      se.length && W && P((ee) => new Map(ee).set(W, se));
    }
    const ce = Sw({ ...j, memoryIds: Y }, $.current.documentId, Pw(), x(j.editedFrom));
    let pe;
    try {
      pe = await r.append(C.conversation_id, ce);
    } catch (se) {
      if (C.kind !== "side" || !/ask_conversation_not_open/.test(oi(se))) throw se;
      await r.reopen(C.conversation_id), pe = await r.append(C.conversation_id, ce);
    }
    const [Q, ie] = pe.messages;
    j.questionId && Q && I.current.set(j.questionId, Q.message_id), j.answerId && ie && I.current.set(j.answerId, ie.message_id), c((se) => {
      var W;
      return ((W = se.conversation) == null ? void 0 : W.conversation_id) === C.conversation_id ? { ...se, conversation: pe.conversation, records: [...se.records, ...pe.messages] } : se;
    }), n == null || n(pe.messages), pe.compaction_due && C.kind === "main" && r.compact(C.conversation_id).then(() => y((se) => se + 1), () => {
    });
  }, [r, o, n]), J = _(async (j) => {
    const H = M.current.conversation, C = x(j);
    if (!r || !H || !C) return null;
    try {
      await r.supersede(H.conversation_id, C);
    } catch (pe) {
      if (!/ask_message_superseded/.test(oi(pe))) throw pe;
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
        const ce = xw(H.records, j), pe = await r.fork({
          parent_id: C.conversation_id,
          ...ce ? { forked_from_message_id: ce } : {},
          title: Mw(j.text),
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
    f(""), S(null);
    try {
      await O(j, M.current.main);
    } catch (H) {
      f(`打不开这个对话：${H instanceof Error ? H.message : String(H)}`);
    }
  }, [O, S]), xe = _(async () => {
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
    pending: g,
    compacted: k,
    setPending: S,
    extras: b,
    addExtra: E,
    closingSide: m,
    notices: T,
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
function ai(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = yw({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Nw({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = A([]), s = R(0), i = R(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  D(() => {
    var m, v;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (g) => {
      !d && g.length && a((p) => [...p, ...g]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (g) => f(g.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (v = e.conversations) == null || v.bookMessages(t).then(
      (g) => f(g.map((p) => ai(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => ai(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((v) => !f.some((g) => g.messageId === v.messageId)), ...f]);
  }, [t]), u = _((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Aw(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function _w(e, t, n) {
  var o;
  const r = Bl(e);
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
function Lw({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(qn, { ...Pe, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Cw({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h(qn, { ...Pe, "aria-hidden": !0 }),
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
const $w = fn(() => import("./ReaderAskPanel-PBLtwQRR.js"));
function Ow({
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
  loadTranslatedPdf: g,
  currentPage: p,
  visibleMode: k,
  activePanel: y = null,
  panelHost: b = null
}) {
  const w = q(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = _((X, z, U) => {
    const oe = X ? a.find((be) => be.itemId === X) : null, ye = oe ? et(oe, s, z) : null, Re = ye && ye.box.page === U ? nt(ye, 1, 1) : null;
    return Re ? { x: Re.left, y: Re.top } : null;
  }, [a, s]), E = Nw({ port: e, documentId: n, resetKey: l, pointOf: S }), T = Iw({ port: e, book: w, onAppended: E.addRecords }), P = Ub({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: v.source, visibleMode: k }), [N, I] = A(null), [x, M] = A(null), $ = _(
    (X, z, U, oe) => ow({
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
    const X = Zs(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !X.text || !X.element || !X.rect ? null : $(X.element, X.rect.left + X.rect.width / 2, X.rect.top + X.rect.height / 2, X.text);
  }, [$]), [O, B] = A(null), [V, K] = A(null), ne = R({ visible: T.visible, pending: T.pending, legacy: x });
  ne.current = { visible: T.visible, pending: T.pending, legacy: x };
  const Z = R(0), re = _((X) => {
    const z = ++Z.current;
    hw(X, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((U) => {
      z === Z.current && J(U);
    });
  }, [e, r, a, s, T.ask]), J = (X) => {
    const { visible: z, pending: U, legacy: oe } = ne.current;
    if (z && !oe && U && !Dw(U, X)) {
      B(X);
      return;
    }
    B(null), M(null), T.ask(X);
  };
  D(() => {
    (!T.pending || !T.visible) && B(null);
  }, [T.pending, T.visible]);
  const me = q(() => O ? {
    label: Fw(O),
    replace: () => {
      B(null), T.setPending(O);
    },
    ...T.extras.length < zl ? {
      add: () => {
        B(null), T.addExtra(O);
      }
    } : {},
    dismiss: () => B(null)
  } : null, [O, T.extras.length, T.setPending, T.addExtra]);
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
  const we = R(v);
  we.current = v;
  const le = R(g);
  le.current = g;
  const ae = _(async ({ page: X, pane: z, region: U, canvas: oe }) => {
    const ye = await Sa({ ...we.current, loadTranslated: () => {
      var Re;
      return ((Re = le.current) == null ? void 0 : Re.call(le)) ?? Promise.resolve(null);
    } }, { page: X, pane: z, region: U, canvas: oe });
    return new File([ye], Og(X, U), { type: "image/png" });
  }, []), [te, ue] = A(null), ge = R(T.pending);
  ge.current = T.pending;
  const xe = q(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Fd, { ...Pe, "aria-hidden": !0 }),
    run: () => {
      const X = ge.current, z = (X == null ? void 0 : X.pane) || (k === "translated" ? "translated" : "source");
      return ae({ page: (X == null ? void 0 : X.page) || p() || 1, pane: z, region: $r });
    }
  }], [ae, p, k]), [j, H] = A(!1), [C, Y] = A(""), ce = _(async (X) => {
    H(!1), Y("");
    try {
      const z = await ae(X), U = $(X.point.target, X.point.x, X.point.y, "");
      ue((oe) => ({ id: ((oe == null ? void 0 : oe.id) || 0) + 1, files: [z] })), U ? re({ ...U, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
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
    M(null), await T.openMain();
    const z = X ? await T.locate(X) : null;
    z && K((U) => ({ id: z, serial: ((U == null ? void 0 : U.serial) || 0) + 1 }));
  }, W = R(se);
  W.current = se;
  const ee = _((X) => {
    var z;
    return void W.current((z = X.source) == null ? void 0 : z.messageId);
  }, []), de = q(() => t.enabled ? Lw({
    anchorOf: (X) => _w(X, S, k === "translated" ? "translated" : "source"),
    sourceOf: (X) => {
      var oe;
      const z = (oe = T.view.conversation) == null ? void 0 : oe.conversation_id, U = X ? T.storedIdOf(X) : null;
      return z && U ? { conversationId: z, messageId: U } : null;
    },
    save: (X, z, U) => {
      t.create(X, z, U).then(
        (oe) => I((ye) => ({ note: oe, error: "", serial: ((ye == null ? void 0 : ye.serial) || 0) + 1 })),
        (oe) => I((ye) => ({ note: null, error: oe instanceof Error ? oe.message : String(oe), serial: ((ye == null ? void 0 : ye.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, T.view.conversation, T.storedIdOf]), he = _((X) => {
    u(X.anchor.page, X.anchor.pane, "笔记"), t.setOpen({ id: X.id, editing: !1 }), I(null);
  }, [u, t.setOpen]), fe = _((X) => {
    var oe;
    if (!e) return [];
    const z = Zs(((oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) ?? null), U = $(X.target, X.clientX, X.clientY, z.element ? z.text : "");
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
      onSelect: () => t.startDraft(Aw(U, o))
    }] : []] : [];
  }, [e, $, re, t.enabled, t.startDraft, o]), ke = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => M(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), E.removeMark(x.mark.key), M(null);
    } : void 0
  } : null, Ie = q(() => f ? (X, z) => {
    f(X, z ?? void 0), requestAnimationFrame(() => m(X, "translated"));
  } : null, [f, m]), Me = _((X) => sl(a, X), [a]), [De, Te] = A(0), Ke = _(({ mode: X, width: z }) => {
    Te(X === "dock" ? Math.round(z) : 0);
  }, []), rt = !T.persistent || !!T.view.conversation || !!T.error, [gt, ct] = A(0);
  D(() => {
    if (!T.visible) return;
    ct(p());
    let X = 0;
    const z = () => {
      window.clearTimeout(X), X = window.setTimeout(() => ct(p()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(X);
    };
  }, [T.visible, p]);
  const Xe = e && (T.visible && rt || x) ? /* @__PURE__ */ h(Un, { fallback: null, children: /* @__PURE__ */ h(
    $w,
    {
      port: e,
      jobId: r,
      book: w,
      ask: T,
      legacy: ke,
      onShowSelection: ({ page: X, pane: z }) => u(X, z, "提问"),
      onJumpToPage: (X) => u(X, void 0, "提问"),
      pageCount: d,
      onLayout: Ke,
      dockTaken: y !== null,
      dockHost: b,
      onEditBlock: Ie,
      canEditBlock: Me,
      attachTools: xe,
      attachRequest: te,
      reading: gt > 0 ? { page: gt, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: me,
      focusMessage: V,
      extraAnswerActions: de ? [de] : void 0,
      citations: P.citations
    }
  ) }) : null, ot = _(() => I(null), []), Ye = j || C || N ? /* @__PURE__ */ L(Ee, { children: [
    j ? /* @__PURE__ */ h(Fl, { onDone: (X) => void ce(X), onCancel: pe }) : null,
    C ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => Y(""), children: [
      "截图没成：",
      C
    ] }) : null,
    /* @__PURE__ */ h(Cw, { saved: N, onShow: he, onDone: ot })
  ] }) : null, at = T.visible && rt || !!x, ze = T.close, yt = _(() => {
    if (at) {
      M(null), ze();
      return;
    }
    T.openMain();
  }, [at, ze, T.openMain]);
  return { marks: E.marks, pointOf: S, onMark: ie, menuItems: fe, panel: Xe, overlay: Ye, cropping: j, toggleCrop: Q, open: T.openMain, toggle: yt, showing: at, reserveRight: at ? De : 0, enabled: !!e, backToConversation: ee, citationFlash: P.flash, openCitation: P.openRef };
}
function Dw(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Fw(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Bw = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function zw() {
  const e = Je(), t = q(() => {
    try {
      return Ge().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Yn(), a = Ow({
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
  }), { marks: s, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: v, toggle: g, showing: p, reserveRight: k, backToConversation: y, citationFlash: b, openCitation: w } = a;
  D(() => (r.current = v ? { backToConversation: y, openCitation: w } : {}, () => {
    r.current = {};
  }), [r, v, y, w]);
  const { documentId: S } = e, E = q(
    () => t ? ab({ marks: s, pointOf: i, port: t, documentId: S, open: o.open, setOpen: o.setOpen, onMark: c, onCite: w }) : [],
    [s, i, t, S, o, c, w]
  ), T = q(() => v ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Qo,
      pressed: p,
      onClick: g
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Bd,
      place: "bottom",
      pressed: f,
      onClick: m
    }],
    menuItems: l,
    margin: E,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: b ? ({ page: P, width: N, height: I, pane: x }) => /* @__PURE__ */ h(Hb, { flash: b, page: P, pane: x, width: N, height: I }) : void 0,
    shortcuts: Bw,
    reserveRight: k,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [v, l, E, g, p, k, f, m, b]);
  return pt(T), /* @__PURE__ */ L(Ee, { children: [
    u,
    d
  ] });
}
const Hw = { id: "ask", title: "提问", Component: zw };
function Uw({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: a } = t, s = t.failures[e.key], [i, c] = A(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), l = R({ entry: e, flush: a });
  l.current = { entry: e, flush: a };
  const u = R(!1), d = async (f) => {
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
function jw({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var f;
  const { saver: a, setEditing: s, remove: i, bridge: c, canWrite: l } = r, u = (f = e.note) != null && f.source && c.current.backToConversation ? e.note : null, d = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ L(Ee, { children: [
    d,
    /* @__PURE__ */ h(Uw, { entry: e, saver: a, focused: n, onDone: o }, a.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(Ee, { children: [
    d,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (m) => {
          var v, g;
          !l || m.target.closest("a, sup.reader-note-cite") || ((g = (v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) == null ? void 0 : g.isCollapsed) === !1 || s(e.key);
        },
        children: /* @__PURE__ */ h(wa, { body: e.body, onCite: (m) => {
          var v, g;
          return (g = (v = c.current).openCitation) == null ? void 0 : g.call(v, m);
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
function qw({ notes: e }) {
  const [t, n] = A(""), r = R(!1), o = async () => {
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
function Ww() {
  const { activePanel: e } = Je(), { annotations: t, notes: n, editing: r, setEditing: o, saver: a, remove: s, bridge: i, canWrite: c } = Yn(), { open: l, draft: u, setOpen: d, close: f } = n, m = e === On;
  return q(() => {
    var y;
    if (!c) return [];
    const v = { saver: a, setEditing: o, remove: s, bridge: i, canWrite: c }, g = (b) => {
      var w, S;
      return (S = (w = i.current).backToConversation) == null ? void 0 : S.call(w, b);
    }, p = (b) => {
      var w, S;
      return (S = (w = i.current).openCitation) == null ? void 0 : S.call(w, b);
    }, k = t.flatMap((b) => {
      const { key: w, note: S, page: E, pane: T, y: P } = b, N = !m && r === w, I = !m && !!a.failures[w], x = N || I;
      if (!S && !x) return [];
      const M = x || !!(S && (l == null ? void 0 : l.id) === S.id), $ = () => {
        o((O) => O === w ? null : O), f();
      }, F = S ? Rl(S.body, 80) : "正在写";
      return [{
        key: w,
        kind: "note",
        page: E,
        pane: T,
        y: P,
        title: F,
        label: `${S ? "笔记" : "批注"}：${F}`,
        open: M,
        toggle: (O) => {
          O ? S && (o(null), d({ id: S.id, editing: !1 })) : $();
        },
        body: (O) => {
          const B = /* @__PURE__ */ h(
            jw,
            {
              entry: b,
              writing: x,
              focused: N,
              state: v,
              onDone: () => o((V) => V === w ? null : V)
            }
          );
          return O === "wide" ? B : S && !x ? /* @__PURE__ */ h(Io, { note: S, anchor: S.anchor, editing: (l == null ? void 0 : l.editing) ?? !1, notes: n, onBack: i.current.backToConversation ? g : void 0, onCite: p }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: B });
        }
      }];
    });
    return u && k.push({
      key: `note:${At}`,
      kind: "note",
      page: u.page,
      pane: u.pane,
      y: ((y = u.point) == null ? void 0 : y.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (l == null ? void 0 : l.id) === At,
      toggle: (b) => {
        b || f();
      },
      body: (b) => b === "wide" ? /* @__PURE__ */ h(qw, { notes: n }) : /* @__PURE__ */ h(Io, { note: null, anchor: u, editing: !0, notes: n })
    }), k;
  }, [t, n, l, u, d, f, r, o, a, s, i, c, m]);
}
function Kw({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Ta(e) {
  const t = R(!1);
  return e && (t.current = !0), t.current;
}
const Vw = fn(() => import("./AnnotationsPanel-Dff2aKxW.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Hl = { id: On, label: "批注", short: "批注", Icon: qn, needsJob: !1, width: 340 };
function Xw() {
  const e = Je(), t = e.activePanel === Hl.id;
  if (!Ta(t)) return null;
  const r = /* @__PURE__ */ h(Un, { fallback: null, children: /* @__PURE__ */ h(Vw, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Wn(r, e.panelHost) : r;
}
function Yw() {
  const { activePanel: e, versionId: t } = Je(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c } = Yn(), l = Ww(), u = q(() => a ? {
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
    /* @__PURE__ */ h(Xw, {}),
    /* @__PURE__ */ h(Kw, { removed: n, onUndo: r }),
    o && e !== On ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Gw = {
  id: "annotations",
  title: "批注",
  Component: Yw,
  panels: [Hl]
};
function Co() {
  try {
    return Ge().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Jw(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Zw(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Qw(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function ev({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, a] = A(null);
  D(() => {
    r([]);
    const i = Co();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = Zw(n, t, o);
  return q(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function tv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = A(null), [s, i] = A(""), [c, l] = A(""), u = R(0);
  D(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = _((v) => {
    const g = Co(), p = n.find((y) => y.versionId === v);
    if (!g || !p || !e) return;
    const k = ++u.current;
    i(v), l(""), (async () => {
      const y = Ge(), b = await g.resolveJob(e, v);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const w = await y.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), S = y.resolveReaderTranslatedPdfUrl(w.jobPayload, w.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: v, name: p.name, jobId: b, url: S, regions: Jw(mc(w.regionsPayload)) };
    })().then((y) => {
      k === u.current && a(y);
    }).catch((y) => {
      k === u.current && l((y == null ? void 0 : y.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = _(async () => {
    var p, k;
    const v = Co();
    if (!v || !o || !e) return;
    try {
      await v.select(e, o.versionId);
    } catch (y) {
      l((y == null ? void 0 : y.message) || "换不过去，请稍后再试。");
      return;
    }
    const g = (p = globalThis.location) == null ? void 0 : p.href;
    g && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", Qw(g, o.jobId))), a(null);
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
function nv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: zd,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Sy, { compare: e, onDone: t })
  } : null;
}
function rv(e) {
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
function ov() {
  var i;
  const e = Je(), t = tv({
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
    const c = nv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: rv(t) };
  }, [t]);
  return pt(s), null;
}
const av = { id: "compare", title: "对比版本", Component: ov }, $o = "data-page-surface", Oo = /* @__PURE__ */ new WeakMap();
function sv(e, t) {
  return Oo.set(e, t), e.setAttribute($o, ""), () => {
    Oo.delete(e), e.removeAttribute($o);
  };
}
function ln(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${$o}]`);
  return t ? Oo.get(t) ?? null : null;
}
function Ea(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = ln(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Ul(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : jl(e.getRangeAt(0));
}
function jl(e) {
  var s;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (s = i.parentElement) == null ? void 0 : s.closest(Ao);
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
  return Yb(r);
}
const sr = (e) => Math.min(1, Math.max(0, e));
function ql(e, t) {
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
  const n = Ul(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ae}][${Ce}]`)) {
    const a = mn(o);
    a && r.push(a);
  }
  return ql(n, r);
}
const si = 4, iv = 0.25;
function cv(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= si ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const a = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!a.length || i - a[a.length - 1] > n * iv) && a.push(i);
  const s = a.filter((i) => i <= t + si).pop();
  return s === void 0 ? null : { left: s, first: s === a[0] };
}
const lv = ".textLayer", ii = 8, uv = 34, ci = 16, dv = 56, fv = 56, hv = 28, mv = 18, pv = 54;
function Wl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ot(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Jb(n);
  if (!r) return null;
  const o = Dl(e);
  if (!o) return null;
  const a = r.closest(`[${Ae}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ae)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Ce)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function xa(e) {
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
const Kl = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function gv() {
  const e = Ot();
  return e ? [{ key: "copy", label: "复制", hint: Kl ? "⌘C" : "Ctrl+C", onSelect: () => {
    xa(e.text);
  } }] : [];
}
function yv(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function bv(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function wv(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function li(e, t) {
  const n = Wl(e), r = n == null ? void 0 : n.closest(lv), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = yv(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = Xb(bv(c), s - i);
  if (!l) return null;
  const u = wv(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function vv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = li(t.startContainer, "start"), r = li(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function kv(e, t, n) {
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
  const s = cv(n.current.lefts, t - a.left, a.width);
  if (!(s != null && s.first)) return null;
  const i = a.left + s.left - mv;
  return i - Math.max(a.left, o.getBoundingClientRect().left) >= pv ? i : null;
}
function Sv({ menuItemsAt: e }) {
  const t = R(null), n = R(!1), r = R(!1), o = R(0), a = R(e);
  a.current = e;
  const [s, i] = A(null), c = R(null), l = R(null), u = _(() => {
    var N;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((N = globalThis.getSelection) == null ? void 0 : N.call(globalThis)) ?? null, v = Ul(m), g = v.length && m ? ln(Wl(m.getRangeAt(0).startContainer)) : null, p = g ? v.flatMap((I) => g.project(I) ?? []) : v, k = g ? [] : p, y = f.getBoundingClientRect();
    for (; f.children.length > k.length; ) f.lastElementChild.remove();
    if (k.forEach((I, x) => {
      const M = f.children[x] ?? f.appendChild(document.createElement("div"));
      M.className = "reader-selection-band", M.style.left = `${I.left - y.left}px`, M.style.top = `${I.top - y.top}px`, M.style.width = `${I.right - I.left}px`, M.style.height = `${I.bottom - I.top}px`;
    }), !n.current) return;
    const b = Ot(m);
    if (!b || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const w = p[0], S = p[p.length - 1], E = (Math.min(...p.map((I) => I.left)) + Math.max(...p.map((I) => I.right))) / 2 - y.left, T = w.top - y.top - ii - uv, P = g ? null : kv(b.layer, w.left, l);
    i((I) => {
      var F;
      const x = I && I.text === b.text ? I.actions : a.current({
        target: b.layer,
        clientX: (v[0].left + v[0].right) / 2,
        clientY: (v[0].top + v[0].bottom) / 2,
        page: b.page
      }).filter((O) => O.inSelectionBar), M = P !== null;
      let $ = { left: 0, top: 0 };
      if (M) {
        const O = (x.length + 1) * hv, B = (w.top + w.bottom) / 2 - y.top;
        $ = { left: P - y.left, top: Math.min(Math.max(B - O / 2, ci), y.height - O - fv) };
      } else {
        const O = ((F = c.current) == null ? void 0 : F.offsetWidth) || 220;
        $ = { left: Math.min(Math.max(E, O / 2 + 8), y.width - O / 2 - 8), top: T >= (g ? dv : ci) ? T : S.bottom - y.top + ii };
      }
      return I && I.text === b.text && I.aside === M && Math.abs(I.left - $.left) < 0.5 && Math.abs(I.top - $.top) < 0.5 ? I : { aside: M, ...$, text: b.text, page: b.page, pane: b.pane, actions: x };
    });
  }, []), d = _(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return D(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, v = f == null ? void 0 : f.closest(`.${zc}`);
    if (!f || !m) return;
    const g = () => {
      v && delete v.dataset.selectPane;
    }, p = (w) => {
      var T, P, N;
      const S = w.target;
      if (S && ((T = c.current) != null && T.contains(S))) return;
      n.current = !1, i(null);
      const E = (N = (P = S == null ? void 0 : S.closest) == null ? void 0 : P.call(S, `[${Ae}][${Ce}]`)) == null ? void 0 : N.getAttribute(Ce);
      r.current = !!(E || ln(S)) && w.button === 0, v && E && w.button === 0 && (v.dataset.selectPane = E);
    }, k = (w) => {
      var T;
      g();
      const S = r.current;
      if (r.current = !1, w.button !== 0 || !S) return;
      const E = ((T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) ?? null;
      Ot(E) && (vv(E), n.current = !0, d());
    }, y = (w) => {
      const S = Ot();
      !S || !w.clipboardData || (w.clipboardData.setData("text/plain", S.text), w.preventDefault());
    }, b = (w) => {
      w.key === "Escape" && n.current && (w.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", k), window.addEventListener("pointercancel", g), document.addEventListener("selectionchange", d), document.addEventListener("copy", y), document.addEventListener("keydown", b), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      g(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", k), window.removeEventListener("pointercancel", g), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", y), document.removeEventListener("keydown", b), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      Tv,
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
function Tv({ bar: e, onDone: t, ref: n }) {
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
            title: Kl ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              xa(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h(kr, { ...Pe, "aria-hidden": !0 }) : /* @__PURE__ */ h(Zo, { ...Pe, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Qo;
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
                /* @__PURE__ */ h(s, { ...Pe, "aria-hidden": !0 }),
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
function ui(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Ev(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const xv = 4e3, Mv = 104;
function Vl(e, t) {
  const n = Ot();
  if (!n) return null;
  const r = Br().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, xv), a = r.map((i) => Ev(t.highlights, i.page, i.pane, o));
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
function Rv(e, t, n = null) {
  const r = Vl(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Hd,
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
function Pv({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = R(null), s = R(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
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
function Iv({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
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
          /* @__PURE__ */ h(qn, { ...Pe, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(G, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          xa(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Zo, { ...Pe, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(G, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(Nr, { ...Pe, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Nv() {
  const e = Je(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = Yn(), [l, u] = A(null), d = R(0), f = R(!1);
  f.current = !!l;
  const { shellEl: m, versionId: v } = e;
  D(() => {
    if (!m || !r) return;
    const T = m.closest(".reader-stage") ?? m, P = (x) => {
      var V, K, ne, Z;
      if (x.button !== 0 || ((K = (V = globalThis.getSelection) == null ? void 0 : V.call(globalThis)) == null ? void 0 : K.isCollapsed) === !1) return;
      const M = Ea(x), $ = (Z = (ne = M.target) == null ? void 0 : ne.closest) == null ? void 0 : Z.call(ne, `[${Ae}][${Ce}]`), F = $ ? mn($) : null;
      if (!F) {
        ln(M.target) && u(null);
        return;
      }
      const O = ir(t.highlights, F.page, F.pane, v), B = ui(O, (M.clientX - F.left) / F.width, (M.clientY - F.top) / F.height);
      u(B ? { highlight: B, left: Math.max(Mv, x.clientX), top: Math.max(8, x.clientY - 42) } : null), B && s(`highlight:${B.id}`, "page");
    }, N = () => u(null), I = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), N());
    };
    return T.addEventListener("click", P), T.addEventListener("scroll", N, { capture: !0, passive: !0 }), document.addEventListener("keydown", I), () => {
      T.removeEventListener("click", P), T.removeEventListener("scroll", N, { capture: !0 }), document.removeEventListener("keydown", I);
    };
  }, [m, r, t.highlights, v, s]);
  const { highlights: g, add: p, remove: k } = t, { regions: y, metadata: b } = e, w = _(() => Rv({ regions: y, metadata: b, versionId: v }, { highlights: g, add: p }, o ? i : null), [y, b, v, g, p, o, i]), S = q(() => ({
    mark: async () => {
      const T = Vl({ regions: y, metadata: b, versionId: v }, { highlights: g, add: p });
      return T ? (await Promise.all(T.mark())).filter((N, I) => !!N && !T.sames[I]) : [];
    },
    at: (T, P, N, I) => ui(ir(g, T, P, v), N, I),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: P, note: N }) => (P == null ? void 0 : P.id) === T && N),
    remove: ({ id: T }) => k(T),
    restore: ({ id: T, createdAt: P, ...N }) => p(N)
  }), [y, b, v, g, p, k, n]), E = q(() => r ? {
    menuItems: w,
    pageLayer: ({ page: T, pane: P, width: N, height: I, active: x }) => x && P !== "compare" ? /* @__PURE__ */ h(Pv, { highlights: ir(g, T, P, v), width: N, height: I, focus: a, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, P) => ir(g, T, P, v).map(({ id: N, rects: I }) => ({
        kind: "highlight",
        id: N,
        rects: I,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${N}` ? a.serial : void 0
      }))
    }
  } : {}, [r, w, g, v, a, S]);
  return pt(E), /* @__PURE__ */ L(Ee, { children: [
    l ? /* @__PURE__ */ h(
      Iv,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const T = n.find(({ highlight: P }) => (P == null ? void 0 : P.id) === l.highlight.id);
          T && c(T).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Av = { id: "highlights", title: "高亮", Component: Nv }, _v = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', cr = 1.5;
function Lv(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Cv(e) {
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
function $v({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = q(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, v) => (m.readingOrder ?? 0) - (v.readingOrder ?? 0));
    for (const m of d) {
      const v = Lv(m, a);
      if (!v) continue;
      const g = et(m, o, "source");
      if (!g || g.box.page !== e) continue;
      const p = nt(g, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = g.pageSize) != null && f.width) && (u = t / g.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: v.content,
          status: "html",
          kind: v.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && v.kind !== "display_formula" ? { font_family: _v } : void 0,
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
      children: /* @__PURE__ */ h(pa, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Ov = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], di = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Dv() {
  var E;
  const e = Je(), [t, n] = A(null), [r, o] = A(0), [a, s] = A(!1), i = q(() => Cv(e.regions), [e.regions]), c = dh(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [v, g] = A(null);
  D(() => {
    if (g(null), !m) return;
    const T = new AbortController();
    return Cc(m, T.signal).then((P) => {
      !T.signal.aborted && P && g(P);
    }).catch((P) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", P);
    }), () => T.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: y, setWorkspace: b, translatedPane: w } = e, S = q(() => {
    const T = (P) => {
      n(P), o(Date.now()), P && y === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Ud,
        pressed: !!t,
        popup: (P) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Ov.filter((N) => N.value !== "translated" || p).map((N) => /* @__PURE__ */ h(
            G,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === N.value,
              title: N.hint,
              onClick: () => {
                T(N.value), P();
              },
              children: N.label
            },
            N.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              di[d.reason] || di.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), P();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ L(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          w.canHtml ? /* @__PURE__ */ L(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": w.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  w.setUsePdf(!w.usePdf), P();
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
                  s((N) => !N), t || T("translated"), P();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: P, width: N, height: I, pane: x, active: M }) => !M || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        ya,
        {
          source: l.source,
          page: P,
          width: N,
          height: I,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: v
        }
      ) : /* @__PURE__ */ h(
        $v,
        {
          page: P,
          width: N,
          height: I,
          regions: i.get(P) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, y, b, l, a, d, f, u, v, w]);
  return pt(S), null;
}
const Fv = { id: "html-page", title: "HTML 页", Component: Dv };
function Xl(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Do(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Xl(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const zr = ["danger", "accent", "ok"], Yl = [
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
function Gl(e, t) {
  !t || t === Hr(e) ? e.setTool(null) : zr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Jl = (e, t) => zr.includes(e) ? Do(`var(--${e})`, t) : [0, 0, 0];
function Bv({ tool: e, picture: t }) {
  const n = R(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Jl(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Ma({ ink: e, titles: t, onPick: n }) {
  const r = Hr(e);
  return /* @__PURE__ */ h(Ee, { children: Yl.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    G,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Gl(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(Bv, { tool: o, picture: a })
    },
    o
  )) });
}
function zv(e) {
  const t = Hr(e), [n, r] = A(null);
  return D(() => {
    var s;
    const o = (s = Yl.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Jl(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Hv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Uv({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h(Ma, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(G, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(ea, { ...ve, "aria-hidden": !0 }) }),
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
function jv({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(Uv, { ink: e, page: t, onPick: n }) });
}
function qv(e) {
  const t = R(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Hv(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Wv = "danger", Fo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Zl(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const fi = 0.015, Bo = "retainpdf.reader.ink.v1:";
function hi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Bo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Kv(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Bo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Bo + e);
    } catch {
    }
}
function Ql(e, t, n, r, o, a) {
  const s = fi * fi;
  return e.filter((i) => Ra(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Ra(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function eu(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Vv(e) {
  const [t, n] = A(null), [r, o] = A(Wv), [a, s] = A(() => hi(e)), i = R(a), c = R([]);
  D(() => {
    const p = hi(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = _((p) => {
    i.current = p, s(p), Kv(e, p);
  }, [e]), u = _((p) => {
    const k = i.current, y = p(k);
    y !== k && (c.current = [...c.current.slice(-49), k], l(y));
  }, [l]), d = _((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((y) => [...y, { ...p, id: k }]), k;
  }, [u]), f = _((p) => {
    u((k) => [...k, ...p.filter((y) => !k.some(({ id: b }) => b === y.id))]);
  }, [u]), m = _((p) => {
    p.length && u((k) => k.filter((y) => !p.includes(y.id)));
  }, [u]), v = _((p) => {
    u((k) => k.some((y) => y.page === p) ? k.filter((y) => y.page !== p) : k);
  }, [u]), g = _(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return q(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: g, clearPage: v }),
    [t, r, a, d, f, m, g, v]
  );
}
const Xv = "reader-ink-layer";
function Yv(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function mi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Yv(e.points, t, n),
      style: { stroke: Zl(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Gv({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = A(null), c = R(!1), l = o.strokes.filter((k) => Ra(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const y = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - y.left) / Math.max(1, y.width))),
      Math.min(1, Math.max(0, (k.clientY - y.top) / Math.max(1, y.height)))
    ];
  }, m = (k, y) => o.erase(Ql(o.strokes, e, t, k, y, r / Math.max(1, n))), v = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [y, b] = f(k);
    o.tool === "eraser" ? m(y, b) : i([[y, b]]);
  }, g = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [y, b] = f(k);
    o.tool === "eraser" ? m(y, b) : i((w) => w ? eu(w, y, b) : [[y, b]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Fo[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: Xv,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && a ? { cursor: a } : void 0,
      onPointerDown: v,
      onPointerMove: g,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((k) => /* @__PURE__ */ h(mi, { stroke: k, width: n, height: r }, k.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(mi, { stroke: { tool: o.tool, color: d, width: Fo[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const Jv = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Zv(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: is,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(is, { ...ve }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Zl(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen")
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(jv, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h(Gv, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Ra(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Jv
  };
}
function Qv() {
  const e = Je(), t = Vv(e.resetKey);
  qv(t);
  const n = zv(t), r = q(() => Zv(t, n), [t, n]);
  return pt(r), null;
}
const e0 = { id: "ink", title: "画笔", Component: Qv }, t0 = fn(() => import("./ReaderMarkdownPanel-BKpSbcps.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), tu = { id: "markdown", label: "Markdown", short: "MD", Icon: jd, needsJob: !0 };
function n0() {
  const e = Je(), t = e.activePanel === tu.id;
  if (!Ta(t)) return null;
  const r = /* @__PURE__ */ h(Un, { fallback: null, children: /* @__PURE__ */ h(t0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Wn(r, e.panelHost) : r;
}
const r0 = {
  id: "markdown",
  title: "Markdown",
  Component: n0,
  panels: [tu]
}, o0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), a0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), nu = (e) => `${e.subType || ""}`.toLowerCase();
function ru(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return qe(e) === "formula" && r ? `$$${pc(r)}$$` : r;
}
function s0(e, t) {
  return e.flatMap((n) => {
    const r = nu(n);
    if (o0.has(r) || qe(n) === "figure" && !n.source.text.trim()) return [];
    const o = ru(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...a0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function MM(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: nu(t) || (t.headingLevel ? "heading" : t.regionType), text: ru(t, "source") }));
}
function ou(e, t, n) {
  const r = et(e, t, n), o = r ? nt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function i0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: a, pane: s, rects: i }) => {
    if (s !== "source" && s !== "translated") return !1;
    const c = ou(r, t, s);
    return (c == null ? void 0 : c.page) === a && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function Pa(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", a = r === "compare" ? o : r, s = ou(t.find((i) => i.itemId === e.ref), n, a);
  return { ref: e.ref, pane: a, page: (s == null ? void 0 : s.page) ?? e.page, box: (s == null ? void 0 : s.rect) ?? null, quote: a === o ? e.quote : "" };
}
function c0(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = t(o.id);
    if (a === null || !o.sources.length) continue;
    const s = Pa(o.sources[0], n);
    if (!s.box) continue;
    const i = `${s.pane}:${s.ref}`, c = r.get(i) ?? { key: i, page: s.page, pane: s.pane, box: s.box, ids: [], left: 0 };
    a ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += a ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function RM(e, t, n) {
  const r = e.length ? ha(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, a) => {
    if (o.page > n) return [];
    const s = r.slice(a + 1).find((i) => i.level <= o.level);
    return !s || s.page >= n ? [{ title: o.title, from: o.page, to: (s == null ? void 0 : s.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, a) => a.level - o.level || a.from - o.from).map(({ title: o, from: a, to: s }) => ({ title: o, from: a, to: s }));
}
function l0({ body: e, inline: t = !1, className: n = "" }) {
  const r = R(null);
  return Ml(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const u0 = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function d0({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(Ee, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(l0, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function f0({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: u0(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      label: `做过 ${s.ids.length} 题${s.left ? `，${s.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(d0, { questions: c, left: s.left, onAgain: l }),
      away: l
    };
  });
}
function h0({ marks: e, width: t, height: n }) {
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
function m0(e, t, n) {
  const [r, o] = A(lr), [a, s] = A("loading"), [i, c] = A(""), l = R(lr), u = R(null), d = R(t);
  d.current = t;
  const f = _(async () => {
    if (!(!e || !t)) {
      s("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((E) => Xt(S, E)), s("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        s("failed"), c(`以前的题没读出来：${ro(S)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(lr), c(""), f();
  }, [f]);
  const m = _(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = lr, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (E) => {
      u.current = null, l.current = Xt(S, l.current), c(`没存下来：${ro(E)}`);
    }));
  }, [e]), v = _((S) => {
    o((E) => Xt(E, S)), l.current = Xt(l.current, S), m();
  }, [m]), g = R(r);
  g.current = r;
  const p = _((S) => {
    const E = new Set(S), T = (I) => ({ questions: I.questions.filter(({ id: x }) => !E.has(x)), attempts: I.attempts.filter(({ questionId: x }) => !E.has(x)) }), P = { questions: g.current.questions.filter(({ id: I }) => E.has(I)), attempts: g.current.attempts.filter(({ questionId: I }) => E.has(I)) };
    if (!e || !P.questions.length) return;
    const N = t;
    l.current = T(l.current), o(T), (async () => {
      try {
        await u.current;
        for (const I of S) await e.remove(I);
      } catch (I) {
        if (d.current !== N) return;
        o((x) => Xt(x, P)), c(`没删成：${ro(I)}`);
        return;
      }
      d.current === N && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(P), d.current === N && o((I) => Xt(P, I));
      });
    })();
  }, [e, t, n]), k = _(() => {
    a === "failed" && f(), m();
  }, [a, f, m]), y = _((S) => v({ questions: [...S] }), [v]), b = _((S) => v({ attempts: [S] }), [v]), w = q(() => ff(r.attempts), [r.attempts]);
  return q(() => ({ ...r, status: a, records: w, problem: i, retry: k, add: y, record: b, remove: p }), [r, a, w, i, k, y, b, p]);
}
const pi = 12, p0 = (e, t, n) => Math.max(t, Math.min(e, n));
function PM({ room: e, page: t, source: n, width: r, height: o }) {
  const a = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return a;
  const s = p0(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, a.top), i = t.right + pi;
  if (i + r <= e.right) return { left: i, top: s };
  const c = t.left - pi - r;
  return c >= e.left ? { left: c, top: s } : a;
}
function g0({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const a = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(a / 2, 120));
}
const y0 = /[\p{L}\p{N}]/u;
function au(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const a of r.normalize("NFKC").toLowerCase()) y0.test(a) && t.push({ char: a, start: n, end: o });
    n = o;
  }
  return t;
}
function b0(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: a, end: s } of au(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: a, end: s });
      t.text += o;
    }
  return t;
}
function w0(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => au(t).map(({ char: n }) => n).join("")).filter(Boolean);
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
function v0(e, t, n = () => !0) {
  const r = w0(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: a } = b0(e), [s, ...i] = r;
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
const gi = 30, k0 = 120, su = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function S0(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function iu(e, t) {
  var r;
  const n = su(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Dt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Dt(t.page, t.pane))) ?? null;
}
const yi = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = ln(e);
  return o ? o.project(r) : r;
};
function bi(e, t, n = []) {
  const r = t && iu(e, t), o = r && mn(r), a = o && yi(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!a) return null;
  const s = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => yi(r, o, i) ?? []);
  return {
    page: a,
    source: s.length ? { left: Math.min(...s.map((i) => i.left)), top: Math.min(...s.map((i) => i.top)), right: Math.max(...s.map((i) => i.right)), bottom: Math.max(...s.map((i) => i.bottom)) } : null
  };
}
function T0(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && mn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = ql(jl(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, a = t.box, s = v0(n, t.quote, (i) => {
    const c = o(i)[0];
    return !a || !!(c && c.y + c.h > a.y - 0.01 && c.y < a.y + a.h + 0.01);
  });
  return s ? o(s) : [];
}
function E0(e) {
  const t = R(e);
  t.current = e;
  const [n, r] = A([]), o = R(0), a = _(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), s = _(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((v) => Pa(v, t.current)), [d] = u;
    if (!d) return;
    bi(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (v) => {
      var b, w, S;
      const { shellEl: g } = t.current, p = su(t.current), k = (b = bi(t.current, d, v)) == null ? void 0 : b.source;
      if (!g || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const y = g0({ room: S0(p), source: k, card: ((w = c()) == null ? void 0 : w.getBoundingClientRect()) ?? null });
      y && ((S = g.scrollTo) == null || S.call(g, { top: g.scrollTop + y, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let v = 0; v <= gi; v += 1) {
      const g = v === gi;
      if (u.forEach((p, k) => {
        if (m[k]) return;
        const y = iu(t.current, p), b = p.quote && y ? T0(y, p) : p.quote ? null : [];
        if (b === null && !g) return;
        const w = b != null && b.length ? b : p.box ? [p.box] : [], S = y != null && y.closest(".reader-book") ? y.getAttribute(Ce) : p.pane;
        m[k] = { page: p.page, pane: S, rects: w }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(w);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (v === 0 && f([]), await new Promise((p) => setTimeout(p, k0)), o.current !== l)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), q(() => ({ marks: n, show: s, clear: a }), [n, s, a]);
}
const x0 = fn(() => import("./QuizCard-CWU5m2JX.js")), M0 = fn(() => import("./QuizReview-Yf0_X4yl.js")), R0 = "(max-width: 899px)";
function P0() {
  try {
    const e = Ge();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? mf() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function I0() {
  const e = Je(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: a, closePanel: s } = e, { offerUndo: i, top: c, margin: l } = Yn(), u = q(P0, []), d = m0(u.learning, t, i), f = E0(e), [m, v] = A(null), g = R(0);
  D(() => v(null), [n]);
  const p = _((F) => {
    g.current += 1, v({ ...F, serial: g.current });
  }, []), k = _(() => v(null), []), y = _((F) => {
    const O = Ot(), B = O ? Br() : [], V = F.target.closest(`[${Ae}]`), K = V && mn(V), ne = (O == null ? void 0 : O.pane) ?? ((K == null ? void 0 : K.pane) === "translated" ? "translated" : "source");
    let Z = O ? i0(r, o, B) : [];
    if (!Z.length && K) {
      const re = Fr(r, o, ne, K.page, { x: (F.clientX - K.left) / K.width, y: (F.clientY - K.top) / K.height });
      Z = re ? [re.itemId] : [];
    }
    return hf(s0(r, ne), Z, { pane: ne, selection: O == null ? void 0 : O.text });
  }, [r, o]), { questions: b, records: w, status: S } = d, E = !!u.learning, T = _((F) => {
    if (!E || !F.target.closest(`[${Ae}]`)) return [];
    const O = r.length ? y(F) : null, B = new Set(O == null ? void 0 : O.focus), V = b.filter((Z) => Z.focus.some((re) => B.has(re))), K = [...V.filter(({ id: Z }) => {
      var re;
      return ((re = w.get(Z)) == null ? void 0 : re.last) !== "right";
    }), ...V.filter(({ id: Z }) => {
      var re;
      return ((re = w.get(Z)) == null ? void 0 : re.last) === "right";
    })].map(({ id: Z }) => Z), ne = t ? r.length ? O ? S === "loading" ? "题库还没读好，等一下" : !K.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: qd,
      disabled: ne || void 0,
      onSelect: () => {
        var re, J;
        if (!O) return;
        const Z = O.blocks.find((me) => me.ref === O.focus[0]);
        (J = (re = globalThis.getSelection) == null ? void 0 : re.call(globalThis)) == null || J.removeAllRanges(), p({ kind: "ask", ids: K, material: O, spot: Z ? Pa({ ref: Z.ref, page: Z.page, quote: "", pane: O.pane }, { regions: r, metadata: o, visibleMode: a }) : null });
      }
    }];
  }, [E, t, r, o, a, y, b, w, S, u, p]), P = q(() => c0(b, (F) => {
    const O = w.get(F);
    return O ? O.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: a }), [b, w, r, o, a]), N = _((F) => p({ kind: "review", ids: F.ids, material: null, spot: null }), [p]), I = q(() => f0({ dots: P, questions: b, open: l.open, setOpen: l.setOpen, onOpen: N }), [P, b, l, N]), { marks: x } = f, M = q(() => ({
    menuItems: T,
    margin: I,
    ...x.length ? {
      pageLayer: ({ page: F, pane: O, width: B, height: V, active: K }) => K ? /* @__PURE__ */ h(h0, { marks: x.filter((ne) => ne.page === F && ne.pane === O), width: B, height: V }) : null
    } : {},
    ...x.length ? {
      book: { paint: (F, O) => x.filter((B) => B.page === F && B.pane === O).map(({ rects: B }, V) => ({ kind: "highlight", id: `quiz-${V}`, rects: B })) }
    } : {}
  }), [T, x, I]);
  pt(M);
  const $ = _((F) => {
    var O;
    (O = globalThis.matchMedia) != null && O.call(globalThis, R0).matches && s(), p({ kind: "review", ids: F, material: null, spot: null });
  }, [p, s]);
  return /* @__PURE__ */ L(Un, { fallback: null, children: [
    m ? /* @__PURE__ */ h(x0, { session: m, book: d, port: u.ask, source: f, onClose: k }, m.serial) : null,
    c.host && E && t ? Wn(/* @__PURE__ */ h(M0, { book: d, onStart: $, onTaken: c.setTaken }), c.host) : null
  ] });
}
const N0 = { id: "quiz", title: "考考我", Component: I0 };
function A0() {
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
const wi = { figure: "图", table: "表", formula: "公式", text: "文字" }, Rt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Ia(e, t, n) {
  const r = et(e, t, n), o = r ? nt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = dl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function _0(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = et(u, t, n), f = d ? nt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = dl({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function L0(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function C0(e, t) {
  const n = (o) => {
    const a = qe(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function $0({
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
  const c = t.find((x) => x.itemId === e) ?? null, l = q(() => c ? C0(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = A(Rt.indexOf(1)), m = Rt[d], v = R(null), [g, p] = A(0);
  Ne(() => {
    const x = v.current;
    if (!x) return;
    const M = () => p(x.clientWidth);
    M();
    const $ = typeof ResizeObserver == "function" ? new ResizeObserver(M) : null;
    return $ == null || $.observe(x), () => $ == null ? void 0 : $.disconnect();
  }, []);
  const k = _((x) => {
    const M = l[u + x];
    M && s(M.itemId);
  }, [l, u, s]);
  D(() => {
    const x = (M) => {
      if (M.key === "Escape")
        M.preventDefault(), i();
      else if (M.key === "ArrowLeft")
        M.preventDefault(), k(-1);
      else if (M.key === "ArrowRight")
        M.preventDefault(), k(1);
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
  }, [i, k]), D(() => {
    const x = v.current;
    if (!x) return;
    const M = ($) => {
      !$.ctrlKey && !$.metaKey || ($.preventDefault(), f((F) => Math.max(0, Math.min(Rt.length - 1, F + ($.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", M, { passive: !1 }), () => x.removeEventListener("wheel", M);
  }, []);
  const y = R(null);
  if (!c) return null;
  const b = qe(c), w = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && a ? r.source : r[x]) ?? null,
    where: Ia(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, E = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, E * 0.9) - 56 - 32 - (w.length > 1 ? 26 : 0), P = w.length ? L0(Math.max(120, (g - S * (w.length - 1) - 32) / w.length), T, w.map((x) => x.where.aspect)) : 0, N = ((I = w[0]) == null ? void 0 : I.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${wi[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          wi[b] ?? "这一块",
          " · 第 ",
          N,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h(ta, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(Sc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ h(Tc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(G, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Rt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Rt.length - 1, onClick: () => f((x) => Math.min(Rt.length - 1, x + 1)), children: /* @__PURE__ */ h(Ec, { ...ve, "aria-hidden": !0 }) }),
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
            !M || x.button !== 0 || (y.current = { x: x.clientX, y: x.clientY, left: M.scrollLeft, top: M.scrollTop }, M.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const M = v.current, $ = y.current;
            !M || !$ || (M.scrollLeft = $.left - (x.clientX - $.x), M.scrollTop = $.top - (x.clientY - $.y));
          },
          onPointerUp: () => {
            y.current = null;
          },
          children: w.length && g ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: w.map(({ pane: x, pdf: M, where: $ }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            w.length > 1 ? /* @__PURE__ */ h("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && a ? /* @__PURE__ */ h(cu, { layout: a, pdf: M, where: $, cssWidth: P * m }) : /* @__PURE__ */ h(
              Vn,
              {
                className: "reader-zoom-canvas",
                pdf: M,
                page: $.page,
                region: $.fraction,
                cssWidth: P * m,
                label: `${x === "source" ? "原文" : "译文"}第 ${$.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: g ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function cu({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Vn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          ya,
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
const O0 = 4e3;
function D0(e, t, n, r, o) {
  let a = null, s = 1 / 0;
  for (const i of e) {
    if (!Pr(i)) continue;
    const c = et(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? nt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < s && (a = i, s = l.width * l.height);
  }
  return a;
}
function F0(e, { target: t, clientX: n, clientY: r, page: o }) {
  const a = t.closest(`[${Ae}]`);
  if (!a || o < 1) return null;
  const s = a.getAttribute(Ce) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Pr(i)) return { region: i, pane: s };
  const c = a.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = D0(e.regions, e.metadata, s, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: s } : null;
}
async function B0(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", a = Ia(t, e.metadata, o);
  if (!a) throw new Error("这一块在书页上的位置认不出来");
  return Sa({ source: e.pdfDocuments.source, translated: r }, { page: a.page, pane: o, region: a.fraction });
}
function z0(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: xc }, a = Ot();
  if (a) {
    const v = a.text.slice(0, O0), g = (f = Br()[0]) == null ? void 0 : f.rects[0], p = g ? Fr(e.regions, e.metadata, a.pane, a.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 }) : null, k = { page: a.page, pane: a.pane, ...p ? { itemId: p.itemId } : {} }, y = (b) => {
      var w, S;
      (S = (w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) == null || S.removeAllRanges(), n(b);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => y({ kind: "quote", text: v, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => y({ kind: "teach", text: v, source: k }) }
    ];
  }
  const s = F0(e, t);
  if (!s) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = s, l = { page: ((m = Ia(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => B0(e, i, c), d = qe(i) === "formula" ? pc(xd(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const H0 = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, U0 = fn(() => import("./ReaderWhiteboardPanel-Ck8tfI4A.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), zo = { id: "whiteboard", label: "白板", short: "白板", Icon: xc, needsJob: !1 };
function j0() {
  const e = Je(), t = e.activePanel === zo.id, n = Ta(t), { resetKey: r, regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = q(() => A0(), [r]), d = q(() => {
    try {
      return Ge().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = _((T) => {
    u.put(T), l(zo.id);
  }, [u, l]), [m, v] = A(!1), g = _(() => v(!1), []);
  D(() => {
    t || v(!1);
  }, [t]);
  const p = ({ page: T, pane: P, region: N, canvas: I }) => {
    v(!1), f({ kind: "picture", source: { page: T, pane: P }, picture: () => Sa({ ...i, loadTranslated: c.loadPdf }, { page: T, pane: P, region: N, canvas: I }) });
  }, k = q(() => ({
    onCrop: () => v(!0),
    ...t && H0() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [y, b] = A(""), w = _((T) => z0({ regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, a, s, i, c, f, d]), S = q(() => ({ menuItems: w, takesPointer: m }), [w, m]);
  if (pt(S), !n) return null;
  const E = /* @__PURE__ */ h(Un, { fallback: null, children: /* @__PURE__ */ h(U0, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: b }) });
  return /* @__PURE__ */ L(Ee, { children: [
    e.panelHost ? Wn(E, e.panelHost) : E,
    m ? /* @__PURE__ */ h(Fl, { then: "放上白板", onDone: p, onCancel: g }) : null,
    y && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      y,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const q0 = {
  id: "whiteboard",
  title: "白板",
  Component: j0,
  panels: [zo]
}, lu = "reader-xref", Ho = "data-xref", xn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, W0 = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${xn})`), K0 = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Uo(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function V0(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function X0(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Y0(e, t, n) {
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
function G0(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function J0(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = qe(r), s = X0(r);
    if (a === "formula") {
      for (const v of s.matchAll(K0)) {
        const g = Uo(v[1]);
        g && n({ key: `equation:${g}`, kind: "equation", label: g, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = W0.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = V0(i[1]), u = Uo(i[2]), d = Y0(e, o, l), f = [...d.map((v) => v.itemId), r.itemId], m = new Map(e.map((v, g) => [v.itemId, g]));
    f.sort((v, g) => (m.get(v) ?? 0) - (m.get(g) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: G0(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const Z0 = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${xn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${xn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${xn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${xn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Q0(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Z0) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = Uo(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function ek(e, t) {
  return Q0(e, t).map((n) => ({ start: n.start, end: n.end, className: lu, attrs: { [Ho]: n.key } }));
}
const tk = { figure: "图", table: "表", equation: "式" };
function vi(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${tk[e.kind]} ${e.label}`;
}
const nk = 380, rk = 320, Yt = 8;
function ok(e, t, n) {
  const r = Math.max(Yt, Math.min(e.left, n.width - t.width - Yt)), o = e.bottom + Yt, a = o + t.height <= n.height - Yt ? o : Math.max(Yt, e.top - Yt - t.height);
  return { left: r, top: a };
}
function ak({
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
    const v = m === "translated" && !r.translated ? o : null, g = v ? r.source : r[m], p = g ? _0(a, n, m) : null;
    if (g && p) {
      i = { pdf: g, where: p, layout: v };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(nk, rk / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = ok(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: vi(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(cu, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Vn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: vi(e.target) })
  ] });
}
const sk = 250;
function ik(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function ck(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function lk({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = A(null), [s, i] = A({ back: [], forward: [] }), c = R(s);
  c.current = s;
  const l = R(null), u = R({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = _(() => {
    const { shellEl: m, primaryPane: v } = u.current;
    return rn(m, v);
  }, []);
  D(() => {
    if (!e) return;
    const m = (b) => {
      var w, S;
      return (S = (w = b.target) == null ? void 0 : w.closest) == null ? void 0 : S.call(w, `.${lu}`);
    }, v = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, g = (b) => {
      var T;
      const w = m(b);
      if (!w) return;
      const S = u.current.index.get(w.getAttribute(Ho) || "");
      if (!S) return;
      const E = ((T = w.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      v(), l.current = window.setTimeout(() => {
        const P = w.getBoundingClientRect();
        a({ target: S, pane: E, anchor: { left: P.left, top: P.top, right: P.right, bottom: P.bottom } });
      }, sk);
    }, p = (b) => {
      const w = m(b);
      !w || w.contains(b.relatedTarget) || (v(), a(null));
    }, k = (b) => {
      var P, N;
      const w = m(b);
      if (!w || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((P = window.getSelection) == null ? void 0 : P.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(w.getAttribute(Ho) || "");
      if (!S) return;
      b.preventDefault(), b.stopPropagation(), v(), a(null);
      const E = ((N = w.closest("[data-reader-pane]")) == null ? void 0 : N.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((I) => ik(I, T)), u.current.follow(S, E);
    }, y = () => {
      v(), a(null);
    };
    return e.addEventListener("pointerover", g), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", y, { passive: !0 }), () => {
      v(), e.removeEventListener("pointerover", g), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", y);
    };
  }, [e, d]);
  const f = _((m) => {
    const v = d();
    if (!v) return !1;
    const g = ck(c.current, v, m);
    if (!g) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return Bt(p, g.to, "auto", k) ? (i(g.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const uk = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function dk() {
  const e = Je(), t = q(() => J0(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((s, i) => n(s.itemId, i, "引用"), [n]), o = lk({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = q(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => ek(s, t) : void 0,
    shortcuts: uk
  }), [t]);
  return pt(a), /* @__PURE__ */ L(Ee, { children: [
    o.preview ? /* @__PURE__ */ h(ak, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(G, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(gc, { ...Pe, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const fk = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: dk }, ki = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), uu = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, hk = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function mk(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function ao([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function it(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? mk(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function ut(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Si(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function pk(e) {
  return e.role === "reviewer" ? `审校${ao(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${ao(e.range)}` : `翻译${ao(e.range)}`;
}
function gk(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${uu[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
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
      return it({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: pk(l) }, r, o, (m) => ut(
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
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = it(a, r, o, (u) => ut(u, n, `${hk[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = it(a, r, o.slice(0, 1), (l) => ut(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Si(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = it(a, r, o.slice(0, 1), (l) => ut(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Si(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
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
function yk(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function bk(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const wk = uu, vk = 1800;
function kk() {
  let e = ki, t = [];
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
      s && t.push(a), e = gk(e, a), o();
    },
    finish() {
      e = yk(e), o();
    },
    reset(a = !0) {
      e = ki, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Sk(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), vk) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function du(e, t) {
  return Wt(e.subscribe, () => e.get().pages[t]);
}
function Tk(e) {
  return Wt(e.subscribe, e.get);
}
function Ek({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = q(() => kk(), [r]), a = Wt(o.subscribe, () => o.get().started), [s, i] = A(!0), [c, l] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = R(null), [m, v] = A("");
  D(() => {
    n && v(r);
  }, [n, r]);
  const g = m === r;
  D(() => {
    if (!e || !t || !g) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (y) => o.push(y) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, g, o]), D(() => {
    if (!a || !t) return;
    const k = Nc();
    if (!k) return;
    const y = new AbortController();
    return k.fetchLayout(t, { signal: y.signal }).then(
      (b) => l(new Map(b.pages.map((w) => [w.page_idx, w]))),
      () => {
      }
    ), () => y.abort();
  }, [a, t]), D(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = _((k) => {
    var y;
    (y = f.current) == null || y.call(f), i(!0), d(!0), f.current = Sk(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const xk = 58;
function Mk(e) {
  const [t, n] = A(null);
  return Ne(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + xk, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Rk({ trace: e, shellEl: t, total: n }) {
  const r = Tk(e.store), o = Mk(t), [a, s] = A(0);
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
                /* @__PURE__ */ h(Wd, { ...na, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(mt, { ...Pe, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Pk = 45, Ik = 0.9;
function Nk() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Ak(e, t = !0) {
  const n = [...e], r = !t || Nk() || typeof requestAnimationFrame != "function", [o, a] = A(r ? n.length : 0), s = R(e), i = R(o);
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
      const v = c - i.current, g = Math.max(Pk, v / Ik);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(g * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Ti = {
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
function _k(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Lk({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Ak(e.draft, !n), o = { fontSize: `${t}px` };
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
function Ck({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(mt, { ...Pe, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function $k({ store: e, pageIdx: t }) {
  const n = du(e, t);
  if (!n) return null;
  const { done: r, active: o } = bk(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${wk[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Ok({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && _k(t) ? /* @__PURE__ */ h(Lk, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(G, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Ti.skipped} · ${t.note}` : Ti[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(Ck, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Dk({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = du(e, o), [s, i] = A(null), c = R(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(Ok, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h($k, { store: e, pageIdx: o })
  ] });
}
function Fk() {
  const e = Je(), t = q(() => {
    try {
      return Ge().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Ek({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = q(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = q(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Kd,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(Dk, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return pt(l), o && a ? /* @__PURE__ */ h(Rk, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const Bk = { id: "translation-trace", title: "翻译过程", Component: Fk }, Ur = [e0, r0, Gw, av, fk, Av, Hw, N0, q0, Bk, Fv];
function Na(e = Ur) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function zk(e, t = Ur) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function Hk(e) {
  const t = We(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ee, { children: (e.tabs ?? Na()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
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
function Uk(e) {
  const t = We(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Na().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
          /* @__PURE__ */ h(u, { ...Pe, "aria-hidden": !0 }),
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
function jk(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function qk(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Wk(e) {
  return e / 100 * window.innerHeight;
}
function Kk(e) {
  return e / 100 * window.innerWidth;
}
function Vk(e) {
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
  const [o, a] = Vk(n);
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
      r = qk(t, o);
      break;
    }
    case "em": {
      r = jk(t, o);
      break;
    }
    case "vh": {
      r = Wk(o);
      break;
    }
    case "vw": {
      r = Kk(o);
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
function jo(e) {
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
function qo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Xk : Yk
  );
}
function Xk(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Yk(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function fu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function hu(e, t) {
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
function Gk({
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
    const { x: i, y: c } = hu(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Le(o, "No rect found"), o;
}
let dr;
function Jk() {
  return dr === void 0 && (typeof matchMedia == "function" ? dr = !!matchMedia("(pointer:coarse)").matches : dr = !1), dr;
}
function mu(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = qo(
    n,
    Array.from(t.children).filter(fu).map((v) => ({ element: v }))
  ).map(({ element: v }) => v), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let v = -1;
    for (const g of a)
      g.hasAttribute("data-panel") && (v++, g.hasAttribute("data-disabled") || (d++, l === -1 && (l = v), u = v));
  }
  if (d > 1) {
    let v = -1;
    for (const g of a)
      if (g.hasAttribute("data-panel")) {
        v++;
        const p = r.find(
          (k) => k.element === g
        );
        if (p) {
          if (f) {
            const k = f.element.getBoundingClientRect(), y = g.getBoundingClientRect();
            let b;
            if (c) {
              const w = n === "horizontal" ? new DOMRect(
                k.right,
                k.top,
                0,
                k.height
              ) : new DOMRect(
                k.left,
                k.bottom,
                k.width,
                0
              ), S = n === "horizontal" ? new DOMRect(y.left, y.top, 0, y.height) : new DOMRect(y.left, y.top, y.width, 0);
              switch (m.length) {
                case 0: {
                  b = [
                    w,
                    S
                  ];
                  break;
                }
                case 1: {
                  const E = m[0], T = Gk({
                    orientation: n,
                    rects: [k, y],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  b = [
                    E,
                    T === k ? S : w
                  ];
                  break;
                }
                default: {
                  b = m;
                  break;
                }
              }
            } else
              m.length ? b = m : b = [
                n === "horizontal" ? new DOMRect(
                  k.right,
                  y.top,
                  y.left - k.right,
                  y.height
                ) : new DOMRect(
                  y.left,
                  k.bottom,
                  y.width,
                  y.top - k.bottom
                )
              ];
            for (const w of b) {
              let S = "width" in w ? w : w.element.getBoundingClientRect();
              const E = Jk() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < E) {
                const P = E - S.width;
                S = new DOMRect(
                  S.x - P / 2,
                  S.y,
                  S.width + P,
                  S.height
                );
              }
              if (S.height < E) {
                const P = E - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - P / 2,
                  S.width,
                  S.height + P
                );
              }
              const T = v <= l || v > u;
              !i && !T && s.push({
                group: e,
                groupSize: un({ group: e }),
                panels: [f, p],
                separator: "width" in w ? void 0 : w,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (g.hasAttribute("data-separator")) {
        g.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (k) => k.element === g
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return s;
}
var It;
class pu {
  constructor() {
    os(this, It, {});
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
    as(this, It, {});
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
const Aa = new pu();
function Ht() {
  return on;
}
function Zk(e) {
  return Aa.addListener("change", e);
}
function Qk(e) {
  const t = on, n = { ...on };
  n.cursorFlags = e, on = n, Aa.emit("change", {
    prev: t,
    next: n
  });
}
function an(e) {
  const t = on;
  on = e, Aa.emit("change", {
    prev: t,
    next: e
  });
}
const eS = (e) => e, so = () => {
}, gu = 1, yu = 2, bu = 4, wu = 8, Ei = 3, xi = 12;
let fr;
function Mi() {
  return fr === void 0 && (fr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (fr = !0)), fr;
}
function tS({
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
        if (e && Mi()) {
          const a = (e & gu) !== 0, s = (e & yu) !== 0, i = (e & bu) !== 0, c = (e & wu) !== 0;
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
    return Mi() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ri = /* @__PURE__ */ new WeakMap();
function _a(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ri.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ht();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = tS({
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
  Ri.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ft = /* @__PURE__ */ new Map();
const vu = new pu();
function nS(e) {
  ft = new Map(ft), ft.delete(e);
}
function Pi(e, t) {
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
function La(e, t) {
  return vu.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function xt(e, t, n) {
  const r = ft.get(e);
  ft = new Map(ft), ft.set(e, t), vu.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function ku(e) {
  const t = Ht();
  let n = !1;
  switch (t.state) {
    case "active":
      an({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (_a(e), n = !0, t.hitRegions.forEach((r) => {
        const o = _t(r.group.id, !0);
        xt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ii(e) {
  e.defaultPrevented || ku(e.currentTarget);
}
function rS(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = hu(n, a.rect);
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
function oS(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function aS(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: _i(e),
    b: _i(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Le(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ai(Ni(n.a)),
    b: Ai(Ni(n.b))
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
const sS = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function iS(e) {
  const t = getComputedStyle(Su(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function cS(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || iS(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || sS.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ni(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Le(n, "Missing node"), cS(n)) return n;
  }
  return null;
}
function Ai(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function _i(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Su(e);
  return t;
}
function Su(e) {
  const { parentNode: t } = e;
  return oS(t) ? t.host : t;
}
function lS(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function uS({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!fu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (aS(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (lS(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Ca(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = mu(o), s = rS(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && uS({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function dS(e, t) {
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
        const g = e < 0 ? d : u, p = n[g];
        Le(
          p,
          `Panel constraints not found for index ${g}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: y,
          minSize: b = 0
        } = p;
        if (y) {
          const w = i[g];
          if (Le(
            w != null,
            `Previous layout not found for panel index ${g}`
          ), He(w, k)) {
            const S = b - w;
            dt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const g = e < 0 ? u : d, p = n[g];
        Le(
          p,
          `No panel constraints found for index ${g}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: y,
          minSize: b = 0
        } = p;
        if (y) {
          const w = i[g];
          if (Le(
            w != null,
            `Previous layout not found for panel index ${g}`
          ), He(w, b)) {
            const S = w - k;
            dt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const g = e < 0 ? d : u, p = n[g];
      Le(
        p,
        `Panel constraints not found for index ${g}`
      );
      const k = i[g], { collapsible: y, collapsedSize: b, minSize: w } = p;
      if (y && dt(k, w) < 0)
        if (e > 0) {
          const S = w - b, E = S / 2, T = k + e;
          dt(T, w) < 0 && (e = dt(e, E) <= 0 ? 0 : S);
        } else {
          const S = w - b, E = 100 - S / 2, T = k - e;
          dt(T, w) < 0 && (e = dt(100 + e, E) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const g = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, k = 0;
    for (; ; ) {
      const b = i[p];
      Le(
        b != null,
        `Previous layout not found for panel index ${p}`
      );
      const w = tn({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: b,
        size: 100
      }) - b;
      if (k += w, p += g, p < 0 || p >= n.length)
        break;
    }
    const y = Math.min(Math.abs(e), Math.abs(k));
    e = e < 0 ? 0 - y : y;
  }
  {
    let g = e < 0 ? u : d;
    for (; g >= 0 && g < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), k = i[g];
      Le(
        k != null,
        `Previous layout not found for panel index ${g}`
      );
      const y = k - p, b = tn({
        overrideDisabledPanels: s,
        panelConstraints: n[g],
        prevSize: k,
        size: y
      });
      if (!He(k, b) && (f += k - b, l[g] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? g-- : g++;
    }
  }
  if (dS(c, l))
    return o;
  {
    const g = e < 0 ? d : u, p = i[g];
    Le(
      p != null,
      `Previous layout not found for panel index ${g}`
    );
    const k = p + f, y = tn({
      overrideDisabledPanels: s,
      panelConstraints: n[g],
      prevSize: p,
      size: k
    });
    if (l[g] = y, !He(y, k)) {
      let b = k - y, w = e < 0 ? d : u;
      for (; w >= 0 && w < n.length; ) {
        const S = l[w];
        Le(
          S != null,
          `Previous layout not found for panel index ${w}`
        );
        const E = S + b, T = tn({
          overrideDisabledPanels: s,
          panelConstraints: n[w],
          prevSize: S,
          size: E
        });
        if (He(S, T) || (b -= T - S, l[w] = T), He(b, 0))
          break;
        e > 0 ? w-- : w++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (g, p) => p + g,
    0
  );
  if (!He(m, 100, 0.1))
    return o;
  const v = Object.keys(o);
  return l.reduce((g, p, k) => (g[v[k]] = p, g), {});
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
function Tu({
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
    const f = a(), m = l.findIndex((p) => p.id === t), v = m === 0, g = m === l.length - 1;
    if (g && c < f && (v || l.slice(0, m).every((p, k) => {
      const y = d[k];
      return (y == null ? void 0 : y.collapsible) && He(y.collapsedSize, u[y.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((k, y) => k + u[y.id], 0);
      return {
        ...u,
        [t]: Ve(100 - p)
      };
    }
    return Dn({
      delta: g ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: g ? [m - 1, m] : [m, m + 1],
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
      separatorToPanels: g
    } = n(), p = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: v,
      derivedPanelConstraints: d
    }), k = jt({
      layout: p,
      panelConstraints: d
    });
    Ut(v, k) || xt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: k,
      separatorToPanels: g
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
function Li(e) {
  if (e.defaultPrevented)
    return;
  const t = Kt();
  Ca(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Tu({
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
function Eu({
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
  const s = a.map((u) => n.panels.indexOf(u)), i = Eu({ groupId: n.id }).getLayout(), c = Dn({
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
function Ci(e) {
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
function $i(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Kt(), n = Ca(e, t), r = /* @__PURE__ */ new Map();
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
function xu({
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
    let g = 0;
    a ? f === "horizontal" ? g = (t.clientX - a.x) / d * 100 : g = (t.clientY - a.y) / d * 100 : f === "horizontal" ? g = t.clientX < 0 ? -100 : 100 : g = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), k = o.get(u);
    if (!p || !k)
      return;
    const {
      defaultLayoutDeferred: y,
      derivedPanelConstraints: b,
      groupSize: w,
      layout: S,
      separatorToPanels: E
    } = k;
    if (b && S && E) {
      const T = Dn({
        delta: g,
        initialLayout: p,
        panelConstraints: b,
        pivotIndices: l.panels.map((P) => m.indexOf(P)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ut(T, S)) {
        if (g !== 0 && !v)
          switch (f) {
            case "horizontal": {
              i |= g < 0 ? gu : yu;
              break;
            }
            case "vertical": {
              i |= g < 0 ? bu : wu;
              break;
            }
          }
      } else
        xt(l.group, {
          defaultLayoutDeferred: y,
          derivedPanelConstraints: b,
          groupSize: w,
          layout: T,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & Ei : c |= i & Ei, t.movementY === 0 ? c |= s & xi : c |= i & xi, Qk(c), _a(e);
}
function Oi(e) {
  const t = Kt(), n = Ht();
  switch (n.state) {
    case "active":
      xu({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Di(e) {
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
      xu({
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
      const a = Ca(e, n);
      a.length === 0 ? t.state !== "inactive" && an({
        cursorFlags: 0,
        state: "inactive"
      }) : an({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), _a(e.currentTarget);
      break;
    }
  }
}
function Fi(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ht().state) {
      case "hover":
        an({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Bi(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || ku(e.currentTarget) && e.preventDefault();
}
function zi(e) {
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
function fS(e, t, n) {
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
function hS(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function mS({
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
function pS(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Gt = /* @__PURE__ */ new Map();
function gS(e) {
  let t = !0;
  Le(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((v) => {
    for (const g of v) {
      const { borderBoxSize: p, target: k } = g;
      if (k === e.element) {
        if (t) {
          const y = un({ group: e });
          if (y === 0)
            return;
          const b = _t(e.id);
          if (!b)
            return;
          const w = jo(e), S = b.defaultLayoutDeferred ? zi(w) : b.layout, E = mS({
            group: e,
            nextGroupSize: y,
            prevGroupSize: b.groupSize,
            prevLayout: S
          }), T = jt({
            layout: E,
            panelConstraints: w
          });
          if (!b.defaultLayoutDeferred && Ut(b.layout, T) && hS(
            b.derivedPanelConstraints,
            w
          ) && b.groupSize === y)
            return;
          xt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: w,
            groupSize: y,
            layout: T,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        fS(e, k, p);
    }
  });
  a.observe(e.element), e.panels.forEach((v) => {
    Le(
      !r.has(v.id),
      `Panel ids must be unique; id "${v.id}" was used more than once`
    ), r.add(v.id), v.onResize && a.observe(v.element);
  });
  const s = un({ group: e }), i = jo(e), c = e.panels.map(({ id: v }) => v).join(",");
  let l = e.mutableState.defaultLayout;
  l && (pS(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? zi(i), d = jt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Gt.set(
    f,
    (Gt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return mu(e).forEach((v) => {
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
    ), o.add(v.id), v.element.addEventListener("keydown", Ci);
  }), Gt.get(f) === 1 && (f.addEventListener("contextmenu", Ii, !0), f.addEventListener("dblclick", Li, !0), f.addEventListener("pointerdown", $i, !0), f.addEventListener("pointerleave", Oi), f.addEventListener("pointermove", Di), f.addEventListener("pointerout", Fi), f.addEventListener("pointerup", Bi, !0)), function() {
    t = !1, Gt.set(
      f,
      Math.max(0, (Gt.get(f) ?? 0) - 1)
    ), nS(e), e.separators.forEach((v) => {
      v.element.removeEventListener("keydown", Ci);
    }), Gt.get(f) || (f.removeEventListener(
      "contextmenu",
      Ii,
      !0
    ), f.removeEventListener(
      "dblclick",
      Li,
      !0
    ), f.removeEventListener(
      "pointerdown",
      $i,
      !0
    ), f.removeEventListener("pointerleave", Oi), f.removeEventListener("pointermove", Di), f.removeEventListener("pointerout", Fi), f.removeEventListener("pointerup", Bi, !0)), a.disconnect();
  };
}
function yS() {
  const [e, t] = A({}), n = _(() => t({}), []);
  return [e, n];
}
function $a(e) {
  const t = Jo();
  return `${e ?? t}`;
}
const Vt = typeof window < "u" ? Ne : D;
function Nn(e) {
  const t = R(e);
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
function Oa(...e) {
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
function Da(e) {
  const t = R({ ...e });
  return Vt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Mu = qt(null);
function bS(e, t) {
  const n = R({
    getLayout: () => ({}),
    setLayout: eS
  });
  Go(t, () => n.current, []), Vt(() => {
    Object.assign(
      n.current,
      Eu({ groupId: e })
    );
  });
}
function Ru({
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
  const v = R({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), g = Nn((x) => {
    Ut(v.current.onLayoutChange, x) || (v.current.onLayoutChange = x, c == null || c(x));
  }), p = Nn(
    (x, M) => {
      Ut(v.current.onLayoutChanged, x) || (v.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: M }));
    }
  ), k = $a(i), y = R(null), [b, w] = yS(), S = R({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = Oa(y, a);
  bS(k, s);
  const T = Nn(
    (x, M) => {
      const $ = Ht(), F = Pi(x), O = _t(x);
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
  ), P = Da({
    defaultLayout: n,
    disableCursor: r
  }), N = q(
    () => ({
      get disableCursor() {
        return !!P.disableCursor;
      },
      getPanelStyles: T,
      id: k,
      orientation: u,
      registerPanel: (x) => {
        const M = S.current;
        return M.panels = qo(u, [
          ...M.panels,
          x
        ]), w(), () => {
          M.panels = M.panels.filter(
            ($) => $ !== x
          ), w();
        };
      },
      registerSeparator: (x) => {
        const M = S.current;
        return M.separators = qo(u, [
          ...M.separators,
          x
        ]), w(), () => {
          M.separators = M.separators.filter(
            ($) => $ !== x
          ), w();
        };
      },
      updatePanelProps: (x, { disabled: M }) => {
        const $ = S.current.panels.find(
          (B) => B.id === x
        );
        $ && ($.panelConstraints.disabled = M);
        const F = Pi(k), O = _t(k);
        F && O && xt(F, {
          ...O,
          derivedPanelConstraints: jo(F)
        });
      },
      updateSeparatorProps: (x, {
        disabled: M,
        disableDoubleClick: $
      }) => {
        const F = S.current.separators.find(
          (O) => O.id === x
        );
        F && (F.disabled = M, F.disableDoubleClick = $);
      }
    }),
    [T, k, w, u, P]
  ), I = R(null);
  return Vt(() => {
    const x = y.current;
    if (x === null)
      return;
    const M = S.current;
    let $;
    if (P.defaultLayout !== void 0 && Object.keys(P.defaultLayout).length === M.panels.length) {
      $ = {};
      for (const Z of M.panels) {
        const re = P.defaultLayout[Z.id];
        re !== void 0 && ($[Z.id] = re);
      }
    }
    const F = {
      disabled: !!o,
      element: x,
      id: k,
      mutableState: {
        defaultLayout: $,
        disableCursor: !!P.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: M.panels,
      resizeTargetMinimumSize: M.resizeTargetMinimumSize,
      separators: M.separators
    };
    I.current = F;
    const O = gS(F), { defaultLayoutDeferred: B, derivedPanelConstraints: V, layout: K } = _t(F.id, !0);
    !B && V.length > 0 && (g(K), p(K, !1));
    const ne = La(k, (Z) => {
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
      g(me), le && p(me, Z.isUserInteraction);
    });
    return () => {
      I.current = null, O(), ne();
    };
  }, [
    o,
    k,
    p,
    g,
    u,
    b,
    P
  ]), D(() => {
    const x = I.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Mu.Provider, { value: N, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": k,
      id: k,
      ref: E,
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
Ru.displayName = "Group";
function Fa() {
  const e = Et(Mu);
  return Le(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function wS(e, t) {
  const { id: n } = Fa(), r = R({
    collapse: so,
    expand: so,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: so
  });
  Go(t, () => r.current, []), Vt(() => {
    Object.assign(
      r.current,
      Tu({ groupId: n, panelId: e })
    );
  });
}
function Wo({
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
  const g = !!c, p = $a(c), k = Da({
    disabled: a
  }), y = R(null), b = Oa(y, s), {
    getPanelStyles: w,
    id: S,
    orientation: E,
    registerPanel: T,
    updatePanelProps: P
  } = Fa(), N = d !== null, I = Nn(
    (F, O, B) => {
      d == null || d(F, c, B);
    }
  );
  Vt(() => {
    const F = y.current;
    if (F !== null) {
      const O = {
        element: F,
        id: p,
        idIsStable: g,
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
          disabled: k.disabled,
          maxSize: l,
          minSize: u
        }
      };
      return T(O);
    }
  }, [
    i,
    n,
    r,
    o,
    N,
    p,
    g,
    l,
    u,
    I,
    T,
    k
  ]), D(() => {
    P(p, { disabled: a });
  }, [a, p, P]), wS(p, f);
  const x = () => {
    const F = w(S, p);
    if (F)
      return JSON.stringify(F);
  }, M = Wt(
    (F) => La(S, F),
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
      ref: b,
      style: {
        ...vS,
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
            touchAction: E === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Wo.displayName = "Panel";
const vS = {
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
function kS({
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
function Pu({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = $a(a), l = Da({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, m] = A("inactive"), [v, g] = A(!1), p = R(null), k = Oa(p, o), {
    disableCursor: y,
    id: b,
    orientation: w,
    registerSeparator: S,
    updateSeparatorProps: E
  } = Fa(), T = w === "horizontal" ? "vertical" : "horizontal";
  Vt(() => {
    const I = p.current;
    if (I !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: I,
        id: c
      }, M = S(x), $ = Zk(
        (O) => {
          m(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (B) => B.separator === x
            ) ? O.next.state : "inactive"
          );
        }
      ), F = La(
        b,
        (O) => {
          const { derivedPanelConstraints: B, layout: V, separatorToPanels: K } = O.next, ne = K.get(x);
          if (ne) {
            const Z = ne[0], re = ne.indexOf(Z);
            d(
              kS({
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
  }, [b, c, S, l]), D(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let P;
  n && !y && (P = "not-allowed");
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
      "aria-orientation": T,
      "aria-valuemax": u.valueMax,
      "aria-valuemin": u.valueMin,
      "aria-valuenow": u.valueNow,
      children: e,
      className: t,
      "data-separator": N,
      "data-testid": c,
      id: c,
      onBlur: () => g(!1),
      onFocus: () => g(!0),
      ref: k,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: P,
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
Pu.displayName = "Separator";
const Ba = 30, za = 65, Fn = 50, SS = 100 - za, TS = 100 - Ba;
function ES(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(za, Math.max(Ba, t)) : Fn;
}
function Ha(e) {
  return 100 - e;
}
function Jt(e) {
  return `${e}%`;
}
const Ua = "reader-document", Bn = "reader-assistant", Iu = "retainpdf.reader.ai-split-layout.v1", xS = {
  [Ua]: Ha(Fn),
  [Bn]: Fn
};
function ja(e) {
  const t = ES(e == null ? void 0 : e[Bn]);
  return {
    [Ua]: Ha(t),
    [Bn]: t
  };
}
function MS() {
  try {
    const e = JSON.parse(localStorage.getItem(Iu) || "null");
    return ja(e);
  } catch {
    return xS;
  }
}
function RS(e) {
  try {
    localStorage.setItem(Iu, JSON.stringify(ja(e)));
  } catch {
  }
}
function io(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ja(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Bn]}vw`
  );
}
function PS() {
  const e = R(null), [t] = A(MS);
  Ne(() => {
    const o = e.current;
    return io(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    io(e.current, o);
  }, []), r = _((o, a) => {
    io(e.current, o), a.isUserInteraction && RS(o);
  }, []);
  return /* @__PURE__ */ L(
    Ru,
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
          Wo,
          {
            id: Ua,
            defaultSize: Jt(Ha(Fn)),
            minSize: Jt(SS),
            maxSize: Jt(TS)
          }
        ),
        /* @__PURE__ */ h(
          Pu,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Wo,
          {
            id: Bn,
            defaultSize: Jt(Fn),
            minSize: Jt(Ba),
            maxSize: Jt(za)
          }
        )
      ]
    }
  );
}
function IS({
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
function NS({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(IS, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ L(Ee, { children: [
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
function AS(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function _S(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function Nu() {
  const [e, t] = A(!1), n = Jo(), r = R(null), o = Dr(), a = q(() => [...tp, ...qy(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || AS(i.target)) return;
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
        children: /* @__PURE__ */ h(ra, { ...ve, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: _S(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const LS = ["source", "sideBySide", "translated"], CS = { source: "", translated: "", sideBySide: "" };
function $S(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = vr(e.sourceUrl), n = vr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Tf({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function OS(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = q(
    () => e ? $S(e) : CS,
    [e]
  ), o = q(
    () => LS.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = _(async (s) => {
    if (!e) return;
    const i = vr(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? Sf(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Ef(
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
        xf(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const DS = {
  source: bc,
  sideBySide: wc,
  translated: vc
}, FS = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Ko(e) {
  const t = We(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = OS(n), i = R(null);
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
      /* @__PURE__ */ h(Vd, { ...ve, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = yd[c], u = vr(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : bd(c, r), v = DS[c];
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
                FS[c],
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
const BS = "retainpdf:reader:bookmarks:v1:", zS = 200;
function qa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Au(e) {
  const t = `${e || ""}`.trim();
  return t ? `${BS}${t}` : "";
}
function HS(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function An(e, t = qa()) {
  const n = Au(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = HS(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Vo = /* @__PURE__ */ new Set();
function US(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Vo.add(n), () => {
    Vo.delete(n);
  };
}
function Xo(e, t, n) {
  const r = Au(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, zS);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Vo]) a(e);
  return o;
}
function jS(e, t, n = "", { storage: r = qa(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = An(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Xo(e, a.filter((i) => i.page !== s), r) : Xo(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function qS(e, t, n = qa()) {
  return Xo(e, An(e, n).filter((r) => r.page !== t), n);
}
function _u(e, t) {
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
  D(() => (r(An(e)), US(e, () => r(An(e)))), [e]);
  const o = _((s) => {
    r(jS(e, s, _u(t, s)));
  }, [e, t]), a = _((s) => r(qS(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function WS({ filled: e }) {
  return e ? /* @__PURE__ */ h(Xd, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(Yd, { ...ve, "aria-hidden": !0 });
}
function Lu({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o, close: a }) {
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
      children: /* @__PURE__ */ h(WS, { filled: u })
    }
  ) });
}
const Hi = ["ask"];
function KS(e) {
  const t = (n) => {
    const r = Hi.indexOf(n.id);
    return r < 0 ? Hi.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const zn = qt(null), VS = ["ink"];
function Nt({
  place: e,
  active: t = null,
  extensions: n = Ur,
  without: r,
  only: o,
  off: a
}) {
  const s = e === "side" ? KS(n) : n, [i, c] = A(null), l = Dr(), u = Et(zn), d = e === "compare" || u == null ? void 0 : u.part, f = (y) => e !== "bottom" || !d || VS.includes(y) === (d === "bar"), m = (y) => {
    var b;
    return (((b = l.find((w) => w.id === y)) == null ? void 0 : b.contribution.toolbarItems) ?? []).filter((w) => (w.place ?? "side") === e && !(r != null && r.includes(w.key)) && (!o || o.includes(w.key)) && f(w.key));
  }, v = () => c(null), g = (() => {
    if (!i) return null;
    for (const { id: y } of s)
      for (const b of m(y))
        if (`${y}:${b.key}` === i && b.popup) return b.popup(v);
    return null;
  })(), p = R(null);
  D(() => {
    if (!i) return;
    const y = (w) => {
      var S;
      (S = p.current) != null && S.contains(w.target) || v();
    }, b = (w) => {
      w.key === "Escape" && v();
    };
    return document.addEventListener("pointerdown", y, !0), document.addEventListener("keydown", b), () => {
      document.removeEventListener("pointerdown", y, !0), document.removeEventListener("keydown", b);
    };
  }, [i]);
  const k = s.map((y) => {
    const b = m(y.id), w = e === "side" && !o ? Na([y]) : [];
    return !b.length && !w.length ? null : /* @__PURE__ */ L(Rr, { children: [
      b.map((S) => {
        var P;
        const E = `${y.id}:${S.key}`, T = S.Icon;
        return /* @__PURE__ */ h("span", { className: "reader-bar-tool-group", children: /* @__PURE__ */ h(
          ht,
          {
            name: d === "more" ? S.label : void 0,
            note: (P = a == null ? void 0 : a[S.key]) == null ? void 0 : P.split("：").pop(),
            className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
            "aria-label": S.label,
            title: (a == null ? void 0 : a[S.key]) ?? (S.title || S.label),
            disabled: !!(a != null && a[S.key]),
            "aria-pressed": !!S.pressed || i === E,
            "aria-expanded": S.popup ? i === E : void 0,
            "data-bar-tool": S.key,
            onClick: () => {
              var N, I;
              if (S.popup) {
                c((x) => x === E ? null : E);
                return;
              }
              (N = S.onClick) == null || N.call(S), v(), (I = u == null ? void 0 : u.close) == null || I.call(u);
            },
            children: e === "compare" ? /* @__PURE__ */ h(Mc, { ...bo, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(T, { ...ve, "aria-hidden": !0 })
          }
        ) }, E);
      }),
      w.length ? /* @__PURE__ */ h(Hk, { active: t, tabs: w, close: d === "more" ? (u == null ? void 0 : u.close) ?? (() => {
      }) : void 0 }) : null
    ] }, y.id);
  }).filter(Boolean);
  return k.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    k,
    g ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: g }) : null
  ] }) : null;
}
function XS(e) {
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
        title: r ? "双页：换回上下滚，一行放两页（S）" : XS(t.spread),
        disabled: !t.spread.available,
        onClick: a(t.spread.onToggle),
        children: /* @__PURE__ */ h(Gd, { ...ve, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Jd, { ...ve, "aria-hidden": !0 })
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
        children: n.docDark ? /* @__PURE__ */ h(Zd, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(Qd, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Cu({ mode: e = "compare", ...t }) {
  var d;
  const n = We(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Kn, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), a = (d = t.book) != null && d.on ? t.book : null, s = a ? Math.round(a.zoom * 100) : Ih(r), i = a ? !a.shut && a.zoom > 0.86 : r > jc + 1e-3, c = a ? !a.shut && a.zoom < 3.99 : r < Er - 1e-3, l = Qt(e, nn()), u = a ? "恢复整本刚好放下" : l >= Er ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => a ? a.onZoom(-1) : o(Cn(r, -1)),
        children: /* @__PURE__ */ h(Tc, { ...ve, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Ec, { ...ve, "aria-hidden": !0 })
      }
    )
  ] });
}
function $u({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r, onPress: o, title: a = "点击输入页码跳转", ...s }) {
  const [i, c] = A(!1), [l, u] = A(`${e}`);
  D(() => {
    i || u(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, i]);
  const d = () => {
    if (c(!1), !r || n <= 0)
      return;
    const f = Number(`${l}`.trim());
    r(tl(f, n));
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
const YS = 14;
function GS(e, t, n) {
  return t + 2 * (Math.max(e, n) + YS);
}
function JS(e, t, n, r = 2) {
  if (e < r && (t[e] ?? 0) > n) return e + 1;
  for (let o = 0; o < e; o += 1) {
    const a = t[o];
    if (a !== void 0 && a <= n) return o;
  }
  return e;
}
function Ou(e, t, n = "reader-bottombar", r = 2) {
  const [o, a] = A(0), s = R([]);
  Ne(() => {
    s.current = [], a(0);
  }, [t]);
  const i = () => {
    const l = e.current;
    if (!l) return;
    const u = (d) => {
      var f;
      return ((f = l.querySelector(`:scope > .${n}-${d}`)) == null ? void 0 : f.offsetWidth) ?? 0;
    };
    s.current[o] = GS(u("start"), u("center"), u("end")), a(JS(o, s.current, l.clientWidth, r));
  }, c = R(i);
  return c.current = i, Ne(() => {
    c.current();
  }), Ne(() => {
    const l = e.current;
    if (!l || typeof ResizeObserver > "u") return;
    const u = new ResizeObserver(() => c.current());
    for (const d of [l, ...l.children]) u.observe(d);
    return () => u.disconnect();
  }, [e]), o;
}
function ZS(e) {
  var m;
  const t = We(), n = Xn(), { mode: r = "compare", modeControls: o } = e, a = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, s = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = R(null), u = R(null), d = Ou(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(Cu, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Lu,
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
        c ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: a <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(ta, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h($u, { currentPage: a, pageTo: c == null ? void 0 : c.pageTo, numPages: s, onGoToPage: i }),
        c ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= s, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(Sc, { ...ve, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(xr, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(zn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(Tl, { children: (v) => /* @__PURE__ */ L(Ee, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(xr, { spread: e.spread, book: e.book, close: v }),
        /* @__PURE__ */ h(zn.Provider, { value: { part: "more", close: v }, children: e.toolsSlot }),
        /* @__PURE__ */ h(ht, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var g, p;
          v(), (p = (g = u.current) == null ? void 0 : g.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(ra, { ...ve, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(Nu, {}) })
    ] })
  ] });
}
const Ui = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, QS = [];
function Du({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(G, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(oa, { ...ve, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function eT({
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
  var P;
  const m = ((P = We()) == null ? void 0 : P.regions) ?? QS, v = q(() => Pp(m, s), [m, s]), [g, p] = A(-1);
  D(() => p(-1), [s]);
  const k = R(null), y = R(null), b = R(n);
  b.current = n, D(() => {
    if (c) return;
    const N = (x) => {
      var $, F;
      const M = x.target;
      !M || ($ = y.current) != null && $.contains(M) || (F = M.closest) != null && F.call(M, ".reader-finder-toggles, [data-finder-toggle]") || b.current();
    }, I = (x) => {
      x.key === "Escape" && b.current();
    };
    return document.addEventListener("pointerdown", N, !0), document.addEventListener("keydown", I), () => {
      document.removeEventListener("pointerdown", N, !0), document.removeEventListener("keydown", I);
    };
  }, [c]);
  const w = R(null);
  D(() => {
    var N;
    e === "search" && ((N = k.current) == null || N.focus());
  }, [e, i]), D(() => {
    var N, I, x;
    e === "search" && g >= 0 && ((x = (I = (N = w.current) == null ? void 0 : N.querySelector('[aria-current="true"]')) == null ? void 0 : I.scrollIntoView) == null || x.call(I, { block: "nearest" }));
  }, [e, g]);
  const S = (N) => {
    const I = v[N];
    I && (p(N), r(I.itemId));
  }, E = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = E.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: y, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Ui[T]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((N) => /* @__PURE__ */ L(G, { className: "reader-finder-tab", role: "tab", "aria-selected": T === N, onClick: () => t(N), children: [
        Ui[N],
        N === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, N)) }),
      /* @__PURE__ */ h(G, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(mt, { ...ve, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ L(Ee, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Ir,
          {
            ref: k,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (N) => a(N.target.value),
            onKeyDown: (N) => {
              Cr(N.nativeEvent) || (N.key === "Enter" ? (N.preventDefault(), S(Ip(g, v.length, N.shiftKey))) : N.key === "Escape" && (N.preventDefault(), c ? N.currentTarget.blur() : n())), N.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: v.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${v.length >= 200 ? "200+ 处，只列前 200 处" : `${v.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: w, className: "reader-finder-list", children: v.map((N, I) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ L(G, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": I === g ? "true" : void 0, onClick: () => S(I), children: [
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
function tT(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? co.indexOf(n) : 1) * 10 + (o ? co.indexOf(o) : 0)) : n && !o ? String(co.indexOf(n)) : "";
}
const nT = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function Fu(e) {
  const t = e.trim();
  for (const n of nT) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], a = /^[一二三四五六七八九十]/u.test(o) ? tT(o) : o.toUpperCase();
    if (a) return { number: a, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function rT(e) {
  const t = e.map(Fu), n = t.some(({ number: r }) => r);
  return t.map(({ number: r, name: o }, a) => {
    var s;
    return {
      mark: r || (n ? ((s = [...o][0]) == null ? void 0 : s.toUpperCase()) ?? "" : String(a + 1)),
      name: o || e[a].trim()
    };
  });
}
function Bu(e, t = []) {
  for (const n of e)
    t.push(n), Bu(n.children, t);
  return t;
}
const ji = 15;
function oT(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const qi = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function Wi(e, t) {
  const n = qi(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((a) => {
    if (Math.abs(a.page - r) > 1) return !1;
    const s = qi(a.original ?? a.text);
    return s === n || Math.min(s.length, n.length) >= 16 && (s.startsWith(n) || n.startsWith(s));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function aT(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((s) => s.level > 1))) return { entries: e, depth: (s) => e[s].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((s) => !!Fu(s.text).number), o = r.indexOf(!0), a = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (s) => /^\d+[.．]\d/u.test(n[s].text) || !r[s] && s > o && s < a && o >= 0 ? 2 : 1
  };
}
function sT(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((s) => ({
      id: s.id,
      title: Wi(s, t),
      page: s.page,
      depth: 1,
      children: Bu(s.children).map((i) => ({ id: i.id, title: Wi(i, t), page: i.page, depth: i.level - s.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = aT(t);
  return r.forEach((a, s) => {
    const i = { id: a.itemId, title: a.text, page: a.page, itemId: a.itemId }, c = n[n.length - 1];
    o(s) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function zu(e, t) {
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
function iT(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
function cT({ start: e, from: t, x: n, left: r, right: o, pages: a }) {
  const s = n < t ? t - r : o - t, i = s > 0 ? Math.min(1, Math.abs(n - t) / s) : 1, c = n < t ? e - i * (e - 1) : e + i * (a - e);
  return Math.min(Math.max(Math.round(c), 1), Math.max(a, 1));
}
function Rn(e, t, n) {
  return t > 1 ? (Math.min(Math.max(e, 1), t) - 1) / (t - 1) * n : 0;
}
function lT(e, t) {
  const n = t / Math.max(e - 1, 1);
  return [1, 2, 5, 10, 20, 50, 100].find((r) => r * n >= 5) ?? 200;
}
function uT(e, t, n, r) {
  const i = e.flatMap(({ id: u, title: d, page: f }) => f === null ? [] : [{ id: u, title: d, x: Rn(f, n, r) }]), c = i.findIndex((u) => u.id === t), l = c < 0 ? null : { ...i[c], width: Math.min(180, r) };
  return l && (l.x = Math.max(0, Math.min(l.x, r - Math.min(l.width, l.title.length * 14)))), i.flatMap((u, d) => {
    var p;
    if (l && d === c) return [{ ...l, current: !0 }];
    const f = ((p = i[d + 1]) == null ? void 0 : p.x) ?? r, m = l && d < c ? Math.min(f, l.x) : f, v = Math.min(180, m - u.x - 12), g = l && d > c && u.x < l.x + Math.min(l.width, l.title.length * 14) + 12;
    return v < 44 || g ? [] : [{ ...u, width: v, current: !1 }];
  });
}
const dT = 7, Ki = 14;
function fT({ from: e, start: t, pages: n, chapters: r, bookmarkScope: o, onDone: a }) {
  const s = R(null), [i, c] = A(0), [l, u] = A(t), { bookmarks: d } = Gn(o);
  Ne(() => {
    var y;
    c(((y = s.current) == null ? void 0 : y.clientWidth) ?? 0);
  }, []);
  const f = R(a);
  f.current = a;
  const m = R(t);
  D(() => {
    var T;
    const y = (T = s.current) == null ? void 0 : T.getBoundingClientRect(), b = (P) => {
      y && (m.current = cT({ start: t, from: e, x: P.clientX, left: y.left, right: y.right, pages: n }), u(m.current));
    }, w = () => f.current(m.current), S = () => f.current(null), E = (P) => {
      P.key === "Escape" && (P.preventDefault(), P.stopPropagation(), f.current(null));
    };
    return window.addEventListener("pointermove", b), window.addEventListener("pointerup", w), window.addEventListener("pointercancel", S), window.addEventListener("keydown", E, !0), () => {
      window.removeEventListener("pointermove", b), window.removeEventListener("pointerup", w), window.removeEventListener("pointercancel", S), window.removeEventListener("keydown", E, !0);
    };
  }, [e, t, n]);
  const v = q(() => {
    const y = lT(n, i);
    let b = "";
    for (let w = 1; w <= n; w += y) b += `M${Rn(w, n, i).toFixed(1)} 0v${dT}`;
    return b;
  }, [n, i]), g = q(
    () => r.map((y) => y.page === null ? "" : `M${Rn(y.page, n, i).toFixed(1)} 0v${Ki}`).join(""),
    [r, n, i]
  ), { chapterId: p } = q(() => zu(r, l), [r, l]), k = q(() => uT(r, p, n, i), [r, p, n, i]);
  return /* @__PURE__ */ L("div", { className: "reader-ruler", children: [
    /* @__PURE__ */ h("output", { className: "reader-ruler-page", style: { minWidth: `${String(n).length * 0.58}em` }, children: l }),
    /* @__PURE__ */ L("div", { className: "reader-ruler-scale", ref: s, children: [
      /* @__PURE__ */ L("svg", { className: "reader-ruler-ticks", width: i, height: Ki, "aria-hidden": !0, children: [
        /* @__PURE__ */ h("path", { d: v }),
        /* @__PURE__ */ h("path", { className: "reader-ruler-chapter-ticks", d: g })
      ] }),
      d.filter((y) => y.page <= n).map((y) => /* @__PURE__ */ h("span", { className: "reader-ruler-flag", style: { left: Rn(y.page, n, i) }, "aria-hidden": !0 }, y.page)),
      k.map((y) => /* @__PURE__ */ h("span", { className: "reader-ruler-chapter", "data-current": y.current ? "true" : void 0, style: { left: y.x, maxWidth: y.width }, children: y.title }, y.id)),
      /* @__PURE__ */ h("span", { className: "reader-ruler-cursor", style: { left: Rn(l, n, i) }, "aria-hidden": !0 })
    ] })
  ] });
}
const hT = 16, mT = 40, pT = 2, gT = 32, Vi = 12;
function yT(e, t) {
  const n = rT(e.map(({ title: s }) => s)), r = e.findIndex(({ id: s }) => s === t), o = e.length > hT, a = Math.ceil(e.length / mT);
  return e.flatMap((s, i) => {
    const c = !o || Math.abs(i - Math.max(r, 0)) <= pT;
    return c || i % a === 0 ? [{ chapter: s, ...n[i], thin: !c, current: i === r }] : [];
  });
}
function bT(e, t) {
  const n = We(), [r, o] = A(!0);
  return Ne(() => {
    var c;
    const a = (c = e.current) == null ? void 0 : c.closest(".reader-stage");
    if (!a) return;
    const s = () => {
      const l = [t - 1, t].flatMap((u) => [...a.querySelectorAll(`.${Ze}[data-reader-visible="true"] [${Ae}="${u}"]`)]).map((u) => u.getBoundingClientRect()).filter(({ width: u }) => u > 0).map(({ left: u }) => u);
      o(!l.length || Math.min(...l) - a.getBoundingClientRect().left < gT);
    };
    if (s(), typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(s);
    for (const l of [a, ...a.querySelectorAll(`.${Ze}, .${Ze} > *`)]) i.observe(l);
    return () => i.disconnect();
  }, [e, t, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.spread, n == null ? void 0 : n.userZoom]), r;
}
function wT({ chapters: e, current: t, page: n, tucked: r = !1, onJump: o }) {
  const a = R(null), s = R(null), i = Jo(), c = bT(a, n) || r, l = q(() => yT(e, t.chapterId), [e, t.chapterId]), [u, d] = A(null), f = l.find(({ chapter: g }) => g.id === u) ?? null;
  Ne(() => {
    var w, S, E;
    const g = s.current, p = (w = a.current) == null ? void 0 : w.querySelector(`[aria-describedby="${i}"]`), k = (E = (S = a.current) == null ? void 0 : S.closest(".reader-stage")) == null ? void 0 : E.getBoundingClientRect();
    if (!g || !p || !k || !a.current) return;
    const y = p.getBoundingClientRect().top, b = k.bottom - Vi - g.offsetHeight;
    g.style.top = `${Math.round(Math.max(k.top + Vi, Math.min(y, b)) - a.current.getBoundingClientRect().top)}px`;
  }, [u, i, l]);
  const m = (g) => {
    g.currentTarget.contains(g.relatedTarget) || d(null);
  }, v = (g, p) => /* @__PURE__ */ L(
    G,
    {
      className: "reader-chapter-slip-row",
      "data-reader-peek": "",
      "data-depth": Math.min(g.depth, 3),
      "aria-current": g.id === t.nodeId ? "location" : void 0,
      disabled: !g.itemId && g.page === null,
      onClick: () => o(g),
      children: [
        /* @__PURE__ */ h("span", { children: p }),
        g.page !== null ? /* @__PURE__ */ h("span", { className: "reader-chapter-slip-page", children: g.page }) : null
      ]
    },
    g.id
  );
  return /* @__PURE__ */ L(
    "div",
    {
      ref: a,
      className: "reader-chapter-tabs",
      "data-tight": c ? "true" : void 0,
      onPointerLeave: () => d(null),
      onBlur: m,
      onKeyDown: (g) => {
        g.key !== "Escape" || !u || (g.stopPropagation(), d(null));
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-chapter-column", "data-dense": l.some(({ thin: g }) => g) ? "true" : void 0, children: l.map(({ chapter: g, mark: p, name: k, thin: y, current: b }) => /* @__PURE__ */ L(
          G,
          {
            className: "reader-chapter-tab",
            "data-reader-peek": "",
            "data-thin": y ? "true" : void 0,
            "aria-current": b ? "true" : void 0,
            "aria-label": g.title,
            "aria-describedby": g.id === u ? i : void 0,
            disabled: !g.itemId && g.page === null,
            onPointerEnter: (w) => {
              w.pointerType !== "touch" && d(g.id);
            },
            onFocus: (w) => {
              w.currentTarget.matches(":focus-visible") && d(g.id);
            },
            onClick: () => o(g),
            children: [
              y ? null : /* @__PURE__ */ h("span", { className: "reader-chapter-mark", children: p }),
              b ? /* @__PURE__ */ h("span", { className: "reader-chapter-name", children: k }) : null
            ]
          },
          g.id
        )) }),
        f ? /* @__PURE__ */ h("div", { ref: s, id: i, className: "reader-chapter-slip", children: /* @__PURE__ */ L("div", { className: "reader-chapter-slip-paper", children: [
          v(f.chapter, f.chapter.title),
          f.chapter.children.map((g) => v(g, g.title))
        ] }) }) : null
      ]
    }
  );
}
const vT = [];
function Hu(e) {
  var n;
  const t = ((n = We()) == null ? void 0 : n.regions) ?? vT;
  return q(() => sT(e, xp(t)), [e, t]);
}
function Xi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a, called: s = !1, onCalledChange: i, tucked: c = !1 }) {
  var O;
  const l = ((O = Xn()) == null ? void 0 : O.currentPage) ?? 1, u = Hu(e), d = q(() => zu(u, l), [u, l]), f = oT(u), [m, v] = A(""), g = q(() => iT(u, m), [u, m]), [p, k] = A(() => /* @__PURE__ */ new Set()), y = R(null), b = R(!1), w = () => {
    d.chapterId && !p.has(d.chapterId) && k((B) => new Set(B).add(d.chapterId)), b.current = !0;
  };
  D(() => {
    (r || o || s) && w();
  }, [r, o, s]);
  const S = R(null), E = R(i);
  if (E.current = i, D(() => {
    if (!s) return;
    const B = (K) => {
      var Z, re, J;
      const ne = K.target;
      !((Z = S.current) != null && Z.contains(ne)) && !((re = ne.closest) != null && re.call(ne, "[data-toc-key]")) && ((J = E.current) == null || J.call(E, !1));
    }, V = (K) => {
      var ne;
      K.key === "Escape" && ((ne = E.current) == null || ne.call(E, !1));
    };
    return document.addEventListener("pointerdown", B, !0), document.addEventListener("keydown", V), () => {
      document.removeEventListener("pointerdown", B, !0), document.removeEventListener("keydown", V);
    };
  }, [s]), Ne(() => {
    var B, V, K;
    b.current && (b.current = !1, (K = (V = (B = y.current) == null ? void 0 : B.querySelector('[aria-current="location"]')) == null ? void 0 : V.scrollIntoView) == null || K.call(V, { block: "center" }));
  }), !u.length) return null;
  const T = (B) => k((V) => {
    const K = new Set(V);
    return K.has(B) ? K.delete(B) : K.add(B), K;
  }), P = (B) => {
    B.itemId ? n(B.itemId) : B.page !== null && t(B.page);
  }, N = (B, V) => {
    k((K) => K.has(V) ? K : new Set(K).add(V)), P(B), s && (i == null || i(!1));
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
      /* @__PURE__ */ h(G, { className: "reader-toc-pin", "aria-label": M, title: M, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(ef, { ...Pe, "aria-hidden": !0 }) : /* @__PURE__ */ h(tf, { ...Pe, "aria-hidden": !0 }) })
    ] }),
    f > ji ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(oa, { ...Pe, "aria-hidden": !0 }),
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
      m ? /* @__PURE__ */ h(G, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => v(""), children: /* @__PURE__ */ h(mt, { ...na, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: y, children: g.length ? g.map((B) => {
      const V = I || p.has(B.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          B.children.length ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-toc-caret",
              "aria-expanded": V,
              "aria-label": `${V ? "收起" : "展开"}「${B.title}」`,
              onClick: () => T(B.id),
              children: V ? /* @__PURE__ */ h(Mc, { ...bo, "aria-hidden": !0 }) : /* @__PURE__ */ h(nf, { ...bo, "aria-hidden": !0 })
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
      ref: S,
      className: "reader-toc",
      "aria-label": "目录",
      onKeyDown: (B) => {
        r && B.key === "Escape" && (a == null || a(!1));
      },
      children: r || s ? /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": f <= ji ? "true" : void 0, children: $ }) : /* @__PURE__ */ h(wT, { chapters: u, current: d, page: l, tucked: c, onJump: P })
    }
  );
}
const kT = 72, Yi = 900, ST = 1200, TT = 600, Gi = { open: !0, near: !1, keyboard: !1, flash: "" };
function ET(e, t) {
  return t - e < kT;
}
function xT(e, t) {
  const n = e.near || e.keyboard;
  switch (t) {
    case "near":
      return { state: { ...e, open: !0, near: !0, flash: "" }, wait: null };
    case "away":
      return e.near ? { state: { ...e, near: !1 }, wait: e.keyboard ? null : Yi } : { state: e };
    case "focus":
      return { state: { ...e, open: !0, keyboard: !0 }, wait: null };
    case "blur":
      return e.keyboard ? { state: { ...e, keyboard: !1 }, wait: e.near ? null : Yi } : { state: e };
    case "read":
      return n || e.flash ? { state: e } : { state: { ...e, open: !1 }, wait: null };
    case "mode":
      return n ? { state: e } : { state: { ...e, open: !0, flash: e.open && e.flash !== "show" ? "keep" : "show" }, wait: ST };
    case "tap":
      return { state: { ...e, open: !0, flash: "" }, wait: null };
    case "outside":
      return n ? { state: e } : { state: { ...e, open: !1, flash: "" }, wait: null };
    case "timeout":
      return { state: { ...e, open: n || e.flash === "keep", flash: "" }, wait: null };
  }
}
function MT(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function RT(e, t) {
  const [n, r] = A(Gi.open), o = R(Gi), a = R(null), s = _((c) => {
    const l = xT(o.current, c);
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
    }, v = (E) => {
      if (E.buttons && m(), E.pointerType === "touch") return;
      const T = ET(E.clientY, u);
      T !== o.current.near && s(T ? "near" : "away");
    }, g = (E) => {
      E.pointerType !== "touch" && s("away");
    }, p = (E) => {
      E.target instanceof Element && E.target.classList.contains("reader-react-scroll-shell") && performance.now() - f < TT && s("read");
    }, k = (E) => {
      E.pointerType !== "mouse" && !c.contains(E.target) && s("outside");
    }, y = (E) => {
      E.target instanceof Element && MT(E.target) && s("focus");
    }, b = (E) => {
      E.relatedTarget instanceof Node && c.contains(E.relatedTarget) || s("blur");
    }, w = () => s("blur"), S = { capture: !0, passive: !0 };
    for (const E of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(E, m, S);
    return l.addEventListener("scroll", p, S), l.addEventListener("pointerenter", d), l.addEventListener("pointermove", v, { passive: !0 }), l.addEventListener("pointerleave", g), l.addEventListener("pointerdown", k), c.addEventListener("focusin", y), c.addEventListener("focusout", b), c.addEventListener("pointerdown", w), window.addEventListener("resize", d), () => {
      a.current !== null && window.clearTimeout(a.current), a.current = null;
      for (const E of ["wheel", "touchmove", "keydown", "pointerdown"]) window.removeEventListener(E, m, S);
      l.removeEventListener("scroll", p, S), l.removeEventListener("pointerenter", d), l.removeEventListener("pointermove", v), l.removeEventListener("pointerleave", g), l.removeEventListener("pointerdown", k), c.removeEventListener("focusin", y), c.removeEventListener("focusout", b), c.removeEventListener("pointerdown", w), window.removeEventListener("resize", d);
    };
  }, [e, s]);
  const i = R(t);
  return D(() => {
    i.current !== t && (i.current = t, s("mode"));
  }, [t, s]), { open: n, tap: _(() => s("tap"), [s]) };
}
const PT = 5, IT = 350;
function NT(e, t) {
  const n = en.map(({ id: o }) => o), r = n.indexOf(e);
  return [...n.slice(r + 1), ...n.slice(0, r)].find((o) => !t(o)) ?? e;
}
function AT(e) {
  var we, le, ae;
  const { mode: t, documentReady: n, onModeChange: r, liveTranslation: o = null, bookmarkScope: a, spread: s, book: i, finder: c, toc: l } = e, u = We(), d = Xn(), f = (d == null ? void 0 : d.currentPage) ?? 1, m = (d == null ? void 0 : d.numPages) ?? 0, v = e.sourceViewOnly ?? (u == null ? void 0 : u.sourceViewOnly) ?? !1, g = Hu(l.bookmarks), p = Dr().map((te) => {
    var ue;
    return (ue = te.contribution.book) == null ? void 0 : ue.ink;
  }).find(Boolean) ?? null, k = p != null && p.tool ? p : null, y = R(null), b = R(null), w = R(null), { open: S, tap: E } = RT(y, t), T = Ou(b, k ? "pens" : "line", "reader-line", 3), [P, N] = A(null), I = R(null), x = R(!1), M = R(void 0), $ = R(!1), F = () => {
    I.current = null, clearTimeout(M.current), M.current = setTimeout(() => {
      x.current = !1;
    }, IT);
  }, O = {
    onPointerDown: (te) => {
      var ue, ge;
      $.current = te.pointerType !== "mouse", x.current = !1, !(te.button || m < 2) && (I.current = { x: te.clientX }, (ge = (ue = te.currentTarget).setPointerCapture) == null || ge.call(ue, te.pointerId));
    },
    onPointerMove: (te) => {
      !I.current || x.current || Math.abs(te.clientX - I.current.x) < PT || (x.current = !0, N({ from: I.current.x, start: Math.min(Math.max(f, 1), m) }));
    },
    onPointerUp: F,
    onPointerCancel: F
  }, B = () => x.current ? !0 : !$.current || S || k || T > 2 ? !1 : (E(), !0), V = (te) => kl({ id: te, documentReady: n, sourceViewOnly: v, liveTranslationAvailable: !!o }), K = NT(t, V), ne = T < 2 ? /* @__PURE__ */ h("div", { className: "reader-line-views", role: "tablist", "aria-label": "阅读工作区", children: en.map(({ id: te, label: ue }) => /* @__PURE__ */ L("span", { className: "reader-line-view-group", children: [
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
  ] }), Z = g.length ? void 0 : "这本书没有目录", re = (te) => /* @__PURE__ */ h(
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
      children: /* @__PURE__ */ h(rf, { ...ve, "aria-hidden": !0 })
    }
  ), J = (te) => /* @__PURE__ */ h(Lu, { scope: a, currentPage: f, numPages: m, regions: u == null ? void 0 : u.regions, close: te }), me = /* @__PURE__ */ h(Cu, { mode: t });
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ L("div", { className: "reader-line-notice", children: [
      /* @__PURE__ */ h(Sl, { liveTranslation: o, completion: e.completion }),
      e.notice
    ] }),
    /* @__PURE__ */ L(
      "footer",
      {
        className: "reader-line",
        ref: y,
        "data-reader-hud": "true",
        "data-fit": T,
        "data-open": S || k || T > 2 ? "true" : "false",
        "data-pens": k ? "true" : void 0,
        "data-ruler": P ? "true" : void 0,
        children: [
          /* @__PURE__ */ h("span", { className: "reader-line-rule", "aria-hidden": !0 }),
          k ? /* @__PURE__ */ h("div", { className: "reader-line-pens", role: "group", "aria-label": "画笔", children: /* @__PURE__ */ h(Ma, { ink: k }) }) : null,
          /* @__PURE__ */ L("div", { className: "reader-line-row", ref: b, children: [
            /* @__PURE__ */ h("div", { className: "reader-line-start", children: k ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: k.undo, children: /* @__PURE__ */ h(ea, { ...ve, "aria-hidden": !0 }) }) : /* @__PURE__ */ L(Ee, { children: [
              /* @__PURE__ */ L("div", { className: "reader-line-group", children: [
                e.start,
                T < 3 ? re() : null,
                T < 3 ? /* @__PURE__ */ h(Du, { open: c.open, onToggle: c.onToggle, issueCount: c.issueCount }) : null,
                T < 3 ? J() : null
              ] }),
              ne,
              T < 1 ? /* @__PURE__ */ h(xr, { spread: s, book: i }) : null,
              T < 2 ? me : null
            ] }) }),
            /* @__PURE__ */ h("div", { className: "reader-line-center", children: /* @__PURE__ */ h($u, { currentPage: f, numPages: m, onGoToPage: u == null ? void 0 : u.goToPage, onPress: B, title: "点一下输页码，按住左右拖着找", ...O }) }),
            /* @__PURE__ */ L("div", { className: "reader-line-end", children: [
              k ? /* @__PURE__ */ h(G, { className: "reader-line-view", "aria-selected": !0, title: "放下笔（Esc）", onClick: () => k.setTool(null), children: "放下" }) : /* @__PURE__ */ L(Ee, { children: [
                /* @__PURE__ */ h(zn.Provider, { value: T ? { part: "bar" } : null, children: /* @__PURE__ */ h(Nt, { place: "bottom" }) }),
                T < 3 ? /* @__PURE__ */ h(Nt, { place: "side", active: e.panel }) : null,
                T ? /* @__PURE__ */ h(Tl, { children: (te) => /* @__PURE__ */ L(zn.Provider, { value: { part: "more", close: te }, children: [
                  T > 1 ? me : null,
                  T > 2 ? /* @__PURE__ */ L(Ee, { children: [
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
                        children: /* @__PURE__ */ h(oa, { ...ve, "aria-hidden": !0 })
                      }
                    ),
                    J(te)
                  ] }) : null,
                  /* @__PURE__ */ h(xr, { spread: s, book: i, close: te }),
                  /* @__PURE__ */ h(Nt, { place: "bottom" }),
                  T > 2 ? /* @__PURE__ */ h(Nt, { place: "side", active: e.panel }) : null,
                  /* @__PURE__ */ h(Ko, {}),
                  /* @__PURE__ */ h(ht, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
                    var ue, ge;
                    te(), (ge = (ue = w.current) == null ? void 0 : ue.querySelector("button")) == null || ge.click();
                  }, children: /* @__PURE__ */ h(ra, { ...ve, "aria-hidden": !0 }) })
                ] }) }) : null
              ] }),
              /* @__PURE__ */ L("div", { className: "reader-line-group", children: [
                k || T ? null : /* @__PURE__ */ h(Ko, {}),
                /* @__PURE__ */ h("div", { className: "reader-react-hud-help", ref: w, children: /* @__PURE__ */ h(Nu, {}) })
              ] })
            ] })
          ] }),
          P ? /* @__PURE__ */ h(
            fT,
            {
              from: P.from,
              start: P.start,
              pages: m,
              chapters: g,
              bookmarkScope: a,
              onDone: (te) => {
                N(null), I.current = null, te !== null && te !== P.start && (u == null || u.goToPage(te));
              }
            }
          ) : null
        ]
      }
    )
  ] });
}
function Ji(e) {
  var t, n;
  return Xc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function _T(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: Ji(je(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ji(je(e))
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
const Yo = "download-toast";
function LT({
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
function CT(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    wo.dismiss(Yo);
    return;
  }
  wo.custom(
    () => /* @__PURE__ */ h(LT, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Yo, duration: 1 / 0 }
  );
}
function $T() {
  const e = _((t) => {
    t && (t.setState = CT, t.hide = () => wo.dismiss(Yo));
  }, []);
  return /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h(pf, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Zi = { itemId: null, origin: null };
function OT() {
  let e = Zi;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Zi : { itemId: n, origin: r };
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
const DT = 0.06, FT = 600;
function BT(e, t, n) {
  return t > 0 && e + t * DT < n;
}
function zT(e, t) {
  const [n, r] = A(!1), o = R(0);
  return Ne(() => {
    const a = e.current, s = a == null ? void 0 : a.parentElement;
    if (!a || !s) return;
    const i = () => {
      const l = s.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (o.current = l.right - a.getBoundingClientRect().left), s.querySelector(":scope > .reader-book")) {
        r(l.width <= FT);
        return;
      }
      const u = [...s.querySelectorAll(_r())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(BT(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(s);
    for (const l of s.querySelectorAll(`.${ca}, .${Ze}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const HT = 300;
function UT({ active: e }) {
  const t = We(), n = R(null), r = zT(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, a] = A(!1), s = R(void 0), i = R(!1), c = r && !o;
  return D(() => {
    if (!r || !o) return;
    const d = () => a(!1), f = (v) => {
      var g;
      (g = n.current) != null && g.contains(v.target) || d();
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
        }, HT));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && a(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(G, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => a(!0), children: /* @__PURE__ */ h(ta, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ L("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(Nt, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(Ko, {})
        ] })
      ]
    }
  );
}
function jT(e) {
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
function qT(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const WT = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, KT = ["failed", "content", "layout"];
function VT(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function XT(e, t, n) {
  const r = jT(e), [o, a] = A(-1);
  D(() => a(-1), [r]);
  const s = _((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = R({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || VT(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, v = qT(u, d, f, l.shiftKey);
      v < 0 || (l.preventDefault(), m(v));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function YT(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function GT(e) {
  var r, o;
  if (e.shiftKey || YT(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Hc}`)) && !ln(t)) return null;
  const n = Number((o = (r = Ea(e).target) == null ? void 0 : r.closest(`[${Ae}]`)) == null ? void 0 : o.getAttribute(Ae)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function JT({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = R(null);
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
  }, [e, t]), Ne(() => {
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
function Qi({ edit: e }) {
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
const Uu = "retainpdf:reader:doc-theme:v1", ec = "data-reader-doc";
function ju() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ZT(e = ju()) {
  try {
    return (e == null ? void 0 : e.getItem(Uu)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function QT(e, t = ju()) {
  try {
    t == null || t.setItem(Uu, e);
  } catch {
  }
}
function tc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ec, "dark") : t.removeAttribute(ec));
}
function eE() {
  const [e, t] = A(() => ZT());
  D(() => {
    tc(e);
  }, [e]), D(() => () => tc("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return QT(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function tE({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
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
function nE({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    KT.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          WT[o],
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
function rE(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function oE(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function aE({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = rE(t, a.page);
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
                oE(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function sE({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, v = We(), g = Xn(), p = (g == null ? void 0 : g.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(Ee, { children: a ? /* @__PURE__ */ h(
    eT,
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
        tE,
        {
          scope: t,
          regions: v == null ? void 0 : v.regions,
          currentPage: p,
          numPages: (g == null ? void 0 : g.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        aE,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (y) => {
            r.mark("去过"), r.restore(y);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h(nE, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function iE({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Ee, { children: n ? /* @__PURE__ */ h(
    $0,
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
function cE(e) {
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
const lE = 720;
function uE(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= lE;
}
function dE(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function fE(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = A(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = cE({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = zm({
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
  const d = R(null);
  return D(() => {
    d.current !== e.viewStateKey && jm({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function hE(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Hm(e.liveTranslation), i = _(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = A(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && qm({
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
const nc = 22, mE = 3, pE = 14, gE = br(0);
function yE(e, t) {
  const [n, r] = A(gE);
  return Ne(() => {
    var c;
    const o = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, a = () => r((l) => {
      const u = Il(o);
      return u.room === l.room && u.side === l.side && u.width === l.width ? l : u;
    });
    a();
    const s = o == null ? void 0 : o.closest(`.${Ze}`);
    if (!s || typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(() => df(a));
    return i.observe(s), () => i.disconnect();
  }, [e, t]), n;
}
function bE(e) {
  const t = R(null), [n, r] = A(0);
  return Ne(() => {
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
function wE(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, a) => o.y - a.y);
}
function vE({ entries: e, height: t, width: n }) {
  const r = R(null), { room: o, side: a, width: s } = yE(r, n), i = e.find((f) => f.open) ?? null, c = o === "wide" ? (i == null ? void 0 : i.key) ?? null : null, [l, u] = bE(c), d = q(() => ub(e.map(({ key: f, y: m }) => ({
    key: f,
    at: Math.max(0, Math.round(m * t) - mE),
    height: f === c ? Math.max(nc, u) + pE : nc
  })), c), [e, t, c, u]);
  return /* @__PURE__ */ h(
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
      children: e.map((f, m) => {
        const { key: v, kind: g, title: p, label: k, away: y, toggle: b } = f, w = f.open && (o === "wide" || !y);
        return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-kind": g, "data-open": w ? "true" : void 0, style: { top: d.get(v) }, children: [
          /* @__PURE__ */ L(
            G,
            {
              className: "reader-margin-head",
              "aria-expanded": w,
              "aria-label": k,
              title: o === "wide" ? void 0 : k,
              onPointerDown: (S) => S.stopPropagation(),
              onClick: () => o !== "wide" && y ? y() : b(!w),
              children: [
                /* @__PURE__ */ h("span", { className: "reader-margin-number", children: m + 1 }),
                o === "wide" && !w ? /* @__PURE__ */ h("span", { className: "reader-margin-line", children: p }) : null
              ]
            }
          ),
          w ? /* @__PURE__ */ h(
            "div",
            {
              ref: o === "wide" ? l : void 0,
              className: "reader-margin-body",
              onPointerDown: (S) => S.stopPropagation(),
              onKeyDown: (S) => {
                S.key === "Escape" && (S.stopPropagation(), b(!1));
              },
              children: f.body(o)
            }
          ) : null
        ] }, v);
      })
    }
  );
}
function kE(e, t) {
  const n = e.flatMap(({ contribution: r }) => r.margin ?? []);
  return n.length ? [{
    id: "margin",
    render: ({ page: r, pane: o, width: a, height: s }) => {
      const i = wE(n, r, o, t);
      return i.length ? /* @__PURE__ */ h(vE, { entries: i, width: a, height: s }) : null;
    }
  }] : [];
}
function SE({ page: e, onRemove: t }) {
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
function TE(e, t) {
  const { bookmarks: n, remove: r } = Gn(e);
  return q(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: a }) => a));
    return {
      id: "ribbon",
      render: ({ page: a, pane: s }) => o.has(a) && (t || s === "translated") ? /* @__PURE__ */ h(SE, { page: a, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function EE() {
  const [e] = A(Dy), t = Vy(e), n = Uy(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function xE(e, t, n) {
  const r = R(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function ME(e, t, {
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
  goToPage: g
}) {
  const { session: p, panes: k } = e, y = R(e.currentPage);
  y.current = e.currentPage;
  const b = _(() => y.current, []), w = q(() => ({
    documentId: p.documentId || "",
    jobId: p.jobId,
    title: p.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: p.regions,
    metadata: p.readerMetadata,
    bookmarks: r,
    pageCount: k.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: g ?? e.goToPage,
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
    currentPage: b,
    translatedPane: m
  }), [
    p.documentId,
    p.jobId,
    p.title,
    n,
    p.regions,
    p.readerMetadata,
    r,
    k.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    g,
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
  ]), { contributionStore: S, contributions: E, reserveRight: T } = t, P = c !== "compare", N = TE(e.viewStateKey, P), I = q(
    () => [...Fy(E), ...kE(E, P), ...N ? [N] : []],
    [E, P, N]
  ), x = q(() => jy(E), [E]), M = q(() => Hy(E), [E]), $ = q(() => By(E), [E]), F = zy(E);
  return { readerApi: w, contributionStore: S, contributions: E, pageLayers: I, compareVersion: x, textMarks: M, menuSections: $, pointerTakenId: F, reserveRight: T };
}
function RE() {
  try {
    return Ge().translationEdit ?? null;
  } catch {
    return null;
  }
}
const PE = "这本书正在处理（翻译或排版），处理完才能改。", IE = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function NE({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = RE(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = _p(s), l = !t || Ln(t), u = Fp(n), [d, f] = A(""), [m, v] = A(null), [g, p] = A(() => /* @__PURE__ */ new Map()), [k, y] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, w] = A(() => /* @__PURE__ */ new Map()), [S, E] = A({ phase: "idle" }), T = R({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    v(null), T.drafts.clear(), T.generation.current = null, w(/* @__PURE__ */ new Map()), E({ phase: "idle" });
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
      O || p(Bp(B, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [a, d, u, l]);
  const P = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        P || E({ phase: "running", seenActive: !0 });
        return;
      }
      P && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, P, l, t]);
  const N = q(() => {
    const O = new Map(g);
    if (k.renderedAt === u)
      for (const [B, V] of k.edits) O.set(B, V);
    return O;
  }, [g, k, u]), I = _((O) => {
    const B = `${O || ""}`.trim();
    B && v({ itemId: B, page: Lp(B) });
  }, []), x = _(() => v(null), []), M = _((O, B) => {
    y((V) => {
      const K = new Map(V.renderedAt === u ? V.edits : []);
      return K.set(O, B), { renderedAt: u, edits: K };
    }), w((V) => new Map(V).set(O, (V.get(O) || 0) + 1));
  }, [u]), $ = _(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await a.rerender(s), E({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        E({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), F = c ? IE : !l || S.phase === "running" || S.phase === "submitting" ? PE : "";
  return q(() => ({
    available: i,
    blockedReason: F,
    port: a,
    ownerJobId: d,
    target: m,
    select: I,
    close: x,
    memory: T,
    pendingEdits: N,
    savedCounts: b,
    markSaved: M,
    rerender: S,
    startRerender: $
  }), [i, F, a, d, m, I, x, T, N, b, M, S, $]);
}
function AE(e, t) {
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
function _E(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = NE({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = _((f, m) => {
    sl(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  AE(a.available ? u : null, n);
  const d = q(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, v] of a.savedCounts) f.set(m, (f.get(m) || 0) + v);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const LE = "reader-finder-input";
function CE(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function $E(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!CE(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(LE) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const qu = "retainpdf.reader.sidebar.v1", OE = ["search", "bookmarks", "visited", "issues"], DE = 900;
function FE() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(qu)) || "{}");
    return { tab: OE.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function BE(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(qu, JSON.stringify(e));
  } catch {
  }
}
function zE() {
  const e = `(min-width: ${DE}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function HE(e, t) {
  const [n] = A(FE), [r, o] = A(null), [a, s] = A(n.tab), c = zE(), l = _((E) => {
    o(E), E && s(E);
  }, []);
  D(() => {
    BE({ tab: r || a });
  }, [r, a]);
  const u = _(() => o((E) => E ? null : a), [a]), d = _((E) => {
    o((T) => T === E ? null : E), s(E);
  }, []), [f, m] = A(""), [v, g] = A("");
  D(() => {
    const E = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => g(E), E ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, k] = A(0), y = _(() => {
    l("search"), k((E) => E + 1);
  }, [l]);
  $E(y);
  const b = _(() => {
    c || o(null);
  }, [c]), w = _((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), b();
  }, [e.jumpToAnchor, b, t]), S = _((E) => {
    t == null || t("书签"), e.goToPage(E), b();
  }, [e.goToPage, b, t]);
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
    jumpFromFinder: w,
    jumpToPageFromFinder: S
  };
}
const UE = 1500, jE = 30, qE = 450, rc = { back: [], forward: [], visited: [] };
function Wu(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, jE);
}
function WE(e, t, n) {
  const r = Wu(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function KE(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function VE(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function XE({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(rc), a = R({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = R(0), i = R(0), c = R(null);
  D(() => {
    o(rc), s.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => rn(a.current.shellEl, a.current.pane), []), u = _((g) => Bt(a.current.shellEl, g, "auto", a.current.pane), []), d = _((g) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), y = k - s.current < UE;
    s.current = k, o((b) => WE(b, { ...p, at: k, source: "跳走前" }, y)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const b = l();
      b && !i.current && o((w) => ({ ...w, visited: Wu(w.visited, { ...b, at: Date.now(), source: g }) }));
    }, qE);
  }, [l]), f = _((g, p) => (...k) => {
    d(g), p(...k);
  }, [d]), m = _((g) => {
    const p = l();
    if (!p) return !1;
    const k = KE(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, g);
    return !k || !u(k.to) ? !1 : (s.current = 0, o(k.history), !0);
  }, [l, u]);
  D(() => {
    const g = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || VE(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [m]);
  const v = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: v };
}
const YE = 250, GE = 6, JE = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function ZE(e) {
  const [t, n] = A(null), r = R(e);
  return r.current = e, D(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: p, release: k } = s;
      s = null;
      let y = 0;
      const b = () => {
        if (!r.current.restore(p) && y < 6) {
          y += 1, requestAnimationFrame(b);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), k();
        });
      };
      b(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var y, b;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const k = (b = (y = p.target) == null ? void 0 : y.closest) == null ? void 0 : b.call(y, JE);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var E, T;
        o = null;
        const w = r.current.here();
        if (!a || !w) return;
        const S = r.current.pause();
        s = { from: w, release: S }, n(w.page), (T = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || T.removeAllRanges(), a.target.click();
      }, YE));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > GE && (l(), a = null);
    }, m = () => {
      s ? u() : (l(), a = null);
    }, v = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, g = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", v, !0), window.addEventListener("keydown", g, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", v, !0), window.removeEventListener("keydown", g, !0);
    };
  }, []), { peekingFrom: t };
}
function QE({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function ex(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Wc(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function tx(e, t) {
  return t === null || e !== t;
}
function nx(e, t) {
  const { boot: n } = e, r = R(null), o = R(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = je(e.viewStateKey), s = ex({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: nn()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      tx(e.mode, o.current) && (o.current = null, Ft(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const rx = [];
function ox(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = R({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = _((p, k) => {
    r((y) => ({ ...y, [k]: { url: o.current[k], nodes: p } }));
  }, []), s = q(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : rx;
  }, [n, t.sourceUrl, t.translatedUrl]), i = R({}), [c, l] = A(0), u = _((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((y) => y + 1);
  }, []), [d, f] = A(null), m = _((p) => f(p), []), v = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const g = q(() => {
    const p = (k, y) => {
      const b = i.current[k];
      return b && b.url === y ? b.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: v, zoomDocuments: g };
}
const Ku = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Wa = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], IM = (e) => {
  var t;
  return ((t = Ku.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, NM = (e) => {
  var t;
  return ((t = Wa.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, ax = ua.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(Ee, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), oc = Ku.map(({ key: e, label: t }) => ({ value: e, label: t })), ac = Wa.map(({ key: e, label: t }) => ({ value: e, label: t }));
function sx({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [a, s] = A(!1), i = R(null);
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
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(of, { ...ve, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(qr, { label: "纸", value: e, options: ax, columns: ua.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(qr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: oc, columns: oc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(qr, { label: "灯", value: r ? n.lamp : "", options: ac, columns: ac.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function Vu() {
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
const ix = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function cx({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = Vu();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Ma, { ink: f, titles: ix }),
    t || !m ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(kc, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(ea, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(af, { ...ve, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(sf, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(sx, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(cf, { ...ve, "aria-hidden": !0 }) })
  ] }) : null;
}
const lx = 120, sc = 12, ux = [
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
function dx(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > sc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > sc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (hr(t, o, e.top) || hr(t, o, e.bottom) || hr(t, e.left, a) || hr(t, e.right, a)) return !0;
  }
  return !1;
}
function fx(e, t, n) {
  const r = () => e.querySelectorAll(ux);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, dx(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, lx));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const hx = 5, lo = [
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
], ic = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function mx({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = R(null), u = R(null), d = s ? "pad" : Hr(t);
  D(() => {
    const w = () => {
      var E, T;
      const S = new Map((((E = e.current) == null ? void 0 : E.desk.spots()) ?? []).map((P) => [P.key, P]));
      for (const P of ((T = l.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const N = S.get(P.dataset.desk ?? "");
        if (P.hidden = !N, !N) continue;
        const I = `translate(${(N.x - N.w / 2).toFixed(1)}px, ${(N.y - N.h / 2).toFixed(1)}px) rotate(${N.turn.toFixed(3)}rad)`;
        P.style.transform !== I && Object.assign(P.style, { transform: I, width: `${N.w.toFixed(1)}px`, height: `${N.h.toFixed(1)}px` });
      }
    };
    return w(), c(w);
  }, [c, e, a]), D(() => {
    var w;
    return (w = e.current) == null ? void 0 : w.desk.lay(a);
  }, [e, a]), D(() => {
    var w, S;
    (w = e.current) == null || w.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const w = () => {
      var I;
      const E = l.current;
      if (!E) return;
      const [T, P, N] = Do("var(--bg)", E);
      (I = e.current) == null || I.desk.dress(Object.fromEntries(zr.map((x) => [x, Do(`var(--${x})`, E)])), T + P + N < 300);
    };
    w();
    const S = new MutationObserver(w);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (w) => {
    if (w === "lamp" || w === "shade") {
      o();
      return;
    }
    if (w === "pad") {
      i(!s);
      return;
    }
    i(!1), t && Gl(t, w === "cup" ? null : w);
  }, m = (w) => {
    const S = l.current.getBoundingClientRect();
    return [w.clientX - S.left, w.clientY - S.top];
  }, v = (w) => (S) => {
    var I;
    const E = (I = e.current) == null ? void 0 : I.desk;
    if (S.button > 0 || !E) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [T, P] = m(S), N = E.footOf(w);
    u.current = { thing: w, x: T, y: P, dx: N[0] - T, dy: N[1] - P, moved: !1 };
  }, g = (w) => {
    var P, N, I;
    const S = u.current, [E, T] = m(w);
    if (!S || !w.buttons) {
      const x = y(w.currentTarget.dataset.desk ?? "", [E, T]);
      w.currentTarget.title = b(x), (P = e.current) == null || P.desk.hover(x);
      return;
    }
    !S.moved && Math.hypot(E - S.x, T - S.y) < hx || (S.moved = !0, (N = l.current) == null || N.setAttribute("data-dragging", "true"), (I = e.current) == null || I.desk.drag(S.thing, E + S.dx, T + S.dy));
  }, p = () => {
    var w, S, E;
    (w = l.current) == null || w.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((E = e.current) == null || E.desk.settle(u.current.thing));
  }, k = (w) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? y(w, [S.x, S.y]) : w);
  }, y = (w, [S, E]) => {
    var T, P;
    return ((T = lo.find((N) => N.key === w)) == null ? void 0 : T.thing) === "cup" ? ((P = e.current) == null ? void 0 : P.desk.penAt(S, E)) ?? w : w;
  }, b = (w) => {
    var S;
    return w === "lamp" || w === "shade" ? `${n ? ic[r][1] : ic[r][0]}（按住能挪）` : d && (w === d || w === "cup") ? "放回去（Esc）" : ((S = lo.find((E) => E.key === w)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: lo.filter(({ thing: w }) => w === "pad" ? a : t || w === "lamp").map(({ key: w, thing: S, label: E }) => {
    var P;
    const T = S === "lamp";
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": w,
        "aria-label": w === "lamp" ? (P = Wa.find((N) => N.key === r)) == null ? void 0 : P.label : E || void 0,
        "aria-hidden": E ? void 0 : !0,
        tabIndex: E ? void 0 : -1,
        "aria-pressed": T ? n : w === "cup" ? void 0 : d === w,
        title: b(w),
        onPointerDown: v(S),
        onPointerMove: g,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var N;
          return (N = e.current) == null ? void 0 : N.desk.hover(null);
        },
        onClick: k(w)
      },
      w
    );
  }) });
}
function px({ stage: e, onFrame: t }) {
  var u;
  const n = (u = We()) == null ? void 0 : u.regions, [r, o] = A(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = _u(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function gx({ stage: e, bookmarks: t, onFrame: n }) {
  const r = R(null), o = t.map(({ page: s }) => s).join();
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
const Ue = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, mr = 0.03, yx = 5e-3, uo = { wide: 0.03, high: 0.034 }, Xu = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Ka = (e) => !e.source && !e.anchor.selectedText, bx = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Yu(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const wx = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Gu(e, t, n = (Ue.wide - 2 * Ue.pad) / Ue.font, r = Ue.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(wx) ?? []) {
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
function Ju(e, t, n) {
  const r = (2 * Ue.pad + Math.max(Ue.minLines, t) * Ue.font * Ue.line) / n, o = e ?? { x: 1 - Ue.wide / 2 - 0.02, y: 0.04 };
  return { x: Hn(o.x - Ue.wide / 2, 0, 1 - Ue.wide), y: Hn(o.y, 0, 1 - r), w: Ue.wide, h: r };
}
function Zu(e, t, n) {
  const r = uo.high / t;
  return { x: n ? 1 - uo.wide : 0, y: Hn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: uo.wide, h: r };
}
function vx({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Ka(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Zu(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = Gu(Yu(u.body), o), v = Ju(d ? s : u.anchor.point, m.length, n), g = c(u.id), p = g > 0 ? { up: g, box: { ...v, h: Math.max(yx / n, v.h * Math.cos(g * Math.PI / 2)) } } : { box: v, corner: { x: v.x + v.w - mr, y: v.y + v.h - mr / n, w: mr, h: mr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function kx(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function Sx({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function Tx(e, t, n) {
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
function Qu(e) {
  const t = gr.get(e);
  if (t !== void 0) return t;
  if (pr ?? (pr = document.createElement("canvas").getContext("2d")), !pr) return [...e].length;
  pr.font = `100px ${Xu}`;
  const n = pr.measureText(e).width / 100;
  return gr.size > 5e3 && gr.clear(), gr.set(e, n), n;
}
const cc = 900;
class Ex {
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (cc + 40)}px`, a.pieces = Mx(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = cc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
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
    return i ? { node: i.node, offset: Rx(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = xx(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function xx(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function lc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function Mx(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function Rx(e, t) {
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
const Px = 420, fo = 3, ho = 9, ed = 5, Ix = 16, Nx = 28, Ax = 34, uc = (e) => e.pointerType === "mouse" ? ed : Ix;
class _x {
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], uc(t))) {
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
      Zt(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || Sx(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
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
      this.doing = { kind: "draw", id: s, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: a, color: a === "highlighter" ? "gold" : n.color, width: Fo[a], points: [[c.x, c.y]] } }, this.changed();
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
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), Px)), this.doing = f;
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
      if (this.stage.pointEdge([t.clientX, t.clientY], uc(t), Nx) || !this.stage.hitPage(t.clientX, t.clientY)) return;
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
        a.points = eu(a.points, dc(r.x), dc(r.y)), this.changed();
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
    if (n.pointEdge([t.clientX, t.clientY], ed)) {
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
    const s = lc(a.start, n.from.start) ? a.start : n.from.start, i = lc(n.from.end, a.end) ? a.end : n.from.end;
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
      const m = l.node.parentElement.getBoundingClientRect(), v = f.slot.getBoundingClientRect(), g = document.createRange();
      g.setStart(l.node, l.offset), g.collapse(!0);
      const p = g.getBoundingClientRect().left || m.right, k = this.stage.pointOf(f.page, (p - v.left) / f.width, ((l === a ? m.top : m.bottom) - v.top) / f.height);
      if (k && Math.hypot(k[0] - t, k[1] - n) < Ax) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = Ql(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const dc = (e) => Math.min(1, Math.max(0, e));
function mo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Zt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const Lx = 206, sn = 10, td = 60;
function Cx({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  D(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === At ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(Ox, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h($x, { ...f, sheet: Ka(u), children: /* @__PURE__ */ h(Io, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function nd(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? Ju(t.point, n, o) : Zu(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const Mr = (e, t, n) => Math.max(t, Math.min(e, n));
function $x({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = R(null);
  return Ne(() => {
    const s = () => {
      const l = a.current, u = nd(e.current, t, Ue.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Mr(m, sn, d.clientWidth - l.offsetWidth - sn)}px`, l.style.top = `${Mr(u.y, sn, d.clientHeight - l.offsetHeight - td)}px`;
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
function Ox({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = R(null), l = R(null), [u, d] = A((r == null ? void 0 : r.body) ?? ""), f = R(!1), m = R(!1), v = R(r);
  v.current = r;
  const g = R({ text: u, state: i, shown: s });
  g.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: b, state: w } = g.current, S = b.trim();
    try {
      if (!r && S) {
        let { id: E } = await w.create(t, S);
        a.push({ undo: () => w.drop(E), redo: async () => {
          ({ id: E } = await w.create(t, S));
        } });
      } else r && !S ? await w.remove(r.id) : r && S !== r.body && await w.updateBody(r.id, S);
      m.current || w.close();
    } catch {
      f.current = !1;
    }
  }, k = R(p);
  k.current = p;
  const y = R(!1);
  return D(() => {
    s ? y.current = !0 : y.current && k.current();
  }, [s]), D(() => (m.current = !1, () => {
    var b;
    m.current = !0, g.current.text.trim() !== (((b = v.current) == null ? void 0 : b.body) ?? "") && k.current();
  }), []), Ne(() => {
    const b = l.current;
    b && (b.style.height = "0", b.style.height = `${b.scrollHeight}px`);
  }, [u]), Ne(() => {
    const b = Gu(Yu((r == null ? void 0 : r.body) ?? ""), Qu).length;
    let w = !0;
    const S = () => {
      var $, F, O;
      const P = c.current, N = P == null ? void 0 : P.parentElement, I = nd(e.current, t, b, !0);
      if (!P || !N || (P.style.visibility = I ? "" : "hidden", !I)) return;
      const x = Math.max(I.w, Lx);
      if (P.style.width = `${x}px`, P.style.fontSize = `${x / Ue.wide * Ue.font}px`, P.style.left = `${Mr(I.x + (I.w - x) / 2, sn, N.clientWidth - x - sn)}px`, P.style.top = `${Mr(I.y, sn, N.clientHeight - P.offsetHeight - td)}px`, !w) return;
      w = !1, P.style.setProperty("--from", `${I.w / x}`), ($ = l.current) == null || $.focus({ preventScroll: !0 });
      const M = ((F = l.current) == null ? void 0 : F.value.length) ?? 0;
      (O = l.current) == null || O.setSelectionRange(M, M);
    };
    S();
    const E = new ResizeObserver(S);
    c.current && E.observe(c.current);
    const T = n(S);
    return () => {
      E.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Xu },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (b) => b.stopPropagation(),
      onMouseDown: (b) => {
        b.target === b.currentTarget && b.preventDefault();
      },
      onContextMenu: (b) => b.stopPropagation(),
      onWheel: (b) => b.stopPropagation(),
      children: [
        /* @__PURE__ */ h(
          jn,
          {
            ref: l,
            rows: Ue.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (b) => d(b.target.value),
            onBlur: (b) => {
              var w;
              (w = c.current) != null && w.contains(b.relatedTarget) || p();
            },
            onKeyDown: (b) => {
              b.key !== "Escape" && !(b.key === "Enter" && (b.metaKey || b.ctrlKey)) || (b.preventDefault(), b.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (b) => b.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Nr, { ...na, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const rd = "retainpdf.reader.notes-up.v1", Dx = 260;
function Fx() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(rd)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function Bx(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(rd, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function zx(e) {
  var p, k;
  const t = R(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = R(null), [s] = A(Fx), i = R(/* @__PURE__ */ new Map()), c = _((y, b) => {
    if ((s.get(y) ?? 0) === b) return;
    cancelAnimationFrame(i.current.get(y) ?? 0);
    const w = s.get(y) ?? 0, S = performance.now(), E = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Dx, T = () => {
      const P = E ? Math.min(1, (performance.now() - S) / E) : 1, N = w + (b - w) * P * P * (3 - 2 * P);
      N > 0 ? s.set(y, N) : s.delete(y), P < 1 ? i.current.set(y, requestAnimationFrame(T)) : (i.current.delete(y), Bx([...s.keys()])), t.current.refresh();
    };
    T();
  }, [s]);
  D(() => () => {
    for (const y of i.current.values()) cancelAnimationFrame(y);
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
    const y = (b) => {
      b.key !== "Escape" || $n(b.target) || (b.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", y, !0), () => window.removeEventListener("keydown", y, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  D(() => {
    var b;
    if (!f) return;
    if (r) {
      (b = t.current.notes) == null || b.state.close();
      return;
    }
    const y = (w) => {
      var S;
      w.key !== "Escape" || w.defaultPrevented || $n(w.target) || (w.preventDefault(), w.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", y, !0), () => window.removeEventListener("keydown", y, !0);
  }, [f, r]);
  const m = _((y, b = () => !1) => {
    var P;
    const { notes: w, stage: S } = t.current, E = (P = S.current) == null ? void 0 : P.aspectOf(y);
    if (!w || !E) return [];
    const { open: T } = w.state;
    return vx({
      notes: w.state.notes,
      page: y,
      aspect: E,
      right: S.current.onRightHand(y),
      measure: Qu,
      hidden: T != null && T.editing ? T.id : null,
      moved: a.current,
      up: (N) => s.get(N) ?? 0,
      pointed: w.pointed && b(w.pointed.serial) ? w.pointed : null
    });
  }, [s]), v = q(() => ({
    at: (y) => kx(m(y.page), y.x, y.y),
    leave: () => {
      var b, w, S;
      const y = (b = t.current.notes) == null ? void 0 : b.state;
      return y != null && y.open ? (y.open.editing ? (S = (w = document.activeElement) == null ? void 0 : w.blur) == null || S.call(w) : y.close(), !0) : !1;
    },
    open: (y) => {
      var S;
      const b = (S = t.current.notes) == null ? void 0 : S.state, w = b == null ? void 0 : b.notes.find((E) => E.id === y);
      w && b.setOpen({ id: y, editing: Ka(w) && !bx(w.body) });
    },
    flip: (y) => c(y, s.get(y) ? 0 : 1),
    stick: (y) => {
      const { notes: b, pane: w, setSheet: S } = t.current;
      S(!1), b == null || b.state.startDraft(Tx(y, w, b.versionId));
    },
    drag: (y) => {
      a.current = y, t.current.refresh();
    },
    drop: () => {
      var N, I;
      const y = a.current, { notes: b, history: w } = t.current, S = y && ((N = b == null ? void 0 : b.state.notes.find((x) => x.id === y.id)) == null ? void 0 : N.anchor), E = y && ((I = m(y.page).find((x) => x.id === y.id)) == null ? void 0 : I.box);
      if (a.current = null, !y || !S || !E) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: y.page, itemId: null, point: { x: E.x + E.w / 2, y: E.y } }, P = (x) => {
        var M;
        return (M = t.current.notes) == null ? void 0 : M.state.move(y.id, x);
      };
      P(T), w.push({ undo: () => P(S), redo: () => P(T) });
    }
  }), [m, c, s]), g = _(() => t.current.notes ? { ...v, sheet: t.current.sheet } : null, [v]);
  return { on: m, forHand: g };
}
const fc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), hc = 1600;
function po(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function Hx(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function Ux({ book: e }) {
  var xe, j;
  const t = ((xe = Xn()) == null ? void 0 : xe.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: v, page: g, pageTo: p, paper: k, title: y, shut: b, onShut: w } = e, { bookmarks: S } = Gn(e.scope), E = R(null), T = R(null), P = R(null), N = R(null), I = Vu(), x = R({ tools: I, history: a, pane: r });
  x.current = { tools: I, history: a, pane: r };
  const M = R(/* @__PURE__ */ new Set()), $ = _((H) => (M.current.add(H), () => {
    M.current.delete(H);
  }), []), F = R({ serial: 0, over: 0 }), O = R(null), B = R(null), V = R(e.page);
  V.current = e.page;
  const K = R(k);
  K.current = k;
  const ne = R(y);
  ne.current = y;
  const [Z, re] = A("loading"), J = _((H) => (H !== F.current.serial && (F.current = { serial: H, over: performance.now() + hc }, setTimeout(() => me.current(), hc + 20)), performance.now() < F.current.over), []), me = R(() => {
  }), { on: we, forHand: le } = zx({ notes: I.notes, ink: I.ink, pane: r, history: a, sheet: i, setSheet: c, stage: B, refresh: () => me.current() }), ae = _(() => {
    var W;
    const H = B.current, C = O.current;
    if (!H || !C) return;
    const Y = N.current, ce = T.current, pe = ((W = globalThis.getSelection) == null ? void 0 : W.call(globalThis)) ?? null, ie = !!(ce && (pe != null && pe.rangeCount) && !pe.isCollapsed && ce.contains(pe.getRangeAt(0).startContainer)) ? Br(pe) : [], se = Y != null && Y.marking ? "mark" : "pick";
    H.setMarks((ee) => {
      var Me, De;
      const de = we(ee, J), he = x.current.tools.paint(ee, x.current.pane).map((Te) => Te.kind === "highlight" && Te.pointed && !J(Te.pointed) ? { ...Te, pointed: void 0 } : Te);
      ((Me = Y == null ? void 0 : Y.live) == null ? void 0 : Me.page) === ee && he.push({ kind: "stroke", id: `live-${Y.live.stroke.points.length}`, ...Y.live.stroke });
      const fe = (De = ie.find((Te) => Te.page === ee)) == null ? void 0 : De.rects;
      if (!he.length && !fe && !de.length) return null;
      const ke = !!(Y != null && Y.touch && !Y.marking && ie.length === 1), Ie = JSON.stringify([
        he.map((Te) => Te.kind === "highlight" ? [Te.id, Te.pointed ?? 0, Te.rects.length] : [Te.id, Te.color, Te.points.length]),
        (fe == null ? void 0 : fe.map((Te) => [Te.x, Te.y, Te.w, Te.h].map((Ke) => +Ke.toFixed(5)))) ?? null,
        se,
        ke,
        de
      ]);
      return { paints: he, notes: de, selection: fe ? { rects: fe, tone: se, ends: ke } : null, key: Ie };
    }, (ee) => Xl(`var(--${ee})`, C));
  }, [we, J]);
  me.current = ae, D(() => {
    const H = O.current;
    if (!H || !n || t < 1) return;
    let C = null, Y = !1;
    re("loading");
    const ce = fc(H.clientWidth), pe = new ResizeObserver(() => {
      Object.assign(ce, fc(H.clientWidth)), C == null || C.resize();
    }), Q = fx(E.current.parentElement, H, () => C && {
      book: C.outline(),
      things: C.desk.spots().map(({ x: fe, y: ke, w: Ie, h: Me }) => ({ left: fe - Ie / 2, right: fe + Ie / 2, top: ke - Me / 2, bottom: ke + Me / 2 }))
    }), ie = () => C == null ? void 0 : C.setBackground(getComputedStyle(H).backgroundColor), se = new MutationObserver(ie);
    (async () => {
      const [{ BookStage: fe }, ke] = await Promise.all([import("./book-stage-D9am7iMc.js"), Hx(n, t)]);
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
          return (Me = E.current) == null ? void 0 : Me.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Me of M.current) Me();
          d(!!(C != null && C.desk.on)), C && f({ lit: C.desk.lit, lamp: C.desk.lamp, window: C.desk.window }), Q.check();
        },
        page: V.current,
        onShut: w,
        paper: K.current,
        title: ne.current,
        bookId: e.scope,
        background: getComputedStyle(H).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ie = P.current = new Ex(T.current, x.current.pane, n);
      N.current = new _x(C, Ie, () => ({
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
      const { deltaX: ke, deltaY: Ie, deltaMode: Me, ctrlKey: De, metaKey: Te } = fe;
      C == null || C.wheel({ ...po(fe, H), deltaX: ke, deltaY: Ie, deltaMode: Me, ctrlKey: De, metaKey: Te });
    }, ee = (fe) => {
      var Ie;
      if (fe.defaultPrevented || fe.metaKey || fe.ctrlKey || fe.altKey || fe.shiftKey || fe.key !== "ArrowLeft" && fe.key !== "ArrowRight") return;
      const ke = fe.target;
      (Ie = ke == null ? void 0 : ke.closest) != null && Ie.call(ke, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || $n(ke) || (fe.preventDefault(), C == null || C.turn(fe.key === "ArrowRight" ? 1 : -1));
    }, de = E.current;
    de == null || de.addEventListener("wheel", W, { passive: !1 });
    const he = de ? wl(de, () => {
      if (!(C != null && C.zoomed) || C.pointers.size) return null;
      const fe = C.takeHold();
      return { move: (ke, Ie) => C == null ? void 0 : C.carry(fe, ke, Ie), cursor: C.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", ee), () => {
      var fe, ke;
      Y = !0, pe.disconnect(), se.disconnect(), Q.stop(), de == null || de.removeEventListener("wheel", W), he == null || he(), window.removeEventListener("keydown", ee), o.current = null, w(!1), (fe = N.current) == null || fe.drop(), N.current = null, (ke = P.current) == null || ke.clear(), P.current = null, B.current = null, C == null || C.dispose();
    };
  }, [n, t, o, d, f, m, w, v, ae, le, e.scope]), D(() => {
    var H;
    Z === "ready" && ((H = B.current) == null || H.setPaper(k));
  }, [Z, k]), D(() => {
    var H;
    Z === "ready" && ((H = B.current) == null || H.setTitle(y));
  }, [Z, y]);
  const te = (j = I.ink) == null ? void 0 : j.setTool;
  D(() => {
    var H, C, Y;
    b && ((H = N.current) == null || H.drop(), te == null || te(null), c(!1), P.current && ((Y = (C = globalThis.getSelection) == null ? void 0 : C.call(globalThis)) == null || Y.removeAllRanges()));
  }, [b, te, c]), D(() => {
    var H;
    Z === "ready" && ((H = P.current) == null || H.show(g === p ? [g] : [g, p]).catch(() => {
    }));
  }, [Z, g, p, n]), D(ae, [ae, I, Z]), D(() => {
    let H = 0;
    const C = () => {
      cancelAnimationFrame(H), H = requestAnimationFrame(ae);
    };
    return document.addEventListener("selectionchange", C), () => {
      cancelAnimationFrame(H), document.removeEventListener("selectionchange", C);
    };
  }, [ae]), D(() => {
    const H = E.current;
    if (H)
      return sv(H, {
        flatten: (C, Y) => {
          var W, ee;
          const ce = O.current, pe = ce == null ? void 0 : ce.getBoundingClientRect(), Q = pe && ((W = B.current) == null ? void 0 : W.spotAt(C - pe.left, Y - pe.top)), ie = Q && ((ee = P.current) == null ? void 0 : ee.slotOf(Q.page));
          if (!ie) return null;
          const se = ie.slot.getBoundingClientRect();
          return { target: ie.slot, clientX: se.left + Q.x * se.width, clientY: se.top + Q.y * se.height };
        },
        project: (C) => {
          var W, ee, de;
          const Y = [...((W = T.current) == null ? void 0 : W.children) ?? []].find((he) => {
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
  return /* @__PURE__ */ L("div", { ref: E, className: "reader-book", "data-reader-book": Z, onPointerMoveCapture: (H) => {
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
        "aria-label": b ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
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
    Z === "ready" ? /* @__PURE__ */ h(gx, { stage: B, bookmarks: S, onFrame: $ }, `flags-${yr(n)}`) : null,
    Z === "ready" ? /* @__PURE__ */ h(mx, { stage: B, ink: I.ink, lit: s, lamp: u, onLamp: l, pad: !!I.notes, sheet: i, onSheet: c, onFrame: $ }, `desk-${yr(n)}`) : null,
    Z === "ready" ? /* @__PURE__ */ h(px, { stage: B, onFrame: $ }, `edge-${yr(n)}`) : null,
    Z === "ready" && I.notes ? /* @__PURE__ */ h(Cx, { stage: B, notes: I.notes, history: a, pages: [g, p], onFrame: $ }) : null,
    /* @__PURE__ */ h("div", { ref: T, className: "reader-book-flat" }),
    Z === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: Z === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const go = /* @__PURE__ */ new WeakMap();
let jx = 1;
function yr(e) {
  return e ? (go.has(e) || go.set(e, jx++), go.get(e)) : 0;
}
function qx(e, t = "", n = "") {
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
  return ($c(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function Wx(e, t) {
  const n = R([]), r = R([]), o = R(Promise.resolve()), [, a] = A(0), s = _(() => a((m) => m + 1), []);
  D(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = _((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = _((m, v, g) => {
    const p = m.current.pop();
    p && (v.current.push(p), o.current = o.current.then(() => p[g]()).catch(() => {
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
const Kx = 350, Vx = 300, Xx = 1200;
function Yx({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = A(() => {
    var C;
    return ((C = je(n)) == null ? void 0 : C.book) === !0;
  });
  D(() => {
    var C;
    return d(((C = je(n)) == null ? void 0 : C.book) === !0);
  }, [n]);
  const f = u && r, m = qx(f, e, t), [v, g] = A(() => {
    var C;
    return ((C = je(n)) == null ? void 0 : C.bookPaper) ?? ws;
  });
  D(() => {
    var C;
    return g(((C = je(n)) == null ? void 0 : C.bookPaper) ?? ws);
  }, [n]);
  const p = _((C) => {
    Ft(n, { bookPaper: C }), g(C);
  }, [n]), [k, y] = A(i), b = R(k);
  b.current = k;
  const [w, S] = A(i), [E, T] = A(1), [P, N] = A(!1), [I, x] = A(!1), [M, $] = A("desk"), [F, O] = A("day"), [B, V] = A(!1);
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
  }, []), we = Wx(f, `${n}:${o}`), le = R({ page: i, goToPage: c, syncedAt: -1 / 0 });
  le.current.page = i, le.current.goToPage = c;
  const ae = R(void 0), te = _((C) => {
    C ? (y(le.current.page), T(1)) : ae.current && (clearTimeout(ae.current), ae.current = void 0, y((Y) => (queueMicrotask(() => le.current.goToPage(Y)), Y))), Ft(n, { book: C }), d(C);
  }, [n]), ue = _(() => te(!u), [te, u]), ge = _((C, Y) => {
    y(C), S(Y);
    const ce = Sn(C, "cover") === Sn(b.current, "cover");
    b.current = C, !ce && (clearTimeout(ae.current), ae.current = setTimeout(() => {
      ae.current = void 0, Sn(C, "cover") !== Sn(le.current.page, "cover") && (le.current.syncedAt = performance.now(), le.current.goToPage(C));
    }, Kx));
  }, []);
  D(() => () => clearTimeout(ae.current), []), D(() => {
    if (!f) return;
    l.current || y(i);
    const C = setTimeout(() => {
      var Y;
      ae.current || performance.now() - le.current.syncedAt < Xx || (Y = l.current) == null || Y.goToPage(i);
    }, Vx);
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
    () => ({ on: f, title: m, pane: o, pdf: xe ?? j, page: k, pageTo: Math.max(k, w), zoom: E, desk: P, lit: I, sheet: B, setSheet: V, shut: K, onShut: ne, toggleShut: Z, scope: n, paper: v, setPaper: p, history: we, handle: l, setOn: te, toggle: ue, toggleLamp: re, onPage: ge, onZoom: T, onDesk: N, lamp: M, window: F, setLight: J, onLight: me }),
    [f, m, o, xe, j, k, w, E, P, I, B, K, Z, n, v, p, we, l, te, ue, re, ge, M, F, J, me]
  );
}
const Gx = ["ask"], Jx = ["ink"], Zx = { crop: "截图：书本里还不能用" };
function Qx() {
  const e = Qm(), { boot: t, panes: n, session: r } = e, o = XE({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = ZE(o), i = R(null), c = _((Se, Fe, Mt = "跳转") => {
    var ts;
    a(Mt), (ts = i.current) == null || ts.goToPage(Se), e.goToPage(Se, Fe);
  }, [a, e.goToPage]), l = _((Se, Fe, Mt = "跳转") => {
    a(Mt), e.jumpToAnchor({ block_id: Se }, Fe);
  }, [a, e.jumpToAnchor]), u = _((Se) => c(Se, void 0, "目录"), [c]), d = _((Se) => l(Se, void 0, "目录"), [l]), f = _((Se) => c(Se, void 0, "页码"), [c]), m = _T(e.viewStateKey), v = m.panel, g = m.setPanel, p = v !== null, k = EE(), { reserveRight: y } = k, b = p || y > 0, w = v ? zk(v) : 0, S = p ? w : y, E = HE(e, a), { finder: T, findTerm: P } = E, N = !!T && E.pinned, [I, x] = A(!1), M = I && E.pinned, [$, F] = A(!1), O = _(() => {
    I ? x(!1) : F((Se) => !Se);
  }, [I]), B = _((Se) => {
    x(Se), F(!1);
  }, []), V = _(() => {
    g(null);
  }, []);
  xE(y, v, V);
  const { liveTranslationVisible: K, setLiveTranslationVisible: ne, paneComposition: Z, liveToggles: re, sourceViewOnly: J, visiblePdfMode: me } = fE(
    e,
    p,
    uE(e.shell.shellWidth, b || N || M)
  );
  nx(e, J);
  const we = v || (e.mode === "compare" ? "compare" : "reading"), { docDark: le, toggleDocDark: ae } = eE(), { latestLivePage: te, jumpToLatestLivePage: ue, offerCompletion: ge, setCompletionDismissedKey: xe, sourcePaneAction: j } = hE(e, {
    liveTranslationVisible: K,
    setLiveTranslationVisible: ne,
    liveToggles: re,
    sourceViewOnly: J,
    visiblePdfMode: me
  }), H = _((Se) => {
    const Fe = dE(Se, e.liveTranslationAvailable);
    Fe !== null && ne(Fe), e.setModeKeepingPage(Se);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), C = _((Se) => {
    g(Se);
  }, []), [Y] = A(OT), ce = _((Se) => e.jumpToAnchor({ block_id: Se }), [e.jumpToAnchor]), pe = _((Se) => l(Se, void 0, "待改"), [l]), Q = XT(e.sourceOnly ? "" : r.jobId, e.currentPage, pe), [ie, se] = A(null), W = l, { bookmarks: ee, onPdfOutline: de, onPdfDocument: he, zoomItem: fe, setZoomItem: ke, zoomBlock: Ie, closeZoom: Me, zoomDocuments: De } = ox(e), { blockEdit: Te, editBlock: Ke, revisedBlocks: rt } = _E(e, me, Y), [gt, ct] = A(null), Xe = _(() => ct(null), []), ot = ev({ documentId: r.documentId, jobId: r.jobId }), [Ye, at] = A(!1), ze = Ye ? null : r.translatedLayout, yt = e.sessionFiles.translatedUrl, X = R(null), z = _(() => {
    var Se;
    if (!yt) return Promise.resolve(null);
    if (((Se = X.current) == null ? void 0 : Se.url) !== yt) {
      const Fe = Cc(yt).catch((Mt) => (console.warn("[reader] 译文 PDF 没读到：", Mt), X.current = null, null));
      X.current = { url: yt, promise: Fe };
    }
    return X.current.promise;
  }, [yt]), U = Yx({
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
  ap({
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
    readerApi: Re,
    contributionStore: be,
    contributions: _e,
    pageLayers: Be,
    compareVersion: Va,
    textMarks: Xa,
    menuSections: Ya,
    pointerTakenId: Ga
  } = ME(e, k, {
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
  }), Ja = !!Ga, [od, ad] = A([]), sd = q(() => ({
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
    zoomBlock: Ie,
    textMarks: Xa,
    pageLayers: Be,
    editBlock: Te.available ? Ke : void 0,
    blockEdit: Te,
    editShowsSource: me !== "compare",
    findTerm: T === "search" ? P : "",
    compareVersion: Va,
    translatedLayout: ze,
    pointerTaken: Ja,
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
    Ie,
    Xa,
    Be,
    Te,
    Ke,
    me,
    T,
    P,
    Va,
    ze,
    Ja,
    e.sourceOnly,
    J,
    e.download,
    f,
    C,
    V,
    le,
    ae
  ]), id = q(() => ({
    currentPage: U.on ? U.page : e.currentPage,
    numPages: n.hudNumPages
  }), [U.on, U.page, e.currentPage, n.hudNumPages]), cd = [
    zc,
    `is-workspace-${we}`,
    p ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    N ? "is-sidebar-pinned" : "",
    M ? "is-toc-docked" : "",
    Z.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), Za = {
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
    start: /* @__PURE__ */ h(fp, { onBeforeClose: r.prepareClose })
  }, Qa = { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: me !== "compare", onToggle: oe }, es = {
    on: U.on,
    available: me !== "compare",
    zoom: U.zoom,
    pageTo: U.pageTo,
    shut: U.shut,
    tray: /* @__PURE__ */ h(cx, { history: U.history, desk: U.desk, lit: U.lit, onLamp: U.toggleLamp, sheet: U.sheet, onSheet: U.setSheet, light: { lamp: U.lamp, window: U.window }, onLight: U.setLight, paper: U.paper, onPaper: U.setPaper, shut: U.shut, onShut: U.toggleShut }),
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
  return /* @__PURE__ */ h(Wy, { api: Re, store: be, children: /* @__PURE__ */ h(Xg, { value: sd, hud: id, children: /* @__PURE__ */ L(
    "div",
    {
      className: cd,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": we,
      "data-pointer-taken": Ga || void 0,
      onContextMenu: (Se) => {
        const Fe = GT(Se);
        if (!Fe) return;
        const Mt = [
          ...gv(),
          ...Ws(_e, { ...Ea(Se), page: Fe.page })
        ];
        !Mt.length && !Ya.length || (Se.preventDefault(), ad(Mt), ct(Fe));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          M ? /* @__PURE__ */ h(Xi, { bookmarks: ee, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: B }) : null,
          /* @__PURE__ */ h(sE, { state: E, bookmarkScope: e.viewStateKey, issues: Q, journal: o, outline: ee }),
          /* @__PURE__ */ L("div", { className: "reader-stage", children: [
            U.on ? /* @__PURE__ */ h(Oy, { ...Za }) : null,
            M ? null : /* @__PURE__ */ h(Xi, { bookmarks: ee, onJumpPage: u, onJumpBlock: d, pinned: I, onPinChange: B, called: $, onCalledChange: F, tucked: U.on }),
            U.on ? /* @__PURE__ */ h(UT, { active: v }) : null,
            /* @__PURE__ */ h(Sv, { menuItemsAt: (Se) => Ws(_e, Se) }),
            /* @__PURE__ */ h(
              Py,
              {
                paneComposition: Z,
                markdownSplit: p,
                assistantSplit: b,
                fixedPanelWidth: w,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: j
              }
            ),
            U.on ? /* @__PURE__ */ h(Ux, { book: U }) : null,
            /* @__PURE__ */ h(NS, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            U.on ? /* @__PURE__ */ h(
              ZS,
              {
                mode: me,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(Du, { open: T, onToggle: E.toggleSidebar, issueCount: Q.issues.length }),
                leftSlot: /* @__PURE__ */ h(Qi, { edit: Te }),
                askSlot: /* @__PURE__ */ h(Nt, { place: "side", only: Gx }),
                toolsSlot: /* @__PURE__ */ h(Nt, { place: "bottom", without: Jx, off: Zx }),
                spread: Qa,
                book: es
              }
            ) : /* @__PURE__ */ h(
              AT,
              {
                ...Za,
                bookmarkScope: e.viewStateKey,
                spread: Qa,
                book: es,
                panel: v,
                finder: { open: T, onToggle: E.toggleSidebar, issueCount: Q.issues.length },
                toc: { open: I || $, onToggle: O, bookmarks: ee },
                notice: /* @__PURE__ */ h(Qi, { edit: Te })
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !b,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(Uk, { active: v }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: se })
              ]
            }
          )
        ] }),
        p && !w ? /* @__PURE__ */ h(PS, {}) : null,
        /* @__PURE__ */ h(
          iE,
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
        /* @__PURE__ */ h(JT, { menu: gt, onClose: Xe, actions: od, sections: Ya }),
        /* @__PURE__ */ h(_b, { extensions: Ur }),
        /* @__PURE__ */ h($T, {}),
        /* @__PURE__ */ h(QE, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function AM() {
  return /* @__PURE__ */ h(Qx, {});
}
export {
  Uw as A,
  wM as B,
  yM as C,
  We as D,
  Is as E,
  NM as F,
  IM as G,
  Ue as H,
  Fo as I,
  Xu as J,
  wa as N,
  SM as P,
  l0 as Q,
  AM as R,
  Qx as a,
  ru as b,
  H0 as c,
  Pa as d,
  MM as e,
  su as f,
  bi as g,
  Tb as h,
  Cr as i,
  Sb as j,
  Yn as k,
  vM as l,
  kM as m,
  TM as n,
  EM as o,
  PM as p,
  xM as q,
  S0 as r,
  RM as s,
  bM as t,
  Je as u,
  yw as v,
  Bl as w,
  ls as x,
  Jy as y,
  Qy as z
};
//# sourceMappingURL=ReaderApp-Dj9ozNKr.js.map

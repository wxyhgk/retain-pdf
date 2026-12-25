var ad = Object.defineProperty;
var ts = (e) => {
  throw TypeError(e);
};
var sd = (e, t, n) => t in e ? ad(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ct = (e, t, n) => sd(e, typeof t != "symbol" ? t + "" : t, n), ns = (e, t, n) => t.has(e) || ts("Cannot " + n);
var pn = (e, t, n) => (ns(e, t, "read from private field"), n ? n.call(e) : t.get(e)), rs = (e, t, n) => t.has(e) ? ts("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), os = (e, t, n, r) => (ns(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as C, jsx as h, Fragment as Ee } from "react/jsx-runtime";
import { useState as _, useEffect as F, useMemo as q, useCallback as L, useRef as R, useLayoutEffect as Ce, memo as dn, createContext as qt, useContext as Tt, Fragment as Rr, forwardRef as id, useImperativeHandle as Jo, useSyncExternalStore as Wt, Component as cd, Suspense as jn, lazy as fn, useId as lc } from "react";
import { pdfjs as Ln, Page as ld, Document as ud } from "react-pdf";
import { requireAdapter as hn, getReaderAdapters as et } from "./adapters.js";
import { resolveReaderDownloadName as dd, resolveReaderDownloadUrls as fd, READER_PROGRESS_COPY as bt, trimString as vr, READER_DOWNLOAD_ACTIONS as hd, disabledReason as md } from "./runtime/state.js";
import { r as pd, b as gd } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as yo, isFinishedJobStatus as Cn } from "@retainpdf/domain/job";
import { n as uc, d as yd, f as qr, k as as, b as bd, c as wd, j as qe, p as tt, g as vd, l as Qe, i as Pr, e as dc, r as kd } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Sd } from "@retainpdf/api/documents";
import { isReaderTransportError as Td, createReaderTransportError as Ed } from "./contracts.js";
import { Button as J, Textarea as qn, IconButton as $t, Input as Ir, SegmentedControl as Wr } from "@retainpdf/ui";
import { BackIcon as fc, BAR_ICON as ve, EditIcon as hc, ITEM_ICON as Pe, EnlargeIcon as xd, DoneIcon as kr, CloseIcon as ht, CopyIcon as Go, UpIcon as Md, DownIcon as Rd, HistoryIcon as Pd, LoadingIcon as Id, SourceIcon as mc, CompareIcon as pc, TranslatedIcon as gc, LiveIcon as Ad, ArrowDownIcon as Nd, FinishedIcon as _d, MoreIcon as Ld, StickyIcon as yc, AskIcon as Zo, DeleteIcon as Ar, AnnotateIcon as Wn, AttachPageIcon as Cd, CropIcon as $d, VersionsIcon as Od, HighlightIcon as Dd, HtmlPageIcon as Fd, UndoIcon as Qo, InkIcon as ss, MarkdownIcon as Bd, QuizIcon as zd, PrevIcon as ea, NextIcon as bc, ZoomOutIcon as wc, ZoomInIcon as vc, BoardIcon as kc, PlayIcon as Hd, SMALL_ICON as ta, TraceIcon as Ud, HelpIcon as na, DownloadIcon as jd, BookmarkedIcon as qd, BookmarkIcon as Wd, CaretIcon as Sc, CARET_ICON as bo, SpreadIcon as Kd, BookIcon as Vd, DocDarkOnIcon as Xd, DocDarkIcon as Yd, SearchIcon as ra, PinnedIcon as Jd, PinIcon as Gd, CaretRightIcon as Zd, OutlineIcon as Qd, PapersIcon as ef, RedoIcon as tf, LampIcon as nf, ClosedBookIcon as rf } from "@retainpdf/icons";
import { e as Tc, m as of, a as Ec, c as af } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Kn, flushSync as sf } from "react-dom";
import { recordsOf as cf, buildMaterial as lf, createIndexedDbStore as uf } from "@retainpdf/quiz";
import { toast as wo, Toaster as df } from "sonner";
const ff = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, hf = "", mf = Object.freeze({
  progress: "retainpdf-reader-progress"
}), oa = (e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, nM = (...e) => {
  var n;
  return (((n = et()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, rM = () => {
  var e, t;
  return ((t = (e = et()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, wt = () => hn("defaultReaderDataPort"), is = () => hn("defaultReaderPageConfigPort"), cs = {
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
}, xc = {
  messageTargetOrigin: () => is().messageTargetOrigin(),
  readerJobId: () => is().readerJobId()
}, Mc = () => {
  var e;
  return ((e = et()) == null ? void 0 : e.liveTranslation) ?? null;
}, cn = () => {
  var t;
  const e = et();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Je = () => {
  const e = et();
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
}, pf = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, gf = () => {
  var e, t;
  return ((t = (e = et()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, yf = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, bf = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? dd(...e);
}, wf = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? fd(...e);
}, vf = (...e) => hn("downloadProtectedResource")(...e), kf = (...e) => hn("failDownloadToast")(...e), oM = (e, t) => hn("resolveMarkdownAssetUrl")(e, t), ls = "/api/v1", Rc = 2 * 1024 * 1024, Sf = [500, 2e3];
function Pc(e, { onFailure: t, retryDelays: n = Sf } = {}) {
  const r = new Ln.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let us = !1;
function Ic() {
  if (us)
    return;
  const e = cn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Ln.GlobalWorkerOptions.workerSrc = e, us = !0);
}
const Tf = 48 * 1024 * 1024;
function Ef(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const xf = 2, Ze = /* @__PURE__ */ new Map();
function vo(e, t) {
  Ze.delete(e), Ze.set(e, t);
}
function ds(e) {
  if (Ze.size < xf) return;
  const t = Ze.keys().next().value;
  t && Ze.delete(t);
}
async function Mf(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function aa(e, t = cn().fetchProtected, n = {}) {
  var u, d, f, m, w, v, p, k, g;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ze.has(r)) {
    const y = Ze.get(r);
    return vo(r, y), y;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (w = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || w.call(m, "abort", a);
  }
  if (!s.ok) {
    const y = new Error(`读取 PDF 失败 (${s.status})`);
    y.status = s.status;
    const b = await Mf(s);
    throw b && (y.reason = b), y;
  }
  const i = Rf(r, s, t);
  if (i) {
    o.abort();
    const y = { ranged: i };
    return ds(), Ze.set(r, y), y;
  }
  (p = (v = n.signal) == null ? void 0 : v.addEventListener) == null || p.call(v, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (g = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || g.call(k, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Ze.has(r) ? vo(r, l) : (ds(), Ze.set(r, l)), l;
}
function Rf(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Tf ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Pf = { file: null, loading: !1, error: "" }, If = { file: null, loading: !0, error: "" };
function Af(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = _(null);
  if (F(() => {
    if (t || !n) return;
    const s = Ze.get(n);
    if (s) {
      vo(n, s);
      return;
    }
    const i = new AbortController();
    return aa(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Pf;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ze.get(n);
  return a ? { file: a, loading: !1, error: "" } : If;
}
async function Ac(e, t) {
  Ic();
  const n = await aa(oa(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = cn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Rc,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Ln.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = Ln.getDocument({ ...o, range: Pc(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Nf() {
  const e = () => {
    var r;
    return pd(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = _(e);
  return F(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), a = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...m) {
          const w = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), w;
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
function _f() {
  const e = Nf(), t = q(() => yf(xc), [e]), n = q(() => gf(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Lf(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [c, l] = _({
    documentId: "",
    jobId: ""
  }), [u, d] = _({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", w = n || f, [v, p] = _({
    jobId: "",
    documentId: ""
  }), k = v.jobId === w ? v.documentId : "", g = t || k, y = !!t && !w, [b, S] = _(null), E = (b == null ? void 0 : b.sessionIdentity) === r && b.documentId === g ? b : null, T = y || !!E, I = L((P) => {
    const x = `${P.documentId || ""}`.trim();
    if (!x || a.current && a.current !== x) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: x
      });
    else if (!a.current)
      return;
    const M = `${P.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: M,
      sessionIdentity: o.current
    }), i();
  }, []);
  F(() => {
    S((P) => P && P.sessionIdentity !== r ? null : P);
  }, [r]);
  const A = L((P) => {
    switch (P.type) {
      case "resolved-document-job":
        l({ documentId: P.documentId, jobId: P.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: P.documentId, jobId: P.jobId });
        break;
      case "resolved-job-document":
        p((x) => x.jobId === P.jobId && x.documentId === P.documentId ? x : { jobId: P.jobId, documentId: P.documentId });
        break;
      case "committed-source":
        S({
          documentId: P.documentId,
          revision: P.revision,
          sessionIdentity: P.sessionIdentity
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
    sessionJobId: w,
    resolvedJobDocument: v,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: g,
    sourceOnly: y,
    committedDocumentSource: b,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: E,
    sourceViewOnly: T,
    refreshCommittedDocument: I,
    applyIdentityEvent: A
  };
}
function fs(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Cf(e) {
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
function hs(e, t) {
  return oa(yo(e, t));
}
function Nc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function $f(e, t) {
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
function ko({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: mf.progress,
        stage: n,
        percent: e,
        text: t
      },
      xc.messageTargetOrigin()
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
function Of(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = _(null), [l, u] = _(null), [d, f] = _(""), [m, w] = _(0), v = d === n ? i : null, p = d === n ? l : null, k = fs(v), g = Cn(k), y = L(() => {
    w((A) => A + 1);
  }, []), b = L((A) => {
    c(A.jobPayload), u(A.manifestPayload), f(A.sessionIdentity);
  }, []), S = L((A) => {
    c(null), u(null), f(A);
  }, []), E = R(""), T = R(""), I = L(async () => {
    const A = o.current;
    if (!A || E.current === A) return;
    const P = Je().loadJobPayload;
    if (typeof P != "function") return;
    const x = a.current.value;
    E.current = A;
    try {
      const M = await P(A);
      if (s.current || a.current.value !== x || o.current !== A || !M || typeof M != "object")
        return;
      const D = fs(M);
      c(M), f(r.current), !Cn(D) && T.current === A && (T.current = ""), D === "succeeded" && T.current !== A && (T.current = A, w((N) => N + 1));
    } catch {
    } finally {
      E.current === A && (E.current = "");
    }
  }, []);
  return F(() => {
    T.current = "";
  }, [n]), F(() => {
    if (!t || g || !v) return;
    const A = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(A);
  }, [g, I, v, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: v,
    scopedManifestPayload: p,
    jobStatus: k,
    jobTerminal: g,
    jobRefreshRevision: m,
    refreshJobArtifacts: y,
    refreshJobStatus: I,
    publishPayload: b,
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
function Df(e, t) {
  e(t), So(t);
}
function Ff(e) {
  const [t, n] = _(e ? "source" : "compare"), r = L((a) => {
    e && a !== "source" || (n(a), So(a));
  }, [e]), o = L((a) => {
    Df(n, a);
  }, []);
  return F(() => (e && document.documentElement.classList.add("reader-source-only"), So(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ms(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Bf(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ms(n.active_job_id),
    activeVersionId: ms(n.active_version_id)
  };
}
function zf(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Hf(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Uf(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const jf = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function qf(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = jf.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Wf(e) {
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
  const i = await aa(t, cn().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Sr(s, o, n, "download"), i);
}
async function Kf(e) {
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
function Vf(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Xf({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Sd,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Vf(o.href, t, a)), !0);
}
function Yf(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const $e = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, sa = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [$e(t[0]), $e(t[1]), $e(t[2])];
};
function gn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function _c(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor($e(t.index));
  if (n < 0 || !($e(t.width) > 0) || !($e(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map($e) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: sa(c.fill) }] : [];
  }), o = ps(t.blocks), a = Kr(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Kr([c.cover])[0] ?? null, rules: Kr(c.rules), blocks: ps(c.blocks) }] : [];
  });
  return { index: n, width: $e(t.width), height: $e(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Kr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map($e) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: sa(n.fill) }] : [];
  });
}
function ps(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: sa(n.color), lines: o }];
  });
}
function Jf(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = _c(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Gf(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: $e(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Jf(a, o);
}
const Zf = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Qf = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function eh(e) {
  const t = `${e || ""}`.trim();
  return Zf.has(t) ? t : "not_kept";
}
const gs = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, th = (e) => `RPR ${e}`;
async function Eo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = gs(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: eh(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(a.pages) ? a.pages : []) {
    const g = k, y = Math.floor($e(g.index));
    y >= 0 && c.set(y + 1, `${g.url || `${r}/pages/${y}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((k) => {
    const g = k;
    return g.family && g.url ? [{ key: `${g.key || ""}` || void 0, family: th(`${g.family}`), weight: $e(g.weight) || 400, url: `${g.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((k) => `${k}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor($e(k))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const g = f.indexOf(k - 1);
      return g >= 0 ? g + 1 : null;
    }
  } : null, w = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(k) {
      const g = c.get(k);
      if (!g) return Promise.resolve(null);
      let y = w.get(k);
      return y || (y = n(g).then(async (b) => b.ok ? _c(gs(await b.json())) : null).catch(() => null), w.set(k, y)), y;
    },
    loadMath(k) {
      let g = v.get(k);
      return g || (g = n(`${r}/${k.replace(/^\/+/, "")}`).then(async (y) => y.ok ? y.text() : null).catch(() => null), v.set(k, g)), g;
    },
    async loadFont(k) {
      const g = await n(k.url);
      if (!g.ok) throw new Error(`字体 HTTP ${g.status}`);
      return g.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function nh(e, t = fetch) {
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
function Lc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const ys = /* @__PURE__ */ new Set();
async function rh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (ys.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), ys.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Cc(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await rh(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function oh() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const ah = 5e3, sh = 360;
function $c() {
  try {
    const e = cs.fetchProtected;
    return {
      apiPrefix: cs.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? oa(t) : t, n))
    };
  } catch {
    return null;
  }
}
function ih(e, t) {
  const [n, r] = _({ status: "idle" }), [o, a] = _(0), s = R(oh()).current, i = R($c()).current;
  F(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const w = await Gf(s);
        d = w ? nh(w) : null;
      } else {
        const w = await Eo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!w.source) {
          if (u) {
            const v = Qf.has(w.reason || "");
            r((p) => p.status === "generating" || v ? { status: "generating" } : { status: "unavailable", reason: w.reason || "not_kept", generate: w.generate });
          }
          return;
        }
        d = w.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await Cc(f.fonts, (w) => f.loadFont(w));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Lc(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const c = n.status === "unavailable" ? n.generate : null, l = L(() => {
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
  return F(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > sh) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Eo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, ah);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const ch = 3e3, lh = ["erase", "tables"];
function uh(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function dh(e) {
  return !!(e && e.fonts.length && lh.every((t) => e.features.has(t)));
}
async function fh(e, { signal: t, waitMs: n = ch } = {}) {
  const r = $c();
  if (!e || !r || uh()) return null;
  const o = (async () => {
    const c = (await Eo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !dh(c) || t != null && t.aborted ? null : await Cc(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Lc(c.fonts) } : null;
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
const Gn = {
  regions: null,
  metadata: null
};
function hh(e) {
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
    jobRefreshRevision: w,
    sessionEpochRef: v,
    closingRef: p,
    activeLoadAbortRef: k
  } = e, [g, y] = _(""), [b, S] = _(""), [E, T] = _(null), [I, A] = _(null), [P, x] = _(null), [M, D] = _(!1), [N, $] = _(""), [B, X] = _([]), [Y, oe] = _(!1), [Z, ae] = _(() => ({
    source: null,
    translated: null
  })), [G, me] = _(
    Gn
  ), [we, le] = _({
    loading: !0,
    percent: 4,
    text: bt.boot,
    stage: "progress",
    failed: !1
  });
  return F(() => {
    const re = new AbortController(), te = v.current.value, ue = Wf({
      sessionEpochRef: v,
      closingRef: p,
      abort: re,
      sessionEpoch: te
    });
    k.current = re;
    const ge = Je();
    if (p.current)
      return re.abort(), () => {
        k.current === re && (k.current = null);
      };
    let xe = !1;
    function j(Q, ie) {
      ue.markFailed(), oe(!0), le({
        loading: !1,
        percent: 100,
        text: Q,
        stage: "failed",
        failed: !0
      }), ko({ percent: 100, text: ie, stage: "failed" });
    }
    function H() {
      D(!0), xe || oe(!0), le({
        loading: !1,
        percent: 100,
        text: bt.ready,
        stage: "ready",
        failed: !1
      }), ko({ percent: 100, text: bt.ready, stage: "ready" });
    }
    function O() {
      return l != null && l.documentId ? hs(
        l.documentId,
        l.revision
      ) : ff() ? hf : ge.resolveResourceUrl(yo(r));
    }
    async function V() {
      var ee;
      let Q = { activeJobId: "", activeVersionId: "" };
      try {
        const de = await ((ee = ge.fetchDocument) == null ? void 0 : ee.call(ge, r));
        de && (Q = Bf(de));
      } catch {
      }
      const ie = zf({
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
      const se = O();
      if (ue.isInactive()) return;
      y(se), S(""), $(""), f(c);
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
      var ot;
      const Q = !l, ie = !!(Q && ge.loadSessionSnapshot && ge.loadReaderOptionalArtifacts), se = ie ? ge.loadReaderOptionalArtifacts(t) : null, W = await ((ot = ge.loadSessionSnapshot) == null ? void 0 : ot.call(ge, {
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
            de = await ge.fetchDocumentByJobId(ls, t);
          } catch {
          }
          if (ue.isInactive()) return;
        }
      const he = Cf(ee.jobPayload) || `${(de == null ? void 0 : de.document_id) || ""}`.trim();
      he && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: he
      });
      const fe = Hf({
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
      const ke = ge.resolveReaderSourcePdf(ee.manifestPayload), Ie = ge.resolveReaderTranslatedPdfUrl(ee.jobPayload, ee.manifestPayload), Me = typeof ke == "string" ? ke : ge.resolveReaderArtifactUrl(ke), De = r || he, Te = l != null && l.documentId ? hs(
        l.documentId,
        l.revision
      ) : Me || (De ? ge.resolveResourceUrl(yo(De)) : ""), We = l ? "" : Ie || "";
      y(Te || ""), S(We), $($f(ee.jobPayload, t)), d({
        jobPayload: ee.jobPayload || null,
        manifestPayload: ee.manifestPayload || null,
        sessionIdentity: c
      });
      let nt = null;
      const gt = () => (nt = We ? fh(t, { signal: ue.signal }) : Promise.resolve(null), Kf({
        sourceFinal: Te || "",
        translatedFinal: nt.then((ze) => ze ? "" : We),
        fence: ue,
        setBoot: le
      })), it = !!(Te || We), Xe = se && it ? gt() : null;
      Xe == null || Xe.catch(() => {
      });
      const rt = (ze) => {
        ue.isInactive() || (X(l ? [] : uc(ze.regionsPayload)), ae(l ? { source: null, translated: null } : yd(ze.readerMetadata)), me(l ? Gn : ze.readerErrors ?? Gn), oe(!0));
      };
      if (se ? (xe = !0, se.then(rt)) : rt(ee), !it) {
        j(bt.failed, bt.failed);
        return;
      }
      const Ye = await (Xe ?? gt());
      if (Ye.status !== "inactive") {
        if (Ye.status === "incomplete") {
          j("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Ye.sourceBytes), A(Ye.translatedBytes), x(await nt ?? null), H();
      }
    }
    async function pe() {
      D(!1), T(null), A(null), x(null), X([]), oe(!1), ae({ source: null, translated: null }), me(Gn), Sr(le, 8, bt.metadata, "metadata");
      try {
        if (s) {
          await V();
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
        const ie = Number(Q == null ? void 0 : Q.status), se = `${(Q == null ? void 0 : Q.reason) || ""}`, W = qf({ status: ie, reason: se, sessionJobId: t });
        if (W && (await Xf({
          apiPrefix: ls,
          documentId: W,
          expiredJobId: t
        }) || ue.isClosedOrStale()))
          return;
        if (Uf({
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
      re.abort(), k.current === re && (k.current = null);
    };
  }, [t, r, o, a, s, i, l, w, n, c, u, d, f, m]), {
    sourceUrl: g,
    translatedUrl: b,
    sourceFile: E,
    translatedFile: I,
    translatedLayout: P,
    assetsReady: M,
    title: N,
    regions: B,
    regionsSettled: Y,
    readerMetadata: Z,
    readerErrors: G,
    boot: we
  };
}
function mh() {
  const e = R(!1), t = R(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = _f(), s = R({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = R(a), c = R(""), l = R(""), u = R(() => {
  }), d = L(() => u.current(), []), f = Lf({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: w,
    sourceOnly: v,
    sourceViewOnly: p
  } = f, { mode: k, setMode: g, switchSessionMode: y } = Ff(p);
  u.current = () => {
    y("source");
  }, i.current = a, c.current = w, l.current = m;
  const b = Of({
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
    jobTerminal: I,
    jobRefreshRevision: A,
    refreshJobArtifacts: P,
    refreshJobStatus: x
  } = b, M = hh({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: v,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: b.publishPayload,
    clearPayload: b.clearPayload,
    switchSessionMode: y,
    jobRefreshRevision: A,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), D = L(() => {
    var $;
    e.current = !0, ($ = t.current) == null || $.abort();
  }, []), N = q(
    () => ({
      fetchProtected: Je().fetchProtected,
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
    jobTerminal: I,
    documentId: w,
    sessionIdentity: a,
    sourceOnly: v,
    mode: k,
    setMode: g,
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
    download: N,
    refreshJobArtifacts: P,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: D
  };
}
const ph = 160, gh = 8, yh = 0;
function bh() {
  const e = R(null), [t, n] = _(null), [r, o] = _(yh), a = L((s) => {
    e.current = s, n(s);
  }, []);
  return F(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < ph || o((u) => Math.abs(u - l) < gh ? u : l);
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
function wh(e) {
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
const Vr = { source: 0, translated: 0 };
function vh(e, t) {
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
  const [d, f] = _(() => ({
    identity: l,
    pages: Vr
  })), [m, w] = _(() => ({ identity: l, tick: 0 })), v = d.identity === l ? d.pages : Vr, p = m.identity === l ? m.tick : 0, k = wh({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: g } = k, y = L((x, M) => {
    u.current === l && f((D) => {
      const N = D.identity === l ? D.pages : Vr;
      return N[M] === x && D.identity === l ? D : {
        identity: l,
        pages: { ...N, [M]: x }
      };
    });
  }, [l]), b = R(null), S = L(() => {
    b.current && clearTimeout(b.current);
    const x = l;
    b.current = setTimeout(() => {
      b.current = null, u.current === x && w((M) => ({
        identity: x,
        tick: M.identity === x ? M.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  F(() => (b.current && (clearTimeout(b.current), b.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), w((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    b.current && (clearTimeout(b.current), b.current = null);
  }), [l]);
  const E = q(
    () => Math.max(v.source, v.translated),
    [v]
  ), T = g === "translated" ? v.translated : v.source || v.translated, I = t == null ? void 0 : t.userZoom, A = t == null ? void 0 : t.shellWidth, P = `${l}-${p}-${I}-${n}-${v.source}-${v.translated}-${A}`;
  return {
    ...k,
    numPagesByPane: v,
    hudNumPages: E,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: y,
    onMetrics: S,
    rowSyncRevision: P
  };
}
const _e = "data-reader-page", Le = "data-reader-pane", Nr = "data-natural-height", Oc = "reader-react-root", ia = "reader-react-grid", Dc = "reader-react-scroll-shell", mt = "reader-react-pdf-pane", Fc = "reader-react-pdf-page", Tr = "reader-react-pdf-page-placeholder", ca = "reader-react-pdf-page-slot";
function Dt(e, t) {
  const n = e != null ? `[${_e}="${e}"]` : `[${_e}]`;
  return t ? `${n}[${Le}="${t}"]` : n;
}
function _r() {
  return `.${ca}[${_e}]`;
}
function Lr(e) {
  return Number(e.getAttribute(_e));
}
const Bc = 0.25, Er = 1, kh = 0.05, Vn = 0.5, Sh = 16, Th = 8, zc = Sh + Th, Eh = 720;
function nn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Hc(e) {
  return Number.isFinite(e) && e < Eh;
}
function Qt(e, t = Number.POSITIVE_INFINITY) {
  return Hc(t) && (e === "source" || e === "translated") ? Er : Vn;
}
function St(e) {
  return Number.isFinite(e) ? Math.min(Er, Math.max(Bc, e)) : Vn;
}
function $n(e, t) {
  const n = St(Number(e) + t * kh);
  return Math.round(n * 100) / 100;
}
function xh(e) {
  return Math.round(St(e) * 100);
}
function Uc(e) {
  const n = (Number(e) || 0) - zc;
  return Math.max(160, Math.floor(n));
}
function Mh(e, t = Vn) {
  const n = St(t);
  return Uc((Number(e) || 0) * n);
}
function Rh(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Le}]`)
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
const Ph = 8;
function Ih(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Ph ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const jc = 200, la = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], bs = "wove";
function Ah(e) {
  var t;
  return (t = la.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Nh = 960;
function _h(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Lh(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Nh ? "off" : e;
}
function Tn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Ch(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ws(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Ch(Tn(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const $h = [
  "markdown",
  "annotations",
  "whiteboard"
], Oh = $h;
function qc(e) {
  return Oh.includes(e);
}
const Dh = "retainpdf:reader:view:v1:", vs = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Fh = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Wc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function xo(e) {
  return `${e || ""}`.trim();
}
function Bh({
  documentId: e,
  jobId: t
}) {
  const n = xo(e);
  if (n) return `document:${n}`;
  const r = xo(t);
  return r ? `job:${r}` : "";
}
function Kc(e) {
  const t = xo(e);
  return t ? `${Dh}${t}` : "";
}
function zh(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Hh(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!vs.has(t) || !vs.has(n) || t === n))
    return { left: t, right: n };
}
function Uh(e) {
  return e === null ? null : qc(e) ? e : void 0;
}
function jh(e) {
  return Fh.has(e) ? e : void 0;
}
function Vc(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = zh(t.anchor), r = Number(t.zoom), o = jh(t.mode), a = _h(t.spread), s = Ah(t.bookPaper), i = Hh(t.splitLayout), c = Uh(t.assistantPanel);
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
function je(e, t = Wc()) {
  const n = Kc(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Vc(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Ft(e, t, n = Wc()) {
  const r = Kc(e);
  if (!r || !n) return null;
  const o = je(e, n), a = Vc({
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
function qh(e, t, n = "") {
  var f;
  const [r, o] = _(() => {
    var m;
    return ((m = je(n)) == null ? void 0 : m.zoom) ?? Qt(e, nn());
  }), a = R(r), s = R(n);
  a.current = r;
  const i = R(1), c = R(((f = je(n)) == null ? void 0 : f.zoom) !== void 0);
  F(() => {
    var v;
    if (s.current === n) return;
    s.current = n;
    const m = (v = je(n)) == null ? void 0 : v.zoom;
    c.current = m !== void 0;
    const w = m ?? Qt(e, nn());
    i.current = 1, a.current = w, o(w);
  }, [e, n]), F(() => {
    if (c.current) return;
    const m = Qt(e, nn()), w = a.current;
    Math.abs(m - w) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = L((m, w) => {
    const v = St(m), p = a.current;
    Math.abs(v - p) < 5e-4 || (i.current = (w == null ? void 0 : w.keepScroll) === !1 ? 1 : v / (p || 1), a.current = v, c.current = !0, Ft(s.current, { zoom: v }), o(v));
  }, []), u = L((m) => {
    l($n(a.current, m));
  }, [l]), d = L((m) => {
    l(Qt(m));
  }, [l]);
  return Ce(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Rh(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Wh(e, t) {
  const [n, r] = _(() => {
    var u;
    return ((u = je(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = R(n === "off" ? "cover" : n), a = R(e), s = R(n);
  s.current = n;
  const i = R(t);
  i.current = t, F(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = je(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = L((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Ft(a.current, { spread: u }), r(u));
  }, []), l = L(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const Kh = 160, Vh = 3e-3, ks = 50, Xh = 16, Yh = 800;
function Jh(e, t = 0) {
  const n = t === 1 ? Xh : t === 2 ? Yh : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-ks, Math.min(ks, r));
  return Math.exp(-o * Vh);
}
function Gh(e, t, n = 0) {
  return St(e * Jh(t, n));
}
function Zh(e) {
  return Math.round(St(e) * 100) / 100;
}
function Qh(e, t, n) {
  const r = St(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return St(t) / r;
  const a = (o + zc) / r;
  return Uc(a * St(t)) / o;
}
function em(e) {
  return Array.from(e.querySelectorAll(_r()));
}
function tm(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function nm(e, t, n) {
  let r = null;
  for (const s of em(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = tm(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(_e) || "",
    pane: o.getAttribute(Le) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function rm(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Xc(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${_r()}[${_e}="${t.page}"][${Le}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (rm(n, e).scrollLeft += a);
}
function om(e, t, n, r) {
  const o = e.querySelector(`.${ia}`);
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
const am = 600, sm = 1e3;
function im(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Xc(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), sm);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function cm(e, t, n) {
  const r = R(t);
  r.current = t;
  const o = R(n);
  o.current = n;
  const a = R(null), s = R(null), i = R(null);
  F(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Zh(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        yn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, yn(f.grid));
      }, am), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, w;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const v = s.current;
        v && (v.fallback && clearTimeout(v.fallback), s.current = null, yn(v.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: nm(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Gh(d.target, u.deltaY, u.deltaMode);
      const f = Qh(d.start, d.target, ((w = d.anchor) == null ? void 0 : w.pageWidth) ?? 0);
      d.grid = om(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Kh);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), yn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ce(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), yn(c.grid), !(!e || !c.anchor) && (Xc(e, c.anchor), (l = i.current) == null || l.call(i), i.current = im(e, c.anchor)));
  }, [t, e]);
}
function lm(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = R(t), a = R(n), s = R(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const ua = 16;
function Yc(e, t = ua) {
  return e.getBoundingClientRect().top + t;
}
function Jc(e, t) {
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
function rn(e, t, n = ua) {
  if (!e)
    return null;
  const r = Dt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Yc(e, n), i = Jc(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Bt(e, t, n = "auto", r, o = ua) {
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
function um(e, t, n = "smooth", r) {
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
function dm(e, t, n) {
  return Mo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Gc(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function at(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function fm(e, t, n = !0, r = "", o) {
  const [a, s] = _(1);
  return F(() => {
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
      const v = Array.from(i.querySelectorAll(d));
      if (!v.length)
        return;
      const p = Yc(i), k = Jc(v, p);
      k && s(k.page);
    }, m = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, w = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(w, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return w(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), a;
}
const hm = `canvas, .react-pdf__Page, .${Fc}, .${Tr}`, Ss = /* @__PURE__ */ new WeakMap();
function mm(e) {
  const t = Number(e.getAttribute(Nr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Ss.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(hm), Ss.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function pm(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function gm(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(_r()).forEach((r) => {
    const o = Lr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = mm(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function ym(e, t, n = "", r) {
  const [o, a] = _(() => /* @__PURE__ */ new Map()), s = R(o), i = R(r);
  return i.current = r, Ce(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const y = e.current;
      if (!y) return;
      const b = gm(y);
      pm(s.current, b) || (s.current = b, a(b)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const w = window.setTimeout(m, 100), v = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), k = e.current;
    let g = null;
    return k && typeof ResizeObserver < "u" && (g = new ResizeObserver(() => m()), g.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(w), window.clearTimeout(v), window.clearTimeout(p), g == null || g.disconnect();
    };
  }, [e, t, n]), o;
}
const bm = [0, 48, 140, 320, 560], wm = 700, vm = [80, 200, 400], km = 500, Sm = 50, Tm = /* @__PURE__ */ new Set([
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
]), Em = 180, Ts = [0, 48, 140, 320, 700, 1200];
function xm(e, t) {
  var M;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = R(
    ((M = je(a)) == null ? void 0 : M.anchor) || { page: 1, fraction: 0 }
  ), c = R(null), l = R(!1), u = R(r), d = R(null), f = R(null), m = R(null), w = R(null), v = R(a), p = R(""), k = R(n);
  k.current = n;
  const g = L(() => {
    var D;
    (D = d.current) == null || D.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), y = L(() => {
    !l.current && c.current == null || (g(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [g]), b = L((D = !1) => {
    w.current != null && (clearTimeout(w.current), w.current = null);
    const N = () => {
      w.current = null, Ft(v.current, {
        anchor: at(i.current)
      });
    };
    D ? N() : w.current = setTimeout(N, Em);
  }, []), S = L((D) => {
    i.current = at(D), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, Sm);
  }, []);
  F(() => {
    if (!o)
      return;
    let D = !1, N = null, $ = null, B = null;
    const X = () => {
      if (D) return;
      const Y = e.current;
      if (!Y) {
        B = setTimeout(X, 50);
        return;
      }
      N = Y, $ = () => {
        if (l.current)
          return;
        const oe = rn(N, k.current);
        oe && (i.current = oe, b());
      }, N.addEventListener("scroll", $, { passive: !0 }), l.current || $();
    };
    return X(), () => {
      D = !0, B != null && clearTimeout(B), N && $ && N.removeEventListener("scroll", $);
    };
  }, [o, r, n, e, b]), F(() => {
    if (!o) return;
    const D = e.current;
    if (!D) return;
    const N = ($) => {
      $.metaKey || $.ctrlKey || $.altKey || Tm.has($.key) && y();
    };
    return D.addEventListener("wheel", y, { passive: !0 }), D.addEventListener("touchmove", y, { passive: !0 }), window.addEventListener("keydown", N), () => {
      D.removeEventListener("wheel", y), D.removeEventListener("touchmove", y), window.removeEventListener("keydown", N);
    };
  }, [o, e, y]), Ce(() => {
    var N;
    if (v.current === a) return;
    b(!0), g(), m.current != null && (clearTimeout(m.current), m.current = null), v.current = a, p.current = "";
    const D = (N = je(a)) == null ? void 0 : N.anchor;
    i.current = D ? at(D) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, b, g]), F(() => {
    var N;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const D = at(
      ((N = je(a)) == null ? void 0 : N.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = D, c.current = D, l.current = !0, g(), d.current = Mo(
      () => e.current,
      D,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: Ts,
        onDone: () => S(D)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(D);
    }, Math.max(...Ts) + 160), () => g();
  }, [o, s, a, e, S, g]), F(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, g();
      return;
    }
    const D = c.current ? at(c.current) : at(i.current);
    return l.current = !0, c.current = D, i.current = D, g(), d.current = Mo(
      () => e.current,
      D,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: bm,
        onDone: () => S(D)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(D);
    }, wm), () => {
      g();
    };
  }, [r, o, n, e, S, g]), F(() => () => {
    g(), m.current != null && (clearTimeout(m.current), m.current = null), b(!0);
  }, [g, b]);
  const E = L(() => {
    const D = rn(
      e.current,
      k.current
    );
    return at(D || i.current);
  }, [e]), T = L(() => {
    l.current = !0;
    const D = rn(
      e.current,
      k.current
    ), N = at(D ?? i.current);
    return i.current = N, c.current = N, b(), N;
  }, [e, b]), I = L((D, N, $) => {
    const B = $ || k.current, X = Gc(D, N || 1), Y = { page: X, fraction: 0 };
    i.current = Y, l.current = !0, c.current = Y, b(), g(), um(e.current, X, "smooth", B), d.current = dm(
      () => e.current,
      X,
      {
        behavior: "auto",
        pane: B,
        delaysMs: vm,
        onDone: () => S(Y)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(Y);
    }, km);
  }, [e, S, g, b]), A = L(() => at(i.current), []), P = L(() => l.current, []), x = L(() => {
    if (!l.current || !c.current)
      return;
    const D = at(c.current);
    Bt(
      e.current,
      D,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: T,
    goToPage: I,
    getAnchor: A,
    isRestoring: P,
    repinIfRestoring: x
  };
}
function Mm(e, t) {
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
function Zc(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Rm = [0, 80, 200, 400, 800], Pm = 120, Im = 400;
function Am(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = R(a);
  d.current = a;
  const f = R(s);
  f.current = s;
  const m = R(i);
  m.current = i;
  const w = R(n);
  w.current = n, F(() => {
    var b, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const v = pf(), p = Mm(v, f.current);
    if (p == null && (v != null && v.blockId) && !u) return;
    const k = Zc(v, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (b = w.current) == null || b.call(w);
      return;
    }
    t.current = k, v && ((S = m.current) == null || S.call(m, v, p));
    const g = [];
    let y = 0;
    for (const E of Rm)
      y = Math.max(y, E), g.push(
        setTimeout(() => {
          d.current(p);
        }, E)
      );
    return g.push(
      setTimeout(() => {
        var E;
        (E = w.current) == null || E.call(w);
      }, y + Pm)
    ), () => {
      for (const E of g) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function Nm(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function _m(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Im,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = R(a);
  u.current = a;
  const d = R(l);
  d.current = l;
  const f = R(0);
  F(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var k;
      const w = ((k = globalThis.location) == null ? void 0 : k.search) || "", v = gd(w, o, u.current);
      if (f.current = o, v === null) return;
      const p = `${new URLSearchParams(v).get("block_id") || ""}`.trim();
      t.current = Zc(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Nm)(v);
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
function Lm(e) {
  const t = R(""), [n, r] = _(!1), o = L(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Am(a, t, o), _m(e, t, n);
}
const bn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Cm(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Es(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Qc(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Es(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Es(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function $m(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Qc(r, t, n);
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
function Om(e) {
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
function Dm(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Fm(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Bm(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function zm(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const xs = [250, 500, 1e3, 2e3, 4e3], Xr = [80, 160, 320, 640, 1e3, 1500], Ms = [250, 500, 1e3, 2e3, 4e3, 5e3];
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
function da(e) {
  return Td(e) ? `${e.code || ""}`.trim() : "";
}
function Zn(e, t) {
  const n = da(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Hm(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Qc(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = Ed(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = da(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = Xr[Math.min(s, Xr.length - 1)];
    if (await Ro(i, r), s >= Xr.length + 2) throw a;
  }
}
function Um({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = _(bn), s = R(o), i = R("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Cn(l) ? l : "";
  return F(() => {
    if (!n || !c) {
      i.current = "", s.current = bn, a(bn);
      return;
    }
    const d = r === void 0 ? Mc() : r, f = i.current === c;
    if (i.current = c, !d) {
      const y = {
        ...f ? s.current : bn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = y, a(y);
      return;
    }
    const m = new AbortController();
    let w = !1;
    const v = {
      ...f ? s.current : bn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = v, a(v);
    const p = (y) => {
      m.signal.aborted || a((b) => {
        const S = y(b);
        return s.current = S, S;
      });
    }, k = async () => {
      let y = 0;
      for (; !m.signal.aborted; )
        try {
          const b = await d.fetchLayout(c, { signal: m.signal });
          w = !0, p((S) => ({
            ...S,
            layoutByPage: Cm(b),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (b) {
          if ((b == null ? void 0 : b.name) === "AbortError") return;
          const S = da(b);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Zn(b, "实时译文暂不可用")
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
            error: Zn(b, "正在等待 OCR 版面数据")
          })), await Ro(xs[Math.min(y, xs.length - 1)], m.signal).catch(() => {
          }), y += 1;
        }
    };
    return (async () => {
      if (await k(), !w || m.signal.aborted) return;
      let y = 0;
      for (; !m.signal.aborted; ) {
        u || p((b) => ({
          ...b,
          connection: b.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: b.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (b) => {
              if (b.seq <= s.current.lastSeq) return;
              let S;
              try {
                S = await Hm(
                  c,
                  b,
                  s.current,
                  m.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || m.signal.aborted) throw E;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, b.seq),
                  error: Zn(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((E) => {
                const T = $m(E, b, S);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...T,
                  jobStatus: l
                };
              }), y = 0;
            }
          });
        } catch (b) {
          if ((b == null ? void 0 : b.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Zn(b, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((b) => ({
            ...b,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Ro(Ms[Math.min(y, Ms.length - 1)], m.signal).catch(() => {
        }), y += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function jm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function qm(e, t = !0) {
  const [n, r] = _(() => /* @__PURE__ */ new Map());
  return F(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Je().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(jm(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Wm = 4500;
function Km(e) {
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
const Vm = /* @__PURE__ */ new Set(["book", "translate"]);
function el(e) {
  return !!(e.jobId && e.sourceUrl && Vm.has(e.workflow));
}
function Xm(e) {
  return !!(el(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Ym() {
  const e = mh(), t = el({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Xm({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = R({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Cn(o) && (r.current.running = !0);
  const a = Um({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = bh(), u = qm(e.jobId, !e.sourceOnly), d = Bh({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: w } = qh(e.mode, s, d);
  cm(i, m, w);
  const v = vh(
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
  ), p = R(null), { spread: k, toggleSpread: g } = Wh(d, () => {
    var G;
    return (G = p.current) == null ? void 0 : G.call(p);
  }), y = Lh(k, v.compareMode, c), b = y === "off" ? e.mode : `${e.mode}:${y}`, {
    beginModeSwitch: S,
    goToPage: E,
    repinIfRestoring: T
  } = xm(s, {
    primaryPane: v.primaryPane,
    mode: b,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: v.primaryNumPages > 0
  });
  p.current = S, F(() => {
    T();
  }, [c, T]);
  const I = ym(
    s,
    v.compareMode,
    v.rowSyncRevision,
    T
  ), A = fm(
    s,
    v.primaryNumPages,
    !e.boot.loading,
    `${b}-${m}-${v.metricsTick}`,
    v.primaryPane
  ), P = L((G, me) => {
    var le, re;
    const we = Math.max(
      Number(v.hudNumPages) || 0,
      Number(v.primaryNumPages) || 0,
      Number((le = v.numPagesByPane) == null ? void 0 : le.source) || 0,
      Number((re = v.numPagesByPane) == null ? void 0 : re.translated) || 0
    );
    E(G, we, me);
  }, [E, v.hudNumPages, v.primaryNumPages, v.numPagesByPane]), [x, M] = _(null), D = R(null), N = L((G) => {
    D.current && clearTimeout(D.current), M(G), G && (D.current = setTimeout(() => M(null), Wm));
  }, []);
  F(() => () => {
    D.current && clearTimeout(D.current);
  }, []);
  const $ = L((G) => {
    const me = qr(e.regions, G);
    return me ? as(me, v.primaryPane).page : null;
  }, [e.regions, v.primaryPane]), B = L((G, me) => {
    const we = me || v.primaryPane, le = typeof G == "object" && G ? `${G.block_id || ""}`.trim() : "", re = typeof G == "object" && G ? `${G.image_url || ""}`.trim() : "", te = typeof G == "object" && G ? G.page_idx != null ? Number(G.page_idx) + 1 : G.page != null ? Number(G.page) : null : typeof G == "number" ? G + 1 : null, ue = bd(e.regions, re, te) || qr(e.regions, le) || (typeof G == "object" ? wd(e.regions, G) : null);
    let ge = ue ? as(ue, we).page : null;
    ge == null && (ge = Km(G)), !(ge == null || ge < 1) && (N(ue), P(ge, we));
  }, [N, P, v.primaryPane, e.regions]);
  Lm({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: v.hudNumPages || 0,
    currentPage: A,
    goToPage: P,
    resolveBlockPage: $,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (G) => {
      N(qr(e.regions, G.blockId));
    }
  });
  const { setModeKeepingPage: X } = lm({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  F(() => {
    N(null);
  }, [f, N]);
  const Y = !e.boot.loading && !e.boot.failed, oe = q(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), Z = q(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), ae = q(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: w,
    spread: k,
    layoutSpread: y,
    toggleSpread: g,
    shell: oe,
    panes: v,
    sessionFiles: Z,
    rowHeights: I,
    goToPage: P,
    activeRegion: x,
    jumpToAnchor: B,
    setModeKeepingPage: X,
    download: e.download,
    showHud: Y,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, oe, v, Z, I, P, x, B, X, Y, m, w, k, y, g, d, a, n, u]);
  return q(() => ({
    ...ae,
    currentPage: A
  }), [ae, A]);
}
const Jm = [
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
], Gm = [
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
function Zm(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Jm)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Qm(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const ep = ".reader-notes-panel";
function On(e) {
  return e instanceof Element ? !!e.closest(ep) : !1;
}
function tp(e) {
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
  F(() => {
    if (!m)
      return;
    const w = (v) => {
      var g, y;
      if (v.defaultPrevented || v.metaKey || v.ctrlKey || v.altKey || Qm(v.target) || On(v.target))
        return;
      const p = v.key, k = Zm(p);
      if (k) {
        if (k.mode) {
          if (n && k.mode !== "source")
            return;
          v.preventDefault(), r(k.mode);
          return;
        }
        if (k.action === "spread") {
          if (!d || t === "compare" || v.repeat) return;
          v.preventDefault(), d();
          return;
        }
        if (k.action === "doc-dark") {
          if (!l || v.repeat) return;
          v.preventDefault(), l();
          return;
        }
        if (!(k.requiresPages && i <= 0)) {
          if (v.preventDefault(), f && k.action.startsWith("zoom-")) {
            k.action === "zoom-reset" ? (g = f.current) == null || g.zoomReset() : (y = f.current) == null || y.zoomBy(k.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (k.action) {
            case "zoom-in":
              a($n(o, 1));
              return;
            case "zoom-out":
              a($n(o, -1));
              return;
            case "zoom-reset":
              a(Qt(t, nn()));
              return;
            case "next-page":
              c(ws(s, 1, u, i));
              return;
            case "prev-page":
              c(ws(s, -1, u, i));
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
    return window.addEventListener("keydown", w), () => window.removeEventListener("keydown", w);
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
const np = "retainpdf:soft-reader-close";
function rp() {
  return new URL("./index.html", window.location.href).href;
}
function op() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: np },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function ap(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function sp() {
  if (!(typeof window > "u") && !op()) {
    if (ap(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(rp());
  }
}
function ip({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function cp({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ C(ip, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), sp();
  }, children: [
    /* @__PURE__ */ h(fc, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const lp = 3e3, up = 8;
async function dp(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function fp(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function hp(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = lp;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = fp(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, w = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: w, dest: d.dest }), l.push(w), i < up && Array.isArray(d.items) && d.items.length && (w.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await dp(e, i);
  })), a;
}
function fa(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function mp(e, t) {
  let n = null;
  for (const r of fa(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function pp(e, t) {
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
const It = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), gp = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, yp = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, bp = {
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
}, Rs = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function wp(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Rs(o ?? a ?? "", gp)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Rs(o ?? a ?? "", yp)).replace(/\\([a-zA-Z]+)/gu, (r, o) => bp[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function vp(e) {
  return It(e.translatedBlockText) || It(e.translated.text) || It(e.source.text);
}
const kp = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Sp(e) {
  const t = [];
  for (const n of e) {
    if (!kp(n)) continue;
    const r = wp(vp(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Tp = 24, Ep = 60;
function Ps(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Tp), o = Math.min(e.length, n + t.length + Ep), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function xp(e, t, n = 200) {
  const r = It(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = It(a.translatedBlockText) || It(a.translated.text), c = i ? Ps(i, r) : null, l = c ?? Ps(It(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Qn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function En(e, t) {
  const n = It(t).toLowerCase();
  if (!n || !e) return Qn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Qn(e.slice(a, s))}<mark class="reader-find-mark">${Qn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Qn(e.slice(a));
}
function Mp(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Rp = /^data-[a-z0-9-]+$/;
function Is(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Pp(e, t, n = "") {
  if (!t.length) return En(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += En(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Rp.test(c)).map(([c, l]) => ` ${c}="${Is(l)}"`).join("");
    o += `<mark class="${Is(s.className)}"${i}>${En(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + En(e.slice(a), n);
}
function Oe(e) {
  return typeof e == "string" ? e : "";
}
function Ip(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Ap(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Np(e) {
  return {
    source: Oe(e == null ? void 0 : e.source_text) || Oe(e == null ? void 0 : e.unit_source_text),
    translated: Oe(e == null ? void 0 : e.protected_translated_text) || Oe(e == null ? void 0 : e.translated_text)
  };
}
const _p = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function tl(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Lp(e) {
  const t = tl(e).sort((r, o) => Oe(r.ts).localeCompare(Oe(o.ts)));
  return t.length ? [
    { text: Oe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Oe(r.new_text),
      label: _p[Oe(r.source)] || Oe(r.source) || "修订",
      ts: Oe(r.ts),
      reason: Oe(r.reason)
    }))
  ].reverse() : [];
}
function Cp(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function $p(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Oe(r.finished_at) || Oe(n.finished_at) || "";
}
function Op(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = tl(e).sort((a, s) => Oe(a.ts).localeCompare(Oe(s.ts)));
  for (const a of o) {
    const s = new Date(Oe(a.ts)).getTime(), i = Oe(a.reader_item_id) || Oe(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Oe(a.new_text));
  }
  return n;
}
const Dp = {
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
function Fp(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Dp[Oe(n.kind)] || Oe(n.kind) || "问题", o = Oe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Bp = /* @__PURE__ */ new Set(["text", "formula"]);
function ha(e) {
  return Bp.has(e);
}
function nl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || ha(qe(n));
}
function zp(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !ha(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Hp = 300, Up = 72;
function jp(e, t) {
  if (e.width >= Hp && e.height >= Up)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const qp = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Wp(e, t, n) {
  return e.flatMap((r) => {
    if (!qp.has(qe(r.region))) return [];
    const o = tt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function As(e, t, n) {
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
async function Kp(e) {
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
const Vp = "reader-text-hover-copy", Xp = "reader-text-hover-edit", Yp = "reader-text-hover-zoom", Jp = "reader-text-hover-id";
function Gp(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const rl = "reader-text-hover-tools";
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
const Zp = 26, Qp = 220;
function eg(e, t = Qp) {
  return e.height < Zp * 2 || e.width < t;
}
function tg({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? kr : e === "failed" ? ht : Go, { ...Pe, "aria-hidden": !0 });
}
function ng({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = _("idle"), [u, d] = _("idle"), [f] = _(() => Gp()), m = R([]), w = (e == null ? void 0 : e.itemId) || "";
  if (F(() => {
    l("idle"), d("idle");
    const S = m.current;
    return () => {
      S.forEach((E) => window.clearTimeout(E)), m.current = [];
    };
  }, [w]), !e) return null;
  const v = vd(e.highlight.region, t), p = qe(e.highlight.region), k = (S, E) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const I = await Kp(S);
    E(I ? "copied" : "failed"), m.current.push(window.setTimeout(() => E("idle"), 1200));
  }, g = p === "formula" ? "复制 LaTeX" : "复制", y = a || e.rect, b = s || (eg(y) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: y,
      children: /* @__PURE__ */ C(
        "div",
        {
          className: rl,
          "data-placement": b,
          style: b === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              er,
              {
                className: Jp,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && ha(p) ? /* @__PURE__ */ h(
              er,
              {
                className: Xp,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(hc, { ...Pe, "aria-hidden": !0 })
              }
            ) : null,
            v ? /* @__PURE__ */ h(
              er,
              {
                className: Vp,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : g,
                onClick: k(v, l),
                children: /* @__PURE__ */ h(tg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              er,
              {
                className: Yp,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(xd, { ...Pe, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function rg(e, t) {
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
function og(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = tt(
      rg(e, a),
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
const ag = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', sg = 256, wn = /* @__PURE__ */ new Map();
function ig(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function ol(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Tc(t, { bareLatex: !0 }), o = ig(n), a = of(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = wn.get(t);
  if (!s && (s = Ec(o, r), wn.set(t, s), wn.size > sg)) {
    const i = wn.keys().next().value;
    i !== void 0 && wn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Yr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function vt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function cg(e, t) {
  const n = e.typography, r = vt(t) || 1, o = vt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Yr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = vt(n == null ? void 0 : n.fit_min_font_size_pt), u = vt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, w = vt(n == null ? void 0 : n.leading_em), v = [
    vt(n == null ? void 0 : n.padding_top_pt) || 0,
    vt(n == null ? void 0 : n.padding_right_pt) || 0,
    vt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    vt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || ag,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: w ? 1 + w : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Yr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Yr(e.kind) ? "center" : "justify",
    padding: v,
    exact: !!o
  };
}
function lg(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: w } = e(d), v = m <= t + 0.5 && w <= n + 0.5;
    return s.set(d, v), v;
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
const ug = 512, vn = /* @__PURE__ */ new Map();
let Po = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Po += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Po += 1;
}));
function dg(e, t, n, r) {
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
function ma({ item: e, pageScale: t }) {
  const n = R(null), r = q(
    () => ol(e.translatedText),
    [e.translatedText]
  ), [o, a] = _(r.fallbackHtml), s = q(
    () => cg(e, t),
    [e, t]
  );
  F(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ce(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, w, v] = s.padding, p = Math.max(1, e.rect.width - v - m), k = Math.max(1, e.rect.height - f - w), g = dg(o, p, k, s);
    let y = vn.get(g);
    if (y === void 0 && (y = lg(
      (b) => (d.style.fontSize = `${b}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), vn.set(g, y), vn.size > ug)) {
      const b = vn.keys().next().value;
      b !== void 0 && vn.delete(b);
    }
    d.style.fontSize = `${y.toFixed(2)}px`;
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
function fg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = q(
    () => og(e, t, n, r),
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
        ma,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const hg = dn(fg);
function mg({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ C("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        ma,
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
const pg = dn(mg), al = 24, Rt = al * 2 + 4, kt = 24, gg = 4, yg = 6, zt = (e) => e.left + e.width, Lt = (e) => e.top + e.height;
function xn(e, t) {
  const n = Math.min(zt(e), zt(t)) - Math.max(e.left, t.left), r = Math.min(Lt(e), Lt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ns = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= zt(t) && r >= t.top && r <= Lt(t);
}, bg = (e) => e.height > 40 && e.height > e.width * 2.5;
function wg(e, t, n) {
  if (!t.length || e.height < kt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Lt)), o = zt(e) - 4 - n;
  for (const a of [r, Lt(e) - 2]) {
    const s = Math.max(e.top, a - kt), i = { left: o, top: s, width: n, height: kt };
    if (!t.some((c) => xn(i, c) > 0)) return s - e.top;
  }
  return null;
}
function vg(e, t) {
  const n = [], r = (a) => {
    const s = al + gg, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: zt(e), top: i, width: s, height: Rt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: Rt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - kt - 3, width: Rt, height: kt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Lt(e), width: Rt, height: kt + 3 } }), r(!0);
  const o = wg(e, t, Rt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: zt(e) - 4 - Rt, top: e.top + o, width: Rt, height: kt } }), n;
}
function kg(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((g) => g.width > 0 && g.height > 0 && !bg(g)), i = s.filter((g) => Ns(g, t)), c = s.filter((g) => !Ns(g, t)), l = n.filter((g) => g !== t && xn(g, t) < t.width * t.height * 0.5), u = vg(t, i).filter(({ box: g, overhang: y }) => {
    const b = y ? yg : 0;
    return g.left >= -b && zt(g) <= r + b && g.top >= 0 && Lt(g) <= o;
  }), d = ({ placement: g, tailTop: y }) => y === void 0 ? { placement: g } : { placement: g, tailTop: y }, f = ({ box: g }) => !c.some((y) => xn(g, y) > 0), m = u.filter((g) => g.placement !== "tail"), w = m.find((g) => f(g) && !l.some((y) => xn(g.box, y) > 0));
  if (w) return d(w);
  const v = m.find(f) || u.find((g) => g.placement === "tail" && f(g));
  if (v) return d(v);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const g of u) {
    const y = c.reduce((b, S) => b + xn(g.box, S), 0);
    y < k && (p = g, k = y);
  }
  return p ? d(p) : { placement: "outside" };
}
function Sg(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - kt - 3 : Lt(r);
  return t >= r.left - 4 && t <= r.left + Rt + 4 && n >= a && n <= a + kt + 3;
}
const Jr = (e) => e.left + e.width, Gr = (e) => e.top + e.height;
function Tg(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Jr(e) || d < e.top || d > Gr(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, Jr(l)), i = Math.max(i, Gr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Jr(e) + r, s + n) - c.left, c.height = Math.min(Gr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Eg(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function xg(e, t, n, r) {
  const [o, a] = _(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Eg(s) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? Tg(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...kg({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Cr(e) {
  return e.isComposing || e.keyCode === 229;
}
function Mg({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = _(null), [i, c] = _(!1), [l, u] = _([]), [d, f] = _(""), [m, w] = _(""), [v, p] = _(!1), [k, g] = _(null), [y, b] = _([]), S = r.drafts, E = r.generation, T = L(async (x, M) => {
    if (e)
      try {
        u(Lp(await e.fetchRevisions(x, M)));
      } catch {
        u([]);
      }
  }, [e]);
  F(() => {
    if (s(null), u([]), g(null), b([]), w(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((M) => {
      if (x) return;
      const D = M == null ? void 0 : M.item;
      if (!D) throw new Error("找不到这一段的译文。");
      const N = `${(M == null ? void 0 : M.item_id) || n}`, { source: $, translated: B } = Np(D);
      s({ readerItemId: n, itemId: N, source: $, current: B }), f(S.get(n) ?? B);
    }).catch((M) => {
      x || g({ tone: "error", message: (M == null ? void 0 : M.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const I = L((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), A = L(async (x, M) => {
    if (!e || !a || v) return !1;
    const D = x ?? d;
    if (!D.trim()) return !1;
    p(!0), g(null), b([]);
    try {
      const N = await e.revise(t, a.itemId, {
        translated_text: D,
        source: "user",
        reason: (M ?? m).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), $ = Number(N == null ? void 0 : N.generation);
      return Number.isFinite($) && (E.current = $), S.delete(a.readerItemId), s({ ...a, current: D }), f(D), w(""), (N == null ? void 0 : N.changed) === !1 ? g({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, D), g({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, a.readerItemId), !0;
    } catch (N) {
      const $ = N;
      return ($ == null ? void 0 : $.reason) === "generation_mismatch" && (E.current = null), g({ tone: "error", message: ($ == null ? void 0 : $.message) || "保存失败，请稍后再试。" }), b(Fp($ == null ? void 0 : $.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, v, d, m, t, o, T, S, E]), P = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: I,
    reason: m,
    setReason: w,
    saving: v,
    status: k,
    issues: y,
    save: A,
    discardDraft: P
  };
}
const sl = "reader-inline-edit";
function Rg({ text: e }) {
  const [t, n] = _("");
  return F(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = ol(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ C("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Pg({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var P;
  const s = e.itemId, i = Mg({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = _(!1), [u, d] = _(!1), f = R(null), m = jp(e.rect, t), w = q(() => zp(o), [o]), v = w.indexOf(s), { loaded: p } = i, k = i.saving || i.loading, g = n.blockedReason, y = !p || i.draft === p.current, { close: b, select: S } = n, E = L((x) => {
    const M = w[v + x];
    M && (S(M), a == null || a(M));
  }, [w, v, S, a]), T = L(() => {
    i.discardDraft(), b();
  }, [i, b]), I = L(async (x, M) => {
    await i.save(x, M) && b();
  }, [i, b]);
  F(() => {
    const x = (M) => {
      !M.altKey || M.key !== "ArrowUp" && M.key !== "ArrowDown" || (M.preventDefault(), E(M.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [E]), Ce(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const M = m.mode === "inline" ? m.minHeight : 0;
    x.style.height = `${Math.max(M, x.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const A = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ C(Ee, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ C(
      "div",
      {
        className: `${sl} is-${m.mode}`,
        style: A,
        role: "group",
        "aria-label": `改第 ${((P = n.target) == null ? void 0 : P.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            J,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((x) => !x),
              children: p.source
            }
          ) : null,
          g ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: g }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            qn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: k || !!g,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), y || I()) : x.key === "Escape" && (x.preventDefault(), T());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Rg, { text: i.draft }) : null,
          /* @__PURE__ */ C("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: v <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(Md, { ...Pe, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: v < 0 || v >= w.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(Rd, { ...Pe, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Ir,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!g || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  Cr(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), y || I()) : x.key === "Escape" && (x.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ C(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ h(Pd, { ...Pe, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(J, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: k || !!g || y || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  I();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ h("li", { children: x }, x)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, M) => {
            const D = x.text === p.current, N = [Cp(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ C("li", { "data-block-edit-history": x.label, "data-current": D ? "true" : void 0, children: [
              /* @__PURE__ */ C("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ C("span", { children: [
                  N,
                  D ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                D ? null : /* @__PURE__ */ h(
                  J,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: k || !!g,
                    onClick: () => {
                      I(x.text, `回到「${N.replace(" · ", " ")}」那一版`);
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
const _s = 6e3;
function il(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function cl(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > _s && (s *= _s / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Xn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = R(null), [i, c] = _({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return F(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), w = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), v = cl(n, m, r, w), p = s.current, k = p == null ? void 0 : p.getContext("2d");
        if (!p || !k) return;
        p.width = v.canvasWidth, p.height = v.canvasHeight, c({ status: "loading", cssHeight: v.cssHeight });
        const g = f.getViewport({ scale: v.scale, offsetX: v.offsetX, offsetY: v.offsetY }), y = f.render({ canvasContext: k, viewport: g });
        d = y, await y.promise, u || c({ status: "ready", cssHeight: v.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((m) => ({ status: "error", cssHeight: m.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ C(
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
const Ig = 1600, $r = { left: 0, top: 0, width: 1, height: 1 };
function ll(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Ag(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function Ng(e, t, n = $r, r = Ig) {
  const o = await e.getPage(t), a = cl(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, ll(s);
}
async function _g(e, t = $r) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), ll(s);
}
function Lg(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function ul(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const kn = /* @__PURE__ */ new Map(), Cg = 512;
function Ls(e) {
  let t = kn.get(e);
  if (!t && (t = af(e, !1).then(ul), kn.set(e, t), kn.size > Cg)) {
    const n = kn.keys().next().value;
    n !== void 0 && kn.delete(n);
  }
  return t;
}
function $g(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Cs = "rgb(40, 110, 215)", Og = 70, Dg = 1400, Fg = 520, Bg = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function zg(e) {
  if (Bg() || typeof e.animate != "function") return;
  const t = $g(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Cs }, { color: Cs, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Hg(e, t, n) {
  return !t || !n ? Ls(e) : n(t).then((r) => ul(r) ?? Ls(e));
}
function Ug({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = q(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((g) => g.blocks)];
    for (const g of k) for (const y of g.lines) for (const b of y.items) "tex" in b && p.set(b.tex, b.svg);
    return [...p];
  }, [e]), [d, f] = _(() => /* @__PURE__ */ new Map());
  F(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, g]) => [k, await Hg(k, g, s)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, w = R(null);
  F(() => {
    const p = w.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const b of k) b.removeAttribute("data-risen");
    const g = /* @__PURE__ */ new Set(), y = new IntersectionObserver((b) => {
      for (const S of b) {
        if (!S.isIntersecting) continue;
        const E = S.target;
        E.setAttribute("data-risen", "run"), y.unobserve(E);
        const T = E.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          g.delete(I), E.setAttribute("data-risen", "done");
        }, Math.min(T * Og, Dg) + Fg + 100);
        g.add(I);
      }
    }, { threshold: 0.2 });
    for (const b of k) y.observe(b);
    return () => {
      y.disconnect();
      for (const b of g) clearTimeout(b);
    };
  }, [a, e]);
  const v = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || zg(p.currentTarget);
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      ref: w,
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
          ...p.rules.map((k, g) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: gn(k.fill) }, `${p.id}:rule:${g}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const g = gn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: g,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: g },
              children: p.lines.map((y, b) => /* @__PURE__ */ C("g", { className: "reader-layout-line", style: { "--l": b }, children: [
                c ? jg(y, c).map(([S, E], T) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: y.baseline - p.fontSize * 0.9,
                    width: E - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                y.items.map((S, E) => {
                  const T = `${b}:${E}`;
                  if ("tex" in S) {
                    const I = d.get(S.tex);
                    if (!I) return null;
                    const A = Yf(S, y.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: A.y,
                        width: A.width,
                        height: A.height,
                        viewBox: I.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": y.baseline,
                        onClick: v,
                        dangerouslySetInnerHTML: { __html: I.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: S.x,
                      y: y.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    T
                  );
                }),
                l ? qg(y, l).map(({ mark: S, x0: E, x1: T }, I) => /* @__PURE__ */ C(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: E, y: y.baseline - p.fontSize * 0.9, width: T - E, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: E, x2: T, y1: y.baseline + p.fontSize * 0.18, y2: y.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
                )) : null
              ] }, b))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function jg(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = pa(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(dl(e, s, s + n.length));
  return a;
}
function pa(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function dl(e, t, n) {
  const { starts: r } = pa(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function qg(e, t) {
  if (!e.items.length) return [];
  const { text: n } = pa(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = dl(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function ga({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var y;
  const [d, f] = _(null), m = e.pages.has(t);
  F(() => {
    if (!m) return;
    let b = !0;
    return e.loadPage(t).then((S) => {
      b && f({ source: e, page: t, data: S });
    }), () => {
      b = !1;
    };
  }, [e, t, m]);
  const w = q(() => new Map(e.fonts.flatMap((b) => b.key ? [[b.key, b.family]] : [])), [e]), v = q(() => (b) => e.loadMath(b), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const g = ((y = e.background) == null ? void 0 : y.pageFor(t)) ?? null;
  return /* @__PURE__ */ C(Ee, { children: [
    i && g ? /* @__PURE__ */ h(Xn, { pdf: i, page: g, region: $r, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Ug,
      {
        page: k,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: v,
        fontByKey: w,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const fl = qt(null), hl = qt(null);
function Wg({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(fl.Provider, { value: e, children: /* @__PURE__ */ h(hl.Provider, { value: t, children: n }) });
}
function Ve() {
  return Tt(fl);
}
function Yn() {
  return Tt(hl);
}
const ml = 1.414;
function Kg({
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
  onHoverRegion: w,
  liveTranslationLayout: v,
  liveTranslationPage: p,
  showLiveTranslation: k = r === "source",
  liveTranslationMissing: g = !1
}) {
  var ie, se;
  const y = Ve(), b = y == null ? void 0 : y.revisedBlocks, S = y == null ? void 0 : y.blockEdit, E = S == null ? void 0 : S.pendingEdits, T = y == null ? void 0 : y.editBlock, I = (y == null ? void 0 : y.findTerm) || "", A = r === "translated" ? "translated" : y != null && y.compareVersion ? "compare" : "source", P = r === "translated" ? (y == null ? void 0 : y.translatedLayout) ?? null : null, x = !!(P != null && P.source.pages.has(e)), M = y == null ? void 0 : y.textMarks, D = q(
    () => M ? ({ str: W }) => Pp(W, M(W), I) : I ? ({ str: W }) => En(W, I) : void 0,
    [I, M]
  ), N = R(c ?? ml), [$, B] = _(N.current);
  F(() => {
    c != null && Math.abs(c - N.current) >= 1e-3 && (N.current = c, B(c));
  }, [c]);
  const X = R(u);
  X.current = u;
  const Y = R(null), oe = R((W) => {
    var ee;
    Y.current = W, (ee = X.current) == null || ee.call(X, W);
  }).current, Z = R(null), ae = R(`${t}@${n}`);
  Ce(() => {
    const W = `${t}@${n}`;
    ae.current !== W && (ae.current = W, o && Xg(Y.current, Z.current));
  }, [o, n, t]), F(() => {
    o || Zr(Z.current);
  }, [o]), F(() => () => Zr(Z.current), []);
  const G = Math.max(120, Math.floor(t * $)), me = Math.max(G, Math.ceil(s || 0)), we = tt(d, t, G), le = q(
    () => Wp(f, t, G),
    [G, f, t]
  ), [re, te] = _(null), ue = typeof w == "function", ge = ue ? m ?? null : re, xe = (W) => {
    ue ? W !== (m ?? null) && (w == null || w(W)) : te((ee) => ee === W ? ee : W);
  }, j = q(
    () => le.find((W) => W.itemId === ge) || null,
    [ge, le]
  ), H = r === "translated" && ((ie = S == null ? void 0 : S.target) == null ? void 0 : ie.itemId) || "", O = q(
    () => H && le.find((W) => W.itemId === H) || null,
    [H, le]
  ), V = xg(Y, o ? j : null, le, t), ce = (W) => {
    var ke, Ie, Me, De;
    if (W.pointerType === "touch") return;
    if (y != null && y.pointerTaken) {
      xe(null);
      return;
    }
    if (W.buttons !== 0) {
      xe(null);
      return;
    }
    if ((Ie = (ke = W.target) == null ? void 0 : ke.closest) != null && Ie.call(ke, `.${rl}`) || (De = (Me = W.target) == null ? void 0 : Me.closest) != null && De.call(Me, `.${sl}`)) return;
    const ee = W.currentTarget.getBoundingClientRect(), de = W.clientX - ee.left, he = W.clientY - ee.top;
    if (Sg(V, de, he)) return;
    const fe = As(le, de, he);
    xe((fe == null ? void 0 : fe.itemId) || null);
  }, pe = (W) => {
    if (W.pointerType === "mouse") return;
    const ee = W.currentTarget.getBoundingClientRect(), de = As(
      le,
      W.clientX - ee.left,
      W.clientY - ee.top
    );
    xe((de == null ? void 0 : de.itemId) || null);
  }, Q = (W) => {
    !Number.isFinite(W) || W <= 0 || Math.abs(N.current - W) < 1e-3 || (N.current = W, B(W), l == null || l(e, W));
  };
  return /* @__PURE__ */ C(
    "div",
    {
      ref: oe,
      [_e]: e,
      [Le]: r,
      [Nr]: G,
      className: ca,
      onPointerMoveCapture: ce,
      onPointerDown: pe,
      onDoubleClick: (W) => {
        const ee = y == null ? void 0 : y.zoomBlock;
        !ee || y != null && y.pointerTaken || !j || qe(j.highlight.region) === "figure" && (W.preventDefault(), ee(j.itemId));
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
          ld,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !x,
            customTextRenderer: D,
            renderAnnotationLayer: !1,
            className: Fc,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Tr,
                style: { width: t, height: G }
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
              Zr(Z.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Tr,
            style: { width: t, height: G },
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
          hg,
          {
            layoutPage: v,
            pageState: p,
            width: t,
            height: G
          }
        ) : null,
        o && k && g ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(pg, { targets: le, edits: E, width: t, excludeId: O == null ? void 0 : O.itemId }) : null,
        o && O && S ? /* @__PURE__ */ h(
          Pg,
          {
            target: O,
            page: { width: t, height: G },
            edit: S,
            showSource: !!(y != null && y.editShowsSource),
            regions: y == null ? void 0 : y.regions,
            jumpToBlock: y == null ? void 0 : y.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (b != null && b.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: le.filter((W) => b.has(W.itemId)).map((W) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": W.itemId,
            style: { left: W.rect.left, top: W.rect.top, height: W.rect.height }
          },
          W.itemId
        )) }) : null,
        o && P && x ? /* @__PURE__ */ h(
          ga,
          {
            source: P.source,
            page: e,
            width: t,
            height: G,
            fontFamily: P.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: M,
            coverWhileLoading: !0
          }
        ) : null,
        (se = y == null ? void 0 : y.pageLayers) == null ? void 0 : se.map((W) => /* @__PURE__ */ h(Rr, { children: W.render({ page: e, width: t, height: G, pane: A, active: o }) }, W.id)),
        /* @__PURE__ */ h(
          ng,
          {
            target: o && !(y != null && y.pointerTaken) && (j == null ? void 0 : j.itemId) !== (O == null ? void 0 : O.itemId) ? j : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: j && (b == null ? void 0 : b.get(j.itemId)) || 0,
            onEdit: T,
            onZoom: y == null ? void 0 : y.zoomBlock,
            frameRect: V == null ? void 0 : V.rect,
            placement: V == null ? void 0 : V.placement,
            tailTop: V == null ? void 0 : V.tailTop
          }
        )
      ]
    }
  );
}
const Vg = dn(Kg);
function Xg(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Zr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Qr = 5, Yg = "120% 0px", Jg = 120, Gg = "25% 0px";
let $s = 1;
const Os = /* @__PURE__ */ new WeakMap();
function Zg(e) {
  if (!e) return 0;
  const t = Os.get(e);
  if (t) return t;
  const n = $s;
  return $s += 1, Os.set(e, n), n;
}
function Qg() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const ey = id(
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
    onDocument: w,
    onMissingPart: v,
    onLoadError: p,
    onNumPagesChange: k,
    activeRegion: g = null,
    regions: y = [],
    readerMetadata: b = null,
    hoveredRegionId: S = null,
    onHoverRegion: E,
    liveTranslation: T,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: A = "",
    paneAction: P
  }, x) {
    Ic();
    const { file: M, loading: D, error: N } = Af(n, r), $ = `${n}\0${Zg(M)}`, B = R($);
    B.current = $;
    const [X, Y] = _(null), oe = q(() => {
      const z = Ef(M);
      if (!z) return null;
      if ("ranged" in z) {
        const U = Pc(z.ranged, {
          onFailure: () => Y({ identity: $, retry: U.retry })
        });
        return { range: U };
      }
      return z;
    }, [M, n]), Z = (X == null ? void 0 : X.identity) === $ ? X : null, [ae, G] = _(0), me = ae > 0;
    F(() => {
      if (!(!Z || !v))
        return v(t, { opened: me, retry: () => {
          Y(null), Z.retry();
        } }), () => v(t, null);
    }, [Z, v, me, t]);
    const [we, le] = _(""), [re, te] = _(null), [ue, ge] = _(480), xe = R(null), j = R(0), H = q(() => Qg(), []), O = q(() => ({
      cMapUrl: cn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: cn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Rc,
      disableAutoFetch: !0
    }), []);
    Jo(x, () => re, [re]), F(() => {
      const z = (be) => {
        j.current = be, ge(be);
      }, U = (be) => {
        const Ae = Ih(be, j.current);
        if (Ae !== "ignore") {
          if (xe.current && clearTimeout(xe.current), Ae === "immediate") {
            z(be);
            return;
          }
          xe.current = setTimeout(() => z(be), jc);
        }
      }, ne = !!(c && c >= 80);
      U(ne ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Re = !ne && i && typeof ResizeObserver < "u" ? new ResizeObserver((be) => {
        var Ae, Be;
        U(((Be = (Ae = be[0]) == null ? void 0 : Ae.contentRect) == null ? void 0 : Be.width) ?? i.clientWidth);
      }) : null;
      return Re && i && Re.observe(i), () => {
        Re == null || Re.disconnect(), xe.current && clearTimeout(xe.current);
      };
    }, [c, i, a]);
    const V = q(
      () => Mh(ue, o),
      [ue, o]
    ), [ce, pe] = _(() => /* @__PURE__ */ new Map()), [Q, ie] = _(() => /* @__PURE__ */ new Set()), [se, W] = _(() => /* @__PURE__ */ new Set()), ee = R(/* @__PURE__ */ new Map()), de = R(null), he = R(null), [fe, ke] = _(() => /* @__PURE__ */ new Set()), Ie = R(/* @__PURE__ */ new Map()), Me = L((z, U) => {
      pe((ne) => {
        if (ne.get(z) === U) return ne;
        const ye = new Map(ne);
        return ye.set(z, U), ye;
      });
    }, []), De = L((z, U) => {
      const ne = ee.current, ye = ne.get(z), Re = [de.current, he.current];
      if (ye)
        for (const be of Re)
          try {
            be == null || be.unobserve(ye);
          } catch {
          }
      if (U) {
        ne.set(z, U);
        for (const be of Re)
          try {
            be == null || be.observe(U);
          } catch {
          }
      } else
        ne.delete(z);
    }, []), Te = R(/* @__PURE__ */ new Map()), We = L((z) => {
      const U = Te.current;
      let ne = U.get(z);
      return ne || (ne = (ye) => De(z, ye), U.set(z, ne)), ne;
    }, [De]);
    F(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Ie.current, U = new IntersectionObserver(
        (ne) => {
          const { entering: ye, leaving: Re } = pp(ne, (be) => ee.current.get(be));
          if ((ye.length || Re.length) && ie((be) => {
            let Ae = null;
            for (const Be of ye)
              be.has(Be) || (Ae = Ae || new Set(be), Ae.add(Be));
            for (const Be of Re)
              be.has(Be) && (Ae = Ae || new Set(be), Ae.delete(Be));
            return Ae || be;
          }), ye.length) {
            for (const be of ye) {
              const Ae = z.get(be);
              Ae && (clearTimeout(Ae), z.delete(be));
            }
            W((be) => {
              let Ae = null;
              for (const Be of ye)
                be.has(Be) || (Ae = Ae || new Set(be), Ae.add(Be));
              return Ae || be;
            });
          }
          for (const be of Re)
            z.has(be) || z.set(be, setTimeout(() => {
              z.delete(be), W((Ae) => {
                if (!Ae.has(be)) return Ae;
                const Be = new Set(Ae);
                return Be.delete(be), Be;
              });
            }, Jg));
        },
        { root: i, rootMargin: Yg, threshold: 0 }
      );
      de.current = U;
      for (const ne of ee.current.values())
        try {
          U.observe(ne);
        } catch {
        }
      return () => {
        U.disconnect(), de.current === U && (de.current = null);
        for (const ne of z.values()) clearTimeout(ne);
        z.clear();
      };
    }, [i]), F(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (U) => {
          ke((ne) => {
            let ye = null;
            for (const Re of U) {
              const be = Lr(Re.target);
              !Number.isFinite(be) || Re.isIntersecting === ne.has(be) || (ye = ye || new Set(ne), Re.isIntersecting ? ye.add(be) : ye.delete(be));
            }
            return ye || ne;
          });
        },
        { root: i, rootMargin: Gg, threshold: 0 }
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
    const nt = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      G(0), le(""), ie(/* @__PURE__ */ new Set()), W(/* @__PURE__ */ new Set()), pe(/* @__PURE__ */ new Map()), ee.current.clear();
      const z = Ie.current;
      for (const U of z.values()) clearTimeout(U);
      z.clear(), k == null || k(0, t);
    }, [$, k, t]);
    const gt = L(
      (z) => {
        if (B.current !== $) return;
        const U = z.numPages;
        G(U), le(""), k == null || k(U, t), f == null || f({ numPages: U, pane: t }), w && typeof z.getPage == "function" && w(z, t), m && typeof z.getOutline == "function" && hp(z).then((ne) => {
          B.current === $ && m(ne, t);
        }, () => {
        });
      },
      [$, f, m, w, k, t]
    ), it = L(
      (z) => {
        if (B.current !== $) return;
        const U = (z == null ? void 0 : z.message) || "PDF 解析失败";
        le(U), G(0), k == null || k(0, t), p == null || p(z, t);
      },
      [$, p, k, t]
    ), Xe = q(
      () => ae > 0 ? Array.from({ length: ae }, (z, U) => U + 1) : [],
      [ae]
    );
    F(() => {
      typeof IntersectionObserver < "u" || W(new Set(Xe));
    }, [Xe]);
    const rt = q(
      () => Qe(g, b, t),
      [g, b, t]
    ), Ye = q(() => {
      const z = /* @__PURE__ */ new Map();
      for (const U of y) {
        const ne = Qe(U, b, t);
        if (!ne) continue;
        const ye = z.get(ne.box.page) || [];
        ye.push(ne), z.set(ne.box.page, ye);
      }
      return z;
    }, [t, b, y]), ot = q(() => {
      const z = /* @__PURE__ */ new Set();
      if (!S) return z;
      for (const [U, ne] of Ye)
        ne.some((ye) => ye.itemId === S) && z.add(U);
      return z;
    }, [S, Ye]), ze = q(() => {
      if (ae === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Xe);
      if (Q.size === 0) {
        const ye = Math.min(ae, Qr * 2 + 1);
        return new Set(Array.from({ length: ye }, (Re, be) => be + 1));
      }
      const U = /* @__PURE__ */ new Set(), ne = l === "off" ? Qr : Qr * 2;
      for (const ye of Q)
        for (let Re = -ne; Re <= ne; Re++) {
          const be = ye + Re;
          be >= 1 && be <= ae && U.add(be);
        }
      return U;
    }, [ae, Xe, i, a, Q, l]), yt = !n || !!N || !!we, K = n && (N || we) || s;
    return /* @__PURE__ */ C(
      "section",
      {
        ref: te,
        className: `reader-panel ${mt}${a ? "" : " is-hidden"}`,
        [Le]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          P ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: P }) : null,
          A ? /* @__PURE__ */ C("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: A })
          ] }) : null,
          yt && !D ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: K }) : null,
          D ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          oe && !N ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${V}px` },
              children: /* @__PURE__ */ h(
                ud,
                {
                  file: oe,
                  loading: null,
                  error: null,
                  options: O,
                  onLoadSuccess: gt,
                  onLoadError: it,
                  className: "reader-react-pdf-document",
                  children: Xe.map((z) => {
                    if (ze.has(z))
                      return /* @__PURE__ */ h(
                        Vg,
                        {
                          pane: t,
                          pageNumber: z,
                          width: V,
                          devicePixelRatio: H,
                          active: se.has(z),
                          textLayer: !nt || fe.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: ce.get(z),
                          onAspectChange: Me,
                          sentinelRef: We(z),
                          regionHighlight: (rt == null ? void 0 : rt.box.page) === z ? rt : null,
                          regionTargets: Ye.get(z),
                          hoveredRegionId: S && ot.has(z) ? S : null,
                          onHoverRegion: E,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: Fm(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const ne = ce.get(z) ?? ml, ye = Math.max(120, Math.floor(V * ne)), Re = Math.max(ye, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: We(z),
                        [_e]: z,
                        [Le]: t,
                        [Nr]: ye,
                        className: `${ca} is-placeholder`,
                        style: {
                          width: V,
                          height: Re,
                          minHeight: Re
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Tr,
                            style: { width: V, height: ye },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${z}`
                    );
                  })
                },
                $
              )
            }
          ) : null
        ]
      }
    );
  }
), Ds = dn(ey), ty = 2e3, ny = 6, ry = 500, Fs = "reader-react-resizing";
function oy(e, t) {
  const n = R(null), r = R(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const b = ay(e), S = rn(e, b);
      if (!S) return;
      s = { pane: b, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, w = 0, v = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((b) => {
      let S = !1;
      for (const E of b) {
        const T = Math.round(E.contentRect.height);
        p.has(E.target) && p.get(E.target) !== T && (S = !0), p.set(E.target, T);
      }
      S && Bt(e, c, "auto", i);
    }), g = () => {
      var b;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(Fs);
      for (const S of Bs) e.removeEventListener(S, g);
      ((b = r.current) == null ? void 0 : b.stop) === g && (r.current = null);
    }, y = () => {
      Bt(e, c, "auto", i);
      const b = e.scrollHeight;
      w = b === m ? w + 1 : 0, m = b;
      const S = performance.now() - v;
      w >= ny && (b !== f || S > ry) || S > ty ? g() : u = requestAnimationFrame(y);
    };
    for (const b of Bs) e.addEventListener(b, g, { passive: !0 });
    for (const b of Array.from(e.children)) k == null || k.observe(b);
    e.classList.add(Fs), r.current = { ...s, stop: g }, d = setTimeout(() => {
      d = null, v = performance.now(), f = e.scrollHeight, m = f, w = 0, u = requestAnimationFrame(y);
    }, jc);
  }, [e, t]), F(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function ay(e) {
  for (const t of Array.from(e.querySelectorAll(`[${_e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Le) || null;
  }
  return null;
}
const Bs = ["wheel", "touchstart", "keydown", "pointerdown"], sy = 3;
function pl(e, t) {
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
      if (Math.hypot(l, u) < sy) return;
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
function iy(e) {
  F(() => {
    if (e)
      return pl(e, (t) => {
        var a;
        const n = ((a = t.closest) == null ? void 0 : a.call(t, `.${mt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (s, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - s);
          }
        };
      });
  }, [e]);
}
function cy(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function ly(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(mt)) && ((n = e.hasAttribute) != null && n.call(e, Le)));
}
function uy(e, t) {
  F(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!ly(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${mt}[${Le}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = cy(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function dy(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function fy(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const zs = 12;
function ya(e) {
  return Array.from(e.querySelectorAll(`.${mt}[${Le}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function hy(e) {
  const t = e.getBoundingClientRect();
  return ya(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Le) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function my(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function py(e, t) {
  return e ? ya(e).find((n) => n.getAttribute(Le) === t) ?? null : null;
}
function gy({ shellEl: e }) {
  const [t, n] = _([]), r = R(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = hy(e);
      n((i) => my(i, s) ? i : s);
    }));
  }, [e]);
  F(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of ya(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(yy, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function yy({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - zs * 2), r = dy(e, n), o = R(null);
  if (!r) return null;
  const a = (f) => {
    const m = py(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, w;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (w = (m = f.currentTarget).setPointerCapture) == null || w.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + fy(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, w, v;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (v = (w = f.currentTarget).releasePointerCapture) == null || v.call(w, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), w = f.clientX - m.left, v = e.width * 0.8;
    a(e.scrollLeft + (w < r.offset ? -v : v));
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
      style: { left: e.left + zs, width: n },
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
function gl(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function by(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function wy({ compare: e, onDone: t }) {
  return /* @__PURE__ */ C("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ C(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: gl(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(kr, { ...Pe, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(Id, { ...Pe, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ C("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ C(
        J,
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
      /* @__PURE__ */ C(
        J,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(ht, { ...Pe, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Hs({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = by(t), a = [e === "compare" ? "对比" : "正在读", r, gl(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ C("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function vy({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = _({ source: null, translated: null });
  return Ce(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Le}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Le}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ C("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Hs, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Hs, { role: "reading", ...n }) }) : null
  ] });
}
const ky = () => () => {
}, Us = () => null;
function Sy({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Ty(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Ey(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function xy(e) {
  const t = Ve(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, w = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Vn, v = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, y = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, b = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, E = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, I = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", A = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, P = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), M = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), D = t == null ? void 0 : t.onPdfOutline, N = t == null ? void 0 : t.onPdfDocument, $ = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), B = e.regions ?? (t == null ? void 0 : t.regions) ?? [], X = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), Y = (t == null ? void 0 : t.regionHover) ?? null, [oe, Z] = _(null), ae = Wt(
    Y ? Y.subscribe : ky,
    Y ? () => Y.get().itemId : Us,
    Y ? () => Y.get().itemId : Us
  ), G = Y ? ae : oe, me = L((j) => {
    Y ? Y.set(j, "pdf") : Z(j);
  }, [Y]), we = Sy({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), re = Number.isFinite(p) && p > 0 ? Ty(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !we.compareMode && v === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  oy(m, re), uy(m, we.compareMode), iy(m);
  const [te, ue] = _({}), ge = L((j, H) => {
    ue((O) => ({ ...O, [j]: H }));
  }, []), xe = [we.showSource && te.source, we.showTranslated && te.translated].filter((j) => !!j);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C(
      "div",
      {
        ref: f,
        className: Dc,
        "data-reader-region-count": B.length,
        "data-reader-structured-region-count": B.filter(Pr).length,
        "data-reader-metadata-ready": X ? "true" : "false",
        children: [
          /* @__PURE__ */ C(
            "main",
            {
              className: `${ia} reader-mode-${we.mode}`,
              "data-reader-mode": we.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                g ? /* @__PURE__ */ h(
                  Ds,
                  {
                    pane: "source",
                    url: E,
                    preloadedFile: A,
                    userZoom: w,
                    visible: we.showSource,
                    scrollRoot: m,
                    pageWidthOverride: re,
                    spread: v,
                    rowHeights: we.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: b ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: M,
                    onOutline: S ? void 0 : D,
                    onDocument: S ? void 0 : N,
                    onMissingPart: ge,
                    activeRegion: $,
                    regions: (S == null ? void 0 : S.regions) ?? B,
                    readerMetadata: X,
                    hoveredRegionId: G,
                    onHoverRegion: me,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Ey(a) : "",
                    paneAction: d && we.showTranslated ? /* @__PURE__ */ C(Ee, { children: [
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
                y ? /* @__PURE__ */ h(
                  Ds,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: P,
                    userZoom: w,
                    visible: we.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: re,
                    spread: v,
                    rowHeights: we.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: M,
                    onOutline: T ? void 0 : D,
                    onDocument: T ? void 0 : N,
                    onMissingPart: ge,
                    activeRegion: $,
                    regions: B,
                    readerMetadata: X,
                    hoveredRegionId: G,
                    onHoverRegion: me,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(gy, { shellEl: m }),
          S ? /* @__PURE__ */ h(vy, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    xe.length ? /* @__PURE__ */ C("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: xe.every((j) => j.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(J, { variant: "ghost", size: "sm", onClick: () => xe.forEach((j) => j.retry()), children: "重试" })
    ] }) : null
  ] });
}
const My = 72, tr = 1500, Ry = 2e3, Py = 1200;
function Iy(e, t) {
  return e - t < My;
}
function Ay(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Ny(e, t) {
  const [n, r] = _(!0), o = R(null), a = R(!1), s = R(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  F(() => {
    var b;
    const u = (b = e.current) == null ? void 0 : b.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (Iy(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(tr)));
    }, w = () => {
      a.current && (a.current = !1, c(tr));
    }, v = (S) => {
      s.current = S.target instanceof Element && Ay(S.target), s.current && (i(), r(!0));
    }, p = (S) => {
      var I;
      const E = S.relatedTarget;
      if (E instanceof Node && ((I = e.current) != null && I.contains(E))) return;
      const T = s.current;
      s.current = !1, T && !a.current && c(tr);
    }, k = () => {
      a.current || (r(!0), c(tr));
    }, g = () => {
      s.current = !1;
    }, y = e.current;
    return c(Ry), y == null || y.addEventListener("focusin", v), y == null || y.addEventListener("focusout", p), y == null || y.addEventListener("pointerdown", g), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", w), window.addEventListener("resize", f), () => {
      i(), y == null || y.removeEventListener("focusin", v), y == null || y.removeEventListener("focusout", p), y == null || y.removeEventListener("pointerdown", g), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", w), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = R(t);
  return F(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(Py)));
  }, [t, c]), n;
}
const en = [
  { id: "source", label: "原文", Icon: mc },
  { id: "compare", label: "对照", Icon: pc },
  { id: "translated", label: "译文", Icon: gc }
];
function _y(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function yl(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function bl({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = _y(e.state);
    return /* @__PURE__ */ C("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ C(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${n}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(Ad, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ C(
        J,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(Nd, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ C(
    J,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(_d, { ...ve, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Ly(e) {
  const t = Ve(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = R(null), l = Ny(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ C("header", { className: "reader-workspace-bar", ref: c, "data-revealed": l ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ C("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: en.map(({ id: u, label: d, Icon: f }) => {
          const m = n === u, w = yl({
            id: u,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ C(Rr, { children: [
            /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${m ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": m,
                "aria-label": d,
                title: w ? `${d} 需要文档任务` : d,
                disabled: w,
                onClick: () => o(u),
                children: /* @__PURE__ */ h(f, { ...ve, "aria-hidden": !0 })
              }
            ),
            u === "compare" ? e.compareExtra : null
          ] }, u);
        }) }),
        /* @__PURE__ */ h(bl, { liveTranslation: a, completion: s })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function wl({ children: e }) {
  const [t, n] = _(!1), r = R(null), o = () => n(!1);
  return F(() => {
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
  }, [t]), /* @__PURE__ */ C("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(Ld, { ...ve, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function ft({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ C(J, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ C("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(J, { className: r, ...o, children: n });
}
const vl = [];
function Cy() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = vl;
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
function js(e, t) {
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
function $y(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Oy(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Dy(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Fy(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function By(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function zy(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Hy(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Or = qt(null), kl = qt(null);
function Uy({ api: e, store: t, children: n }) {
  const r = q(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Or.Provider, { value: r, children: n });
}
function Ge() {
  const e = Tt(Or);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const jy = () => () => {
}, qs = () => vl;
function qy(e) {
  return Wt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Dr() {
  var t;
  const e = (t = Tt(Or)) == null ? void 0 : t.store;
  return Wt((e == null ? void 0 : e.subscribe) ?? jy, (e == null ? void 0 : e.getSnapshot) ?? qs, (e == null ? void 0 : e.getSnapshot) ?? qs);
}
function pt(e) {
  var a;
  const t = (a = Tt(Or)) == null ? void 0 : a.store, n = Tt(kl);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  F(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), F(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Wy extends cd {
  constructor() {
    super(...arguments);
    ct(this, "state", { failed: !1 });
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
const Ky = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ee, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Wy, { id: n, children: /* @__PURE__ */ h(Vy, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Vy({ id: e, title: t, children: n }) {
  const r = q(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(kl.Provider, { value: r, children: n });
}
let nr = null;
function Xy() {
  return nr || (nr = import("marked").catch((e) => {
    throw nr = null, e;
  })), nr;
}
function Yy(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Jy(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Yy(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Sl(e, t, { inline: n = !1 } = {}) {
  F(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: a } = await Xy(), { text: s, slots: i } = Tc(t, { bareLatex: !0 }), c = String(n ? a.parseInline(s, { async: !1 }) : a.parse(s, { async: !1 })), l = i.length ? await Ec(c, i) : c;
        o && Jy(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const Nt = "draft";
function rr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Tl(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Gy({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = _([]), [a, s] = _(null), [i, c] = _(null), [l, u] = _(""), [d, f] = _({ status: "loading", message: "" }), [m, w] = _(0), v = L(() => w((P) => P + 1), []), p = R(t);
  p.current = t;
  const k = R(r);
  k.current = r, F(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let P = !0;
    return e.list(t).then(
      (x) => {
        P && (o(rr(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!P) return;
        const M = x instanceof Error ? x.message : String(x);
        u(M), f({ status: "failed", message: M });
      }
    ), () => {
      P = !1;
    };
  }, [e, t, n, m]);
  const g = (P) => {
    throw u(P instanceof Error ? P.message : String(P)), P;
  }, y = L(async (P, x, M) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const D = await e.create({ documentId: t, anchor: P, body: x, ...M ? { source: M } : {} }).catch(g);
    return p.current === t && o((N) => rr([...N.filter(($) => $.id !== D.id), D])), D;
  }, [e, t]), b = L(async (P, x) => {
    if (!e) return null;
    u("");
    const M = await e.update(t, P, { body: x }).catch(g);
    return p.current === t && o((D) => rr(D.map((N) => N.id === M.id ? M : N))), M;
  }, [e, t]), S = L(async (P, x) => {
    if (e) {
      if (P === Nt) {
        if (!i) return;
        const M = await y(i, x);
        c(null), s({ id: M.id, editing: !1 });
        return;
      }
      await b(P, x), s({ id: P, editing: !1 });
    }
  }, [e, i, y, b]), E = L(async (P) => {
    if (P === Nt) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, P).catch(g), o((x) => x.filter((M) => M.id !== P)), s((x) => (x == null ? void 0 : x.id) === P ? null : x));
  }, [e, t]), T = L(async (P, x) => {
    const M = k.current.find((N) => N.id === P);
    if (!e || !M) return;
    const D = (N) => o(($) => rr($.map((B) => B.id === P ? { ...B, anchor: N } : B)));
    u(""), D(x);
    try {
      await e.update(t, P, { anchor: x });
    } catch (N) {
      if (p.current !== t) return;
      D(M.anchor), u(`便签没挪成：${N instanceof Error ? N.message : String(N)}`);
    }
  }, [e, t]), I = L((P) => {
    c(P), s({ id: Nt, editing: !0 });
  }, []), A = L(() => {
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
      reload: v,
      create: y,
      save: S,
      updateBody: b,
      move: T,
      remove: E,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: E,
      startDraft: I,
      close: A
    }),
    [e, r, a, i, l, d, v, y, S, b, T, E, I, A]
  );
}
const Zy = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Qy(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Zy, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function ba({ body: e, onCite: t }) {
  const n = R(null);
  return Sl(n, q(() => Qy(e), [e])), /* @__PURE__ */ h(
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
  const s = (e == null ? void 0 : e.id) ?? Nt, [i, c] = _((e == null ? void 0 : e.body) ?? ""), [l, u] = _(!1);
  F(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const d = async (f) => {
    u(!0);
    try {
      await f();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Tl(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(yc, { ...Pe, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(ht, { ...Pe, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ C("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            qn,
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
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(J, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(J, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ C(Ee, { children: [
          /* @__PURE__ */ h(ba, { body: e.body, onCite: a }),
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ C(J, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Zo, { ...Pe, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(J, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(Ar, { ...Pe, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(hc, { ...Pe, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function eb(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: a } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), s = a.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (s == null ? void 0 : s.role) === "assistant" ? s.text : "";
}
const El = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), eo = /* @__PURE__ */ new Map();
function tb({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const a = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [s, i] = _(() => eo.get(a) ?? null), [c, l] = _("");
  F(() => {
    if (eo.has(a)) return;
    let d = !0;
    return eb(t, n, e).then(
      (f) => {
        f && eo.set(a, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [a]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ C(Ee, { children: [
    u ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: El(e) }),
    s ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(ba, { body: s, onCite: o ?? void 0 }) }) : null,
    c || s !== null && !s ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(J, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function nb({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: a, onMark: s, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, w = El(c), v = () => {
      a(null), s(c);
    };
    return {
      key: m,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: w,
      label: `问过：${w.slice(0, 80)}`,
      open: o === m,
      toggle: (k) => a(k ? m : null),
      body: () => /* @__PURE__ */ h(tb, { mark: c, port: n, documentId: r, onOpen: v, onCite: i }),
      away: v
    };
  });
}
const rb = 34, ob = 250, ab = 372, sb = 10;
function br(e, t = "right") {
  const n = Math.min(ab, Math.floor(e) - sb);
  return n >= ob ? { room: "wide", side: t, width: n } : n >= rb ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function xl(e) {
  const t = e == null ? void 0 : e.closest(`.${mt}`);
  if (!e || !t) return br(0);
  const n = e.getBoundingClientRect(), r = t.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && n.left + n.width / 2 < r.left + r.width / 2 ? br(n.left - r.left, "left") : br(r.right - n.right);
}
function ib(e, t = null) {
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
const cb = "retainpdf:reader:favorites:v1:", lb = 500, wa = 2e3;
function va() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ml(e) {
  const t = `${e || ""}`.trim();
  return t ? `${cb}${t}` : "";
}
function ub(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, wa), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function In(e, t = va()) {
  const n = Ml(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = ub(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Ao = /* @__PURE__ */ new Set();
function db(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ao.add(n), () => {
    Ao.delete(n);
  };
}
function Rl(e, t, n) {
  const r = Ml(e), o = t.slice(0, lb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Ao]) a(e);
  return o;
}
function fb(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, wa);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function hb(e, t, { storage: n = va(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = pb } = {}) {
  const a = In(e, n), s = `${t.text || ""}`.trim().slice(0, wa), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || fb(a, s, i) ? a : Rl(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function mb(e, t, n = va()) {
  return Rl(e, In(e, n).filter((r) => r.id !== t), n);
}
function pb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function gb(e) {
  const [t, n] = _(() => In(e));
  F(() => (n(In(e)), db(e, () => n(In(e)))), [e]);
  const r = L(
    (a) => n(hb(e, a)),
    [e]
  ), o = L((a) => n(mb(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const or = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function yb(e, t) {
  const [n, r] = _([]), [o, a] = _(""), [s, i] = _({ status: "loading", message: "" }), [c, l] = _(0), u = L(() => l((w) => w + 1), []), d = R(0);
  F(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let w = !1;
    return e.list(t).then(
      (v) => {
        w || (r(v), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (v) => {
        if (w) return;
        const p = (v == null ? void 0 : v.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: or(v) }), p || a(`高亮没读出来：${or(v)}`);
      }
    ), () => {
      w = !0;
    };
  }, [e, t, c]), F(() => {
    if (!o) return;
    const w = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(w);
  }, [o]);
  const f = L(async (w) => {
    if (!e || !t) return null;
    d.current += 1;
    const v = { ...w, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, v]);
    try {
      const p = await e.create(t, w);
      return r((k) => k.map((g) => g.id === v.id ? p : g)), p;
    } catch (p) {
      return r((k) => k.filter((g) => g.id !== v.id)), a(or(p)), null;
    }
  }, [e, t]), m = L(async (w) => {
    if (!e || !t || w.startsWith("pending-")) return !1;
    let v;
    r((p) => (v = p.find((k) => k.id === w), p.filter((k) => k.id !== w)));
    try {
      return await e.remove(t, w), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (v && r((k) => [...k, v]), a(or(p)), !1);
    }
  }, [e, t]);
  return q(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const An = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Pl(e, t) {
  const n = An(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === An(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Il(e) {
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
function bb({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && Pl(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: An(i.text),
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
      quote: An(i.anchor.selectedText),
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
      quote: An(i.text),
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
function aM(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function wb(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function vb(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function sM(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of wb(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(vb(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const iM = "page", kb = "retainpdf:reader:annotation-draft:v1:", Ws = /* @__PURE__ */ new Map();
function Sb(e) {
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
function Tb(e) {
  const t = Ws.get(e);
  if (t) return t;
  const n = `${kb}${e}:`, r = e ? Sb(n) : /* @__PURE__ */ new Map(), o = {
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
  return Ws.set(e, o), o;
}
const to = (e, t) => e.trim() === t.trim();
function Eb({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = _({}), [u, d] = _({}), f = Tb(e), m = R({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const w = R(/* @__PURE__ */ new Map()), v = R(/* @__PURE__ */ new Map()), p = R(/* @__PURE__ */ new Map()), k = R(/* @__PURE__ */ new Set()), g = L((E) => {
    const { key: T } = E, I = () => v.current.has(T) ? v.current.get(T) : (m.current.annotations.find((M) => M.key === T) ?? E).note, A = async () => {
      const M = f.get(T);
      if (!M || k.current.has(T)) return;
      const D = I(), N = (D == null ? void 0 : D.body) ?? "";
      let $ = M.text.trim(), B = !1;
      if (!(to($, M.base) && !p.current.has(T)) && !to($, N)) {
        if (N.trim() && !to(N, M.base) && N.trim() !== p.current.get(T) && ($ = $ ? `${N.trim()}

${$}` : N.trim(), B = !0), D)
          $ ? v.current.set(T, await s(D.id, $)) : E.highlight && (await i(D), v.current.set(T, null));
        else if ($ && E.highlight) {
          const { status: oe } = m.current.notesLoad;
          if (m.current.documentId === e && oe !== "ready") throw new Error(oe === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          v.current.set(T, await a(Il(E.highlight), $));
        }
        p.current.set(T, $);
      }
      const Y = f.get(T);
      Y && Y.text !== M.text ? f.set(T, { text: B ? `${$}

${Y.text}` : Y.text, base: $ }) : f.set(T, null), B && d((oe) => ({ ...oe, [T]: (oe[T] ?? 0) + 1 }));
    }, P = (w.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(A).then(
      () => l((M) => {
        if (!(T in M)) return M;
        const { [T]: D, ...N } = M;
        return N;
      }),
      (M) => {
        throw l((D) => ({ ...D, [T]: M instanceof Error ? M.message : String(M) })), M;
      }
    );
    w.current.set(T, P);
    const x = () => {
      w.current.get(T) === P && (w.current.delete(T), v.current.delete(T));
    };
    return P.then(x, x), P;
  }, [e, f, a, s, i]), y = L(async (E) => {
    k.current.add(E.key);
    const T = w.current.get(E.key);
    if (!T) return E.note;
    let I = E.note;
    return await T.catch(() => {
    }).then(() => {
      v.current.has(E.key) && (I = v.current.get(E.key));
    }), I;
  }, []), b = L((E, T) => {
    if (!T) {
      k.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: I, ...A }) => A);
  }, [f]), S = t && o && r.status === "ready";
  return F(() => {
    if (S)
      for (const E of f.keys()) {
        const T = m.current.annotations.find((I) => I.key === E);
        T && g(T).catch(() => {
        });
      }
  }, [S, f]), q(() => ({ drafts: f, failures: c, merges: u, flush: g, close: y, closed: b }), [f, c, u, g, y, b]);
}
const xb = 6e3;
function Mb(e) {
  const [t, n] = _(null), r = R(0), o = R(e);
  o.current = e, F(() => n(null), [e]), F(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), xb);
    return () => clearTimeout(i);
  }, [t]);
  const a = L((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = L(() => {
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
const Dn = "annotations", Al = qt(null);
function Jn() {
  const e = Tt(Al);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Rb() {
  var e;
  try {
    const t = Je();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Pb({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: a } = Ge(), s = q(Rb, []), i = yb(s.highlights, t), c = Gy({ port: s.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = gb(n), f = q(
    () => bb({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), m = R(0), w = R({}), [v, p] = _(null), [k, g] = _(null), [y, b] = _(null), { removed: S, offerUndo: E, undo: T } = Mb(n), [I, A] = _(""), [P, x] = _(null), [M, D] = _(!1), N = q(() => ({ host: P, setHost: x, taken: M, setTaken: D }), [P, M]);
  F(() => {
    p(null), g(null), b(null), A("");
  }, [n]), F(() => {
    if (!I) return;
    const Q = setTimeout(() => A(""), 4e3);
    return () => clearTimeout(Q);
  }, [I]);
  const $ = L((Q, ie) => {
    m.current += 1, p({ key: Q, from: ie, serial: m.current });
  }, []), { close: B, open: X } = c, Y = L((Q) => {
    b(Q), Q && (B(), g(null));
  }, [B]);
  F(() => {
    (X || k) && b(null);
  }, [X, k]);
  const oe = q(() => ({ open: y, setOpen: Y }), [y, Y]), Z = L((Q) => {
    var W;
    const ie = `highlight:${Q.id}`;
    B(), g(ie);
    const se = (W = a == null ? void 0 : a.closest(".reader-stage")) != null && W.querySelector(":scope > .reader-book") ? null : a;
    o !== Dn && se && xl(se.querySelector(Dt(Q.page, Q.pane))).room === "wide" || ($(ie, "page"), r(Dn));
  }, [r, $, o, a, B]), ae = !!(s.notes && t), { create: G, updateBody: me, remove: we } = c, le = L(async (Q) => {
    await we(Q.id);
    const ie = i.highlights.some((se) => Pl(Q, se)) ? "批注" : "笔记";
    E(ie, async () => {
      await G(Q.anchor, Q.body, Q.source);
    });
  }, [i.highlights, we, G, E]), re = Eb({
    documentId: t,
    canWrite: ae,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: G,
    updateBody: me,
    removeNote: le
  }), { add: te, remove: ue } = i, { drafts: ge, close: xe, closed: j } = re, H = L(async (Q) => {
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
      const ke = (he == null ? void 0 : he.anchor) ?? Il(se);
      ee = await ue(se.id);
      let Ie = !ee;
      if (!ee && !he) return;
      E(ee ? "高亮" : "批注", async () => {
        const { id: Me, createdAt: De, ...Te } = se;
        if (!Ie && !await te(Te)) throw new Error("高亮没存成");
        Ie = !0, fe && await G(ke, fe, he == null ? void 0 : he.source);
      });
    } catch (he) {
      throw A(`没删成：${he instanceof Error ? he.message : String(he)}`), he;
    } finally {
      j(ie, ee);
    }
  }, [d, u, le, ue, we, te, G, E, ge, xe, j]), O = L(async (Q) => {
    const ie = f.find(({ note: se }) => (se == null ? void 0 : se.id) === Q);
    ie != null && ie.note ? ie.highlight ? await le(ie.note) : await H(ie) : await we(Q);
  }, [f, we, le, H]), V = q(() => ({ ...c, remove: O }), [c, O]), ce = !!(s.highlights && t), pe = q(
    () => ({ canHighlight: ce, canWrite: ae, highlights: i, notes: V, annotations: f, focus: v, point: $, editing: k, setEditing: g, annotate: Z, saver: re, remove: H, removed: S, undo: T, offerUndo: E, top: N, margin: oe, problem: I, bridge: w }),
    [ce, ae, i, V, f, v, $, k, Z, re, H, S, T, E, N, oe, I]
  );
  return /* @__PURE__ */ h(Al.Provider, { value: pe, children: e });
}
const Ib = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Pb, { children: /* @__PURE__ */ h(Ky, { extensions: t }) });
});
function Nl([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Ab(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function _l(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Nl(o, t));
}
function Nb(e, t, n = 0.06) {
  var w, v;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (w = e.sentenceBoxes) != null && w.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((p) => p[3] - p[1]).sort((p, k) => p - k), s = (v = e.sentenceBoxes) != null && v.length ? a[Math.floor(a.length / 2)] : 0;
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
function _b(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Lb = 4200, Cb = 314, $b = 1.1;
function Ob(e) {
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
function Db({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = _(null);
  F(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Nb(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Cb, Math.round(a.width * r.width * $b));
  return /* @__PURE__ */ C("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Xn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    _l(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: _b(i, a) }, c))
  ] });
}
function Fb({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = R(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return F(() => {
    var l;
    if (!s) return;
    const i = (l = a.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ h("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function Bb({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = R(/* @__PURE__ */ new Map()), [c, l] = _(null), u = (e == null ? void 0 : e.citations) ?? null, d = R(/* @__PURE__ */ new Map()), f = R(() => null);
  f.current = (g) => {
    var b, S;
    const y = g.itemId ? n.find((E) => E.itemId === g.itemId) : null;
    return ((b = Qe(y, r, "source")) == null ? void 0 : b.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((E) => E.page === g.page)) ?? null;
  };
  const m = R(() => null);
  m.current = (g, y) => {
    const b = g.itemId ? n.find((T) => T.itemId === g.itemId) : null, S = Qe(b, r, "translated"), E = S && S.box.page === y ? tt(S, 1, 1) : null;
    return E ? [E] : null;
  };
  const w = L(async (g) => {
    const y = f.current(g);
    if (y || !g.page || !a) return y;
    const b = g.page;
    return d.current.has(b) || d.current.set(b, a.getPage(b).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(b);
  }, [a]);
  F(() => {
    if (!c) return;
    const g = setTimeout(() => l(null), Lb);
    return () => clearTimeout(g);
  }, [c]), F(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const v = L((g) => {
    const y = Ab(g, s);
    if (!y) return;
    const { pane: b, page: S } = y;
    o(S, b, "出处");
    const E = Date.now();
    if (b === "translated") {
      const T = m.current(g, S);
      T ? l({ pane: b, page: S, boxes: T, serial: E }) : w(g).then((I) => l({ pane: b, page: S, boxes: I && g.blockBox ? [Nl(g.blockBox, I)] : [], serial: E }));
      return;
    }
    w(g).then((T) => l({ pane: b, page: S, boxes: _l(g, T), serial: E }));
  }, [o, w, s]), p = L(async (g) => {
    let y = i.current.get(g);
    !y && u && t && ([y] = await u(t, [g]).catch(() => []), y && i.current.set(g, y)), y && v(y);
  }, [u, t, v]);
  return { citations: q(() => u && t ? {
    resolve: async (g) => {
      const y = await u(t, g);
      for (const b of y) i.current.set(b.ref, b);
      return y.map(Ob);
    },
    open: (g) => {
      const y = i.current.get(g.ref);
      y && v(y);
    },
    preview: a ? (g) => {
      const y = i.current.get(g.ref);
      return y != null && y.page ? /* @__PURE__ */ h(Db, { pdf: a, citation: y, sizeOf: w }) : null;
    } : void 0
  } : void 0, [u, t, v, a, w]), flash: c, openRef: u && t ? p : null };
}
async function ka(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const a = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (a) return Ng(a, t, r);
  const s = o ?? document.querySelector(`[${Le}="${n}"] [${_e}="${t}"] canvas`);
  if (!s) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return _g(s, r);
}
const zb = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Ks = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Hb(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(zb, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Ub(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Ub(e) {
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
    t += Ks.test(o) || Ks.test(a) ? r : ` ${r}`;
  }
  return t;
}
const jb = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Vs(e) {
  return jb.test(e);
}
function qb(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Wb(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Vs(c.text) || qb(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) Vs(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Kb(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Xs(s) : null;
    i && Vb(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Xs(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function Xs(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Vb(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const No = ".textLayer, .reader-layout-page, .reader-html-page", ar = ".reader-layout-page", Ys = "svg.reader-layout-math";
function _o(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Xb(e) {
  var t, n;
  return ((t = _o(e.startContainer)) == null ? void 0 : t.closest(No)) ?? ((n = _o(e.endContainer)) == null ? void 0 : n.closest(No)) ?? null;
}
const Yb = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Jb = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Gb(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Ys}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(Ys))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const v = l.textContent || "", p = l.firstChild;
      let k = 0, g = v.length;
      p && p === e.startContainer && (k = e.startOffset), p && p === e.endContainer && (g = e.endOffset), u = v.slice(k, g), m = l.getAttribute("y");
      let y = 0;
      try {
        y = ((s = l.getComputedTextLength) == null ? void 0 : s.call(l)) || 0;
      } catch {
        y = 0;
      }
      f = d + y, k > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const w = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && w !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const v = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > v * 0.2 && Yb.test(n) && Jb.test(u) && (n += " ");
    }
    n += u, r = m, o = w, a = f;
  }
  return n;
}
function Zb(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = _o(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(ar)) ?? (n != null && n.querySelector(ar) ? n : null);
  if (r) {
    const o = r.matches(ar) ? [r] : [...r.querySelectorAll(ar)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Gb(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ll(e) {
  return Hb(Zb(e));
}
const Qb = 4e3;
function ew(e, t, n) {
  if (e.length) {
    const o = mp(e, n), a = o ? fa(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Js(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${_e}]`)) ?? null;
  return r ? { text: Ll(e).slice(0, Qb), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Fr(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const c = Qe(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = tt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function tw({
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
  const c = Number(e.getAttribute(_e)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Le) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((w) => w.itemId === r) ?? null : null) ?? (d ? Fr(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: ew(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const nw = 50, Lo = 1, rw = 200;
function ow(e, t) {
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
function Gs(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Zs(e, t, n) {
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
const aw = 8;
function Qs(e, t) {
  const n = Gs(e), r = Gs(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Zs(n.chars, r, !1), s = Zs(n.chars, r, !0), i = Math.min(aw, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function ei(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function sw(e, t, n, r, o, a = 0) {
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
    for (const [d, f, m, w] of u.boxes) {
      const v = i < f ? f - i : i > w ? i - w : 0, p = s < d ? d - s : s > m ? s - m : 0, k = v * 4 + p;
      (!c || k < c.distance) && (c = { index: u.index, distance: k });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function iw(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Lo), a = Math.min(r, n[1] + Lo);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function cw(e, t, n) {
  if (e.selection) {
    const s = Qs(e.sourceText, e.selection);
    if (s) return ei(t, s, "source");
    const i = t.every((c) => c.translated) ? Qs(e.translatedText, e.selection) : null;
    return i ? ei(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = sw(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const lw = 1200;
function uw(e, t, n = lw) {
  return Promise.race([dw(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function dw(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < rw) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Pr(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Lo || i > nw || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (w, v) => `${e.itemId}#${v + 1}`), l = ow(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((w) => ({ ...w, translated: null })), d = Qe(a, o, e.pane), f = d ? tt(d, 1, 1) : null, m = cw(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? iw(e, u, m) : e;
  } catch {
    return e;
  }
}
function fw(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${_e}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(_e)) || 0, i = (o.closest(`[${Le}]`) ?? o).getAttribute(Le) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Cl({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = _(null), a = R(null), s = R(null);
  F(() => {
    const l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const i = (l, u) => {
    const d = s.current;
    d && (d.style.pointerEvents = "none");
    try {
      return fw(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ C(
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
        const f = Ag(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ C("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const ti = 5e4, hw = 2e4;
function no(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function cM(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function mw(e, t = null) {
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
function pw(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function $l(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function lM(e, t) {
  var r;
  const n = $l(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function uM(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function gw(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? yw(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function yw(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function bw(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = gw(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: pw(o.selection, n),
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
function ww(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: no(e.question.text, ti), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: no(e.answer.text, ti),
      thought: e.answer.thought ? no(e.answer.thought, hw) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function vw(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function kw(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Sw(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Tw(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Ew = 50, Ol = 2, ro = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function xw() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ni(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Mw({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = _(!1), [i, c] = _(ro), [l, u] = _(!1), [d, f] = _(""), [m, w] = _("idle"), [v, p] = _(null), [k, g] = _(0), [y, b] = _([]), S = L((j) => {
    p(j), b([]);
  }, []), E = L((j) => b((H) => [...H, j].slice(-Ol)), []), [T, I] = _(() => /* @__PURE__ */ new Map()), A = R(/* @__PURE__ */ new Set()), P = R(/* @__PURE__ */ new Map()), x = (j) => {
    if (!j) return null;
    const H = P.current.get(j);
    return H || (M.current.records.some((O) => O.message_id === j) ? j : null);
  }, M = R(i);
  M.current = i;
  const D = R(t);
  D.current = t;
  const N = R(0), $ = L(async (j, H, O, V = []) => {
    if (!r) return;
    const ce = await r.messages(j.conversation_id, { limit: Ew, ...O ? { beforeSeq: O } : {} }), pe = [...ce.messages, ...V];
    N.current += 1;
    const Q = {
      conversation: j,
      main: H ?? j,
      records: pe,
      compactions: ce.compactions || [],
      hasMore: ce.has_more,
      key: `${j.conversation_id}:${N.current}`,
      initial: bw(pe, ce.compactions || [], D.current.documentId)
    };
    M.current = Q, c(Q);
  }, [r]), B = L(async () => {
    s(!0);
    const j = M.current.conversation;
    if (!(!r || (j == null ? void 0 : j.kind) === "main" && j.status !== "archived")) {
      u(!0), f("");
      try {
        const H = await r.main(D.current.documentId || void 0);
        await $(H, H);
      } catch (H) {
        f(H instanceof Error ? H.message : String(H));
      } finally {
        u(!1);
      }
    }
  }, [r, $]), X = L((j) => {
    S(j), B();
  }, [B]), Y = R(t.documentId);
  F(() => {
    Y.current !== t.documentId && (Y.current = t.documentId, M.current = ro, c(ro), S(null), I(/* @__PURE__ */ new Map()), P.current.clear(), a && B());
  }, [t.documentId, a, B]);
  const oe = L(async () => {
    const j = M.current, H = j.records[0];
    if (!(!j.conversation || !H || !j.hasMore)) {
      u(!0);
      try {
        await $(j.conversation, j.main, H.seq, j.records);
      } finally {
        u(!1);
      }
    }
  }, [$]), Z = L(async (j) => {
    const H = () => M.current.records.some((O) => O.message_id === j);
    for (let O = 0; O < 20 && !H() && M.current.hasMore; O += 1) await oe();
    for (const [O, V] of P.current) if (V === j) return O;
    return H() ? j : null;
  }, [oe]), ae = L(async (j) => {
    const O = M.current.conversation;
    if (!r || !O) return;
    for (const se of j.memoryIds) A.current.add(se);
    let V = j.memoryIds;
    if (!V.length && o && j.startedAt) {
      const se = kw(
        await o.list({ source_conversation_id: O.conversation_id, created_after: vw(j.startedAt) }).catch(() => []),
        A.current
      );
      for (const ee of se) A.current.add(ee.id);
      V = se.map((ee) => ee.id);
      const W = j.answerId;
      se.length && W && I((ee) => new Map(ee).set(W, se));
    }
    const ce = ww({ ...j, memoryIds: V }, D.current.documentId, xw(), x(j.editedFrom));
    let pe;
    try {
      pe = await r.append(O.conversation_id, ce);
    } catch (se) {
      if (O.kind !== "side" || !/ask_conversation_not_open/.test(ni(se))) throw se;
      await r.reopen(O.conversation_id), pe = await r.append(O.conversation_id, ce);
    }
    const [Q, ie] = pe.messages;
    j.questionId && Q && P.current.set(j.questionId, Q.message_id), j.answerId && ie && P.current.set(j.answerId, ie.message_id), c((se) => {
      var W;
      return ((W = se.conversation) == null ? void 0 : W.conversation_id) === O.conversation_id ? { ...se, conversation: pe.conversation, records: [...se.records, ...pe.messages] } : se;
    }), n == null || n(pe.messages), pe.compaction_due && O.kind === "main" && r.compact(O.conversation_id).then(() => g((se) => se + 1), () => {
    });
  }, [r, o, n]), G = L(async (j) => {
    const H = M.current.conversation, O = x(j);
    if (!r || !H || !O) return null;
    try {
      await r.supersede(H.conversation_id, O);
    } catch (pe) {
      if (!/ask_message_superseded/.test(ni(pe))) throw pe;
    }
    const V = M.current.records.find((pe) => pe.message_id === O), ce = M.current.records.findIndex((pe) => pe.message_id === O);
    return c((pe) => ({ ...pe, records: pe.records.map((Q, ie) => ie >= ce && ce >= 0 && !Q.superseded_at ? { ...Q, superseded_at: "now" } : Q) })), (V == null ? void 0 : V.selection) ?? null;
  }, [r]), me = L((j) => {
    ae(j).catch((H) => f(`这一轮没存上：${H instanceof Error ? H.message : String(H)}`));
  }, [ae]), we = L(async (j) => {
    var V;
    const H = M.current, O = H.main;
    if (!(!r || !O || ((V = H.conversation) == null ? void 0 : V.kind) !== "main")) {
      f("");
      try {
        const ce = Sw(H.records, j), pe = await r.fork({
          parent_id: O.conversation_id,
          ...ce ? { forked_from_message_id: ce } : {},
          title: Tw(j.text),
          ...D.current.documentId ? { document_id: D.current.documentId } : {}
        });
        await $(pe, O);
      } catch (ce) {
        f(`开不了副对话：${ce instanceof Error ? ce.message : String(ce)}`);
      }
    }
  }, [r, $]), le = L(async (j) => {
    const H = M.current.main;
    if (r)
      try {
        await $(await r.get(j), H);
      } catch (O) {
        f(`打不开副对话：${O instanceof Error ? O.message : String(O)}`);
      }
  }, [r, $]), re = L(async () => {
    const j = M.current.main;
    j && await $(j, j).catch(() => {
    });
  }, [$]), te = L(async () => {
    const j = M.current.conversation;
    if (!(!r || (j == null ? void 0 : j.kind) !== "side")) {
      w("busy");
      try {
        await r.close(j.conversation_id), w("idle"), await re();
      } catch {
        w("failed");
      }
    }
  }, [r, re]), ue = L(async () => r != null && r.archived ? r.archived(D.current.documentId) : [], [r]), ge = L(async (j) => {
    f(""), S(null);
    try {
      await $(j, M.current.main);
    } catch (H) {
      f(`打不开这个对话：${H instanceof Error ? H.message : String(H)}`);
    }
  }, [$, S]), xe = L(async () => {
    const j = M.current.main;
    if (!r || !j) return;
    await r.archive(j.conversation_id);
    const H = await r.main(D.current.documentId || void 0);
    await $(H, H);
  }, [r, $]);
  return {
    visible: a,
    view: i,
    loading: l,
    error: d,
    pending: v,
    compacted: k,
    setPending: S,
    extras: y,
    addExtra: E,
    closingSide: m,
    notices: T,
    persistent: !!r,
    openMain: B,
    ask: X,
    close: L(() => s(!1), []),
    loadEarlier: oe,
    locate: Z,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: me,
    rewrite: G,
    fork: we,
    openSide: le,
    backToMain: re,
    closeSide: te,
    archiveMain: xe,
    listArchived: ue,
    viewArchived: ge,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ri(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = mw({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Rw({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = _([]), s = R(0), i = R(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  F(() => {
    var m, w;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (v) => {
      !d && v.length && a((p) => [...p, ...v]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (v) => f(v.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (w = e.conversations) == null || w.bookMessages(t).then(
      (v) => f(v.map((p) => ri(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => ri(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((w) => !f.some((v) => v.messageId === w.messageId)), ...f]);
  }, [t]), u = L((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Pw(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Iw(e, t, n) {
  var o;
  const r = $l(e);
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
function Aw({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Wn, { ...Pe, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Nw({ saved: e, onShow: t, onDone: n }) {
  return F(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ h(Wn, { ...Pe, "aria-hidden": !0 }),
    /* @__PURE__ */ C("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(J, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ C("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const _w = fn(() => import("./ReaderAskPanel-DJqH3Le3.js"));
function Lw({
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
  pdfDocuments: w,
  loadTranslatedPdf: v,
  currentPage: p,
  visibleMode: k,
  activePanel: g = null,
  panelHost: y = null
}) {
  const b = q(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((K, z, U) => {
    const ne = K ? a.find((be) => be.itemId === K) : null, ye = ne ? Qe(ne, s, z) : null, Re = ye && ye.box.page === U ? tt(ye, 1, 1) : null;
    return Re ? { x: Re.left, y: Re.top } : null;
  }, [a, s]), E = Rw({ port: e, documentId: n, resetKey: l, pointOf: S }), T = Mw({ port: e, book: b, onAppended: E.addRecords }), I = Bb({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: w.source, visibleMode: k }), [A, P] = _(null), [x, M] = _(null), D = L(
    (K, z, U, ne) => tw({
      pageElement: (K == null ? void 0 : K.closest(`[${_e}]`)) ?? null,
      clientX: z,
      clientY: U,
      itemId: c(),
      selection: ne,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), N = L(() => {
    var z;
    const K = Js(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !K.text || !K.element || !K.rect ? null : D(K.element, K.rect.left + K.rect.width / 2, K.rect.top + K.rect.height / 2, K.text);
  }, [D]), [$, B] = _(null), [X, Y] = _(null), oe = R({ visible: T.visible, pending: T.pending, legacy: x });
  oe.current = { visible: T.visible, pending: T.pending, legacy: x };
  const Z = R(0), ae = L((K) => {
    const z = ++Z.current;
    uw(K, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((U) => {
      z === Z.current && G(U);
    });
  }, [e, r, a, s, T.ask]), G = (K) => {
    const { visible: z, pending: U, legacy: ne } = oe.current;
    if (z && !ne && U && !Cw(U, K)) {
      B(K);
      return;
    }
    B(null), M(null), T.ask(K);
  };
  F(() => {
    (!T.pending || !T.visible) && B(null);
  }, [T.pending, T.visible]);
  const me = q(() => $ ? {
    label: $w($),
    replace: () => {
      B(null), T.setPending($);
    },
    ...T.extras.length < Ol ? {
      add: () => {
        B(null), T.addExtra($);
      }
    } : {},
    dismiss: () => B(null)
  } : null, [$, T.extras.length, T.setPending, T.addExtra]);
  F(() => {
    if (!e) return;
    const K = (z) => {
      var ye;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const U = z.target;
      if ((ye = U == null ? void 0 : U.closest) != null && ye.call(U, "input, textarea, select, [contenteditable='true']")) return;
      const ne = N();
      ne && (z.preventDefault(), z.stopImmediatePropagation(), ae(ne));
    };
    return window.addEventListener("keydown", K, !0), () => window.removeEventListener("keydown", K, !0);
  }, [e, N, ae]);
  const we = R(w);
  we.current = w;
  const le = R(v);
  le.current = v;
  const re = L(async ({ page: K, pane: z, region: U, canvas: ne }) => {
    const ye = await ka({ ...we.current, loadTranslated: () => {
      var Re;
      return ((Re = le.current) == null ? void 0 : Re.call(le)) ?? Promise.resolve(null);
    } }, { page: K, pane: z, region: U, canvas: ne });
    return new File([ye], Lg(K, U), { type: "image/png" });
  }, []), [te, ue] = _(null), ge = R(T.pending);
  ge.current = T.pending;
  const xe = q(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Cd, { ...Pe, "aria-hidden": !0 }),
    run: () => {
      const K = ge.current, z = (K == null ? void 0 : K.pane) || (k === "translated" ? "translated" : "source");
      return re({ page: (K == null ? void 0 : K.page) || p() || 1, pane: z, region: $r });
    }
  }], [re, p, k]), [j, H] = _(!1), [O, V] = _(""), ce = L(async (K) => {
    H(!1), V("");
    try {
      const z = await re(K), U = D(K.point.target, K.point.x, K.point.y, "");
      ue((ne) => ({ id: ((ne == null ? void 0 : ne.id) || 0) + 1, files: [z] })), U ? ae({ ...U, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      V(z instanceof Error ? z.message : String(z));
    }
  }, [re, D, ae]), pe = L(() => H(!1), []), Q = L(() => {
    V(""), H((K) => !K);
  }, []), ie = L(async (K) => {
    if (K.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, K.threadId);
        M({ anchor: z.anchor || K.anchor, messages: z.messages || [], mark: K });
      } catch {
        M({ anchor: K.anchor, messages: [], mark: K });
      }
      return;
    }
    await se(K.messageId);
  }, [e, n]), se = async (K) => {
    M(null), await T.openMain();
    const z = K ? await T.locate(K) : null;
    z && Y((U) => ({ id: z, serial: ((U == null ? void 0 : U.serial) || 0) + 1 }));
  }, W = R(se);
  W.current = se;
  const ee = L((K) => {
    var z;
    return void W.current((z = K.source) == null ? void 0 : z.messageId);
  }, []), de = q(() => t.enabled ? Aw({
    anchorOf: (K) => Iw(K, S, k === "translated" ? "translated" : "source"),
    sourceOf: (K) => {
      var ne;
      const z = (ne = T.view.conversation) == null ? void 0 : ne.conversation_id, U = K ? T.storedIdOf(K) : null;
      return z && U ? { conversationId: z, messageId: U } : null;
    },
    save: (K, z, U) => {
      t.create(K, z, U).then(
        (ne) => P((ye) => ({ note: ne, error: "", serial: ((ye == null ? void 0 : ye.serial) || 0) + 1 })),
        (ne) => P((ye) => ({ note: null, error: ne instanceof Error ? ne.message : String(ne), serial: ((ye == null ? void 0 : ye.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, T.view.conversation, T.storedIdOf]), he = L((K) => {
    u(K.anchor.page, K.anchor.pane, "笔记"), t.setOpen({ id: K.id, editing: !1 }), P(null);
  }, [u, t.setOpen]), fe = L((K) => {
    var ne;
    if (!e) return [];
    const z = Js(((ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) ?? null), U = D(K.target, K.clientX, K.clientY, z.element ? z.text : "");
    return U ? [{
      key: "ask",
      label: U.selection ? "问这段" : "在这里提问",
      hint: U.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: U.selection ? "提问" : void 0,
      onSelect: () => ae(U)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        V(""), H(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !U.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Pw(U, o))
    }] : []] : [];
  }, [e, D, ae, t.enabled, t.startDraft, o]), ke = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => M(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), E.removeMark(x.mark.key), M(null);
    } : void 0
  } : null, Ie = q(() => f ? (K, z) => {
    f(K, z ?? void 0), requestAnimationFrame(() => m(K, "translated"));
  } : null, [f, m]), Me = L((K) => nl(a, K), [a]), [De, Te] = _(0), We = L(({ mode: K, width: z }) => {
    Te(K === "dock" ? Math.round(z) : 0);
  }, []), nt = !T.persistent || !!T.view.conversation || !!T.error, [gt, it] = _(0);
  F(() => {
    if (!T.visible) return;
    it(p());
    let K = 0;
    const z = () => {
      window.clearTimeout(K), K = window.setTimeout(() => it(p()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(K);
    };
  }, [T.visible, p]);
  const Xe = e && (T.visible && nt || x) ? /* @__PURE__ */ h(jn, { fallback: null, children: /* @__PURE__ */ h(
    _w,
    {
      port: e,
      jobId: r,
      book: b,
      ask: T,
      legacy: ke,
      onShowSelection: ({ page: K, pane: z }) => u(K, z, "提问"),
      onJumpToPage: (K) => u(K, void 0, "提问"),
      pageCount: d,
      onLayout: We,
      dockTaken: g !== null,
      dockHost: y,
      onEditBlock: Ie,
      canEditBlock: Me,
      attachTools: xe,
      attachRequest: te,
      reading: gt > 0 ? { page: gt, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: me,
      focusMessage: X,
      extraAnswerActions: de ? [de] : void 0,
      citations: I.citations
    }
  ) }) : null, rt = L(() => P(null), []), Ye = j || O || A ? /* @__PURE__ */ C(Ee, { children: [
    j ? /* @__PURE__ */ h(Cl, { onDone: (K) => void ce(K), onCancel: pe }) : null,
    O ? /* @__PURE__ */ C("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => V(""), children: [
      "截图没成：",
      O
    ] }) : null,
    /* @__PURE__ */ h(Nw, { saved: A, onShow: he, onDone: rt })
  ] }) : null, ot = T.visible && nt || !!x, ze = T.close, yt = L(() => {
    if (ot) {
      M(null), ze();
      return;
    }
    T.openMain();
  }, [ot, ze, T.openMain]);
  return { marks: E.marks, pointOf: S, onMark: ie, menuItems: fe, panel: Xe, overlay: Ye, cropping: j, toggleCrop: Q, open: T.openMain, toggle: yt, showing: ot, reserveRight: ot ? De : 0, enabled: !!e, backToConversation: ee, citationFlash: I.flash, openCitation: I.openRef };
}
function Cw(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function $w(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Ow = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Dw() {
  const e = Ge(), t = q(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Jn(), a = Lw({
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
  }), { marks: s, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: w, toggle: v, showing: p, reserveRight: k, backToConversation: g, citationFlash: y, openCitation: b } = a;
  F(() => (r.current = w ? { backToConversation: g, openCitation: b } : {}, () => {
    r.current = {};
  }), [r, w, g, b]);
  const { documentId: S } = e, E = q(
    () => t ? nb({ marks: s, pointOf: i, port: t, documentId: S, open: o.open, setOpen: o.setOpen, onMark: c, onCite: b }) : [],
    [s, i, t, S, o, c, b]
  ), T = q(() => w ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Zo,
      pressed: p,
      onClick: v
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: $d,
      place: "bottom",
      pressed: f,
      onClick: m
    }],
    menuItems: l,
    margin: E,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: y ? ({ page: I, width: A, height: P, pane: x }) => /* @__PURE__ */ h(Fb, { flash: y, page: I, pane: x, width: A, height: P }) : void 0,
    shortcuts: Ow,
    reserveRight: k,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [w, l, E, v, p, k, f, m, y]);
  return pt(T), /* @__PURE__ */ C(Ee, { children: [
    u,
    d
  ] });
}
const Fw = { id: "ask", title: "提问", Component: Dw };
function Bw({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: a } = t, s = t.failures[e.key], [i, c] = _(() => {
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
  return F(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ C("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      qn,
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
    s ? /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      s
    ] }) : null
  ] });
}
function zw({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var f;
  const { saver: a, setEditing: s, remove: i, bridge: c, canWrite: l } = r, u = (f = e.note) != null && f.source && c.current.backToConversation ? e.note : null, d = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ C(Ee, { children: [
    d,
    /* @__PURE__ */ h(Bw, { entry: e, saver: a, focused: n, onDone: o }, a.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ C(Ee, { children: [
    d,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (m) => {
          var w, v;
          !l || m.target.closest("a, sup.reader-note-cite") || ((v = (w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) == null ? void 0 : v.isCollapsed) === !1 || s(e.key);
        },
        children: /* @__PURE__ */ h(ba, { body: e.body, onCite: (m) => {
          var w, v;
          return (v = (w = c.current).openCitation) == null ? void 0 : v.call(w, m);
        } })
      }
    ),
    /* @__PURE__ */ C("div", { className: "reader-margin-words", children: [
      l ? /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: () => s(e.key), children: "改" }) : null,
      /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: () => void i(e).catch(() => {
      }), children: "删" }),
      u ? /* @__PURE__ */ h(J, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var m, w;
        return (w = (m = c.current).backToConversation) == null ? void 0 : w.call(m, u);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function Hw({ notes: e }) {
  const [t, n] = _(""), r = R(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(Nt, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ C("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      qn,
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
    e.error ? /* @__PURE__ */ C("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function Uw() {
  const { activePanel: e } = Ge(), { annotations: t, notes: n, editing: r, setEditing: o, saver: a, remove: s, bridge: i, canWrite: c } = Jn(), { open: l, draft: u, setOpen: d, close: f } = n, m = e === Dn;
  return q(() => {
    var g;
    if (!c) return [];
    const w = { saver: a, setEditing: o, remove: s, bridge: i, canWrite: c }, v = (y) => {
      var b, S;
      return (S = (b = i.current).backToConversation) == null ? void 0 : S.call(b, y);
    }, p = (y) => {
      var b, S;
      return (S = (b = i.current).openCitation) == null ? void 0 : S.call(b, y);
    }, k = t.flatMap((y) => {
      const { key: b, note: S, page: E, pane: T, y: I } = y, A = !m && r === b, P = !m && !!a.failures[b], x = A || P;
      if (!S && !x) return [];
      const M = x || !!(S && (l == null ? void 0 : l.id) === S.id), D = () => {
        o(($) => $ === b ? null : $), f();
      }, N = S ? Tl(S.body, 80) : "正在写";
      return [{
        key: b,
        kind: "note",
        page: E,
        pane: T,
        y: I,
        title: N,
        label: `${S ? "笔记" : "批注"}：${N}`,
        open: M,
        toggle: ($) => {
          $ ? S && (o(null), d({ id: S.id, editing: !1 })) : D();
        },
        body: ($) => {
          const B = /* @__PURE__ */ h(
            zw,
            {
              entry: y,
              writing: x,
              focused: A,
              state: w,
              onDone: () => o((X) => X === b ? null : X)
            }
          );
          return $ === "wide" ? B : S && !x ? /* @__PURE__ */ h(Io, { note: S, anchor: S.anchor, editing: (l == null ? void 0 : l.editing) ?? !1, notes: n, onBack: i.current.backToConversation ? v : void 0, onCite: p }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: B });
        }
      }];
    });
    return u && k.push({
      key: `note:${Nt}`,
      kind: "note",
      page: u.page,
      pane: u.pane,
      y: ((g = u.point) == null ? void 0 : g.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (l == null ? void 0 : l.id) === Nt,
      toggle: (y) => {
        y || f();
      },
      body: (y) => y === "wide" ? /* @__PURE__ */ h(Hw, { notes: n }) : /* @__PURE__ */ h(Io, { note: null, anchor: u, editing: !0, notes: n })
    }), k;
  }, [t, n, l, u, d, f, r, o, a, s, i, c, m]);
}
function jw({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(J, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Sa(e) {
  const t = R(!1);
  return e && (t.current = !0), t.current;
}
const qw = fn(() => import("./AnnotationsPanel-B5Kz07er.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Dl = { id: Dn, label: "批注", short: "批注", Icon: Wn, needsJob: !1, width: 340 };
function Ww() {
  const e = Ge(), t = e.activePanel === Dl.id;
  if (!Sa(t)) return null;
  const r = /* @__PURE__ */ h(jn, { fallback: null, children: /* @__PURE__ */ h(qw, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Kn(r, e.panelHost) : r;
}
function Kw() {
  const { activePanel: e, versionId: t } = Ge(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c } = Jn(), l = Uw(), u = q(() => a ? {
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
  return pt(u), /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ h(Ww, {}),
    /* @__PURE__ */ h(jw, { removed: n, onUndo: r }),
    o && e !== Dn ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Vw = {
  id: "annotations",
  title: "批注",
  Component: Kw,
  panels: [Dl]
};
function Co() {
  try {
    return Je().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Xw(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Yw(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Jw(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Gw({ documentId: e, jobId: t }) {
  const [n, r] = _([]), [o, a] = _(null);
  F(() => {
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
  const s = Yw(n, t, o);
  return q(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Zw({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = _(null), [s, i] = _(""), [c, l] = _(""), u = R(0);
  F(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = L((w) => {
    const v = Co(), p = n.find((g) => g.versionId === w);
    if (!v || !p || !e) return;
    const k = ++u.current;
    i(w), l(""), (async () => {
      const g = Je(), y = await v.resolveJob(e, w);
      if (!y) throw new Error("这一份还没有能读的译文。");
      const b = await g.loadReaderPayload(y, { includeOptionalArtifacts: !0 }), S = g.resolveReaderTranslatedPdfUrl(b.jobPayload, b.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: w, name: p.name, jobId: y, url: S, regions: Xw(uc(b.regionsPayload)) };
    })().then((g) => {
      k === u.current && a(g);
    }).catch((g) => {
      k === u.current && l((g == null ? void 0 : g.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = L(async () => {
    var p, k;
    const w = Co();
    if (!w || !o || !e) return;
    try {
      await w.select(e, o.versionId);
    } catch (g) {
      l((g == null ? void 0 : g.message) || "换不过去，请稍后再试。");
      return;
    }
    const v = (p = globalThis.location) == null ? void 0 : p.href;
    v && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", Jw(v, o.jobId))), a(null);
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
function Qw(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Od,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(wy, { compare: e, onDone: t })
  } : null;
}
function ev(e) {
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
function tv() {
  var i;
  const e = Ge(), t = Zw({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  F(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const a = t.clear;
  F(() => {
    n !== "compare" && a();
  }, [n, a]);
  const s = q(() => {
    const c = Qw(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: ev(t) };
  }, [t]);
  return pt(s), null;
}
const nv = { id: "compare", title: "对比版本", Component: tv }, $o = "data-page-surface", Oo = /* @__PURE__ */ new WeakMap();
function rv(e, t) {
  return Oo.set(e, t), e.setAttribute($o, ""), () => {
    Oo.delete(e), e.removeAttribute($o);
  };
}
function ln(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${$o}]`);
  return t ? Oo.get(t) ?? null : null;
}
function Ta(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = ln(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Fl(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Bl(e.getRangeAt(0));
}
function Bl(e) {
  var s;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (s = i.parentElement) == null ? void 0 : s.closest(No);
    if (!c) continue;
    const l = c.closest(`.${mt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const m = Math.max(f.left, u.left), w = Math.min(f.right, u.right);
        w - m > 0.5 && r.push({ left: m, top: f.top, right: w, bottom: f.bottom });
      }
  }
  const a = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Kb(r);
}
const sr = (e) => Math.min(1, Math.max(0, e));
function zl(e, t) {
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
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Nr)) || 0;
  return {
    page: Number(e.getAttribute(_e)) || 0,
    pane: e.getAttribute(Le) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Br(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Fl(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${_e}][${Le}]`)) {
    const a = mn(o);
    a && r.push(a);
  }
  return zl(n, r);
}
const oi = 4, ov = 0.25;
function av(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= oi ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const a = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!a.length || i - a[a.length - 1] > n * ov) && a.push(i);
  const s = a.filter((i) => i <= t + oi).pop();
  return s === void 0 ? null : { left: s, first: s === a[0] };
}
const sv = ".textLayer", ai = 8, iv = 34, si = 16, cv = 56, lv = 56, uv = 28, dv = 18, fv = 54;
function Hl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ot(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Xb(n);
  if (!r) return null;
  const o = Ll(e);
  if (!o) return null;
  const a = r.closest(`[${_e}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(_e)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Le)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Ea(e) {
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
const Ul = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function hv() {
  const e = Ot();
  return e ? [{ key: "copy", label: "复制", hint: Ul ? "⌘C" : "Ctrl+C", onSelect: () => {
    Ea(e.text);
  } }] : [];
}
function mv(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function pv(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function gv(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function ii(e, t) {
  const n = Hl(e), r = n == null ? void 0 : n.closest(sv), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = mv(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = Wb(pv(c), s - i);
  if (!l) return null;
  const u = gv(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function yv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = ii(t.startContainer, "start"), r = ii(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function bv(e, t, n) {
  var c, l;
  const r = e.closest(`[${_e}]`), o = r == null ? void 0 : r.closest(`.${mt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const a = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - a.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - a.left] : [];
    });
    n.current = { layer: e, width: a.width, lefts: u };
  }
  const s = av(n.current.lefts, t - a.left, a.width);
  if (!(s != null && s.first)) return null;
  const i = a.left + s.left - dv;
  return i - Math.max(a.left, o.getBoundingClientRect().left) >= fv ? i : null;
}
function wv({ menuItemsAt: e }) {
  const t = R(null), n = R(!1), r = R(!1), o = R(0), a = R(e);
  a.current = e;
  const [s, i] = _(null), c = R(null), l = R(null), u = L(() => {
    var A;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((A = globalThis.getSelection) == null ? void 0 : A.call(globalThis)) ?? null, w = Fl(m), v = w.length && m ? ln(Hl(m.getRangeAt(0).startContainer)) : null, p = v ? w.flatMap((P) => v.project(P) ?? []) : w, k = v ? [] : p, g = f.getBoundingClientRect();
    for (; f.children.length > k.length; ) f.lastElementChild.remove();
    if (k.forEach((P, x) => {
      const M = f.children[x] ?? f.appendChild(document.createElement("div"));
      M.className = "reader-selection-band", M.style.left = `${P.left - g.left}px`, M.style.top = `${P.top - g.top}px`, M.style.width = `${P.right - P.left}px`, M.style.height = `${P.bottom - P.top}px`;
    }), !n.current) return;
    const y = Ot(m);
    if (!y || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const b = p[0], S = p[p.length - 1], E = (Math.min(...p.map((P) => P.left)) + Math.max(...p.map((P) => P.right))) / 2 - g.left, T = b.top - g.top - ai - iv, I = v ? null : bv(y.layer, b.left, l);
    i((P) => {
      var N;
      const x = P && P.text === y.text ? P.actions : a.current({
        target: y.layer,
        clientX: (w[0].left + w[0].right) / 2,
        clientY: (w[0].top + w[0].bottom) / 2,
        page: y.page
      }).filter(($) => $.inSelectionBar), M = I !== null;
      let D = { left: 0, top: 0 };
      if (M) {
        const $ = (x.length + 1) * uv, B = (b.top + b.bottom) / 2 - g.top;
        D = { left: I - g.left, top: Math.min(Math.max(B - $ / 2, si), g.height - $ - lv) };
      } else {
        const $ = ((N = c.current) == null ? void 0 : N.offsetWidth) || 220;
        D = { left: Math.min(Math.max(E, $ / 2 + 8), g.width - $ / 2 - 8), top: T >= (v ? cv : si) ? T : S.bottom - g.top + ai };
      }
      return P && P.text === y.text && P.aside === M && Math.abs(P.left - D.left) < 0.5 && Math.abs(P.top - D.top) < 0.5 ? P : { aside: M, ...D, text: y.text, page: y.page, pane: y.pane, actions: x };
    });
  }, []), d = L(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return F(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, w = f == null ? void 0 : f.closest(`.${Oc}`);
    if (!f || !m) return;
    const v = () => {
      w && delete w.dataset.selectPane;
    }, p = (b) => {
      var T, I, A;
      const S = b.target;
      if (S && ((T = c.current) != null && T.contains(S))) return;
      n.current = !1, i(null);
      const E = (A = (I = S == null ? void 0 : S.closest) == null ? void 0 : I.call(S, `[${_e}][${Le}]`)) == null ? void 0 : A.getAttribute(Le);
      r.current = !!(E || ln(S)) && b.button === 0, w && E && b.button === 0 && (w.dataset.selectPane = E);
    }, k = (b) => {
      var T;
      v();
      const S = r.current;
      if (r.current = !1, b.button !== 0 || !S) return;
      const E = ((T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) ?? null;
      Ot(E) && (yv(E), n.current = !0, d());
    }, g = (b) => {
      const S = Ot();
      !S || !b.clipboardData || (b.clipboardData.setData("text/plain", S.text), b.preventDefault());
    }, y = (b) => {
      b.key === "Escape" && n.current && (b.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", k), window.addEventListener("pointercancel", v), document.addEventListener("selectionchange", d), document.addEventListener("copy", g), document.addEventListener("keydown", y), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      v(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", k), window.removeEventListener("pointercancel", v), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", g), document.removeEventListener("keydown", y), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      vv,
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
function vv({ bar: e, onDone: t, ref: n }) {
  const [r, o] = _(!1);
  return F(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ C(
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
        /* @__PURE__ */ C(
          J,
          {
            className: "reader-selection-action",
            title: Ul ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Ea(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h(kr, { ...Pe, "aria-hidden": !0 }) : /* @__PURE__ */ h(Go, { ...Pe, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Zo;
          return /* @__PURE__ */ C(
            J,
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
function ci(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function kv(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Sv = 4e3, Tv = 104;
function jl(e, t) {
  const n = Ot();
  if (!n) return null;
  const r = Br().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Sv), a = r.map((i) => kv(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const m = u.rects[0], w = Fr(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
      return t.add({
        page: u.page,
        pane: f,
        versionId: f === "translated" ? e.versionId : null,
        itemId: (w == null ? void 0 : w.itemId) ?? null,
        rects: u.rects.slice(0, 200),
        text: o,
        color: "yellow"
      });
    });
    return (l = (c = globalThis.getSelection) == null ? void 0 : c.call(globalThis)) == null || l.removeAllRanges(), i;
  }, sames: a, done: a.every(Boolean) };
}
function Ev(e, t, n = null) {
  const r = jl(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Dd,
    onSelect: () => {
      o || a();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Wn,
    onSelect: () => void a()[0].then((s) => {
      s && n(s);
    })
  }] : []];
}
function xv({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = R(null), s = R(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return F(() => {
    if (!c) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, m, w;
      o.current = u, s.current = u, (w = (m = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || w.call(m, { block: "center", behavior: "smooth" });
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
function Mv({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = _(!1);
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ C(J, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(Wn, { ...Pe, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ C(J, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Ea(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Go, { ...Pe, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ C(J, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(Ar, { ...Pe, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Rv() {
  const e = Ge(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = Jn(), [l, u] = _(null), d = R(0), f = R(!1);
  f.current = !!l;
  const { shellEl: m, versionId: w } = e;
  F(() => {
    if (!m || !r) return;
    const T = m.closest(".reader-stage") ?? m, I = (x) => {
      var X, Y, oe, Z;
      if (x.button !== 0 || ((Y = (X = globalThis.getSelection) == null ? void 0 : X.call(globalThis)) == null ? void 0 : Y.isCollapsed) === !1) return;
      const M = Ta(x), D = (Z = (oe = M.target) == null ? void 0 : oe.closest) == null ? void 0 : Z.call(oe, `[${_e}][${Le}]`), N = D ? mn(D) : null;
      if (!N) {
        ln(M.target) && u(null);
        return;
      }
      const $ = ir(t.highlights, N.page, N.pane, w), B = ci($, (M.clientX - N.left) / N.width, (M.clientY - N.top) / N.height);
      u(B ? { highlight: B, left: Math.max(Tv, x.clientX), top: Math.max(8, x.clientY - 42) } : null), B && s(`highlight:${B.id}`, "page");
    }, A = () => u(null), P = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), A());
    };
    return T.addEventListener("click", I), T.addEventListener("scroll", A, { capture: !0, passive: !0 }), document.addEventListener("keydown", P), () => {
      T.removeEventListener("click", I), T.removeEventListener("scroll", A, { capture: !0 }), document.removeEventListener("keydown", P);
    };
  }, [m, r, t.highlights, w, s]);
  const { highlights: v, add: p, remove: k } = t, { regions: g, metadata: y } = e, b = L(() => Ev({ regions: g, metadata: y, versionId: w }, { highlights: v, add: p }, o ? i : null), [g, y, w, v, p, o, i]), S = q(() => ({
    mark: async () => {
      const T = jl({ regions: g, metadata: y, versionId: w }, { highlights: v, add: p });
      return T ? (await Promise.all(T.mark())).filter((A, P) => !!A && !T.sames[P]) : [];
    },
    at: (T, I, A, P) => ci(ir(v, T, I, w), A, P),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: I, note: A }) => (I == null ? void 0 : I.id) === T && A),
    remove: ({ id: T }) => k(T),
    restore: ({ id: T, createdAt: I, ...A }) => p(A)
  }), [g, y, w, v, p, k, n]), E = q(() => r ? {
    menuItems: b,
    pageLayer: ({ page: T, pane: I, width: A, height: P, active: x }) => x && I !== "compare" ? /* @__PURE__ */ h(xv, { highlights: ir(v, T, I, w), width: A, height: P, focus: a, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, I) => ir(v, T, I, w).map(({ id: A, rects: P }) => ({
        kind: "highlight",
        id: A,
        rects: P,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${A}` ? a.serial : void 0
      }))
    }
  } : {}, [r, b, v, w, a, S]);
  return pt(E), /* @__PURE__ */ C(Ee, { children: [
    l ? /* @__PURE__ */ h(
      Mv,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const T = n.find(({ highlight: I }) => (I == null ? void 0 : I.id) === l.highlight.id);
          T && c(T).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Pv = { id: "highlights", title: "高亮", Component: Rv }, Iv = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', cr = 1.5;
function Av(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Nv(e) {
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
function _v({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = q(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, w) => (m.readingOrder ?? 0) - (w.readingOrder ?? 0));
    for (const m of d) {
      const w = Av(m, a);
      if (!w) continue;
      const v = Qe(m, o, "source");
      if (!v || v.box.page !== e) continue;
      const p = tt(v, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = v.pageSize) != null && f.width) && (u = t / v.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: w.content,
          status: "html",
          kind: w.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && w.kind !== "display_formula" ? { font_family: Iv } : void 0,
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
      children: /* @__PURE__ */ h(ma, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Lv = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], li = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Cv() {
  var E;
  const e = Ge(), [t, n] = _(null), [r, o] = _(0), [a, s] = _(!1), i = q(() => Nv(e.regions), [e.regions]), c = ih(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [w, v] = _(null);
  F(() => {
    if (v(null), !m) return;
    const T = new AbortController();
    return Ac(m, T.signal).then((I) => {
      !T.signal.aborted && I && v(I);
    }).catch((I) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => T.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: g, setWorkspace: y, translatedPane: b } = e, S = q(() => {
    const T = (I) => {
      n(I), o(Date.now()), I && g === "translated" && y("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Fd,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ C("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Lv.filter((A) => A.value !== "translated" || p).map((A) => /* @__PURE__ */ h(
            J,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === A.value,
              title: A.hint,
              onClick: () => {
                T(A.value), I();
              },
              children: A.label
            },
            A.label
          )),
          t === "translated" && d ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ C("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              li[d.reason] || li.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              J,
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
          t === "translated" && f ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          b.canHtml ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": b.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  b.setUsePdf(!b.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((A) => !A), t || T("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: A, height: P, pane: x, active: M }) => !M || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        ga,
        {
          source: l.source,
          page: I,
          width: A,
          height: P,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: w
        }
      ) : /* @__PURE__ */ h(
        _v,
        {
          page: I,
          width: A,
          height: P,
          regions: i.get(I) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, g, y, l, a, d, f, u, w, b]);
  return pt(S), null;
}
const $v = { id: "html-page", title: "HTML 页", Component: Cv };
function ql(e, t) {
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
  r.fillStyle = ql(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const zr = ["danger", "accent", "ok"], Wl = [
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
function Kl(e, t) {
  !t || t === Hr(e) ? e.setTool(null) : zr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Vl = (e, t) => zr.includes(e) ? Do(`var(--${e})`, t) : [0, 0, 0];
function Ov({ tool: e, picture: t }) {
  const n = R(null);
  return F(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Vl(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function xa({ ink: e, titles: t, onPick: n }) {
  const r = Hr(e);
  return /* @__PURE__ */ h(Ee, { children: Wl.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    J,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Kl(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(Ov, { tool: o, picture: a })
    },
    o
  )) });
}
function Dv(e) {
  const t = Hr(e), [n, r] = _(null);
  return F(() => {
    var s;
    const o = (s = Wl.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Vl(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Fv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Bv({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ h(xa, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(J, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Qo, { ...ve, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Ar, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(ht, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function zv({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(Bv, { ink: e, page: t, onPick: n }) });
}
function Hv(e) {
  const t = R(e);
  t.current = e, F(() => {
    const n = (r) => {
      if (Fv(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Uv = "danger", Fo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Xl(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const ui = 0.015, Bo = "retainpdf.reader.ink.v1:";
function di(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Bo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function jv(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Bo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Bo + e);
    } catch {
    }
}
function Yl(e, t, n, r, o, a) {
  const s = ui * ui;
  return e.filter((i) => Ma(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Ma(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Jl(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function qv(e) {
  const [t, n] = _(null), [r, o] = _(Uv), [a, s] = _(() => di(e)), i = R(a), c = R([]);
  F(() => {
    const p = di(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = L((p) => {
    i.current = p, s(p), jv(e, p);
  }, [e]), u = L((p) => {
    const k = i.current, g = p(k);
    g !== k && (c.current = [...c.current.slice(-49), k], l(g));
  }, [l]), d = L((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((g) => [...g, { ...p, id: k }]), k;
  }, [u]), f = L((p) => {
    u((k) => [...k, ...p.filter((g) => !k.some(({ id: y }) => y === g.id))]);
  }, [u]), m = L((p) => {
    p.length && u((k) => k.filter((g) => !p.includes(g.id)));
  }, [u]), w = L((p) => {
    u((k) => k.some((g) => g.page === p) ? k.filter((g) => g.page !== p) : k);
  }, [u]), v = L(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return q(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: v, clearPage: w }),
    [t, r, a, d, f, m, v, w]
  );
}
const Wv = "reader-ink-layer";
function Kv(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function fi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Kv(e.points, t, n),
      style: { stroke: Xl(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Vv({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = _(null), c = R(!1), l = o.strokes.filter((k) => Ma(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const g = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - g.left) / Math.max(1, g.width))),
      Math.min(1, Math.max(0, (k.clientY - g.top) / Math.max(1, g.height)))
    ];
  }, m = (k, g) => o.erase(Yl(o.strokes, e, t, k, g, r / Math.max(1, n))), w = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i([[g, y]]);
  }, v = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i((b) => b ? Jl(b, g, y) : [[g, y]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Fo[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      className: Wv,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && a ? { cursor: a } : void 0,
      onPointerDown: w,
      onPointerMove: v,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((k) => /* @__PURE__ */ h(fi, { stroke: k, width: n, height: r }, k.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(fi, { stroke: { tool: o.tool, color: d, width: Fo[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const Xv = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Yv(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: ss,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ C("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(ss, { ...ve }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Xl(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen")
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(zv, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h(Vv, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Ma(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Xv
  };
}
function Jv() {
  const e = Ge(), t = qv(e.resetKey);
  Hv(t);
  const n = Dv(t), r = q(() => Yv(t, n), [t, n]);
  return pt(r), null;
}
const Gv = { id: "ink", title: "画笔", Component: Jv }, Zv = fn(() => import("./ReaderMarkdownPanel-Xt82FTgF.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Gl = { id: "markdown", label: "Markdown", short: "MD", Icon: Bd, needsJob: !0 };
function Qv() {
  const e = Ge(), t = e.activePanel === Gl.id;
  if (!Sa(t)) return null;
  const r = /* @__PURE__ */ h(jn, { fallback: null, children: /* @__PURE__ */ h(Zv, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Kn(r, e.panelHost) : r;
}
const e0 = {
  id: "markdown",
  title: "Markdown",
  Component: Qv,
  panels: [Gl]
}, t0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), n0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), Zl = (e) => `${e.subType || ""}`.toLowerCase();
function Ql(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return qe(e) === "formula" && r ? `$$${dc(r)}$$` : r;
}
function r0(e, t) {
  return e.flatMap((n) => {
    const r = Zl(n);
    if (t0.has(r) || qe(n) === "figure" && !n.source.text.trim()) return [];
    const o = Ql(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...n0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function dM(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: Zl(t) || (t.headingLevel ? "heading" : t.regionType), text: Ql(t, "source") }));
}
function eu(e, t, n) {
  const r = Qe(e, t, n), o = r ? tt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function o0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: a, pane: s, rects: i }) => {
    if (s !== "source" && s !== "translated") return !1;
    const c = eu(r, t, s);
    return (c == null ? void 0 : c.page) === a && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function Ra(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", a = r === "compare" ? o : r, s = eu(t.find((i) => i.itemId === e.ref), n, a);
  return { ref: e.ref, pane: a, page: (s == null ? void 0 : s.page) ?? e.page, box: (s == null ? void 0 : s.rect) ?? null, quote: a === o ? e.quote : "" };
}
function a0(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = t(o.id);
    if (a === null || !o.sources.length) continue;
    const s = Ra(o.sources[0], n);
    if (!s.box) continue;
    const i = `${s.pane}:${s.ref}`, c = r.get(i) ?? { key: i, page: s.page, pane: s.pane, box: s.box, ids: [], left: 0 };
    a ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += a ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function fM(e, t, n) {
  const r = e.length ? fa(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, a) => {
    if (o.page > n) return [];
    const s = r.slice(a + 1).find((i) => i.level <= o.level);
    return !s || s.page >= n ? [{ title: o.title, from: o.page, to: (s == null ? void 0 : s.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, a) => a.level - o.level || a.from - o.from).map(({ title: o, from: a, to: s }) => ({ title: o, from: a, to: s }));
}
function s0({ body: e, inline: t = !1, className: n = "" }) {
  const r = R(null);
  return Sl(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const i0 = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function c0({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ C(Ee, { children: [
    e.map((r, o) => /* @__PURE__ */ C("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(s0, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function l0({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: i0(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      label: `做过 ${s.ids.length} 题${s.left ? `，${s.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(c0, { questions: c, left: s.left, onAgain: l }),
      away: l
    };
  });
}
function u0({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const lr = { questions: [], attempts: [] }, oo = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Xt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const a = new Set(o.map(({ id: s }) => s));
    return [...r.filter(({ id: s }) => !a.has(s)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function d0(e, t, n) {
  const [r, o] = _(lr), [a, s] = _("loading"), [i, c] = _(""), l = R(lr), u = R(null), d = R(t);
  d.current = t;
  const f = L(async () => {
    if (!(!e || !t)) {
      s("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((E) => Xt(S, E)), s("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        s("failed"), c(`以前的题没读出来：${oo(S)}`);
      }
    }
  }, [e, t]);
  F(() => {
    o(lr), c(""), f();
  }, [f]);
  const m = L(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = lr, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (E) => {
      u.current = null, l.current = Xt(S, l.current), c(`没存下来：${oo(E)}`);
    }));
  }, [e]), w = L((S) => {
    o((E) => Xt(E, S)), l.current = Xt(l.current, S), m();
  }, [m]), v = R(r);
  v.current = r;
  const p = L((S) => {
    const E = new Set(S), T = (P) => ({ questions: P.questions.filter(({ id: x }) => !E.has(x)), attempts: P.attempts.filter(({ questionId: x }) => !E.has(x)) }), I = { questions: v.current.questions.filter(({ id: P }) => E.has(P)), attempts: v.current.attempts.filter(({ questionId: P }) => E.has(P)) };
    if (!e || !I.questions.length) return;
    const A = t;
    l.current = T(l.current), o(T), (async () => {
      try {
        await u.current;
        for (const P of S) await e.remove(P);
      } catch (P) {
        if (d.current !== A) return;
        o((x) => Xt(x, I)), c(`没删成：${oo(P)}`);
        return;
      }
      d.current === A && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(I), d.current === A && o((P) => Xt(I, P));
      });
    })();
  }, [e, t, n]), k = L(() => {
    a === "failed" && f(), m();
  }, [a, f, m]), g = L((S) => w({ questions: [...S] }), [w]), y = L((S) => w({ attempts: [S] }), [w]), b = q(() => cf(r.attempts), [r.attempts]);
  return q(() => ({ ...r, status: a, records: b, problem: i, retry: k, add: g, record: y, remove: p }), [r, a, b, i, k, g, y, p]);
}
const hi = 12, f0 = (e, t, n) => Math.max(t, Math.min(e, n));
function hM({ room: e, page: t, source: n, width: r, height: o }) {
  const a = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return a;
  const s = f0(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, a.top), i = t.right + hi;
  if (i + r <= e.right) return { left: i, top: s };
  const c = t.left - hi - r;
  return c >= e.left ? { left: c, top: s } : a;
}
function h0({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const a = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(a / 2, 120));
}
const m0 = /[\p{L}\p{N}]/u;
function tu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const a of r.normalize("NFKC").toLowerCase()) m0.test(a) && t.push({ char: a, start: n, end: o });
    n = o;
  }
  return t;
}
function p0(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: a, end: s } of tu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: a, end: s });
      t.text += o;
    }
  return t;
}
function g0(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => tu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const ur = 12;
function ao(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < ur * 2) return null;
  const o = e.indexOf(t.slice(0, ur), n);
  if (o < 0) return null;
  const a = e.indexOf(t.slice(-ur), o);
  return a >= 0 && a - o < t.length * 1.5 ? [o, a + ur] : null;
}
function y0(e, t, n = () => !0) {
  const r = g0(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: a } = p0(e), [s, ...i] = r;
  for (let c = 0, l = ao(o, s, c); l; c = l[0] + 1, l = ao(o, s, c)) {
    let u = l[1];
    for (const f of i) {
      const m = ao(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(a[l[0]].node, a[l[0]].start), d.setEnd(a[u - 1].node, a[u - 1].end), n(d)) return d;
  }
  return null;
}
const mi = 30, b0 = 120, nu = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function w0(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function ru(e, t) {
  var r;
  const n = nu(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Dt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Dt(t.page, t.pane))) ?? null;
}
const pi = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = ln(e);
  return o ? o.project(r) : r;
};
function gi(e, t, n = []) {
  const r = t && ru(e, t), o = r && mn(r), a = o && pi(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!a) return null;
  const s = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => pi(r, o, i) ?? []);
  return {
    page: a,
    source: s.length ? { left: Math.min(...s.map((i) => i.left)), top: Math.min(...s.map((i) => i.top)), right: Math.max(...s.map((i) => i.right)), bottom: Math.max(...s.map((i) => i.bottom)) } : null
  };
}
function v0(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && mn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = zl(Bl(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, a = t.box, s = y0(n, t.quote, (i) => {
    const c = o(i)[0];
    return !a || !!(c && c.y + c.h > a.y - 0.01 && c.y < a.y + a.h + 0.01);
  });
  return s ? o(s) : [];
}
function k0(e) {
  const t = R(e);
  t.current = e;
  const [n, r] = _([]), o = R(0), a = L(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), s = L(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((w) => Ra(w, t.current)), [d] = u;
    if (!d) return;
    gi(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (w) => {
      var y, b, S;
      const { shellEl: v } = t.current, p = nu(t.current), k = (y = gi(t.current, d, w)) == null ? void 0 : y.source;
      if (!v || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const g = h0({ room: w0(p), source: k, card: ((b = c()) == null ? void 0 : b.getBoundingClientRect()) ?? null });
      g && ((S = v.scrollTo) == null || S.call(v, { top: v.scrollTop + g, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let w = 0; w <= mi; w += 1) {
      const v = w === mi;
      if (u.forEach((p, k) => {
        if (m[k]) return;
        const g = ru(t.current, p), y = p.quote && g ? v0(g, p) : p.quote ? null : [];
        if (y === null && !v) return;
        const b = y != null && y.length ? y : p.box ? [p.box] : [], S = g != null && g.closest(".reader-book") ? g.getAttribute(Le) : p.pane;
        m[k] = { page: p.page, pane: S, rects: b }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(b);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (w === 0 && f([]), await new Promise((p) => setTimeout(p, b0)), o.current !== l)) return;
    }
  }, []);
  return F(() => () => {
    o.current += 1;
  }, []), q(() => ({ marks: n, show: s, clear: a }), [n, s, a]);
}
const S0 = fn(() => import("./QuizCard-0xcyL1jJ.js")), T0 = fn(() => import("./QuizReview-Cywg9rjy.js")), E0 = "(max-width: 899px)";
function x0() {
  try {
    const e = Je();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? uf() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function M0() {
  const e = Ge(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: a, closePanel: s } = e, { offerUndo: i, top: c, margin: l } = Jn(), u = q(x0, []), d = d0(u.learning, t, i), f = k0(e), [m, w] = _(null), v = R(0);
  F(() => w(null), [n]);
  const p = L((N) => {
    v.current += 1, w({ ...N, serial: v.current });
  }, []), k = L(() => w(null), []), g = L((N) => {
    const $ = Ot(), B = $ ? Br() : [], X = N.target.closest(`[${_e}]`), Y = X && mn(X), oe = ($ == null ? void 0 : $.pane) ?? ((Y == null ? void 0 : Y.pane) === "translated" ? "translated" : "source");
    let Z = $ ? o0(r, o, B) : [];
    if (!Z.length && Y) {
      const ae = Fr(r, o, oe, Y.page, { x: (N.clientX - Y.left) / Y.width, y: (N.clientY - Y.top) / Y.height });
      Z = ae ? [ae.itemId] : [];
    }
    return lf(r0(r, oe), Z, { pane: oe, selection: $ == null ? void 0 : $.text });
  }, [r, o]), { questions: y, records: b, status: S } = d, E = !!u.learning, T = L((N) => {
    if (!E || !N.target.closest(`[${_e}]`)) return [];
    const $ = r.length ? g(N) : null, B = new Set($ == null ? void 0 : $.focus), X = y.filter((Z) => Z.focus.some((ae) => B.has(ae))), Y = [...X.filter(({ id: Z }) => {
      var ae;
      return ((ae = b.get(Z)) == null ? void 0 : ae.last) !== "right";
    }), ...X.filter(({ id: Z }) => {
      var ae;
      return ((ae = b.get(Z)) == null ? void 0 : ae.last) === "right";
    })].map(({ id: Z }) => Z), oe = t ? r.length ? $ ? S === "loading" ? "题库还没读好，等一下" : !Y.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: zd,
      disabled: oe || void 0,
      onSelect: () => {
        var ae, G;
        if (!$) return;
        const Z = $.blocks.find((me) => me.ref === $.focus[0]);
        (G = (ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) == null || G.removeAllRanges(), p({ kind: "ask", ids: Y, material: $, spot: Z ? Ra({ ref: Z.ref, page: Z.page, quote: "", pane: $.pane }, { regions: r, metadata: o, visibleMode: a }) : null });
      }
    }];
  }, [E, t, r, o, a, g, y, b, S, u, p]), I = q(() => a0(y, (N) => {
    const $ = b.get(N);
    return $ ? $.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: a }), [y, b, r, o, a]), A = L((N) => p({ kind: "review", ids: N.ids, material: null, spot: null }), [p]), P = q(() => l0({ dots: I, questions: y, open: l.open, setOpen: l.setOpen, onOpen: A }), [I, y, l, A]), { marks: x } = f, M = q(() => ({
    menuItems: T,
    margin: P,
    ...x.length ? {
      pageLayer: ({ page: N, pane: $, width: B, height: X, active: Y }) => Y ? /* @__PURE__ */ h(u0, { marks: x.filter((oe) => oe.page === N && oe.pane === $), width: B, height: X }) : null
    } : {},
    ...x.length ? {
      book: { paint: (N, $) => x.filter((B) => B.page === N && B.pane === $).map(({ rects: B }, X) => ({ kind: "highlight", id: `quiz-${X}`, rects: B })) }
    } : {}
  }), [T, x, P]);
  pt(M);
  const D = L((N) => {
    var $;
    ($ = globalThis.matchMedia) != null && $.call(globalThis, E0).matches && s(), p({ kind: "review", ids: N, material: null, spot: null });
  }, [p, s]);
  return /* @__PURE__ */ C(jn, { fallback: null, children: [
    m ? /* @__PURE__ */ h(S0, { session: m, book: d, port: u.ask, source: f, onClose: k }, m.serial) : null,
    c.host && E && t ? Kn(/* @__PURE__ */ h(T0, { book: d, onStart: D, onTaken: c.setTaken }), c.host) : null
  ] });
}
const R0 = { id: "quiz", title: "考考我", Component: M0 };
function P0() {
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
const yi = { figure: "图", table: "表", formula: "公式", text: "文字" }, Mt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Pa(e, t, n) {
  const r = Qe(e, t, n), o = r ? tt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = il({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function I0(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = Qe(u, t, n), f = d ? tt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = il({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function A0(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function N0(e, t) {
  const n = (o) => {
    const a = qe(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function _0({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var P;
  const c = t.find((x) => x.itemId === e) ?? null, l = q(() => c ? N0(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = _(Mt.indexOf(1)), m = Mt[d], w = R(null), [v, p] = _(0);
  Ce(() => {
    const x = w.current;
    if (!x) return;
    const M = () => p(x.clientWidth);
    M();
    const D = typeof ResizeObserver == "function" ? new ResizeObserver(M) : null;
    return D == null || D.observe(x), () => D == null ? void 0 : D.disconnect();
  }, []);
  const k = L((x) => {
    const M = l[u + x];
    M && s(M.itemId);
  }, [l, u, s]);
  F(() => {
    const x = (M) => {
      if (M.key === "Escape")
        M.preventDefault(), i();
      else if (M.key === "ArrowLeft")
        M.preventDefault(), k(-1);
      else if (M.key === "ArrowRight")
        M.preventDefault(), k(1);
      else if (M.key === "+" || M.key === "=")
        M.preventDefault(), f((D) => Math.min(Mt.length - 1, D + 1));
      else if (M.key === "-" || M.key === "_")
        M.preventDefault(), f((D) => Math.max(0, D - 1));
      else if (M.key === "0")
        M.preventDefault(), f(Mt.indexOf(1));
      else
        return;
      M.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, k]), F(() => {
    const x = w.current;
    if (!x) return;
    const M = (D) => {
      !D.ctrlKey && !D.metaKey || (D.preventDefault(), f((N) => Math.max(0, Math.min(Mt.length - 1, N + (D.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", M, { passive: !1 }), () => x.removeEventListener("wheel", M);
  }, []);
  const g = R(null);
  if (!c) return null;
  const y = qe(c), b = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && a ? r.source : r[x]) ?? null,
    where: Pa(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, E = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, E * 0.9) - 56 - 32 - (b.length > 1 ? 26 : 0), I = b.length ? A0(Math.max(120, (v - S * (b.length - 1) - 32) / b.length), T, b.map((x) => x.where.aspect)) : 0, A = ((P = b[0]) == null ? void 0 : P.where.page) ?? c.source.page;
  return /* @__PURE__ */ C("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${yi[y] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ C("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ C("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ C("span", { className: "reader-zoom-title", children: [
          yi[y] ?? "这一块",
          " · 第 ",
          A,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ C("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h(ea, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(bc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ h(wc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ C(J, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Mt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Mt.length - 1, onClick: () => f((x) => Math.min(Mt.length - 1, x + 1)), children: /* @__PURE__ */ h(vc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(ht, { ...ve, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: w,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const M = w.current;
            !M || x.button !== 0 || (g.current = { x: x.clientX, y: x.clientY, left: M.scrollLeft, top: M.scrollTop }, M.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const M = w.current, D = g.current;
            !M || !D || (M.scrollLeft = D.left - (x.clientX - D.x), M.scrollTop = D.top - (x.clientY - D.y));
          },
          onPointerUp: () => {
            g.current = null;
          },
          children: b.length && v ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: b.map(({ pane: x, pdf: M, where: D }) => /* @__PURE__ */ C("figure", { className: "reader-zoom-column", children: [
            b.length > 1 ? /* @__PURE__ */ h("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && a ? /* @__PURE__ */ h(ou, { layout: a, pdf: M, where: D, cssWidth: I * m }) : /* @__PURE__ */ h(
              Xn,
              {
                className: "reader-zoom-canvas",
                pdf: M,
                page: D.page,
                region: D.fraction,
                cssWidth: I * m,
                label: `${x === "source" ? "原文" : "译文"}第 ${D.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: v ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function ou({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ C("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Xn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          ga,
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
const L0 = 4e3;
function C0(e, t, n, r, o) {
  let a = null, s = 1 / 0;
  for (const i of e) {
    if (!Pr(i)) continue;
    const c = Qe(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? tt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < s && (a = i, s = l.width * l.height);
  }
  return a;
}
function $0(e, { target: t, clientX: n, clientY: r, page: o }) {
  const a = t.closest(`[${_e}]`);
  if (!a || o < 1) return null;
  const s = a.getAttribute(Le) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Pr(i)) return { region: i, pane: s };
  const c = a.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = C0(e.regions, e.metadata, s, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: s } : null;
}
async function O0(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", a = Pa(t, e.metadata, o);
  if (!a) throw new Error("这一块在书页上的位置认不出来");
  return ka({ source: e.pdfDocuments.source, translated: r }, { page: a.page, pane: o, region: a.fraction });
}
function D0(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: kc }, a = Ot();
  if (a) {
    const w = a.text.slice(0, L0), v = (f = Br()[0]) == null ? void 0 : f.rects[0], p = v ? Fr(e.regions, e.metadata, a.pane, a.page, { x: v.x + Math.min(v.w, 0.01), y: v.y + v.h / 2 }) : null, k = { page: a.page, pane: a.pane, ...p ? { itemId: p.itemId } : {} }, g = (y) => {
      var b, S;
      (S = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) == null || S.removeAllRanges(), n(y);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => g({ kind: "quote", text: w, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => g({ kind: "teach", text: w, source: k }) }
    ];
  }
  const s = $0(e, t);
  if (!s) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = s, l = { page: ((m = Pa(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => O0(e, i, c), d = qe(i) === "formula" ? dc(kd(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const F0 = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, B0 = fn(() => import("./ReaderWhiteboardPanel-DEjDPr2z.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), zo = { id: "whiteboard", label: "白板", short: "白板", Icon: kc, needsJob: !1 };
function z0() {
  const e = Ge(), t = e.activePanel === zo.id, n = Sa(t), { resetKey: r, regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = q(() => P0(), [r]), d = q(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = L((T) => {
    u.put(T), l(zo.id);
  }, [u, l]), [m, w] = _(!1), v = L(() => w(!1), []);
  F(() => {
    t || w(!1);
  }, [t]);
  const p = ({ page: T, pane: I, region: A, canvas: P }) => {
    w(!1), f({ kind: "picture", source: { page: T, pane: I }, picture: () => ka({ ...i, loadTranslated: c.loadPdf }, { page: T, pane: I, region: A, canvas: P }) });
  }, k = q(() => ({
    onCrop: () => w(!0),
    ...t && F0() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [g, y] = _(""), b = L((T) => D0({ regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, a, s, i, c, f, d]), S = q(() => ({ menuItems: b, takesPointer: m }), [b, m]);
  if (pt(S), !n) return null;
  const E = /* @__PURE__ */ h(jn, { fallback: null, children: /* @__PURE__ */ h(B0, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: y }) });
  return /* @__PURE__ */ C(Ee, { children: [
    e.panelHost ? Kn(E, e.panelHost) : E,
    m ? /* @__PURE__ */ h(Cl, { then: "放上白板", onDone: p, onCancel: v }) : null,
    g && !t ? /* @__PURE__ */ C("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      g,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const H0 = {
  id: "whiteboard",
  title: "白板",
  Component: z0,
  panels: [zo]
}, au = "reader-xref", Ho = "data-xref", Mn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, U0 = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Mn})`), j0 = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Uo(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function q0(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function W0(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function K0(e, t, n) {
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
function V0(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function X0(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = qe(r), s = W0(r);
    if (a === "formula") {
      for (const w of s.matchAll(j0)) {
        const v = Uo(w[1]);
        v && n({ key: `equation:${v}`, kind: "equation", label: v, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = U0.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = q0(i[1]), u = Uo(i[2]), d = K0(e, o, l), f = [...d.map((w) => w.itemId), r.itemId], m = new Map(e.map((w, v) => [w.itemId, v]));
    f.sort((w, v) => (m.get(w) ?? 0) - (m.get(v) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: V0(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const Y0 = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Mn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Mn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Mn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Mn})\s*[）)]`, "g"), kind: () => "equation" }
];
function J0(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Y0) {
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
function G0(e, t) {
  return J0(e, t).map((n) => ({ start: n.start, end: n.end, className: au, attrs: { [Ho]: n.key } }));
}
const Z0 = { figure: "图", table: "表", equation: "式" };
function bi(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Z0[e.kind]} ${e.label}`;
}
const Q0 = 380, ek = 320, Yt = 8;
function tk(e, t, n) {
  const r = Math.max(Yt, Math.min(e.left, n.width - t.width - Yt)), o = e.bottom + Yt, a = o + t.height <= n.height - Yt ? o : Math.max(Yt, e.top - Yt - t.height);
  return { left: r, top: a };
}
function nk({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((m) => t.find((w) => w.itemId === m)).filter((m) => !!m);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of s) {
    const w = m === "translated" && !r.translated ? o : null, v = w ? r.source : r[m], p = v ? I0(a, n, m) : null;
    if (v && p) {
      i = { pdf: v, where: p, layout: w };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Q0, ek / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = tk(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ C("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ C("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: bi(e.target) }),
      /* @__PURE__ */ C("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(ou, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Xn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: bi(e.target) })
  ] });
}
const rk = 250;
function ok(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function ak(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function sk({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = _(null), [s, i] = _({ back: [], forward: [] }), c = R(s);
  c.current = s;
  const l = R(null), u = R({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: m, primaryPane: w } = u.current;
    return rn(m, w);
  }, []);
  F(() => {
    if (!e) return;
    const m = (y) => {
      var b, S;
      return (S = (b = y.target) == null ? void 0 : b.closest) == null ? void 0 : S.call(b, `.${au}`);
    }, w = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, v = (y) => {
      var T;
      const b = m(y);
      if (!b) return;
      const S = u.current.index.get(b.getAttribute(Ho) || "");
      if (!S) return;
      const E = ((T = b.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      w(), l.current = window.setTimeout(() => {
        const I = b.getBoundingClientRect();
        a({ target: S, pane: E, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, rk);
    }, p = (y) => {
      const b = m(y);
      !b || b.contains(y.relatedTarget) || (w(), a(null));
    }, k = (y) => {
      var I, A;
      const b = m(y);
      if (!b || y.button !== 0 || y.metaKey || y.ctrlKey || y.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(b.getAttribute(Ho) || "");
      if (!S) return;
      y.preventDefault(), y.stopPropagation(), w(), a(null);
      const E = ((A = b.closest("[data-reader-pane]")) == null ? void 0 : A.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((P) => ok(P, T)), u.current.follow(S, E);
    }, g = () => {
      w(), a(null);
    };
    return e.addEventListener("pointerover", v), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", g, { passive: !0 }), () => {
      w(), e.removeEventListener("pointerover", v), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", g);
    };
  }, [e, d]);
  const f = L((m) => {
    const w = d();
    if (!w) return !1;
    const v = ak(c.current, w, m);
    if (!v) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return Bt(p, v.to, "auto", k) ? (i(v.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const ik = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function ck() {
  const e = Ge(), t = q(() => X0(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((s, i) => n(s.itemId, i, "引用"), [n]), o = sk({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = q(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => G0(s, t) : void 0,
    shortcuts: ik
  }), [t]);
  return pt(a), /* @__PURE__ */ C(Ee, { children: [
    o.preview ? /* @__PURE__ */ h(nk, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ C(J, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(fc, { ...Pe, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const lk = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: ck }, wi = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), su = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, uk = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function dk(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function so([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function st(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? dk(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function lt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function vi(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function fk(e) {
  return e.role === "reviewer" ? `审校${so(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${so(e.range)}` : `翻译${so(e.range)}`;
}
function hk(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${su[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = st(l, r, u.map((d) => d.id), (d) => lt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = st(c, r, [l], (d) => lt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return st({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: fk(l) }, r, o, (m) => lt(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return st(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return st(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => lt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = st(a, r, t.ok_ids, (f) => lt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = st(u, r, d, (f) => lt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = st(a, r, o, (u) => lt(u, n, `${uk[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = st(a, r, o.slice(0, 1), (l) => lt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? vi(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = st(a, r, o.slice(0, 1), (l) => lt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? vi(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = st(a, r, o.slice(0, 1), (l) => lt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function mk(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function pk(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const gk = su, yk = 1800;
function bk() {
  let e = wi, t = [];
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
      s && t.push(a), e = hk(e, a), o();
    },
    finish() {
      e = mk(e), o();
    },
    reset(a = !0) {
      e = wi, a || (t = []), o();
    },
    recorded: () => t
  };
}
function wk(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), yk) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function iu(e, t) {
  return Wt(e.subscribe, () => e.get().pages[t]);
}
function vk(e) {
  return Wt(e.subscribe, e.get);
}
function kk({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = q(() => bk(), [r]), a = Wt(o.subscribe, () => o.get().started), [s, i] = _(!0), [c, l] = _(/* @__PURE__ */ new Map()), [u, d] = _(!1), f = R(null), [m, w] = _("");
  F(() => {
    n && w(r);
  }, [n, r]);
  const v = m === r;
  F(() => {
    if (!e || !t || !v) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (g) => o.push(g) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, v, o]), F(() => {
    if (!a || !t) return;
    const k = Mc();
    if (!k) return;
    const g = new AbortController();
    return k.fetchLayout(t, { signal: g.signal }).then(
      (y) => l(new Map(y.pages.map((b) => [b.page_idx, b]))),
      () => {
      }
    ), () => g.abort();
  }, [a, t]), F(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = L((k) => {
    var g;
    (g = f.current) == null || g.call(f), i(!0), d(!0), f.current = wk(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const Sk = 58;
function Tk(e) {
  const [t, n] = _(null);
  return Ce(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + Sk, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Ek({ trace: e, shellEl: t, total: n }) {
  const r = vk(e.store), o = Tk(t), [a, s] = _(0);
  if (F(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const w of Object.values(m.items)) (w.status === "done" || w.status === "skipped" || w.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Kn(
    /* @__PURE__ */ C(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ C("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${a}`),
            /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ C(Ee, { children: [
              /* @__PURE__ */ C(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(Hd, { ...ta, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(J, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(ht, { ...Pe, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const xk = 45, Mk = 0.9;
function Rk() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Pk(e, t = !0) {
  const n = [...e], r = !t || Rk() || typeof requestAnimationFrame != "function", [o, a] = _(r ? n.length : 0), s = R(e), i = R(o);
  return F(() => {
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
      const w = c - i.current, v = Math.max(xk, w / Mk);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(v * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const ki = {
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
function Ik(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Ak({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Pk(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function Nk({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ C("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ C("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(J, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(ht, { ...Pe, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ C("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function _k({ store: e, pageIdx: t }) {
  const n = iu(e, t);
  if (!n) return null;
  const { done: r, active: o } = pk(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${gk[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ C("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Lk({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ C("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Ik(t) ? /* @__PURE__ */ h(Ak, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(J, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${ki.skipped} · ${t.note}` : ki[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(Nk, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Ck({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = iu(e, o), [s, i] = _(null), c = R(e.get().fxSeq);
  if (F(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ C("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(Lk, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(_k, { store: e, pageIdx: o })
  ] });
}
function $k() {
  const e = Ge(), t = q(() => {
    try {
      return Je().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = kk({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = q(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = q(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Ud,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(Ck, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return pt(l), o && a ? /* @__PURE__ */ h(Ek, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const Ok = { id: "translation-trace", title: "翻译过程", Component: $k }, Ur = [Gv, e0, Vw, nv, lk, Pv, Fw, R0, H0, Ok, $v];
function Ia(e = Ur) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Dk(e, t = Ur) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function Fk(e) {
  const t = Ve(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ee, { children: (e.tabs ?? Ia()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
    const u = n === s, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      ft,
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
function Bk(e) {
  const t = Ve(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Ia().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ C("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: w }) => /* @__PURE__ */ C(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${l} 需打开任务阅读` : l,
        disabled: d,
        onClick: w,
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
        children: /* @__PURE__ */ h(ht, { ...ve, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function zk(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Hk(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Uk(e) {
  return e / 100 * window.innerHeight;
}
function jk(e) {
  return e / 100 * window.innerWidth;
}
function qk(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function Rn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = qk(n);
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
      r = Hk(t, o);
      break;
    }
    case "em": {
      r = zk(t, o);
      break;
    }
    case "vh": {
      r = Uk(o);
      break;
    }
    case "vw": {
      r = jk(o);
      break;
    }
  }
  return r;
}
function Ke(e) {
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
      const u = Rn({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Ke(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = Rn({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Ke(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = Rn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Ke(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = Rn({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      l = Ke(u / n * 100);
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
function Ne(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function qo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Wk : Kk
  );
}
function Wk(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Kk(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function cu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function lu(e, t) {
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
function Vk({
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
    const { x: i, y: c } = lu(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Ne(o, "No rect found"), o;
}
let dr;
function Xk() {
  return dr === void 0 && (typeof matchMedia == "function" ? dr = !!matchMedia("(pointer:coarse)").matches : dr = !1), dr;
}
function uu(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = qo(
    n,
    Array.from(t.children).filter(cu).map((w) => ({ element: w }))
  ).map(({ element: w }) => w), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let w = -1;
    for (const v of a)
      v.hasAttribute("data-panel") && (w++, v.hasAttribute("data-disabled") || (d++, l === -1 && (l = w), u = w));
  }
  if (d > 1) {
    let w = -1;
    for (const v of a)
      if (v.hasAttribute("data-panel")) {
        w++;
        const p = r.find(
          (k) => k.element === v
        );
        if (p) {
          if (f) {
            const k = f.element.getBoundingClientRect(), g = v.getBoundingClientRect();
            let y;
            if (c) {
              const b = n === "horizontal" ? new DOMRect(
                k.right,
                k.top,
                0,
                k.height
              ) : new DOMRect(
                k.left,
                k.bottom,
                k.width,
                0
              ), S = n === "horizontal" ? new DOMRect(g.left, g.top, 0, g.height) : new DOMRect(g.left, g.top, g.width, 0);
              switch (m.length) {
                case 0: {
                  y = [
                    b,
                    S
                  ];
                  break;
                }
                case 1: {
                  const E = m[0], T = Vk({
                    orientation: n,
                    rects: [k, g],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  y = [
                    E,
                    T === k ? S : b
                  ];
                  break;
                }
                default: {
                  y = m;
                  break;
                }
              }
            } else
              m.length ? y = m : y = [
                n === "horizontal" ? new DOMRect(
                  k.right,
                  g.top,
                  g.left - k.right,
                  g.height
                ) : new DOMRect(
                  g.left,
                  k.bottom,
                  g.width,
                  g.top - k.bottom
                )
              ];
            for (const b of y) {
              let S = "width" in b ? b : b.element.getBoundingClientRect();
              const E = Xk() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < E) {
                const I = E - S.width;
                S = new DOMRect(
                  S.x - I / 2,
                  S.y,
                  S.width + I,
                  S.height
                );
              }
              if (S.height < E) {
                const I = E - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - I / 2,
                  S.width,
                  S.height + I
                );
              }
              const T = w <= l || w > u;
              !i && !T && s.push({
                group: e,
                groupSize: un({ group: e }),
                panels: [f, p],
                separator: "width" in b ? void 0 : b,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (v.hasAttribute("data-separator")) {
        v.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (k) => k.element === v
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return s;
}
var Pt;
class du {
  constructor() {
    rs(this, Pt, {});
  }
  addListener(t, n) {
    const r = pn(this, Pt)[t];
    return r === void 0 ? pn(this, Pt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = pn(this, Pt)[t];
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
    os(this, Pt, {});
  }
  removeListener(t, n) {
    const r = pn(this, Pt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
Pt = new WeakMap();
let on = {
  cursorFlags: 0,
  state: "inactive"
};
const Aa = new du();
function Ht() {
  return on;
}
function Yk(e) {
  return Aa.addListener("change", e);
}
function Jk(e) {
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
const Gk = (e) => e, io = () => {
}, fu = 1, hu = 2, mu = 4, pu = 8, Si = 3, Ti = 12;
let fr;
function Ei() {
  return fr === void 0 && (fr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (fr = !0)), fr;
}
function Zk({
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
        if (e && Ei()) {
          const a = (e & fu) !== 0, s = (e & hu) !== 0, i = (e & mu) !== 0, c = (e & pu) !== 0;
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
    return Ei() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const xi = /* @__PURE__ */ new WeakMap();
function Na(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = xi.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ht();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Zk({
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
  xi.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let dt = /* @__PURE__ */ new Map();
const gu = new du();
function Qk(e) {
  dt = new Map(dt), dt.delete(e);
}
function Mi(e, t) {
  for (const [n] of dt)
    if (n.id === e)
      return n;
}
function _t(e, t) {
  for (const [n, r] of dt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Kt() {
  return dt;
}
function _a(e, t) {
  return gu.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Et(e, t, n) {
  const r = dt.get(e);
  dt = new Map(dt), dt.set(e, t), gu.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function yu(e) {
  const t = Ht();
  let n = !1;
  switch (t.state) {
    case "active":
      an({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Na(e), n = !0, t.hitRegions.forEach((r) => {
        const o = _t(r.group.id, !0);
        Et(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ri(e) {
  e.defaultPrevented || yu(e.currentTarget);
}
function eS(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = lu(n, a.rect);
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
function tS(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function nS(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Ai(e),
    b: Ai(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ne(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ii(Pi(n.a)),
    b: Ii(Pi(n.b))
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
const rS = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function oS(e) {
  const t = getComputedStyle(bu(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function aS(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || oS(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || rS.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Pi(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ne(n, "Missing node"), aS(n)) return n;
  }
  return null;
}
function Ii(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Ai(e) {
  const t = [];
  for (; e; )
    t.push(e), e = bu(e);
  return t;
}
function bu(e) {
  const { parentNode: t } = e;
  return tS(t) ? t.host : t;
}
function sS(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function iS({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!cu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (nS(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (sS(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function La(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = uu(o), s = eS(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && iS({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function cS(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function He(e, t, n = 0) {
  return Math.abs(Ke(e) - Ke(t)) <= n;
}
function ut(e, t) {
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
  if (ut(r, c) < 0)
    if (a) {
      const l = (o + c) / 2;
      ut(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ke(r), r;
}
function Fn({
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
  Ne(u != null, "Invalid first pivot index"), Ne(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const v = e < 0 ? d : u, p = n[v];
        Ne(
          p,
          `Panel constraints not found for index ${v}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: g,
          minSize: y = 0
        } = p;
        if (g) {
          const b = i[v];
          if (Ne(
            b != null,
            `Previous layout not found for panel index ${v}`
          ), He(b, k)) {
            const S = y - b;
            ut(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const v = e < 0 ? u : d, p = n[v];
        Ne(
          p,
          `No panel constraints found for index ${v}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: g,
          minSize: y = 0
        } = p;
        if (g) {
          const b = i[v];
          if (Ne(
            b != null,
            `Previous layout not found for panel index ${v}`
          ), He(b, y)) {
            const S = b - k;
            ut(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const v = e < 0 ? d : u, p = n[v];
      Ne(
        p,
        `Panel constraints not found for index ${v}`
      );
      const k = i[v], { collapsible: g, collapsedSize: y, minSize: b } = p;
      if (g && ut(k, b) < 0)
        if (e > 0) {
          const S = b - y, E = S / 2, T = k + e;
          ut(T, b) < 0 && (e = ut(e, E) <= 0 ? 0 : S);
        } else {
          const S = b - y, E = 100 - S / 2, T = k - e;
          ut(T, b) < 0 && (e = ut(100 + e, E) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const v = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, k = 0;
    for (; ; ) {
      const y = i[p];
      Ne(
        y != null,
        `Previous layout not found for panel index ${p}`
      );
      const b = tn({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: y,
        size: 100
      }) - y;
      if (k += b, p += v, p < 0 || p >= n.length)
        break;
    }
    const g = Math.min(Math.abs(e), Math.abs(k));
    e = e < 0 ? 0 - g : g;
  }
  {
    let v = e < 0 ? u : d;
    for (; v >= 0 && v < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), k = i[v];
      Ne(
        k != null,
        `Previous layout not found for panel index ${v}`
      );
      const g = k - p, y = tn({
        overrideDisabledPanels: s,
        panelConstraints: n[v],
        prevSize: k,
        size: g
      });
      if (!He(k, y) && (f += k - y, l[v] = y, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? v-- : v++;
    }
  }
  if (cS(c, l))
    return o;
  {
    const v = e < 0 ? d : u, p = i[v];
    Ne(
      p != null,
      `Previous layout not found for panel index ${v}`
    );
    const k = p + f, g = tn({
      overrideDisabledPanels: s,
      panelConstraints: n[v],
      prevSize: p,
      size: k
    });
    if (l[v] = g, !He(g, k)) {
      let y = k - g, b = e < 0 ? d : u;
      for (; b >= 0 && b < n.length; ) {
        const S = l[b];
        Ne(
          S != null,
          `Previous layout not found for panel index ${b}`
        );
        const E = S + y, T = tn({
          overrideDisabledPanels: s,
          panelConstraints: n[b],
          prevSize: S,
          size: E
        });
        if (He(S, T) || (y -= T - S, l[b] = T), He(y, 0))
          break;
        e > 0 ? b-- : b++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (v, p) => p + v,
    0
  );
  if (!He(m, 100, 0.1))
    return o;
  const w = Object.keys(o);
  return l.reduce((v, p, k) => (v[w[k]] = p, v), {});
}
function Ut(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ut(e[n], t[n]) !== 0)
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
      Ne(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Ne(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Ne(l != null, `No layout data found for index ${i}`);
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
      Ne(c != null, `No layout data found for index ${i}`);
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
function wu({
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
        separatorToPanels: w
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: m,
          layout: f,
          separatorToPanels: w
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
    const f = a(), m = l.findIndex((p) => p.id === t), w = m === 0, v = m === l.length - 1;
    if (v && c < f && (w || l.slice(0, m).every((p, k) => {
      const g = d[k];
      return (g == null ? void 0 : g.collapsible) && He(g.collapsedSize, u[g.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((k, g) => k + u[g.id], 0);
      return {
        ...u,
        [t]: Ke(100 - p)
      };
    }
    return Fn({
      delta: v ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: v ? [m - 1, m] : [m, m + 1],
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
      layout: w,
      separatorToPanels: v
    } = n(), p = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: w,
      derivedPanelConstraints: d
    }), k = jt({
      layout: p,
      panelConstraints: d
    });
    Ut(w, k) || Et(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: k,
      separatorToPanels: v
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
      const { group: l } = n(), { element: u } = o(), d = un({ group: l }), f = Rn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ke(f / d * 100);
      i(m);
    }
  };
}
function Ni(e) {
  if (e.defaultPrevented)
    return;
  const t = Kt();
  La(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = wu({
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
function vu({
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
      return r ? i : (Ut(i, l) || Et(a, {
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
  Ne(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Ne(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = vu({ groupId: n.id }).getLayout(), c = Fn({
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
  Ut(i, l) || Et(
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
function _i(e) {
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
        Ne(c, "Matching separator not found");
        const l = i.get(c);
        Ne(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Ne(d, "Panel metadata not found"), d.collapsible) {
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
        Ne(o !== null, "Index not found");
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
function Li(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Kt(), n = La(e, t), r = /* @__PURE__ */ new Map();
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
function ku({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: w } = u.mutableState;
    let v = 0;
    a ? f === "horizontal" ? v = (t.clientX - a.x) / d * 100 : v = (t.clientY - a.y) / d * 100 : f === "horizontal" ? v = t.clientX < 0 ? -100 : 100 : v = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), k = o.get(u);
    if (!p || !k)
      return;
    const {
      defaultLayoutDeferred: g,
      derivedPanelConstraints: y,
      groupSize: b,
      layout: S,
      separatorToPanels: E
    } = k;
    if (y && S && E) {
      const T = Fn({
        delta: v,
        initialLayout: p,
        panelConstraints: y,
        pivotIndices: l.panels.map((I) => m.indexOf(I)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ut(T, S)) {
        if (v !== 0 && !w)
          switch (f) {
            case "horizontal": {
              i |= v < 0 ? fu : hu;
              break;
            }
            case "vertical": {
              i |= v < 0 ? mu : pu;
              break;
            }
          }
      } else
        Et(l.group, {
          defaultLayoutDeferred: g,
          derivedPanelConstraints: y,
          groupSize: b,
          layout: T,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & Si : c |= i & Si, t.movementY === 0 ? c |= s & Ti : c |= i & Ti, Jk(c), Na(e);
}
function Ci(e) {
  const t = Kt(), n = Ht();
  switch (n.state) {
    case "active":
      ku({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function $i(e) {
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
          Et(a.group, s, {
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
      ku({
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
      const a = La(e, n);
      a.length === 0 ? t.state !== "inactive" && an({
        cursorFlags: 0,
        state: "inactive"
      }) : an({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Na(e.currentTarget);
      break;
    }
  }
}
function Oi(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ht().state) {
      case "hover":
        an({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Di(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || yu(e.currentTarget) && e.preventDefault();
}
function Fi(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Ke(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Ke((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function lS(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = un({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Ke(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function uS(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function dS({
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
        const m = f / 100 * n, w = Ke(
          m / t * 100
        );
        i.set(d.id, w), o += w;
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
      u[d] = Ke(
        f / a * l
      );
    }
  else {
    const d = Ke(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function fS(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Jt = /* @__PURE__ */ new Map();
function hS(e) {
  let t = !0;
  Ne(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((w) => {
    for (const v of w) {
      const { borderBoxSize: p, target: k } = v;
      if (k === e.element) {
        if (t) {
          const g = un({ group: e });
          if (g === 0)
            return;
          const y = _t(e.id);
          if (!y)
            return;
          const b = jo(e), S = y.defaultLayoutDeferred ? Fi(b) : y.layout, E = dS({
            group: e,
            nextGroupSize: g,
            prevGroupSize: y.groupSize,
            prevLayout: S
          }), T = jt({
            layout: E,
            panelConstraints: b
          });
          if (!y.defaultLayoutDeferred && Ut(y.layout, T) && uS(
            y.derivedPanelConstraints,
            b
          ) && y.groupSize === g)
            return;
          Et(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: b,
            groupSize: g,
            layout: T,
            separatorToPanels: y.separatorToPanels
          });
        }
      } else
        lS(e, k, p);
    }
  });
  a.observe(e.element), e.panels.forEach((w) => {
    Ne(
      !r.has(w.id),
      `Panel ids must be unique; id "${w.id}" was used more than once`
    ), r.add(w.id), w.onResize && a.observe(w.element);
  });
  const s = un({ group: e }), i = jo(e), c = e.panels.map(({ id: w }) => w).join(",");
  let l = e.mutableState.defaultLayout;
  l && (fS(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Fi(i), d = jt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Jt.set(
    f,
    (Jt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return uu(e).forEach((w) => {
    w.separator && m.set(w.separator, w.panels);
  }), Et(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((w) => {
    Ne(
      !o.has(w.id),
      `Separator ids must be unique; id "${w.id}" was used more than once`
    ), o.add(w.id), w.element.addEventListener("keydown", _i);
  }), Jt.get(f) === 1 && (f.addEventListener("contextmenu", Ri, !0), f.addEventListener("dblclick", Ni, !0), f.addEventListener("pointerdown", Li, !0), f.addEventListener("pointerleave", Ci), f.addEventListener("pointermove", $i), f.addEventListener("pointerout", Oi), f.addEventListener("pointerup", Di, !0)), function() {
    t = !1, Jt.set(
      f,
      Math.max(0, (Jt.get(f) ?? 0) - 1)
    ), Qk(e), e.separators.forEach((w) => {
      w.element.removeEventListener("keydown", _i);
    }), Jt.get(f) || (f.removeEventListener(
      "contextmenu",
      Ri,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ni,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Li,
      !0
    ), f.removeEventListener("pointerleave", Ci), f.removeEventListener("pointermove", $i), f.removeEventListener("pointerout", Oi), f.removeEventListener("pointerup", Di, !0)), a.disconnect();
  };
}
function mS() {
  const [e, t] = _({}), n = L(() => t({}), []);
  return [e, n];
}
function Ca(e) {
  const t = lc();
  return `${e ?? t}`;
}
const Vt = typeof window < "u" ? Ce : F;
function Nn(e) {
  const t = R(e);
  return Vt(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function $a(...e) {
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
function Oa(e) {
  const t = R({ ...e });
  return Vt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Su = qt(null);
function pS(e, t) {
  const n = R({
    getLayout: () => ({}),
    setLayout: Gk
  });
  Jo(t, () => n.current, []), Vt(() => {
    Object.assign(
      n.current,
      vu({ groupId: e })
    );
  });
}
function Tu({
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
  const w = R({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), v = Nn((x) => {
    Ut(w.current.onLayoutChange, x) || (w.current.onLayoutChange = x, c == null || c(x));
  }), p = Nn(
    (x, M) => {
      Ut(w.current.onLayoutChanged, x) || (w.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: M }));
    }
  ), k = Ca(i), g = R(null), [y, b] = mS(), S = R({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = $a(g, a);
  pS(k, s);
  const T = Nn(
    (x, M) => {
      const D = Ht(), N = Mi(x), $ = _t(x);
      if ($) {
        let B = !1;
        switch (D.state) {
          case "active": {
            B = D.hitRegions.some(
              (X) => X.group === N
            );
            break;
          }
        }
        return {
          flexGrow: $.layout[M] ?? 1,
          pointerEvents: B ? "none" : void 0
        };
      }
      if (n != null && n[M])
        return {
          flexGrow: n == null ? void 0 : n[M]
        };
    }
  ), I = Oa({
    defaultLayout: n,
    disableCursor: r
  }), A = q(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: T,
      id: k,
      orientation: u,
      registerPanel: (x) => {
        const M = S.current;
        return M.panels = qo(u, [
          ...M.panels,
          x
        ]), b(), () => {
          M.panels = M.panels.filter(
            (D) => D !== x
          ), b();
        };
      },
      registerSeparator: (x) => {
        const M = S.current;
        return M.separators = qo(u, [
          ...M.separators,
          x
        ]), b(), () => {
          M.separators = M.separators.filter(
            (D) => D !== x
          ), b();
        };
      },
      updatePanelProps: (x, { disabled: M }) => {
        const D = S.current.panels.find(
          (B) => B.id === x
        );
        D && (D.panelConstraints.disabled = M);
        const N = Mi(k), $ = _t(k);
        N && $ && Et(N, {
          ...$,
          derivedPanelConstraints: jo(N)
        });
      },
      updateSeparatorProps: (x, {
        disabled: M,
        disableDoubleClick: D
      }) => {
        const N = S.current.separators.find(
          ($) => $.id === x
        );
        N && (N.disabled = M, N.disableDoubleClick = D);
      }
    }),
    [T, k, b, u, I]
  ), P = R(null);
  return Vt(() => {
    const x = g.current;
    if (x === null)
      return;
    const M = S.current;
    let D;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === M.panels.length) {
      D = {};
      for (const Z of M.panels) {
        const ae = I.defaultLayout[Z.id];
        ae !== void 0 && (D[Z.id] = ae);
      }
    }
    const N = {
      disabled: !!o,
      element: x,
      id: k,
      mutableState: {
        defaultLayout: D,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: M.panels,
      resizeTargetMinimumSize: M.resizeTargetMinimumSize,
      separators: M.separators
    };
    P.current = N;
    const $ = hS(N), { defaultLayoutDeferred: B, derivedPanelConstraints: X, layout: Y } = _t(N.id, !0);
    !B && X.length > 0 && (v(Y), p(Y, !1));
    const oe = _a(k, (Z) => {
      const { defaultLayoutDeferred: ae, derivedPanelConstraints: G, layout: me } = Z.next;
      if (ae || G.length === 0)
        return;
      const we = N.panels.map(({ id: re }) => re).join(",");
      N.mutableState.layouts[we] = me, G.forEach((re) => {
        if (re.collapsible) {
          const { layout: te } = Z.prev ?? {};
          if (te) {
            const ue = He(
              re.collapsedSize,
              me[re.panelId]
            ), ge = He(
              re.collapsedSize,
              te[re.panelId]
            );
            ue && !ge && (N.mutableState.expandedPanelSizes[re.panelId] = te[re.panelId]);
          }
        }
      });
      const le = Ht().state !== "active";
      v(me), le && p(me, Z.isUserInteraction);
    });
    return () => {
      P.current = null, $(), oe();
    };
  }, [
    o,
    k,
    p,
    v,
    u,
    y,
    I
  ]), F(() => {
    const x = P.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Su.Provider, { value: A, children: /* @__PURE__ */ h(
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
Tu.displayName = "Group";
function Da() {
  const e = Tt(Su);
  return Ne(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function gS(e, t) {
  const { id: n } = Da(), r = R({
    collapse: io,
    expand: io,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: io
  });
  Jo(t, () => r.current, []), Vt(() => {
    Object.assign(
      r.current,
      wu({ groupId: n, panelId: e })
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
  ...w
}) {
  const v = !!c, p = Ca(c), k = Oa({
    disabled: a
  }), g = R(null), y = $a(g, s), {
    getPanelStyles: b,
    id: S,
    orientation: E,
    registerPanel: T,
    updatePanelProps: I
  } = Da(), A = d !== null, P = Nn(
    (N, $, B) => {
      d == null || d(N, c, B);
    }
  );
  Vt(() => {
    const N = g.current;
    if (N !== null) {
      const $ = {
        element: N,
        id: p,
        idIsStable: v,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: A ? P : void 0,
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
      return T($);
    }
  }, [
    i,
    n,
    r,
    o,
    A,
    p,
    v,
    l,
    u,
    P,
    T,
    k
  ]), F(() => {
    I(p, { disabled: a });
  }, [a, p, I]), gS(p, f);
  const x = () => {
    const N = b(S, p);
    if (N)
      return JSON.stringify(N);
  }, M = Wt(
    (N) => _a(S, N),
    x,
    x
  );
  let D;
  return M ? D = JSON.parse(M) : o !== void 0 ? D = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : D = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...w,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: y,
      style: {
        ...yS,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...D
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
const yS = {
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
function bS({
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
      layout: Fn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = jt({
      layout: Fn({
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
function Eu({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = Ca(a), l = Oa({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = _({}), [f, m] = _("inactive"), [w, v] = _(!1), p = R(null), k = $a(p, o), {
    disableCursor: g,
    id: y,
    orientation: b,
    registerSeparator: S,
    updateSeparatorProps: E
  } = Da(), T = b === "horizontal" ? "vertical" : "horizontal";
  Vt(() => {
    const P = p.current;
    if (P !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: P,
        id: c
      }, M = S(x), D = Yk(
        ($) => {
          m(
            $.next.state !== "inactive" && $.next.hitRegions.some(
              (B) => B.separator === x
            ) ? $.next.state : "inactive"
          );
        }
      ), N = _a(
        y,
        ($) => {
          const { derivedPanelConstraints: B, layout: X, separatorToPanels: Y } = $.next, oe = Y.get(x);
          if (oe) {
            const Z = oe[0], ae = oe.indexOf(Z);
            d(
              bS({
                layout: X,
                panelConstraints: B,
                panelId: Z.id,
                panelIndex: ae
              })
            );
          }
        }
      );
      return () => {
        D(), N(), M();
      };
    }
  }, [y, c, S, l]), F(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let I;
  n && !g && (I = "not-allowed");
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
        w ? A = "focus" : A = f;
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
      "data-separator": A,
      "data-testid": c,
      id: c,
      onBlur: () => v(!1),
      onFocus: () => v(!0),
      ref: k,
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
Eu.displayName = "Separator";
const Fa = 30, Ba = 65, Bn = 50, wS = 100 - Ba, vS = 100 - Fa;
function kS(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ba, Math.max(Fa, t)) : Bn;
}
function za(e) {
  return 100 - e;
}
function Gt(e) {
  return `${e}%`;
}
const Ha = "reader-document", zn = "reader-assistant", xu = "retainpdf.reader.ai-split-layout.v1", SS = {
  [Ha]: za(Bn),
  [zn]: Bn
};
function Ua(e) {
  const t = kS(e == null ? void 0 : e[zn]);
  return {
    [Ha]: za(t),
    [zn]: t
  };
}
function TS() {
  try {
    const e = JSON.parse(localStorage.getItem(xu) || "null");
    return Ua(e);
  } catch {
    return SS;
  }
}
function ES(e) {
  try {
    localStorage.setItem(xu, JSON.stringify(Ua(e)));
  } catch {
  }
}
function co(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Ua(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[zn]}vw`
  );
}
function xS() {
  const e = R(null), [t] = _(TS);
  Ce(() => {
    const o = e.current;
    return co(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    co(e.current, o);
  }, []), r = L((o, a) => {
    co(e.current, o), a.isUserInteraction && ES(o);
  }, []);
  return /* @__PURE__ */ C(
    Tu,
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
            id: Ha,
            defaultSize: Gt(za(Bn)),
            minSize: Gt(wS),
            maxSize: Gt(vS)
          }
        ),
        /* @__PURE__ */ h(
          Eu,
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
            id: zn,
            defaultSize: Gt(Bn),
            minSize: Gt(Fa),
            maxSize: Gt(Ba)
          }
        )
      ]
    }
  );
}
function MS({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = _(!1);
  if (F(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ C("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ C("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ h(J, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function RS({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(MS, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ C(Ee, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ C("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ C("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ h(J, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function PS(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function IS(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function Mu() {
  const [e, t] = _(!1), n = lc(), r = R(null), o = Dr(), a = q(() => [...Gm, ...Hy(o)], [o]);
  return F(() => {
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
  }, [e]), F(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || PS(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ C("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(na, { ...ve, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ C(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ C("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ C("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ C("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: IS(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const AS = ["source", "sideBySide", "translated"], NS = { source: "", translated: "", sideBySide: "" };
function _S(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = vr(e.sourceUrl), n = vr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return wf({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function LS(e) {
  const [t, n] = _(() => /* @__PURE__ */ new Set()), r = q(
    () => e ? _S(e) : NS,
    [e]
  ), o = q(
    () => AS.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = L(async (s) => {
    if (!e) return;
    const i = vr(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? bf(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await vf(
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
        kf(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const CS = {
  source: mc,
  sideBySide: pc,
  translated: gc
}, $S = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Ko(e) {
  const t = Ve(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = LS(n), i = R(null);
  return F(() => {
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
  }, []), /* @__PURE__ */ C("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ C("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(jd, { ...ve, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = hd[c], u = vr(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : md(c, r), w = CS[c];
      return /* @__PURE__ */ C(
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
            /* @__PURE__ */ h(w, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ C("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ C("span", { className: "reader-download-action-label", children: [
                $S[c],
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
const OS = "retainpdf:reader:bookmarks:v1:", DS = 200;
function ja() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ru(e) {
  const t = `${e || ""}`.trim();
  return t ? `${OS}${t}` : "";
}
function FS(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function _n(e, t = ja()) {
  const n = Ru(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = FS(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Vo = /* @__PURE__ */ new Set();
function BS(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Vo.add(n), () => {
    Vo.delete(n);
  };
}
function Xo(e, t, n) {
  const r = Ru(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, DS);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Vo]) a(e);
  return o;
}
function zS(e, t, n = "", { storage: r = ja(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = _n(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Xo(e, a.filter((i) => i.page !== s), r) : Xo(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function HS(e, t, n = ja()) {
  return Xo(e, _n(e, n).filter((r) => r.page !== t), n);
}
function Pu(e, t) {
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
function jr(e, t) {
  const [n, r] = _(() => _n(e));
  F(() => (r(_n(e)), BS(e, () => r(_n(e)))), [e]);
  const o = L((s) => {
    r(zS(e, s, Pu(t, s)));
  }, [e, t]), a = L((s) => r(HS(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function US({ filled: e }) {
  return e ? /* @__PURE__ */ h(qd, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(Wd, { ...ve, "aria-hidden": !0 });
}
function Iu({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o, close: a }) {
  const { bookmarks: s, toggle: i } = jr(e, o);
  if (!e || r <= 0) return null;
  const c = Math.min(Math.max(t, 1), r), l = s.find((f) => f.page >= c && f.page <= Math.max(c, n)), u = !!l, d = (l == null ? void 0 : l.page) ?? c;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    ft,
    {
      name: a ? u ? "取消书签" : "加书签" : void 0,
      className: `reader-react-hud-btn reader-bookmark-mark${u ? " is-marked" : ""}`,
      "aria-pressed": u,
      "aria-label": u ? `取消第 ${d} 页的书签` : `给第 ${d} 页加书签`,
      title: u ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => {
        i(d), a == null || a();
      },
      children: /* @__PURE__ */ h(US, { filled: u })
    }
  ) });
}
const Bi = ["ask"];
function jS(e) {
  const t = (n) => {
    const r = Bi.indexOf(n.id);
    return r < 0 ? Bi.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Hn = qt(null), qS = ["ink"];
function At({
  place: e,
  active: t = null,
  extensions: n = Ur,
  without: r,
  only: o,
  off: a
}) {
  const s = e === "side" ? jS(n) : n, [i, c] = _(null), l = Dr(), u = Tt(Hn), d = e === "compare" || u == null ? void 0 : u.part, f = (g) => e !== "bottom" || !d || qS.includes(g) === (d === "bar"), m = (g) => {
    var y;
    return (((y = l.find((b) => b.id === g)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((b) => (b.place ?? "side") === e && !(r != null && r.includes(b.key)) && (!o || o.includes(b.key)) && f(b.key));
  }, w = () => c(null), v = (() => {
    if (!i) return null;
    for (const { id: g } of s)
      for (const y of m(g))
        if (`${g}:${y.key}` === i && y.popup) return y.popup(w);
    return null;
  })(), p = R(null);
  F(() => {
    if (!i) return;
    const g = (b) => {
      var S;
      (S = p.current) != null && S.contains(b.target) || w();
    }, y = (b) => {
      b.key === "Escape" && w();
    };
    return document.addEventListener("pointerdown", g, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", g, !0), document.removeEventListener("keydown", y);
    };
  }, [i]);
  const k = s.map((g) => {
    const y = m(g.id), b = e === "side" && !o ? Ia([g]) : [];
    return !y.length && !b.length ? null : /* @__PURE__ */ C(Rr, { children: [
      y.map((S) => {
        var I;
        const E = `${g.id}:${S.key}`, T = S.Icon;
        return /* @__PURE__ */ h("span", { className: "reader-bar-tool-group", children: /* @__PURE__ */ h(
          ft,
          {
            name: d === "more" ? S.label : void 0,
            note: (I = a == null ? void 0 : a[S.key]) == null ? void 0 : I.split("：").pop(),
            className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
            "aria-label": S.label,
            title: (a == null ? void 0 : a[S.key]) ?? (S.title || S.label),
            disabled: !!(a != null && a[S.key]),
            "aria-pressed": !!S.pressed || i === E,
            "aria-expanded": S.popup ? i === E : void 0,
            "data-bar-tool": S.key,
            onClick: () => {
              var A, P;
              if (S.popup) {
                c((x) => x === E ? null : E);
                return;
              }
              (A = S.onClick) == null || A.call(S), w(), (P = u == null ? void 0 : u.close) == null || P.call(u);
            },
            children: e === "compare" ? /* @__PURE__ */ h(Sc, { ...bo, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(T, { ...ve, "aria-hidden": !0 })
          }
        ) }, E);
      }),
      b.length ? /* @__PURE__ */ h(Fk, { active: t, tabs: b, close: d === "more" ? (u == null ? void 0 : u.close) ?? (() => {
      }) : void 0 }) : null
    ] }, g.id);
  }).filter(Boolean);
  return k.length ? /* @__PURE__ */ C("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    k,
    v ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: v }) : null
  ] }) : null;
}
function WS(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function xr({ close: e, ...t }) {
  var s, i;
  const n = Ve(), r = (s = t.book) != null && s.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, a = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      ft,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : WS(t.spread),
        disabled: !t.spread.available,
        onClick: a(t.spread.onToggle),
        children: /* @__PURE__ */ h(Kd, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      ft,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: a(t.book.onToggle),
        children: /* @__PURE__ */ h(Vd, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      ft,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: a(n.toggleDocDark),
        children: n.docDark ? /* @__PURE__ */ h(Xd, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(Yd, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Au({ mode: e = "compare", ...t }) {
  var d;
  const n = Ve(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Vn, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), a = (d = t.book) != null && d.on ? t.book : null, s = a ? Math.round(a.zoom * 100) : xh(r), i = a ? !a.shut && a.zoom > 0.86 : r > Bc + 1e-3, c = a ? !a.shut && a.zoom < 3.99 : r < Er - 1e-3, l = Qt(e, nn()), u = a ? "恢复整本刚好放下" : l >= Er ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => a ? a.onZoom(-1) : o($n(r, -1)),
        children: /* @__PURE__ */ h(wc, { ...ve, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ C(
      J,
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
      J,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => a ? a.onZoom(1) : o($n(r, 1)),
        children: /* @__PURE__ */ h(vc, { ...ve, "aria-hidden": !0 })
      }
    )
  ] });
}
function Nu({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r, onPress: o, title: a = "点击输入页码跳转", ...s }) {
  const [i, c] = _(!1), [l, u] = _(`${e}`);
  F(() => {
    i || u(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, i]);
  const d = () => {
    if (c(!1), !r || n <= 0)
      return;
    const f = Number(`${l}`.trim());
    r(Gc(f, n));
  };
  return i ? /* @__PURE__ */ C(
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
        /* @__PURE__ */ C("span", { className: "reader-react-hud-page-suffix", children: [
          "/ ",
          n || "—"
        ] })
      ]
    }
  ) : /* @__PURE__ */ h(
    J,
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
const KS = 14;
function VS(e, t, n) {
  return t + 2 * (Math.max(e, n) + KS);
}
function XS(e, t, n, r = 2) {
  if (e < r && (t[e] ?? 0) > n) return e + 1;
  for (let o = 0; o < e; o += 1) {
    const a = t[o];
    if (a !== void 0 && a <= n) return o;
  }
  return e;
}
function _u(e, t, n = "reader-bottombar", r = 2) {
  const [o, a] = _(0), s = R([]);
  Ce(() => {
    s.current = [], a(0);
  }, [t]);
  const i = () => {
    const l = e.current;
    if (!l) return;
    const u = (d) => {
      var f;
      return ((f = l.querySelector(`:scope > .${n}-${d}`)) == null ? void 0 : f.offsetWidth) ?? 0;
    };
    s.current[o] = VS(u("start"), u("center"), u("end")), a(XS(o, s.current, l.clientWidth, r));
  }, c = R(i);
  return c.current = i, Ce(() => {
    c.current();
  }), Ce(() => {
    const l = e.current;
    if (!l || typeof ResizeObserver > "u") return;
    const u = new ResizeObserver(() => c.current());
    for (const d of [l, ...l.children]) u.observe(d);
    return () => u.disconnect();
  }, [e]), o;
}
function YS(e) {
  var m;
  const t = Ve(), n = Yn(), { mode: r = "compare", modeControls: o } = e, a = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, s = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = R(null), u = R(null), d = _u(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(Au, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ C("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ C("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Iu,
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
    /* @__PURE__ */ C("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: a <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(ea, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(Nu, { currentPage: a, pageTo: c == null ? void 0 : c.pageTo, numPages: s, onGoToPage: i }),
        c ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= s, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(bc, { ...ve, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(xr, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(Hn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(wl, { children: (w) => /* @__PURE__ */ C(Ee, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(xr, { spread: e.spread, book: e.book, close: w }),
        /* @__PURE__ */ h(Hn.Provider, { value: { part: "more", close: w }, children: e.toolsSlot }),
        /* @__PURE__ */ h(ft, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var v, p;
          w(), (p = (v = u.current) == null ? void 0 : v.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(na, { ...ve, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(Mu, {}) })
    ] })
  ] });
}
const zi = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, JS = [];
function Lu({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ C("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ C(J, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(ra, { ...ve, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function GS({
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
  var I;
  const m = ((I = Ve()) == null ? void 0 : I.regions) ?? JS, w = q(() => xp(m, s), [m, s]), [v, p] = _(-1);
  F(() => p(-1), [s]);
  const k = R(null), g = R(null), y = R(n);
  y.current = n, F(() => {
    if (c) return;
    const A = (x) => {
      var D, N;
      const M = x.target;
      !M || (D = g.current) != null && D.contains(M) || (N = M.closest) != null && N.call(M, ".reader-finder-toggles, [data-finder-toggle]") || y.current();
    }, P = (x) => {
      x.key === "Escape" && y.current();
    };
    return document.addEventListener("pointerdown", A, !0), document.addEventListener("keydown", P), () => {
      document.removeEventListener("pointerdown", A, !0), document.removeEventListener("keydown", P);
    };
  }, [c]);
  const b = R(null);
  F(() => {
    var A;
    e === "search" && ((A = k.current) == null || A.focus());
  }, [e, i]), F(() => {
    var A, P, x;
    e === "search" && v >= 0 && ((x = (P = (A = b.current) == null ? void 0 : A.querySelector('[aria-current="true"]')) == null ? void 0 : P.scrollIntoView) == null || x.call(P, { block: "nearest" }));
  }, [e, v]);
  const S = (A) => {
    const P = w[A];
    P && (p(A), r(P.itemId));
  }, E = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = E.includes(e) ? e : "search";
  return /* @__PURE__ */ C("aside", { ref: g, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${zi[T]}`, children: [
    /* @__PURE__ */ C("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((A) => /* @__PURE__ */ C(J, { className: "reader-finder-tab", role: "tab", "aria-selected": T === A, onClick: () => t(A), children: [
        zi[A],
        A === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, A)) }),
      /* @__PURE__ */ h(J, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(ht, { ...ve, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ C("div", { className: "reader-finder-search", children: [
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
            onChange: (A) => a(A.target.value),
            onKeyDown: (A) => {
              Cr(A.nativeEvent) || (A.key === "Enter" ? (A.preventDefault(), S(Mp(v, w.length, A.shiftKey))) : A.key === "Escape" && (A.preventDefault(), c ? A.currentTarget.blur() : n())), A.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: w.length === 0 ? "没有找到" : `${v >= 0 ? `第 ${v + 1} / ` : ""}${w.length >= 200 ? "200+ 处，只列前 200 处" : `${w.length} 处`}${v < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: b, className: "reader-finder-list", children: w.map((A, P) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ C(J, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": P === v ? "true" : void 0, onClick: () => S(P), children: [
        /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
          A.snippet.slice(0, A.at),
          /* @__PURE__ */ h("mark", { children: A.snippet.slice(A.at, A.at + A.length) }),
          A.snippet.slice(A.at + A.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: A.page })
      ] }) }, A.itemId)) })
    ] })
  ] });
}
function Cu(e, t = []) {
  for (const n of e)
    t.push(n), Cu(n.children, t);
  return t;
}
const ZS = 24, Sn = 28, Hi = 15;
function $u(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function QS(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Cu(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Ou(e, t) {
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
function eT(e, t) {
  const n = $u(e) > ZS, r = Math.max(1, Math.ceil(e.length / Sn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Sn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Sn / 2)), o.length - Sn);
  return o.slice(s, s + Sn);
}
function tT(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
function nT({ start: e, from: t, x: n, left: r, right: o, pages: a }) {
  const s = n < t ? t - r : o - t, i = s > 0 ? Math.min(1, Math.abs(n - t) / s) : 1, c = n < t ? e - i * (e - 1) : e + i * (a - e);
  return Math.min(Math.max(Math.round(c), 1), Math.max(a, 1));
}
function Pn(e, t, n) {
  return t > 1 ? (Math.min(Math.max(e, 1), t) - 1) / (t - 1) * n : 0;
}
function rT(e, t) {
  const n = t / Math.max(e - 1, 1);
  return [1, 2, 5, 10, 20, 50, 100].find((r) => r * n >= 5) ?? 200;
}
function oT(e, t, n, r) {
  const i = e.flatMap(({ id: u, title: d, page: f }) => f === null ? [] : [{ id: u, title: d, x: Pn(f, n, r) }]), c = i.findIndex((u) => u.id === t), l = c < 0 ? null : { ...i[c], width: Math.min(180, r) };
  return l && (l.x = Math.max(0, Math.min(l.x, r - Math.min(l.width, l.title.length * 14)))), i.flatMap((u, d) => {
    var p;
    if (l && d === c) return [{ ...l, current: !0 }];
    const f = ((p = i[d + 1]) == null ? void 0 : p.x) ?? r, m = l && d < c ? Math.min(f, l.x) : f, w = Math.min(180, m - u.x - 12), v = l && d > c && u.x < l.x + Math.min(l.width, l.title.length * 14) + 12;
    return w < 44 || v ? [] : [{ ...u, width: w, current: !1 }];
  });
}
const aT = 7, Ui = 14;
function sT({ from: e, start: t, pages: n, chapters: r, bookmarkScope: o, onDone: a }) {
  const s = R(null), [i, c] = _(0), [l, u] = _(t), { bookmarks: d } = jr(o);
  Ce(() => {
    var g;
    c(((g = s.current) == null ? void 0 : g.clientWidth) ?? 0);
  }, []);
  const f = R(a);
  f.current = a;
  const m = R(t);
  F(() => {
    var T;
    const g = (T = s.current) == null ? void 0 : T.getBoundingClientRect(), y = (I) => {
      g && (m.current = nT({ start: t, from: e, x: I.clientX, left: g.left, right: g.right, pages: n }), u(m.current));
    }, b = () => f.current(m.current), S = () => f.current(null), E = (I) => {
      I.key === "Escape" && (I.preventDefault(), I.stopPropagation(), f.current(null));
    };
    return window.addEventListener("pointermove", y), window.addEventListener("pointerup", b), window.addEventListener("pointercancel", S), window.addEventListener("keydown", E, !0), () => {
      window.removeEventListener("pointermove", y), window.removeEventListener("pointerup", b), window.removeEventListener("pointercancel", S), window.removeEventListener("keydown", E, !0);
    };
  }, [e, t, n]);
  const w = q(() => {
    const g = rT(n, i);
    let y = "";
    for (let b = 1; b <= n; b += g) y += `M${Pn(b, n, i).toFixed(1)} 0v${aT}`;
    return y;
  }, [n, i]), v = q(
    () => r.map((g) => g.page === null ? "" : `M${Pn(g.page, n, i).toFixed(1)} 0v${Ui}`).join(""),
    [r, n, i]
  ), { chapterId: p } = q(() => Ou(r, l), [r, l]), k = q(() => oT(r, p, n, i), [r, p, n, i]);
  return /* @__PURE__ */ C("div", { className: "reader-ruler", children: [
    /* @__PURE__ */ h("output", { className: "reader-ruler-page", style: { minWidth: `${String(n).length * 0.58}em` }, children: l }),
    /* @__PURE__ */ C("div", { className: "reader-ruler-scale", ref: s, children: [
      /* @__PURE__ */ C("svg", { className: "reader-ruler-ticks", width: i, height: Ui, "aria-hidden": !0, children: [
        /* @__PURE__ */ h("path", { d: w }),
        /* @__PURE__ */ h("path", { className: "reader-ruler-chapter-ticks", d: v })
      ] }),
      d.filter((g) => g.page <= n).map((g) => /* @__PURE__ */ h("span", { className: "reader-ruler-flag", style: { left: Pn(g.page, n, i) }, "aria-hidden": !0 }, g.page)),
      k.map((g) => /* @__PURE__ */ h("span", { className: "reader-ruler-chapter", "data-current": g.current ? "true" : void 0, style: { left: g.x, maxWidth: g.width }, children: g.title }, g.id)),
      /* @__PURE__ */ h("span", { className: "reader-ruler-cursor", style: { left: Pn(l, n, i) }, "aria-hidden": !0 })
    ] })
  ] });
}
const iT = [];
function Du(e) {
  var n;
  const t = ((n = Ve()) == null ? void 0 : n.regions) ?? iT;
  return q(() => QS(e, Sp(t)), [e, t]);
}
function ji({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a, called: s = !1, onCalledChange: i }) {
  var D;
  const c = ((D = Yn()) == null ? void 0 : D.currentPage) ?? 1, l = Du(e), u = q(() => Ou(l, c), [l, c]), d = q(() => eT(l, u), [l, u]), f = $u(l), [m, w] = _(""), v = q(() => tT(l, m), [l, m]), [p, k] = _(() => /* @__PURE__ */ new Set()), g = R(null), y = R(!1), b = () => {
    u.chapterId && !p.has(u.chapterId) && k((N) => new Set(N).add(u.chapterId)), y.current = !0;
  };
  F(() => {
    (r || o || s) && b();
  }, [r, o, s]);
  const S = R(null), E = R(i);
  if (E.current = i, F(() => {
    if (!s) return;
    const N = (B) => {
      var Y, oe, Z;
      const X = B.target;
      !((Y = S.current) != null && Y.contains(X)) && !((oe = X.closest) != null && oe.call(X, "[data-toc-key]")) && ((Z = E.current) == null || Z.call(E, !1));
    }, $ = (B) => {
      var X;
      B.key === "Escape" && ((X = E.current) == null || X.call(E, !1));
    };
    return document.addEventListener("pointerdown", N, !0), document.addEventListener("keydown", $), () => {
      document.removeEventListener("pointerdown", N, !0), document.removeEventListener("keydown", $);
    };
  }, [s]), Ce(() => {
    var N, $, B;
    y.current && (y.current = !1, (B = ($ = (N = g.current) == null ? void 0 : N.querySelector('[aria-current="location"]')) == null ? void 0 : $.scrollIntoView) == null || B.call($, { block: "center" }));
  }), !l.length) return null;
  const T = (N) => k(($) => {
    const B = new Set($);
    return B.has(N) ? B.delete(N) : B.add(N), B;
  }), I = (N, $) => {
    k((B) => B.has($) ? B : new Set(B).add($)), N.itemId ? n(N.itemId) : N.page !== null && t(N.page), s && (i == null || i(!1));
  }, A = !!m.trim(), P = (N, $) => /* @__PURE__ */ C(
    J,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(N.depth, 3),
      "aria-current": N.id === u.nodeId ? "location" : void 0,
      disabled: !N.itemId && N.page === null,
      title: N.page === null ? "这条书签没有指到页" : `${N.title}（第 ${N.page} 页）`,
      onClick: () => I(N, $),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: N.title }),
        N.page !== null ? /* @__PURE__ */ C("span", { className: "reader-toc-page", children: [
          "p.",
          N.page
        ] }) : null
      ]
    }
  ), x = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(J, { className: "reader-toc-pin", "aria-label": x, title: x, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(Jd, { ...Pe, "aria-hidden": !0 }) : /* @__PURE__ */ h(Gd, { ...Pe, "aria-hidden": !0 }) })
    ] }),
    f > Hi ? /* @__PURE__ */ C("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(ra, { ...Pe, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Ir,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: m,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (N) => w(N.target.value),
          onKeyDown: (N) => {
            N.stopPropagation(), N.key === "Escape" && (m ? w("") : (N.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      m ? /* @__PURE__ */ h(J, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => w(""), children: /* @__PURE__ */ h(ht, { ...ta, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: g, children: v.length ? v.map((N) => {
      const $ = A || p.has(N.id);
      return /* @__PURE__ */ C("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ C("div", { className: "reader-toc-chapter-row", children: [
          N.children.length ? /* @__PURE__ */ h(
            J,
            {
              className: "reader-toc-caret",
              "aria-expanded": $,
              "aria-label": `${$ ? "收起" : "展开"}「${N.title}」`,
              onClick: () => T(N.id),
              children: $ ? /* @__PURE__ */ h(Sc, { ...bo, "aria-hidden": !0 }) : /* @__PURE__ */ h(Zd, { ...bo, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          P(N, N.id)
        ] }),
        $ ? N.children.map((B) => /* @__PURE__ */ h("div", { children: P(B, N.id) }, B.id)) : null
      ] }, N.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ C(
    "nav",
    {
      ref: S,
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r || s ? "true" : void 0,
      onPointerEnter: r ? void 0 : b,
      onKeyDown: (N) => {
        r && N.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (N) => {
        !r && !N.currentTarget.contains(N.relatedTarget) && b();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${f} 条（移上去或按 Tab 展开）`, children: d.map((N) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": N.kind, "data-state": N.state || void 0, "aria-hidden": !0 }, N.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": f <= Hi ? "true" : void 0, children: M })
      ]
    }
  );
}
const cT = 72, qi = 900, lT = 1200, uT = 600, Wi = { open: !0, near: !1, keyboard: !1, flash: "" };
function dT(e, t) {
  return t - e < cT;
}
function fT(e, t) {
  const n = e.near || e.keyboard;
  switch (t) {
    case "near":
      return { state: { ...e, open: !0, near: !0, flash: "" }, wait: null };
    case "away":
      return e.near ? { state: { ...e, near: !1 }, wait: e.keyboard ? null : qi } : { state: e };
    case "focus":
      return { state: { ...e, open: !0, keyboard: !0 }, wait: null };
    case "blur":
      return e.keyboard ? { state: { ...e, keyboard: !1 }, wait: e.near ? null : qi } : { state: e };
    case "read":
      return n || e.flash ? { state: e } : { state: { ...e, open: !1 }, wait: null };
    case "mode":
      return n ? { state: e } : { state: { ...e, open: !0, flash: e.open && e.flash !== "show" ? "keep" : "show" }, wait: lT };
    case "tap":
      return { state: { ...e, open: !0, flash: "" }, wait: null };
    case "outside":
      return n ? { state: e } : { state: { ...e, open: !1, flash: "" }, wait: null };
    case "timeout":
      return { state: { ...e, open: n || e.flash === "keep", flash: "" }, wait: null };
  }
}
function hT(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function mT(e, t) {
  const [n, r] = _(Wi.open), o = R(Wi), a = R(null), s = L((c) => {
    const l = fT(o.current, c);
    o.current = l.state, r(l.state.open), l.wait !== void 0 && (a.current !== null && window.clearTimeout(a.current), a.current = l.wait === null ? null : window.setTimeout(() => {
      a.current = null, s("timeout");
    }, l.wait));
  }, []);
  F(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    let u = l.getBoundingClientRect().bottom;
    const d = () => {
      u = l.getBoundingClientRect().bottom;
    };
    let f = 0;
    const m = () => {
      f = performance.now();
    }, w = (E) => {
      if (E.buttons && m(), E.pointerType === "touch") return;
      const T = dT(E.clientY, u);
      T !== o.current.near && s(T ? "near" : "away");
    }, v = (E) => {
      E.pointerType !== "touch" && s("away");
    }, p = (E) => {
      E.target instanceof Element && E.target.classList.contains("reader-react-scroll-shell") && performance.now() - f < uT && s("read");
    }, k = (E) => {
      E.pointerType !== "mouse" && !c.contains(E.target) && s("outside");
    }, g = (E) => {
      E.target instanceof Element && hT(E.target) && s("focus");
    }, y = (E) => {
      E.relatedTarget instanceof Node && c.contains(E.relatedTarget) || s("blur");
    }, b = () => s("blur"), S = { capture: !0, passive: !0 };
    for (const E of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(E, m, S);
    return l.addEventListener("scroll", p, S), l.addEventListener("pointerenter", d), l.addEventListener("pointermove", w, { passive: !0 }), l.addEventListener("pointerleave", v), l.addEventListener("pointerdown", k), c.addEventListener("focusin", g), c.addEventListener("focusout", y), c.addEventListener("pointerdown", b), window.addEventListener("resize", d), () => {
      a.current !== null && window.clearTimeout(a.current), a.current = null;
      for (const E of ["wheel", "touchmove", "keydown", "pointerdown"]) window.removeEventListener(E, m, S);
      l.removeEventListener("scroll", p, S), l.removeEventListener("pointerenter", d), l.removeEventListener("pointermove", w), l.removeEventListener("pointerleave", v), l.removeEventListener("pointerdown", k), c.removeEventListener("focusin", g), c.removeEventListener("focusout", y), c.removeEventListener("pointerdown", b), window.removeEventListener("resize", d);
    };
  }, [e, s]);
  const i = R(t);
  return F(() => {
    i.current !== t && (i.current = t, s("mode"));
  }, [t, s]), { open: n, tap: L(() => s("tap"), [s]) };
}
const pT = 5, gT = 350;
function yT(e, t) {
  const n = en.map(({ id: o }) => o), r = n.indexOf(e);
  return [...n.slice(r + 1), ...n.slice(0, r)].find((o) => !t(o)) ?? e;
}
function bT(e) {
  var we, le, re;
  const { mode: t, documentReady: n, onModeChange: r, liveTranslation: o = null, bookmarkScope: a, spread: s, book: i, finder: c, toc: l } = e, u = Ve(), d = Yn(), f = (d == null ? void 0 : d.currentPage) ?? 1, m = (d == null ? void 0 : d.numPages) ?? 0, w = e.sourceViewOnly ?? (u == null ? void 0 : u.sourceViewOnly) ?? !1, v = Du(l.bookmarks), p = Dr().map((te) => {
    var ue;
    return (ue = te.contribution.book) == null ? void 0 : ue.ink;
  }).find(Boolean) ?? null, k = p != null && p.tool ? p : null, g = R(null), y = R(null), b = R(null), { open: S, tap: E } = mT(g, t), T = _u(y, k ? "pens" : "line", "reader-line", 3), [I, A] = _(null), P = R(null), x = R(!1), M = R(void 0), D = R(!1), N = () => {
    P.current = null, clearTimeout(M.current), M.current = setTimeout(() => {
      x.current = !1;
    }, gT);
  }, $ = {
    onPointerDown: (te) => {
      var ue, ge;
      D.current = te.pointerType !== "mouse", x.current = !1, !(te.button || m < 2) && (P.current = { x: te.clientX }, (ge = (ue = te.currentTarget).setPointerCapture) == null || ge.call(ue, te.pointerId));
    },
    onPointerMove: (te) => {
      !P.current || x.current || Math.abs(te.clientX - P.current.x) < pT || (x.current = !0, A({ from: P.current.x, start: Math.min(Math.max(f, 1), m) }));
    },
    onPointerUp: N,
    onPointerCancel: N
  }, B = () => x.current ? !0 : !D.current || S || k || T > 2 ? !1 : (E(), !0), X = (te) => yl({ id: te, documentReady: n, sourceViewOnly: w, liveTranslationAvailable: !!o }), Y = yT(t, X), oe = T < 2 ? /* @__PURE__ */ h("div", { className: "reader-line-views", role: "tablist", "aria-label": "阅读工作区", children: en.map(({ id: te, label: ue }) => /* @__PURE__ */ C("span", { className: "reader-line-view-group", children: [
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-line-view",
        role: "tab",
        "aria-selected": t === te,
        title: X(te) ? `${ue} 需要文档任务` : void 0,
        disabled: X(te),
        onClick: () => r(te),
        children: ue
      }
    ),
    te === "compare" ? e.compareExtra : null
  ] }, te)) }) : /* @__PURE__ */ C("div", { className: "reader-line-views", "aria-label": "阅读工作区", children: [
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-line-view",
        "aria-selected": !0,
        "aria-label": `现在看${(we = en.find(({ id: te }) => te === t)) == null ? void 0 : we.label}，点一下换成${(le = en.find(({ id: te }) => te === Y)) == null ? void 0 : le.label}`,
        disabled: Y === t,
        onClick: () => r(Y),
        children: (re = en.find(({ id: te }) => te === t)) == null ? void 0 : re.label
      }
    ),
    t === "compare" ? e.compareExtra : null
  ] }), Z = v.length ? void 0 : "这本书没有目录", ae = (te) => /* @__PURE__ */ h(
    ft,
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
      children: /* @__PURE__ */ h(Qd, { ...ve, "aria-hidden": !0 })
    }
  ), G = (te) => /* @__PURE__ */ h(Iu, { scope: a, currentPage: f, numPages: m, regions: u == null ? void 0 : u.regions, close: te }), me = /* @__PURE__ */ h(Au, { mode: t });
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C("div", { className: "reader-line-notice", children: [
      /* @__PURE__ */ h(bl, { liveTranslation: o, completion: e.completion }),
      e.notice
    ] }),
    /* @__PURE__ */ C(
      "footer",
      {
        className: "reader-line",
        ref: g,
        "data-reader-hud": "true",
        "data-fit": T,
        "data-open": S || k || T > 2 ? "true" : "false",
        "data-pens": k ? "true" : void 0,
        "data-ruler": I ? "true" : void 0,
        children: [
          /* @__PURE__ */ h("span", { className: "reader-line-rule", "aria-hidden": !0 }),
          k ? /* @__PURE__ */ h("div", { className: "reader-line-pens", role: "group", "aria-label": "画笔", children: /* @__PURE__ */ h(xa, { ink: k }) }) : null,
          /* @__PURE__ */ C("div", { className: "reader-line-row", ref: y, children: [
            /* @__PURE__ */ h("div", { className: "reader-line-start", children: k ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: k.undo, children: /* @__PURE__ */ h(Qo, { ...ve, "aria-hidden": !0 }) }) : /* @__PURE__ */ C(Ee, { children: [
              /* @__PURE__ */ C("div", { className: "reader-line-group", children: [
                e.start,
                T < 3 ? ae() : null,
                T < 3 ? /* @__PURE__ */ h(Lu, { open: c.open, onToggle: c.onToggle, issueCount: c.issueCount }) : null,
                T < 3 ? G() : null
              ] }),
              oe,
              T < 1 ? /* @__PURE__ */ h(xr, { spread: s, book: i }) : null,
              T < 2 ? me : null
            ] }) }),
            /* @__PURE__ */ h("div", { className: "reader-line-center", children: /* @__PURE__ */ h(Nu, { currentPage: f, numPages: m, onGoToPage: u == null ? void 0 : u.goToPage, onPress: B, title: "点一下输页码，按住左右拖着找", ...$ }) }),
            /* @__PURE__ */ C("div", { className: "reader-line-end", children: [
              k ? /* @__PURE__ */ h(J, { className: "reader-line-view", "aria-selected": !0, title: "放下笔（Esc）", onClick: () => k.setTool(null), children: "放下" }) : /* @__PURE__ */ C(Ee, { children: [
                /* @__PURE__ */ h(Hn.Provider, { value: T ? { part: "bar" } : null, children: /* @__PURE__ */ h(At, { place: "bottom" }) }),
                T < 3 ? /* @__PURE__ */ h(At, { place: "side", active: e.panel }) : null,
                T ? /* @__PURE__ */ h(wl, { children: (te) => /* @__PURE__ */ C(Hn.Provider, { value: { part: "more", close: te }, children: [
                  T > 1 ? me : null,
                  T > 2 ? /* @__PURE__ */ C(Ee, { children: [
                    ae(te),
                    /* @__PURE__ */ h(
                      ft,
                      {
                        name: "搜索",
                        note: c.issueCount ? `待改 ${c.issueCount} 处` : void 0,
                        className: "reader-react-hud-btn",
                        "aria-pressed": !!c.open,
                        onClick: () => {
                          c.onToggle(), te();
                        },
                        children: /* @__PURE__ */ h(ra, { ...ve, "aria-hidden": !0 })
                      }
                    ),
                    G(te)
                  ] }) : null,
                  /* @__PURE__ */ h(xr, { spread: s, book: i, close: te }),
                  /* @__PURE__ */ h(At, { place: "bottom" }),
                  T > 2 ? /* @__PURE__ */ h(At, { place: "side", active: e.panel }) : null,
                  /* @__PURE__ */ h(Ko, {}),
                  /* @__PURE__ */ h(ft, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
                    var ue, ge;
                    te(), (ge = (ue = b.current) == null ? void 0 : ue.querySelector("button")) == null || ge.click();
                  }, children: /* @__PURE__ */ h(na, { ...ve, "aria-hidden": !0 }) })
                ] }) }) : null
              ] }),
              /* @__PURE__ */ C("div", { className: "reader-line-group", children: [
                k || T ? null : /* @__PURE__ */ h(Ko, {}),
                /* @__PURE__ */ h("div", { className: "reader-react-hud-help", ref: b, children: /* @__PURE__ */ h(Mu, {}) })
              ] })
            ] })
          ] }),
          I ? /* @__PURE__ */ h(
            sT,
            {
              from: I.from,
              start: I.start,
              pages: m,
              chapters: v,
              bookmarkScope: a,
              onDone: (te) => {
                A(null), P.current = null, te !== null && te !== I.start && (u == null || u.goToPage(te));
              }
            }
          ) : null
        ]
      }
    )
  ] });
}
function Ki(e) {
  var t, n;
  return qc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function wT(e) {
  const [t, n] = _(() => ({
    scope: e,
    panel: Ki(je(e))
  }));
  F(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ki(je(e))
    });
  }, [e]), F(() => {
    t.scope === e && Ft(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = L((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Yo = "download-toast";
function vT({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ C("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ C("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function kT(e = {}) {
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
    () => /* @__PURE__ */ h(vT, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Yo, duration: 1 / 0 }
  );
}
function ST() {
  const e = L((t) => {
    t && (t.setState = kT, t.hide = () => wo.dismiss(Yo));
  }, []);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ h(df, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Vi = { itemId: null, origin: null };
function TT() {
  let e = Vi;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Vi : { itemId: n, origin: r };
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
const ET = 0.06, xT = 600;
function MT(e, t, n) {
  return t > 0 && e + t * ET < n;
}
function RT(e, t) {
  const [n, r] = _(!1), o = R(0);
  return Ce(() => {
    const a = e.current, s = a == null ? void 0 : a.parentElement;
    if (!a || !s) return;
    const i = () => {
      const l = s.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (o.current = l.right - a.getBoundingClientRect().left), s.querySelector(":scope > .reader-book")) {
        r(l.width <= xT);
        return;
      }
      const u = [...s.querySelectorAll(_r())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(MT(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(s);
    for (const l of s.querySelectorAll(`.${ia}, .${mt}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const PT = 300;
function IT({ active: e }) {
  const t = Ve(), n = R(null), r = RT(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, a] = _(!1), s = R(void 0), i = R(!1), c = r && !o;
  return F(() => {
    if (!r || !o) return;
    const d = () => a(!1), f = (w) => {
      var v;
      (v = n.current) != null && v.contains(w.target) || d();
    }, m = (w) => {
      w.key === "Escape" && d();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      clearTimeout(s.current), document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [r, o]), /* @__PURE__ */ C(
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
        }, PT));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && a(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(J, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => a(!0), children: /* @__PURE__ */ h(ea, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ C("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(At, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(Ko, {})
        ] })
      ]
    }
  );
}
function AT(e) {
  const [t, n] = _([]);
  return F(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Je().loadIssues;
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
function NT(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const _T = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, LT = ["failed", "content", "layout"];
function CT(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function $T(e, t, n) {
  const r = AT(e), [o, a] = _(-1);
  F(() => a(-1), [r]);
  const s = L((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = R({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, F(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || CT(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, w = NT(u, d, f, l.shiftKey);
      w < 0 || (l.preventDefault(), m(w));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function OT(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function DT(e) {
  var r, o;
  if (e.shiftKey || OT(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Dc}`)) && !ln(t)) return null;
  const n = Number((o = (r = Ta(e).target) == null ? void 0 : r.closest(`[${_e}]`)) == null ? void 0 : o.getAttribute(_e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function FT({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = R(null);
  if (F(() => {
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
  }, [e, t]), Ce(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ C("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ C(
      J,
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
function Xi({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ C("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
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
const Fu = "retainpdf:reader:doc-theme:v1", Yi = "data-reader-doc";
function Bu() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function BT(e = Bu()) {
  try {
    return (e == null ? void 0 : e.getItem(Fu)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function zT(e, t = Bu()) {
  try {
    t == null || t.setItem(Fu, e);
  } catch {
  }
}
function Ji(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Yi, "dark") : t.removeAttribute(Yi));
}
function HT() {
  const [e, t] = _(() => BT());
  F(() => {
    Ji(e);
  }, [e]), F(() => () => Ji("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return zT(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function UT({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = jr(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ C("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ C(
      J,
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
    /* @__PURE__ */ h(J, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function jT({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ C("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    LT.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ C("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ C("h4", { children: [
          _T[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ C(J, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ C("span", { className: "reader-issues-page", children: [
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
function qT(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function WT(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function KT({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ C("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = qT(t, a.page);
      return /* @__PURE__ */ h("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ C(
        J,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ C("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                WT(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function VT({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, w = Ve(), v = Yn(), p = (v == null ? void 0 : v.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(Ee, { children: a ? /* @__PURE__ */ h(
    GS,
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
        UT,
        {
          scope: t,
          regions: w == null ? void 0 : w.regions,
          currentPage: p,
          numPages: (v == null ? void 0 : v.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        KT,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (g) => {
            r.mark("去过"), r.restore(g);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h(jT, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function XT({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Ee, { children: n ? /* @__PURE__ */ h(
    _0,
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
function YT(e) {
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
const JT = 720;
function GT(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= JT;
}
function ZT(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function QT(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = _(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = YT({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Om({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  F(() => {
    a(!1);
  }, [e.viewStateKey]), F(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = R(null);
  return F(() => {
    d.current !== e.viewStateKey && Bm({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function eE(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Dm(e.liveTranslation), i = L(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = _(null);
  F(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && zm({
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
const Gi = 22, tE = 3, nE = 14, rE = br(0);
function oE(e, t) {
  const [n, r] = _(rE);
  return Ce(() => {
    var c;
    const o = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, a = () => r((l) => {
      const u = xl(o);
      return u.room === l.room && u.side === l.side && u.width === l.width ? l : u;
    });
    a();
    const s = o == null ? void 0 : o.closest(`.${mt}`);
    if (!s || typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(() => sf(a));
    return i.observe(s), () => i.disconnect();
  }, [e, t]), n;
}
function aE(e) {
  const t = R(null), [n, r] = _(0);
  return Ce(() => {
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
function sE(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, a) => o.y - a.y);
}
function iE({ entries: e, height: t, width: n }) {
  const r = R(null), { room: o, side: a, width: s } = oE(r, n), i = e.find((f) => f.open) ?? null, c = o === "wide" ? (i == null ? void 0 : i.key) ?? null : null, [l, u] = aE(c), d = q(() => ib(e.map(({ key: f, y: m }) => ({
    key: f,
    at: Math.max(0, Math.round(m * t) - tE),
    height: f === c ? Math.max(Gi, u) + nE : Gi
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
        const { key: w, kind: v, title: p, label: k, away: g, toggle: y } = f, b = f.open && (o === "wide" || !g);
        return /* @__PURE__ */ C("div", { className: "reader-margin-item", "data-kind": v, "data-open": b ? "true" : void 0, style: { top: d.get(w) }, children: [
          /* @__PURE__ */ C(
            J,
            {
              className: "reader-margin-head",
              "aria-expanded": b,
              "aria-label": k,
              title: o === "wide" ? void 0 : k,
              onPointerDown: (S) => S.stopPropagation(),
              onClick: () => o !== "wide" && g ? g() : y(!b),
              children: [
                /* @__PURE__ */ h("span", { className: "reader-margin-number", children: m + 1 }),
                o === "wide" && !b ? /* @__PURE__ */ h("span", { className: "reader-margin-line", children: p }) : null
              ]
            }
          ),
          b ? /* @__PURE__ */ h(
            "div",
            {
              ref: o === "wide" ? l : void 0,
              className: "reader-margin-body",
              onPointerDown: (S) => S.stopPropagation(),
              onKeyDown: (S) => {
                S.key === "Escape" && (S.stopPropagation(), y(!1));
              },
              children: f.body(o)
            }
          ) : null
        ] }, w);
      })
    }
  );
}
function cE(e, t) {
  const n = e.flatMap(({ contribution: r }) => r.margin ?? []);
  return n.length ? [{
    id: "margin",
    render: ({ page: r, pane: o, width: a, height: s }) => {
      const i = sE(n, r, o, t);
      return i.length ? /* @__PURE__ */ h(iE, { entries: i, width: a, height: s }) : null;
    }
  }] : [];
}
function lE() {
  const [e] = _(Cy), t = qy(e), n = By(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function uE(e, t, n) {
  const r = R(e);
  F(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function dE(e, t, {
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
  panelHost: w = null,
  goToPage: v
}) {
  const { session: p, panes: k } = e, g = R(e.currentPage);
  g.current = e.currentPage;
  const y = L(() => g.current, []), b = q(() => ({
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
    goToPage: v ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    openPanel: i,
    panelHost: w,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: y,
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
    v,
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
    w,
    m
  ]), { contributionStore: S, contributions: E, reserveRight: T } = t, I = c !== "compare", A = q(() => [...$y(E), ...cE(E, I)], [E, I]), P = q(() => zy(E), [E]), x = q(() => Fy(E), [E]), M = q(() => Oy(E), [E]), D = Dy(E);
  return { readerApi: b, contributionStore: S, contributions: E, pageLayers: A, compareVersion: P, textMarks: x, menuSections: M, pointerTakenId: D, reserveRight: T };
}
function fE() {
  try {
    return Je().translationEdit ?? null;
  } catch {
    return null;
  }
}
const hE = "这本书正在处理（翻译或排版），处理完才能改。", mE = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function pE({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = fE(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = Ip(s), l = !t || Cn(t), u = $p(n), [d, f] = _(""), [m, w] = _(null), [v, p] = _(() => /* @__PURE__ */ new Map()), [k, g] = _(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [y, b] = _(() => /* @__PURE__ */ new Map()), [S, E] = _({ phase: "idle" }), T = R({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  F(() => {
    w(null), T.drafts.clear(), T.generation.current = null, b(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [s]), F(() => {
    if (f(""), !i || c || !a) return;
    let $ = !1;
    return a.resolveOwnerJobId(s).then((B) => {
      $ || f(`${B || s}`.trim() || s);
    }).catch(() => {
      $ || f(s);
    }), () => {
      $ = !0;
    };
  }, [i, c, a, s]), F(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let $ = !1;
    return a.fetchRevisions(d).then((B) => {
      $ || p(Op(B, u));
    }).catch(() => {
    }), () => {
      $ = !0;
    };
  }, [a, d, u, l]);
  const I = S.phase === "running" && S.seenActive;
  F(() => {
    if (S.phase === "running") {
      if (!l) {
        I || E({ phase: "running", seenActive: !0 });
        return;
      }
      I && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, I, l, t]);
  const A = q(() => {
    const $ = new Map(v);
    if (k.renderedAt === u)
      for (const [B, X] of k.edits) $.set(B, X);
    return $;
  }, [v, k, u]), P = L(($) => {
    const B = `${$ || ""}`.trim();
    B && w({ itemId: B, page: Ap(B) });
  }, []), x = L(() => w(null), []), M = L(($, B) => {
    g((X) => {
      const Y = new Map(X.renderedAt === u ? X.edits : []);
      return Y.set($, B), { renderedAt: u, edits: Y };
    }), b((X) => new Map(X).set($, (X.get($) || 0) + 1));
  }, [u]), D = L(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await a.rerender(s), E({ phase: "running", seenActive: !1 }), await o();
      } catch ($) {
        E({ phase: "failed", message: ($ == null ? void 0 : $.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), N = c ? mE : !l || S.phase === "running" || S.phase === "submitting" ? hE : "";
  return q(() => ({
    available: i,
    blockedReason: N,
    port: a,
    ownerJobId: d,
    target: m,
    select: P,
    close: x,
    memory: T,
    pendingEdits: A,
    savedCounts: y,
    markSaved: M,
    rerender: S,
    startRerender: D
  }), [i, N, a, d, m, P, x, T, A, y, M, S, D]);
}
function gE(e, t) {
  F(() => {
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
function yE(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = pE({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = L((f, m) => {
    nl(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  gE(a.available ? u : null, n);
  const d = q(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, w] of a.savedCounts) f.set(m, (f.get(m) || 0) + w);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const bE = "reader-finder-input";
function wE(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function vE(e, t = typeof window > "u" ? null : window) {
  F(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!wE(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(bE) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const zu = "retainpdf.reader.sidebar.v1", kE = ["search", "bookmarks", "visited", "issues"], SE = 900;
function TE() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(zu)) || "{}");
    return { tab: kE.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function EE(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(zu, JSON.stringify(e));
  } catch {
  }
}
function xE() {
  const e = `(min-width: ${SE}px)`, [t, n] = _(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return F(() => {
    var a;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (a = r.addEventListener) == null || a.call(r, "change", o), () => {
      var s;
      return (s = r.removeEventListener) == null ? void 0 : s.call(r, "change", o);
    };
  }, [e]), t;
}
function ME(e, t) {
  const [n] = _(TE), [r, o] = _(null), [a, s] = _(n.tab), c = xE(), l = L((E) => {
    o(E), E && s(E);
  }, []);
  F(() => {
    EE({ tab: r || a });
  }, [r, a]);
  const u = L(() => o((E) => E ? null : a), [a]), d = L((E) => {
    o((T) => T === E ? null : E), s(E);
  }, []), [f, m] = _(""), [w, v] = _("");
  F(() => {
    const E = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => v(E), E ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, k] = _(0), g = L(() => {
    l("search"), k((E) => E + 1);
  }, [l]);
  vE(g);
  const y = L(() => {
    c || o(null);
  }, [c]), b = L((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), y();
  }, [e.jumpToAnchor, y, t]), S = L((E) => {
    t == null || t("书签"), e.goToPage(E), y();
  }, [e.goToPage, y, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: m,
    findTerm: w,
    findFocus: p,
    jumpFromFinder: b,
    jumpToPageFromFinder: S
  };
}
const RE = 1500, PE = 30, IE = 450, Zi = { back: [], forward: [], visited: [] };
function Hu(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, PE);
}
function AE(e, t, n) {
  const r = Hu(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function NE(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function _E(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function LE({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = _(Zi), a = R({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = R(0), i = R(0), c = R(null);
  F(() => {
    o(Zi), s.current = 0;
  }, [n]), F(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => rn(a.current.shellEl, a.current.pane), []), u = L((v) => Bt(a.current.shellEl, v, "auto", a.current.pane), []), d = L((v) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), g = k - s.current < RE;
    s.current = k, o((y) => AE(y, { ...p, at: k, source: "跳走前" }, g)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const y = l();
      y && !i.current && o((b) => ({ ...b, visited: Hu(b.visited, { ...y, at: Date.now(), source: v }) }));
    }, IE);
  }, [l]), f = L((v, p) => (...k) => {
    d(v), p(...k);
  }, [d]), m = L((v) => {
    const p = l();
    if (!p) return !1;
    const k = NE(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, v);
    return !k || !u(k.to) ? !1 : (s.current = 0, o(k.history), !0);
  }, [l, u]);
  F(() => {
    const v = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || _E(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", v), () => window.removeEventListener("keydown", v);
  }, [m]);
  const w = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: w };
}
const CE = 250, $E = 6, OE = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function DE(e) {
  const [t, n] = _(null), r = R(e);
  return r.current = e, F(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: p, release: k } = s;
      s = null;
      let g = 0;
      const y = () => {
        if (!r.current.restore(p) && g < 6) {
          g += 1, requestAnimationFrame(y);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), k();
        });
      };
      y(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var g, y;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const k = (y = (g = p.target) == null ? void 0 : g.closest) == null ? void 0 : y.call(g, OE);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var E, T;
        o = null;
        const b = r.current.here();
        if (!a || !b) return;
        const S = r.current.pause();
        s = { from: b, release: S }, n(b.page), (T = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || T.removeAllRanges(), a.target.click();
      }, CE));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > $E && (l(), a = null);
    }, m = () => {
      s ? u() : (l(), a = null);
    }, w = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, v = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", w, !0), window.addEventListener("keydown", v, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", w, !0), window.removeEventListener("keydown", v, !0);
    };
  }, []), { peekingFrom: t };
}
function FE({ page: e }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function BE(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Hc(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function zE(e, t) {
  return t === null || e !== t;
}
function HE(e, t) {
  const { boot: n } = e, r = R(null), o = R(null);
  F(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = je(e.viewStateKey), s = BE({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: nn()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      zE(e.mode, o.current) && (o.current = null, Ft(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const UE = [];
function jE(e) {
  const { sessionFiles: t } = e, [n, r] = _({}), o = R({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = L((p, k) => {
    r((g) => ({ ...g, [k]: { url: o.current[k], nodes: p } }));
  }, []), s = q(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : UE;
  }, [n, t.sourceUrl, t.translatedUrl]), i = R({}), [c, l] = _(0), u = L((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((g) => g + 1);
  }, []), [d, f] = _(null), m = L((p) => f(p), []), w = L(() => f(null), []);
  F(() => f(null), [e.viewStateKey]);
  const v = q(() => {
    const p = (k, g) => {
      const y = i.current[k];
      return y && y.url === g ? y.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: w, zoomDocuments: v };
}
const Uu = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], qa = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], mM = (e) => {
  var t;
  return ((t = Uu.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, pM = (e) => {
  var t;
  return ((t = qa.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, qE = la.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Qi = Uu.map(({ key: e, label: t }) => ({ value: e, label: t })), ec = qa.map(({ key: e, label: t }) => ({ value: e, label: t }));
function WE({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [a, s] = _(!1), i = R(null);
  return F(() => {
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
  }, [a]), /* @__PURE__ */ C("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(ef, { ...ve, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ C("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(Wr, { label: "纸", value: e, options: qE, columns: la.length, onChange: t }),
      /* @__PURE__ */ C("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(Wr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Qi, columns: Qi.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(Wr, { label: "灯", value: r ? n.lamp : "", options: ec, columns: ec.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function ju() {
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
const KE = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function VE({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = ju();
  return f ? /* @__PURE__ */ C("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(xa, { ink: f, titles: KE }),
    t || !m ? null : /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(yc, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Qo, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(tf, { ...ve, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(nf, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(WE, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(rf, { ...ve, "aria-hidden": !0 }) })
  ] }) : null;
}
const XE = 120, tc = 12, YE = [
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
function JE(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > tc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > tc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (hr(t, o, e.top) || hr(t, o, e.bottom) || hr(t, e.left, a) || hr(t, e.right, a)) return !0;
  }
  return !1;
}
function GE(e, t, n) {
  const r = () => e.querySelectorAll(YE);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, JE(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, XE));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const ZE = 5, lo = [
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
], nc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function QE({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = R(null), u = R(null), d = s ? "pad" : Hr(t);
  F(() => {
    const b = () => {
      var E, T;
      const S = new Map((((E = e.current) == null ? void 0 : E.desk.spots()) ?? []).map((I) => [I.key, I]));
      for (const I of ((T = l.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const A = S.get(I.dataset.desk ?? "");
        if (I.hidden = !A, !A) continue;
        const P = `translate(${(A.x - A.w / 2).toFixed(1)}px, ${(A.y - A.h / 2).toFixed(1)}px) rotate(${A.turn.toFixed(3)}rad)`;
        I.style.transform !== P && Object.assign(I.style, { transform: P, width: `${A.w.toFixed(1)}px`, height: `${A.h.toFixed(1)}px` });
      }
    };
    return b(), c(b);
  }, [c, e, a]), F(() => {
    var b;
    return (b = e.current) == null ? void 0 : b.desk.lay(a);
  }, [e, a]), F(() => {
    var b, S;
    (b = e.current) == null || b.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), F(() => {
    const b = () => {
      var P;
      const E = l.current;
      if (!E) return;
      const [T, I, A] = Do("var(--bg)", E);
      (P = e.current) == null || P.desk.dress(Object.fromEntries(zr.map((x) => [x, Do(`var(--${x})`, E)])), T + I + A < 300);
    };
    b();
    const S = new MutationObserver(b);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (b) => {
    if (b === "lamp" || b === "shade") {
      o();
      return;
    }
    if (b === "pad") {
      i(!s);
      return;
    }
    i(!1), t && Kl(t, b === "cup" ? null : b);
  }, m = (b) => {
    const S = l.current.getBoundingClientRect();
    return [b.clientX - S.left, b.clientY - S.top];
  }, w = (b) => (S) => {
    var P;
    const E = (P = e.current) == null ? void 0 : P.desk;
    if (S.button > 0 || !E) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [T, I] = m(S), A = E.footOf(b);
    u.current = { thing: b, x: T, y: I, dx: A[0] - T, dy: A[1] - I, moved: !1 };
  }, v = (b) => {
    var I, A, P;
    const S = u.current, [E, T] = m(b);
    if (!S || !b.buttons) {
      const x = g(b.currentTarget.dataset.desk ?? "", [E, T]);
      b.currentTarget.title = y(x), (I = e.current) == null || I.desk.hover(x);
      return;
    }
    !S.moved && Math.hypot(E - S.x, T - S.y) < ZE || (S.moved = !0, (A = l.current) == null || A.setAttribute("data-dragging", "true"), (P = e.current) == null || P.desk.drag(S.thing, E + S.dx, T + S.dy));
  }, p = () => {
    var b, S, E;
    (b = l.current) == null || b.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((E = e.current) == null || E.desk.settle(u.current.thing));
  }, k = (b) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? g(b, [S.x, S.y]) : b);
  }, g = (b, [S, E]) => {
    var T, I;
    return ((T = lo.find((A) => A.key === b)) == null ? void 0 : T.thing) === "cup" ? ((I = e.current) == null ? void 0 : I.desk.penAt(S, E)) ?? b : b;
  }, y = (b) => {
    var S;
    return b === "lamp" || b === "shade" ? `${n ? nc[r][1] : nc[r][0]}（按住能挪）` : d && (b === d || b === "cup") ? "放回去（Esc）" : ((S = lo.find((E) => E.key === b)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: lo.filter(({ thing: b }) => b === "pad" ? a : t || b === "lamp").map(({ key: b, thing: S, label: E }) => {
    var I;
    const T = S === "lamp";
    return /* @__PURE__ */ h(
      J,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": b,
        "aria-label": b === "lamp" ? (I = qa.find((A) => A.key === r)) == null ? void 0 : I.label : E || void 0,
        "aria-hidden": E ? void 0 : !0,
        tabIndex: E ? void 0 : -1,
        "aria-pressed": T ? n : b === "cup" ? void 0 : d === b,
        title: y(b),
        onPointerDown: w(S),
        onPointerMove: v,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var A;
          return (A = e.current) == null ? void 0 : A.desk.hover(null);
        },
        onClick: k(b)
      },
      b
    );
  }) });
}
function ex({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Ve()) == null ? void 0 : u.regions, [r, o] = _(null);
  if (F(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = Pu(n, r.page);
  return /* @__PURE__ */ C("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ C("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function tx({ stage: e, bookmarks: t, onFrame: n }) {
  const r = R(null), o = t.map(({ page: s }) => s).join();
  F(() => {
    var s;
    (s = e.current) == null || s.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), F(() => {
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
      J,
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
const Ue = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, mr = 0.03, nx = 5e-3, uo = { wide: 0.03, high: 0.034 }, qu = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Wa = (e) => !e.source && !e.anchor.selectedText, rx = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Wu(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const ox = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Ku(e, t, n = (Ue.wide - 2 * Ue.pad) / Ue.font, r = Ue.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(ox) ?? []) {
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
const Un = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Vu(e, t, n) {
  const r = (2 * Ue.pad + Math.max(Ue.minLines, t) * Ue.font * Ue.line) / n, o = e ?? { x: 1 - Ue.wide / 2 - 0.02, y: 0.04 };
  return { x: Un(o.x - Ue.wide / 2, 0, 1 - Ue.wide), y: Un(o.y, 0, 1 - r), w: Ue.wide, h: r };
}
function Xu(e, t, n) {
  const r = uo.high / t;
  return { x: n ? 1 - uo.wide : 0, y: Un(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: uo.wide, h: r };
}
function ax({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Wa(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Xu(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = Ku(Wu(u.body), o), w = Vu(d ? s : u.anchor.point, m.length, n), v = c(u.id), p = v > 0 ? { up: v, box: { ...w, h: Math.max(nx / n, w.h * Math.cos(v * Math.PI / 2)) } } : { box: w, corner: { x: w.x + w.w - mr, y: w.y + w.h - mr / n, w: mr, h: mr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function sx(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function ix({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function cx(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Un(e.x, 0, 1), y: Un(e.y, 0, 1) },
    selectedText: ""
  };
}
let pr;
const gr = /* @__PURE__ */ new Map();
function Yu(e) {
  const t = gr.get(e);
  if (t !== void 0) return t;
  if (pr ?? (pr = document.createElement("canvas").getContext("2d")), !pr) return [...e].length;
  pr.font = `100px ${qu}`;
  const n = pr.measureText(e).width / 100;
  return gr.size > 5e3 && gr.clear(), gr.set(e, n), n;
}
const rc = 900;
class lx {
  constructor(t, n, r) {
    ct(this, "pages", /* @__PURE__ */ new Map());
    ct(this, "wanted", "");
    ct(this, "serial", 0);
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (rc + 40)}px`, a.pieces = dx(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = rc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute(_e, `${t}`), a.setAttribute(Le, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
    const s = document.createElement("div");
    s.className = "textLayer", s.style.setProperty("--scale-factor", `${r}`), a.append(s);
    const i = await n.getTextContent();
    return await new Ln.TextLayer({ textContentSource: i, container: s, viewport: o }).render(), { page: t, slot: a, width: o.width, height: o.height, pieces: [] };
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
    return i ? { node: i.node, offset: fx(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = ux(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function ux(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function oc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function dx(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function fx(e, t) {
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
const hx = 420, fo = 3, ho = 9, Ju = 5, mx = 16, px = 28, gx = 34, ac = (e) => e.pointerType === "mouse" ? Ju : mx;
class yx {
  constructor(t, n, r, o) {
    ct(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    ct(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    ct(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    ct(this, "touch", !1);
    ct(this, "start", [0, 0]);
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], ac(t))) {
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
      Zt(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || ix(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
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
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), hx)), this.doing = f;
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
      if (this.stage.pointEdge([t.clientX, t.clientY], ac(t), px) || !this.stage.hitPage(t.clientX, t.clientY)) return;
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
        a.points = Jl(a.points, sc(r.x), sc(r.y)), this.changed();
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
    if (n.pointEdge([t.clientX, t.clientY], Ju)) {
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
    const s = oc(a.start, n.from.start) ? a.start : n.from.start, i = oc(n.from.end, a.end) ? a.end : n.from.end;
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
      const m = l.node.parentElement.getBoundingClientRect(), w = f.slot.getBoundingClientRect(), v = document.createRange();
      v.setStart(l.node, l.offset), v.collapse(!0);
      const p = v.getBoundingClientRect().left || m.right, k = this.stage.pointOf(f.page, (p - w.left) / f.width, ((l === a ? m.top : m.bottom) - w.top) / f.height);
      if (k && Math.hypot(k[0] - t, k[1] - n) < gx) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = Yl(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const sc = (e) => Math.min(1, Math.max(0, e));
function mo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Zt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const bx = 206, sn = 10, Gu = 60;
function wx({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  F(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === Nt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(kx, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h(vx, { ...f, sheet: Wa(u), children: /* @__PURE__ */ h(Io, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Zu(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? Vu(t.point, n, o) : Xu(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const Mr = (e, t, n) => Math.max(t, Math.min(e, n));
function vx({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = R(null);
  return Ce(() => {
    const s = () => {
      const l = a.current, u = Zu(e.current, t, Ue.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Mr(m, sn, d.clientWidth - l.offsetWidth - sn)}px`, l.style.top = `${Mr(u.y, sn, d.clientHeight - l.offsetHeight - Gu)}px`;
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
function kx({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = R(null), l = R(null), [u, d] = _((r == null ? void 0 : r.body) ?? ""), f = R(!1), m = R(!1), w = R(r);
  w.current = r;
  const v = R({ text: u, state: i, shown: s });
  v.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: y, state: b } = v.current, S = y.trim();
    try {
      if (!r && S) {
        let { id: E } = await b.create(t, S);
        a.push({ undo: () => b.drop(E), redo: async () => {
          ({ id: E } = await b.create(t, S));
        } });
      } else r && !S ? await b.remove(r.id) : r && S !== r.body && await b.updateBody(r.id, S);
      m.current || b.close();
    } catch {
      f.current = !1;
    }
  }, k = R(p);
  k.current = p;
  const g = R(!1);
  return F(() => {
    s ? g.current = !0 : g.current && k.current();
  }, [s]), F(() => (m.current = !1, () => {
    var y;
    m.current = !0, v.current.text.trim() !== (((y = w.current) == null ? void 0 : y.body) ?? "") && k.current();
  }), []), Ce(() => {
    const y = l.current;
    y && (y.style.height = "0", y.style.height = `${y.scrollHeight}px`);
  }, [u]), Ce(() => {
    const y = Ku(Wu((r == null ? void 0 : r.body) ?? ""), Yu).length;
    let b = !0;
    const S = () => {
      var D, N, $;
      const I = c.current, A = I == null ? void 0 : I.parentElement, P = Zu(e.current, t, y, !0);
      if (!I || !A || (I.style.visibility = P ? "" : "hidden", !P)) return;
      const x = Math.max(P.w, bx);
      if (I.style.width = `${x}px`, I.style.fontSize = `${x / Ue.wide * Ue.font}px`, I.style.left = `${Mr(P.x + (P.w - x) / 2, sn, A.clientWidth - x - sn)}px`, I.style.top = `${Mr(P.y, sn, A.clientHeight - I.offsetHeight - Gu)}px`, !b) return;
      b = !1, I.style.setProperty("--from", `${P.w / x}`), (D = l.current) == null || D.focus({ preventScroll: !0 });
      const M = ((N = l.current) == null ? void 0 : N.value.length) ?? 0;
      ($ = l.current) == null || $.setSelectionRange(M, M);
    };
    S();
    const E = new ResizeObserver(S);
    c.current && E.observe(c.current);
    const T = n(S);
    return () => {
      E.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ C(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: qu },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (y) => y.stopPropagation(),
      onMouseDown: (y) => {
        y.target === y.currentTarget && y.preventDefault();
      },
      onContextMenu: (y) => y.stopPropagation(),
      onWheel: (y) => y.stopPropagation(),
      children: [
        /* @__PURE__ */ h(
          qn,
          {
            ref: l,
            rows: Ue.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (y) => d(y.target.value),
            onBlur: (y) => {
              var b;
              (b = c.current) != null && b.contains(y.relatedTarget) || p();
            },
            onKeyDown: (y) => {
              y.key !== "Escape" && !(y.key === "Enter" && (y.metaKey || y.ctrlKey)) || (y.preventDefault(), y.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (y) => y.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Ar, { ...ta, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Qu = "retainpdf.reader.notes-up.v1", Sx = 260;
function Tx() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Qu)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function Ex(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Qu, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function xx(e) {
  var p, k;
  const t = R(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = R(null), [s] = _(Tx), i = R(/* @__PURE__ */ new Map()), c = L((g, y) => {
    if ((s.get(g) ?? 0) === y) return;
    cancelAnimationFrame(i.current.get(g) ?? 0);
    const b = s.get(g) ?? 0, S = performance.now(), E = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Sx, T = () => {
      const I = E ? Math.min(1, (performance.now() - S) / E) : 1, A = b + (y - b) * I * I * (3 - 2 * I);
      A > 0 ? s.set(g, A) : s.delete(g), I < 1 ? i.current.set(g, requestAnimationFrame(T)) : (i.current.delete(g), Ex([...s.keys()])), t.current.refresh();
    };
    T();
  }, [s]);
  F(() => () => {
    for (const g of i.current.values()) cancelAnimationFrame(g);
  }, []);
  const l = (p = e.notes) == null ? void 0 : p.pointed;
  F(() => {
    l && c(l.id, 0);
  }, [l, c]);
  const u = (n == null ? void 0 : n.tool) ?? null, d = n == null ? void 0 : n.setTool;
  F(() => {
    r && (d == null || d(null));
  }, [r, d]), F(() => {
    u && o(!1);
  }, [u, o]), F(() => {
    if (!r) return;
    const g = (y) => {
      y.key !== "Escape" || On(y.target) || (y.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  F(() => {
    var y;
    if (!f) return;
    if (r) {
      (y = t.current.notes) == null || y.state.close();
      return;
    }
    const g = (b) => {
      var S;
      b.key !== "Escape" || b.defaultPrevented || On(b.target) || (b.preventDefault(), b.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [f, r]);
  const m = L((g, y = () => !1) => {
    var I;
    const { notes: b, stage: S } = t.current, E = (I = S.current) == null ? void 0 : I.aspectOf(g);
    if (!b || !E) return [];
    const { open: T } = b.state;
    return ax({
      notes: b.state.notes,
      page: g,
      aspect: E,
      right: S.current.onRightHand(g),
      measure: Yu,
      hidden: T != null && T.editing ? T.id : null,
      moved: a.current,
      up: (A) => s.get(A) ?? 0,
      pointed: b.pointed && y(b.pointed.serial) ? b.pointed : null
    });
  }, [s]), w = q(() => ({
    at: (g) => sx(m(g.page), g.x, g.y),
    leave: () => {
      var y, b, S;
      const g = (y = t.current.notes) == null ? void 0 : y.state;
      return g != null && g.open ? (g.open.editing ? (S = (b = document.activeElement) == null ? void 0 : b.blur) == null || S.call(b) : g.close(), !0) : !1;
    },
    open: (g) => {
      var S;
      const y = (S = t.current.notes) == null ? void 0 : S.state, b = y == null ? void 0 : y.notes.find((E) => E.id === g);
      b && y.setOpen({ id: g, editing: Wa(b) && !rx(b.body) });
    },
    flip: (g) => c(g, s.get(g) ? 0 : 1),
    stick: (g) => {
      const { notes: y, pane: b, setSheet: S } = t.current;
      S(!1), y == null || y.state.startDraft(cx(g, b, y.versionId));
    },
    drag: (g) => {
      a.current = g, t.current.refresh();
    },
    drop: () => {
      var A, P;
      const g = a.current, { notes: y, history: b } = t.current, S = g && ((A = y == null ? void 0 : y.state.notes.find((x) => x.id === g.id)) == null ? void 0 : A.anchor), E = g && ((P = m(g.page).find((x) => x.id === g.id)) == null ? void 0 : P.box);
      if (a.current = null, !g || !S || !E) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: g.page, itemId: null, point: { x: E.x + E.w / 2, y: E.y } }, I = (x) => {
        var M;
        return (M = t.current.notes) == null ? void 0 : M.state.move(g.id, x);
      };
      I(T), b.push({ undo: () => I(S), redo: () => I(T) });
    }
  }), [m, c, s]), v = L(() => t.current.notes ? { ...w, sheet: t.current.sheet } : null, [w]);
  return { on: m, forHand: v };
}
const ic = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), cc = 1600;
function po(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function Mx(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function Rx({ book: e }) {
  var xe, j;
  const t = ((xe = Yn()) == null ? void 0 : xe.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: w, page: v, pageTo: p, paper: k, title: g, shut: y, onShut: b } = e, { bookmarks: S } = jr(e.scope), E = R(null), T = R(null), I = R(null), A = R(null), P = ju(), x = R({ tools: P, history: a, pane: r });
  x.current = { tools: P, history: a, pane: r };
  const M = R(/* @__PURE__ */ new Set()), D = L((H) => (M.current.add(H), () => {
    M.current.delete(H);
  }), []), N = R({ serial: 0, over: 0 }), $ = R(null), B = R(null), X = R(e.page);
  X.current = e.page;
  const Y = R(k);
  Y.current = k;
  const oe = R(g);
  oe.current = g;
  const [Z, ae] = _("loading"), G = L((H) => (H !== N.current.serial && (N.current = { serial: H, over: performance.now() + cc }, setTimeout(() => me.current(), cc + 20)), performance.now() < N.current.over), []), me = R(() => {
  }), { on: we, forHand: le } = xx({ notes: P.notes, ink: P.ink, pane: r, history: a, sheet: i, setSheet: c, stage: B, refresh: () => me.current() }), re = L(() => {
    var W;
    const H = B.current, O = $.current;
    if (!H || !O) return;
    const V = A.current, ce = T.current, pe = ((W = globalThis.getSelection) == null ? void 0 : W.call(globalThis)) ?? null, ie = !!(ce && (pe != null && pe.rangeCount) && !pe.isCollapsed && ce.contains(pe.getRangeAt(0).startContainer)) ? Br(pe) : [], se = V != null && V.marking ? "mark" : "pick";
    H.setMarks((ee) => {
      var Me, De;
      const de = we(ee, G), he = x.current.tools.paint(ee, x.current.pane).map((Te) => Te.kind === "highlight" && Te.pointed && !G(Te.pointed) ? { ...Te, pointed: void 0 } : Te);
      ((Me = V == null ? void 0 : V.live) == null ? void 0 : Me.page) === ee && he.push({ kind: "stroke", id: `live-${V.live.stroke.points.length}`, ...V.live.stroke });
      const fe = (De = ie.find((Te) => Te.page === ee)) == null ? void 0 : De.rects;
      if (!he.length && !fe && !de.length) return null;
      const ke = !!(V != null && V.touch && !V.marking && ie.length === 1), Ie = JSON.stringify([
        he.map((Te) => Te.kind === "highlight" ? [Te.id, Te.pointed ?? 0, Te.rects.length] : [Te.id, Te.color, Te.points.length]),
        (fe == null ? void 0 : fe.map((Te) => [Te.x, Te.y, Te.w, Te.h].map((We) => +We.toFixed(5)))) ?? null,
        se,
        ke,
        de
      ]);
      return { paints: he, notes: de, selection: fe ? { rects: fe, tone: se, ends: ke } : null, key: Ie };
    }, (ee) => ql(`var(--${ee})`, O));
  }, [we, G]);
  me.current = re, F(() => {
    const H = $.current;
    if (!H || !n || t < 1) return;
    let O = null, V = !1;
    ae("loading");
    const ce = ic(H.clientWidth), pe = new ResizeObserver(() => {
      Object.assign(ce, ic(H.clientWidth)), O == null || O.resize();
    }), Q = GE(E.current.parentElement, H, () => O && {
      book: O.outline(),
      things: O.desk.spots().map(({ x: fe, y: ke, w: Ie, h: Me }) => ({ left: fe - Ie / 2, right: fe + Ie / 2, top: ke - Me / 2, bottom: ke + Me / 2 }))
    }), ie = () => O == null ? void 0 : O.setBackground(getComputedStyle(H).backgroundColor), se = new MutationObserver(ie);
    (async () => {
      const [{ BookStage: fe }, ke] = await Promise.all([import("./book-stage-DIpFNZiE.js"), Mx(n, t)]);
      if (V) return;
      O = B.current = new fe({
        canvas: H,
        pdf: n,
        numPages: t,
        aspect: ke,
        room: ce,
        onPage: m,
        onZoom: w,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Me;
          return (Me = E.current) == null ? void 0 : Me.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Me of M.current) Me();
          d(!!(O != null && O.desk.on)), O && f({ lit: O.desk.lit, lamp: O.desk.lamp, window: O.desk.window }), Q.check();
        },
        page: X.current,
        onShut: b,
        paper: Y.current,
        title: oe.current,
        bookId: e.scope,
        background: getComputedStyle(H).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ie = I.current = new lx(T.current, x.current.pane, n);
      A.current = new yx(O, Ie, () => ({
        notes: le(),
        ink: x.current.tools.ink,
        marker: x.current.tools.marker,
        history: x.current.history,
        pane: x.current.pane
      }), re), o.current = {
        goToPage: (Me) => O == null ? void 0 : O.goToPage(Me),
        turn: (Me) => O == null ? void 0 : O.turn(Me),
        zoomBy: (Me) => O == null ? void 0 : O.zoomBy(Me),
        zoomReset: () => O == null ? void 0 : O.zoomReset(),
        toggleLamp: () => O == null ? void 0 : O.desk.toggleLamp(),
        setLight: (Me) => O == null ? void 0 : O.desk.setLight(Me),
        toggleShut: () => (O == null ? void 0 : O.phase) === "shut" || (O == null ? void 0 : O.phase) === "closing" ? O.unshut() : O == null ? void 0 : O.shut()
      }, O.reportAgain(), re(), pe.observe(H), se.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), ae("ready");
    })().catch((fe) => {
      V || (console.warn("[reader] 书本没打开：", fe), ae("failed"));
    });
    const W = (fe) => {
      fe.preventDefault();
      const { deltaX: ke, deltaY: Ie, deltaMode: Me, ctrlKey: De, metaKey: Te } = fe;
      O == null || O.wheel({ ...po(fe, H), deltaX: ke, deltaY: Ie, deltaMode: Me, ctrlKey: De, metaKey: Te });
    }, ee = (fe) => {
      var Ie;
      if (fe.defaultPrevented || fe.metaKey || fe.ctrlKey || fe.altKey || fe.shiftKey || fe.key !== "ArrowLeft" && fe.key !== "ArrowRight") return;
      const ke = fe.target;
      (Ie = ke == null ? void 0 : ke.closest) != null && Ie.call(ke, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || On(ke) || (fe.preventDefault(), O == null || O.turn(fe.key === "ArrowRight" ? 1 : -1));
    }, de = E.current;
    de == null || de.addEventListener("wheel", W, { passive: !1 });
    const he = de ? pl(de, () => {
      if (!(O != null && O.zoomed) || O.pointers.size) return null;
      const fe = O.takeHold();
      return { move: (ke, Ie) => O == null ? void 0 : O.carry(fe, ke, Ie), cursor: O.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", ee), () => {
      var fe, ke;
      V = !0, pe.disconnect(), se.disconnect(), Q.stop(), de == null || de.removeEventListener("wheel", W), he == null || he(), window.removeEventListener("keydown", ee), o.current = null, b(!1), (fe = A.current) == null || fe.drop(), A.current = null, (ke = I.current) == null || ke.clear(), I.current = null, B.current = null, O == null || O.dispose();
    };
  }, [n, t, o, d, f, m, b, w, re, le, e.scope]), F(() => {
    var H;
    Z === "ready" && ((H = B.current) == null || H.setPaper(k));
  }, [Z, k]), F(() => {
    var H;
    Z === "ready" && ((H = B.current) == null || H.setTitle(g));
  }, [Z, g]);
  const te = (j = P.ink) == null ? void 0 : j.setTool;
  F(() => {
    var H, O, V;
    y && ((H = A.current) == null || H.drop(), te == null || te(null), c(!1), I.current && ((V = (O = globalThis.getSelection) == null ? void 0 : O.call(globalThis)) == null || V.removeAllRanges()));
  }, [y, te, c]), F(() => {
    var H;
    Z === "ready" && ((H = I.current) == null || H.show(v === p ? [v] : [v, p]).catch(() => {
    }));
  }, [Z, v, p, n]), F(re, [re, P, Z]), F(() => {
    let H = 0;
    const O = () => {
      cancelAnimationFrame(H), H = requestAnimationFrame(re);
    };
    return document.addEventListener("selectionchange", O), () => {
      cancelAnimationFrame(H), document.removeEventListener("selectionchange", O);
    };
  }, [re]), F(() => {
    const H = E.current;
    if (H)
      return rv(H, {
        flatten: (O, V) => {
          var W, ee;
          const ce = $.current, pe = ce == null ? void 0 : ce.getBoundingClientRect(), Q = pe && ((W = B.current) == null ? void 0 : W.spotAt(O - pe.left, V - pe.top)), ie = Q && ((ee = I.current) == null ? void 0 : ee.slotOf(Q.page));
          if (!ie) return null;
          const se = ie.slot.getBoundingClientRect();
          return { target: ie.slot, clientX: se.left + Q.x * se.width, clientY: se.top + Q.y * se.height };
        },
        project: (O) => {
          var W, ee, de;
          const V = [...((W = T.current) == null ? void 0 : W.children) ?? []].find((he) => {
            const fe = he.getBoundingClientRect();
            return O.left < fe.right && O.right > fe.left;
          }), ce = V && mn(V), pe = (ee = $.current) == null ? void 0 : ee.getBoundingClientRect();
          if (!ce || !pe) return null;
          const Q = [];
          for (const he of [O.left, O.right])
            for (const fe of [O.top, O.bottom]) {
              const ke = (de = B.current) == null ? void 0 : de.pointOf(ce.page, (he - ce.left) / ce.width, (fe - ce.top) / ce.height);
              if (!ke) return null;
              Q.push(ke);
            }
          const ie = Q.map((he) => he[0] + pe.left), se = Q.map((he) => he[1] + pe.top);
          return { left: Math.min(...ie), right: Math.max(...ie), top: Math.min(...se), bottom: Math.max(...se) };
        }
      });
  }, []), F(() => {
    const H = $.current, O = (V) => {
      var ce;
      (ce = A.current) != null && ce.dragged && V.stopPropagation();
    };
    return H == null || H.addEventListener("click", O), () => H == null ? void 0 : H.removeEventListener("click", O);
  }, [n]);
  const ue = (H) => (O) => {
    var de;
    const V = A.current;
    if (!V || O.button > 0) return;
    if (H === "down" && O.currentTarget.setPointerCapture(O.pointerId), O.pointerType === "touch") {
      const { clientX: he, clientY: fe } = po(O, O.currentTarget);
      (de = B.current) == null || de.desk.point(H === "up" ? null : [he, fe]);
    }
    const { pointerId: ce, pointerType: pe, buttons: Q, width: ie, height: se, timeStamp: W, type: ee } = O;
    V[H]({ pointerId: ce, pointerType: pe, buttons: Q, width: ie, height: se, timeStamp: W, type: ee, ...po(O, O.currentTarget) });
  };
  return /* @__PURE__ */ C("div", { ref: E, className: "reader-book", "data-reader-book": Z, onPointerMoveCapture: (H) => {
    var V, ce;
    const O = H.pointerType === "touch" ? null : (V = $.current) == null ? void 0 : V.getBoundingClientRect();
    O && ((ce = B.current) == null || ce.desk.point([H.clientX - O.left, H.clientY - O.top]));
  }, onPointerLeave: () => {
    var H, O;
    !((H = P.ink) != null && H.tool) && !i && ((O = B.current) == null || O.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: $,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": y ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ue("down"),
        onMouseDown: (H) => {
          var O;
          (O = A.current) != null && O.dragged && H.preventDefault();
        },
        onPointerMove: ue("move"),
        onPointerUp: ue("up"),
        onPointerCancel: ue("up"),
        onPointerLeave: () => {
          var H;
          return (H = A.current) == null ? void 0 : H.leave();
        }
      },
      yr(n)
    ),
    Z === "ready" ? /* @__PURE__ */ h(tx, { stage: B, bookmarks: S, onFrame: D }, `flags-${yr(n)}`) : null,
    Z === "ready" ? /* @__PURE__ */ h(QE, { stage: B, ink: P.ink, lit: s, lamp: u, onLamp: l, pad: !!P.notes, sheet: i, onSheet: c, onFrame: D }, `desk-${yr(n)}`) : null,
    Z === "ready" ? /* @__PURE__ */ h(ex, { stage: B, onFrame: D }, `edge-${yr(n)}`) : null,
    Z === "ready" && P.notes ? /* @__PURE__ */ h(wx, { stage: B, notes: P.notes, history: a, pages: [v, p], onFrame: D }) : null,
    /* @__PURE__ */ h("div", { ref: T, className: "reader-book-flat" }),
    Z === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: Z === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const go = /* @__PURE__ */ new WeakMap();
let Px = 1;
function yr(e) {
  return e ? (go.has(e) || go.set(e, Px++), go.get(e)) : 0;
}
function Ix(e, t = "", n = "") {
  const [r, o] = _({ documentId: "", title: "" });
  F(() => {
    var i, c;
    if (!e || !t) return;
    let s = !1;
    return Promise.resolve((c = (i = Je()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      s || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]);
  const a = r.documentId === t ? r.title : "";
  return (Nc(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function Ax(e, t) {
  const n = R([]), r = R([]), o = R(Promise.resolve()), [, a] = _(0), s = L(() => a((m) => m + 1), []);
  F(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = L((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = L((m, w, v) => {
    const p = m.current.pop();
    p && (w.current.push(p), o.current = o.current.then(() => p[v]()).catch(() => {
    }), s());
  }, [s]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
  F(() => {
    if (!e) return;
    const m = (w) => {
      !(w.metaKey || w.ctrlKey) || w.altKey || w.key.toLowerCase() !== "z" || w.target instanceof Element && w.target.closest("input, textarea, select, [contenteditable='true']") || On(w.target) || !(w.shiftKey ? r : n).current.length || (w.preventDefault(), w.stopImmediatePropagation(), w.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return q(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const Nx = 350, _x = 300, Lx = 1200;
function Cx({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = _(() => {
    var O;
    return ((O = je(n)) == null ? void 0 : O.book) === !0;
  });
  F(() => {
    var O;
    return d(((O = je(n)) == null ? void 0 : O.book) === !0);
  }, [n]);
  const f = u && r, m = Ix(f, e, t), [w, v] = _(() => {
    var O;
    return ((O = je(n)) == null ? void 0 : O.bookPaper) ?? bs;
  });
  F(() => {
    var O;
    return v(((O = je(n)) == null ? void 0 : O.bookPaper) ?? bs);
  }, [n]);
  const p = L((O) => {
    Ft(n, { bookPaper: O }), v(O);
  }, [n]), [k, g] = _(i), y = R(k);
  y.current = k;
  const [b, S] = _(i), [E, T] = _(1), [I, A] = _(!1), [P, x] = _(!1), [M, D] = _("desk"), [N, $] = _("day"), [B, X] = _(!1);
  F(() => X(!1), [f, o, n]);
  const [Y, oe] = _(!1), Z = L(() => {
    var O;
    return (O = l.current) == null ? void 0 : O.toggleShut();
  }, [l]), ae = L(() => {
    var O;
    return (O = l.current) == null ? void 0 : O.toggleLamp();
  }, [l]), G = L((O) => {
    var V;
    return (V = l.current) == null ? void 0 : V.setLight(O);
  }, [l]), me = L((O) => {
    x(O.lit), D(O.lamp), $(O.window);
  }, []), we = Ax(f, `${n}:${o}`), le = R({ page: i, goToPage: c, syncedAt: -1 / 0 });
  le.current.page = i, le.current.goToPage = c;
  const re = R(void 0), te = L((O) => {
    O ? (g(le.current.page), T(1)) : re.current && (clearTimeout(re.current), re.current = void 0, g((V) => (queueMicrotask(() => le.current.goToPage(V)), V))), Ft(n, { book: O }), d(O);
  }, [n]), ue = L(() => te(!u), [te, u]), ge = L((O, V) => {
    g(O), S(V);
    const ce = Tn(O, "cover") === Tn(y.current, "cover");
    y.current = O, !ce && (clearTimeout(re.current), re.current = setTimeout(() => {
      re.current = void 0, Tn(O, "cover") !== Tn(le.current.page, "cover") && (le.current.syncedAt = performance.now(), le.current.goToPage(O));
    }, Nx));
  }, []);
  F(() => () => clearTimeout(re.current), []), F(() => {
    if (!f) return;
    l.current || g(i);
    const O = setTimeout(() => {
      var V;
      re.current || performance.now() - le.current.syncedAt < Lx || (V = l.current) == null || V.goToPage(i);
    }, _x);
    return () => clearTimeout(O);
  }, [i, f, l]);
  const xe = a[o], [j, H] = _(null);
  return F(() => {
    if (H(null), !f || xe || o !== "translated") return;
    let O = !1;
    return s().then((V) => {
      O || H(V);
    }), () => {
      O = !0;
    };
  }, [f, xe, o, s]), q(
    () => ({ on: f, title: m, pane: o, pdf: xe ?? j, page: k, pageTo: Math.max(k, b), zoom: E, desk: I, lit: P, sheet: B, setSheet: X, shut: Y, onShut: oe, toggleShut: Z, scope: n, paper: w, setPaper: p, history: we, handle: l, setOn: te, toggle: ue, toggleLamp: ae, onPage: ge, onZoom: T, onDesk: A, lamp: M, window: N, setLight: G, onLight: me }),
    [f, m, o, xe, j, k, b, E, I, P, B, Y, Z, n, w, p, we, l, te, ue, ae, ge, M, N, G, me]
  );
}
const $x = ["ask"], Ox = ["ink"], Dx = { crop: "截图：书本里还不能用" };
function Fx() {
  const e = Ym(), { boot: t, panes: n, session: r } = e, o = LE({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = DE(o), i = R(null), c = L((Se, Fe, xt = "跳转") => {
    var es;
    a(xt), (es = i.current) == null || es.goToPage(Se), e.goToPage(Se, Fe);
  }, [a, e.goToPage]), l = L((Se, Fe, xt = "跳转") => {
    a(xt), e.jumpToAnchor({ block_id: Se }, Fe);
  }, [a, e.jumpToAnchor]), u = L((Se) => c(Se, void 0, "目录"), [c]), d = L((Se) => l(Se, void 0, "目录"), [l]), f = L((Se) => c(Se, void 0, "页码"), [c]), m = wT(e.viewStateKey), w = m.panel, v = m.setPanel, p = w !== null, k = lE(), { reserveRight: g } = k, y = p || g > 0, b = w ? Dk(w) : 0, S = p ? b : g, E = ME(e, a), { finder: T, findTerm: I } = E, A = !!T && E.pinned, [P, x] = _(!1), M = P && E.pinned, [D, N] = _(!1), $ = L(() => {
    P ? x(!1) : N((Se) => !Se);
  }, [P]), B = L((Se) => {
    x(Se), N(!1);
  }, []), X = L(() => {
    v(null);
  }, []);
  uE(g, w, X);
  const { liveTranslationVisible: Y, setLiveTranslationVisible: oe, paneComposition: Z, liveToggles: ae, sourceViewOnly: G, visiblePdfMode: me } = QT(
    e,
    p,
    GT(e.shell.shellWidth, y || A || M)
  );
  HE(e, G);
  const we = w || (e.mode === "compare" ? "compare" : "reading"), { docDark: le, toggleDocDark: re } = HT(), { latestLivePage: te, jumpToLatestLivePage: ue, offerCompletion: ge, setCompletionDismissedKey: xe, sourcePaneAction: j } = eE(e, {
    liveTranslationVisible: Y,
    setLiveTranslationVisible: oe,
    liveToggles: ae,
    sourceViewOnly: G,
    visiblePdfMode: me
  }), H = L((Se) => {
    const Fe = ZT(Se, e.liveTranslationAvailable);
    Fe !== null && oe(Fe), e.setModeKeepingPage(Se);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), O = L((Se) => {
    v(Se);
  }, []), [V] = _(TT), ce = L((Se) => e.jumpToAnchor({ block_id: Se }), [e.jumpToAnchor]), pe = L((Se) => l(Se, void 0, "待改"), [l]), Q = $T(e.sourceOnly ? "" : r.jobId, e.currentPage, pe), [ie, se] = _(null), W = l, { bookmarks: ee, onPdfOutline: de, onPdfDocument: he, zoomItem: fe, setZoomItem: ke, zoomBlock: Ie, closeZoom: Me, zoomDocuments: De } = jE(e), { blockEdit: Te, editBlock: We, revisedBlocks: nt } = yE(e, me, V), [gt, it] = _(null), Xe = L(() => it(null), []), rt = Gw({ documentId: r.documentId, jobId: r.jobId }), [Ye, ot] = _(!1), ze = Ye ? null : r.translatedLayout, yt = e.sessionFiles.translatedUrl, K = R(null), z = L(() => {
    var Se;
    if (!yt) return Promise.resolve(null);
    if (((Se = K.current) == null ? void 0 : Se.url) !== yt) {
      const Fe = Ac(yt).catch((xt) => (console.warn("[reader] 译文 PDF 没读到：", xt), K.current = null, null));
      K.current = { url: yt, promise: Fe };
    }
    return K.current.promise;
  }, [yt]), U = Cx({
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
  }), ne = L(() => {
    U.on && U.setOn(!1), (!U.on || e.spread === "off") && e.toggleSpread();
  }, [U, e.spread, e.toggleSpread]);
  tp({
    toggleDocDark: U.on ? void 0 : re,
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
    toggleSpread: ne,
    enabled: e.showHud
  });
  const ye = q(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ye,
      setUsePdf: ot,
      layout: ze,
      loadPdf: z
    }),
    [r.translatedLayout, Ye, ze, z]
  ), {
    readerApi: Re,
    contributionStore: be,
    contributions: Ae,
    pageLayers: Be,
    compareVersion: Ka,
    textMarks: Va,
    menuSections: Xa,
    pointerTakenId: Ya
  } = dE(e, k, {
    translationVersions: rt,
    bookmarks: ee,
    regionHover: V,
    assistantPanel: w,
    closeAssistant: X,
    openAssistant: O,
    visiblePdfMode: me,
    changeWorkspace: H,
    jumpToBlockIn: W,
    zoomDocuments: De,
    editBlock: Te.available && !Te.blockedReason ? We : null,
    translatedPane: ye,
    panelHost: ie,
    goToPage: c
  }), Ja = !!Ya, [ed, td] = _([]), nd = q(() => ({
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
    regionHover: V,
    jumpToBlock: ce,
    revisedBlocks: nt,
    onPdfOutline: de,
    onPdfDocument: he,
    zoomBlock: Ie,
    textMarks: Va,
    pageLayers: Be,
    editBlock: Te.available ? We : void 0,
    blockEdit: Te,
    editShowsSource: me !== "compare",
    findTerm: T === "search" ? I : "",
    compareVersion: Ka,
    translatedLayout: ze,
    pointerTaken: Ja,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: G,
    download: e.download,
    goToPage: f,
    assistant: { select: O, close: X },
    docDark: le,
    toggleDocDark: re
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
    V,
    ce,
    nt,
    de,
    he,
    Ie,
    Va,
    Be,
    Te,
    We,
    me,
    T,
    I,
    Ka,
    ze,
    Ja,
    e.sourceOnly,
    G,
    e.download,
    f,
    O,
    X,
    le,
    re
  ]), rd = q(() => ({
    currentPage: U.on ? U.page : e.currentPage,
    numPages: n.hudNumPages
  }), [U.on, U.page, e.currentPage, n.hudNumPages]), od = [
    Oc,
    `is-workspace-${we}`,
    p ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    A ? "is-sidebar-pinned" : "",
    M ? "is-toc-docked" : "",
    Z.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), Ga = {
    mode: me,
    documentReady: !!r.jobId,
    sourceViewOnly: G,
    onModeChange: H,
    compareExtra: /* @__PURE__ */ h(At, { place: "compare" }),
    liveTranslation: ae.topBarPill ? {
      visible: Y,
      state: e.liveTranslation,
      onToggle: () => oe((Se) => !Se),
      latestPage: Y ? te : null,
      currentPage: e.currentPage,
      onJumpToLatest: ue
    } : null,
    completion: ge ? {
      onOpenCompare: () => {
        xe(e.viewStateKey), H("compare");
      }
    } : null,
    start: /* @__PURE__ */ h(cp, { onBeforeClose: r.prepareClose })
  }, Za = { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: me !== "compare", onToggle: ne }, Qa = {
    on: U.on,
    available: me !== "compare",
    zoom: U.zoom,
    pageTo: U.pageTo,
    shut: U.shut,
    tray: /* @__PURE__ */ h(VE, { history: U.history, desk: U.desk, lit: U.lit, onLamp: U.toggleLamp, sheet: U.sheet, onSheet: U.setSheet, light: { lamp: U.lamp, window: U.window }, onLight: U.setLight, paper: U.paper, onPaper: U.setPaper, shut: U.shut, onShut: U.toggleShut }),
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
  return /* @__PURE__ */ h(Uy, { api: Re, store: be, children: /* @__PURE__ */ h(Wg, { value: nd, hud: rd, children: /* @__PURE__ */ C(
    "div",
    {
      className: od,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": we,
      "data-pointer-taken": Ya || void 0,
      onContextMenu: (Se) => {
        const Fe = DT(Se);
        if (!Fe) return;
        const xt = [
          ...hv(),
          ...js(Ae, { ...Ta(Se), page: Fe.page })
        ];
        !xt.length && !Xa.length || (Se.preventDefault(), td(xt), it(Fe));
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-workspace", children: [
          M ? /* @__PURE__ */ h(ji, { bookmarks: ee, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: B }) : null,
          /* @__PURE__ */ h(VT, { state: E, bookmarkScope: e.viewStateKey, issues: Q, journal: o, outline: ee }),
          /* @__PURE__ */ C("div", { className: "reader-stage", children: [
            U.on ? /* @__PURE__ */ h(Ly, { ...Ga }) : null,
            M ? null : /* @__PURE__ */ h(ji, { bookmarks: ee, onJumpPage: u, onJumpBlock: d, pinned: P, onPinChange: B, called: D, onCalledChange: N }),
            U.on ? /* @__PURE__ */ h(IT, { active: w }) : null,
            /* @__PURE__ */ h(wv, { menuItemsAt: (Se) => js(Ae, Se) }),
            /* @__PURE__ */ h(
              xy,
              {
                paneComposition: Z,
                markdownSplit: p,
                assistantSplit: y,
                fixedPanelWidth: b,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: j
              }
            ),
            U.on ? /* @__PURE__ */ h(Rx, { book: U }) : null,
            /* @__PURE__ */ h(RS, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            U.on ? /* @__PURE__ */ h(
              YS,
              {
                mode: me,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(Lu, { open: T, onToggle: E.toggleSidebar, issueCount: Q.issues.length }),
                leftSlot: /* @__PURE__ */ h(Xi, { edit: Te }),
                askSlot: /* @__PURE__ */ h(At, { place: "side", only: $x }),
                toolsSlot: /* @__PURE__ */ h(At, { place: "bottom", without: Ox, off: Dx }),
                spread: Za,
                book: Qa
              }
            ) : /* @__PURE__ */ h(
              bT,
              {
                ...Ga,
                bookmarkScope: e.viewStateKey,
                spread: Za,
                book: Qa,
                panel: w,
                finder: { open: T, onToggle: E.toggleSidebar, issueCount: Q.issues.length },
                toc: { open: P || D, onToggle: $, bookmarks: ee },
                notice: /* @__PURE__ */ h(Xi, { edit: Te })
              }
            )
          ] }),
          /* @__PURE__ */ C(
            "aside",
            {
              className: "reader-dock",
              hidden: !y,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(Bk, { active: w }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: se })
              ]
            }
          )
        ] }),
        p && !b ? /* @__PURE__ */ h(xS, {}) : null,
        /* @__PURE__ */ h(
          XT,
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
        /* @__PURE__ */ h(FT, { menu: gt, onClose: Xe, actions: ed, sections: Xa }),
        /* @__PURE__ */ h(Ib, { extensions: Ur }),
        /* @__PURE__ */ h(ST, {}),
        /* @__PURE__ */ h(FE, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function gM() {
  return /* @__PURE__ */ h(Fx, {});
}
export {
  Bw as A,
  oM as B,
  nM as C,
  Ve as D,
  wp as E,
  pM as F,
  mM as G,
  Ue as H,
  Fo as I,
  qu as J,
  ba as N,
  iM as P,
  s0 as Q,
  gM as R,
  Fx as a,
  Ql as b,
  F0 as c,
  Ra as d,
  dM as e,
  nu as f,
  gi as g,
  vb as h,
  Cr as i,
  wb as j,
  Jn as k,
  aM as l,
  sM as m,
  cM as n,
  lM as o,
  hM as p,
  uM as q,
  w0 as r,
  fM as s,
  rM as t,
  Ge as u,
  mw as v,
  $l as w,
  cs as x,
  Xy as y,
  Jy as z
};
//# sourceMappingURL=ReaderApp-DmTA8E4a.js.map

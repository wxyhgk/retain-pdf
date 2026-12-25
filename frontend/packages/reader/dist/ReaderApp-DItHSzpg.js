var _d = Object.defineProperty;
var vs = (e) => {
  throw TypeError(e);
};
var Ld = (e, t, n) => t in e ? _d(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ut = (e, t, n) => Ld(e, typeof t != "symbol" ? t + "" : t, n), ks = (e, t, n) => t.has(e) || vs("Cannot " + n);
var vn = (e, t, n) => (ks(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Ss = (e, t, n) => t.has(e) ? vs("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ts = (e, t, n, r) => (ks(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as _, jsx as h, Fragment as Ee } from "react/jsx-runtime";
import { useState as A, useEffect as O, useMemo as j, useCallback as L, useRef as P, useLayoutEffect as Pe, memo as fn, createContext as Wt, useContext as Mt, Fragment as Nr, forwardRef as Cd, useImperativeHandle as aa, useSyncExternalStore as Kt, Component as $d, Suspense as Kn, lazy as hn, useId as sa } from "react";
import { pdfjs as Dn, Page as Od, Document as Dd } from "react-pdf";
import { requireAdapter as mn, getReaderAdapters as st } from "./adapters.js";
import { resolveReaderDownloadName as Bd, resolveReaderDownloadUrls as Fd, READER_PROGRESS_COPY as yt, trimString as kr, READER_DOWNLOAD_ACTIONS as zd, disabledReason as Hd } from "./runtime/state.js";
import { r as Ud, b as jd } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Eo, isFinishedJobStatus as Bn } from "@retainpdf/domain/job";
import { n as Dc, d as qd, f as Xr, k as Es, b as Wd, c as Kd, j as Xe, p as it, g as Vd, l as at, i as Ar, e as Bc, r as Xd } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Yd } from "@retainpdf/api/documents";
import { isReaderTransportError as Jd, createReaderTransportError as Gd } from "./contracts.js";
import { Button as Y, Textarea as Vn, IconButton as $t, Input as _r, SegmentedControl as Yr } from "@retainpdf/ui";
import { BackIcon as Fc, BAR_ICON as ve, EditIcon as zc, ITEM_ICON as Ae, EnlargeIcon as Zd, DoneIcon as Sr, CloseIcon as pt, CopyIcon as ia, UpIcon as Qd, DownIcon as ef, HistoryIcon as tf, LoadingIcon as nf, SourceIcon as Hc, CompareIcon as Uc, TranslatedIcon as jc, LiveIcon as rf, ArrowDownIcon as of, FinishedIcon as af, MoreIcon as sf, StickyIcon as qc, AskIcon as Tr, DeleteIcon as Lr, AnnotateIcon as pn, AttachPageIcon as cf, CropIcon as lf, VersionsIcon as uf, HighlightIcon as Wc, HtmlPageIcon as df, UndoIcon as Cr, InkIcon as Ms, EraserIcon as ff, MarkdownIcon as hf, QuizIcon as Jr, PrevIcon as ca, NextIcon as Kc, ZoomOutIcon as Vc, ZoomInIcon as Xc, BoardIcon as Yc, PlayIcon as mf, SMALL_ICON as la, TraceIcon as pf, HelpIcon as ua, DownloadIcon as gf, BookmarkedIcon as yf, BookmarkIcon as bf, CaretIcon as Jc, CARET_ICON as Mo, SpreadIcon as wf, BookIcon as vf, DocDarkOnIcon as kf, DocDarkIcon as Sf, SearchIcon as da, PinnedIcon as Tf, PinIcon as Ef, CaretRightIcon as Mf, OutlineIcon as Gc, PapersIcon as xf, RedoIcon as Rf, LampIcon as Pf, ClosedBookIcon as If } from "@retainpdf/icons";
import { e as Zc, m as Nf, a as Qc, c as Af } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Xn, flushSync as _f } from "react-dom";
import { recordsOf as Lf, buildMaterial as Cf, createIndexedDbStore as $f } from "@retainpdf/quiz";
import { toast as xo, Toaster as Of } from "sonner";
const Df = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Bf = "", Ff = Object.freeze({
  progress: "retainpdf-reader-progress"
}), fa = (e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, fR = (...e) => {
  var n;
  return (((n = st()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, hR = () => {
  var e, t;
  return ((t = (e = st()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, bt = () => mn("defaultReaderDataPort"), xs = () => mn("defaultReaderPageConfigPort"), Rs = {
  get apiPrefix() {
    return bt().apiPrefix;
  },
  fetchProtected: (...e) => bt().fetchProtected(...e),
  loadMarkdownPayload: (e) => bt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => bt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => bt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => bt().loadJobPayload(e),
  loadReaderPayload: (e, t) => bt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => bt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return bt().liveTranslation;
  }
}, el = {
  messageTargetOrigin: () => xs().messageTargetOrigin(),
  readerJobId: () => xs().readerJobId()
}, tl = () => {
  var e;
  return ((e = st()) == null ? void 0 : e.liveTranslation) ?? null;
}, ln = () => {
  var t;
  const e = st();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Je = () => {
  const e = st();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => mn("fetchDocumentByJobId")(...n),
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
}, zf = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Hf = () => {
  var e, t;
  return ((t = (e = st()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Uf = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, jf = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Bd(...e);
}, qf = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Fd(...e);
}, Wf = (...e) => mn("downloadProtectedResource")(...e), Kf = (...e) => mn("failDownloadToast")(...e), mR = (e, t) => mn("resolveMarkdownAssetUrl")(e, t), Ps = "/api/v1", nl = 2 * 1024 * 1024, Vf = [500, 2e3];
function rl(e, { onFailure: t, retryDelays: n = Vf } = {}) {
  const r = new Dn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let Is = !1;
function ol() {
  if (Is)
    return;
  const e = ln().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Dn.GlobalWorkerOptions.workerSrc = e, Is = !0);
}
const Xf = 48 * 1024 * 1024;
function Yf(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Jf = 2, ot = /* @__PURE__ */ new Map();
function Ro(e, t) {
  ot.delete(e), ot.set(e, t);
}
function Ns(e) {
  if (ot.size < Jf) return;
  const t = ot.keys().next().value;
  t && ot.delete(t);
}
async function Gf(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function ha(e, t = ln().fetchProtected, n = {}) {
  var u, d, f, m, b, g, p, k, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (ot.has(r)) {
    const w = ot.get(r);
    return Ro(r, w), w;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (b = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || b.call(m, "abort", a);
  }
  if (!s.ok) {
    const w = new Error(`读取 PDF 失败 (${s.status})`);
    w.status = s.status;
    const y = await Gf(s);
    throw y && (w.reason = y), w;
  }
  const i = Zf(r, s, t);
  if (i) {
    o.abort();
    const w = { ranged: i };
    return Ns(), ot.set(r, w), w;
  }
  (p = (g = n.signal) == null ? void 0 : g.addEventListener) == null || p.call(g, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (v = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || v.call(k, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return ot.has(r) ? Ro(r, l) : (Ns(), ot.set(r, l)), l;
}
function Zf(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Xf ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Qf = { file: null, loading: !1, error: "" }, eh = { file: null, loading: !0, error: "" };
function th(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (O(() => {
    if (t || !n) return;
    const s = ot.get(n);
    if (s) {
      Ro(n, s);
      return;
    }
    const i = new AbortController();
    return ha(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Qf;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = ot.get(n);
  return a ? { file: a, loading: !1, error: "" } : eh;
}
async function al(e, t) {
  ol();
  const n = await ha(fa(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = ln(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: nl,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Dn.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = Dn.getDocument({ ...o, range: rl(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function nh() {
  const e = () => {
    var r;
    return Ud(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = A(e);
  return O(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), a = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...m) {
          const b = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), b;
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
function rh() {
  const e = nh(), t = j(() => Uf(el), [e]), n = j(() => Hf(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function oh(e) {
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
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", b = n || f, [g, p] = A({
    jobId: "",
    documentId: ""
  }), k = g.jobId === b ? g.documentId : "", v = t || k, w = !!t && !b, [y, S] = A(null), T = (y == null ? void 0 : y.sessionIdentity) === r && y.documentId === v ? y : null, E = w || !!T, R = L((I) => {
    const M = `${I.documentId || ""}`.trim();
    if (!M || a.current && a.current !== M) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: M
      });
    else if (!a.current)
      return;
    const x = `${I.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: M,
      revision: x,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    S((I) => I && I.sessionIdentity !== r ? null : I);
  }, [r]);
  const N = L((I) => {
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
        p((M) => M.jobId === I.jobId && M.documentId === I.documentId ? M : { jobId: I.jobId, documentId: I.documentId });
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
    sessionJobId: b,
    resolvedJobDocument: g,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: v,
    sourceOnly: w,
    committedDocumentSource: y,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: T,
    sourceViewOnly: E,
    refreshCommittedDocument: R,
    applyIdentityEvent: N
  };
}
function As(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function ah(e) {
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
function _s(e, t) {
  return fa(Eo(e, t));
}
function sl(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function sh(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !sl(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function Po({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Ff.progress,
        stage: n,
        percent: e,
        text: t
      },
      el.messageTargetOrigin()
    );
  } catch {
  }
}
function Er(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Po({ percent: t, text: n, stage: r });
}
function ih(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = A(null), [l, u] = A(null), [d, f] = A(""), [m, b] = A(0), g = d === n ? i : null, p = d === n ? l : null, k = As(g), v = Bn(k), w = L(() => {
    b((N) => N + 1);
  }, []), y = L((N) => {
    c(N.jobPayload), u(N.manifestPayload), f(N.sessionIdentity);
  }, []), S = L((N) => {
    c(null), u(null), f(N);
  }, []), T = P(""), E = P(""), R = L(async () => {
    const N = o.current;
    if (!N || T.current === N) return;
    const I = Je().loadJobPayload;
    if (typeof I != "function") return;
    const M = a.current.value;
    T.current = N;
    try {
      const x = await I(N);
      if (s.current || a.current.value !== M || o.current !== N || !x || typeof x != "object")
        return;
      const C = As(x);
      c(x), f(r.current), !Bn(C) && E.current === N && (E.current = ""), C === "succeeded" && E.current !== N && (E.current = N, b((D) => D + 1));
    } catch {
    } finally {
      T.current === N && (T.current = "");
    }
  }, []);
  return O(() => {
    E.current = "";
  }, [n]), O(() => {
    if (!t || v || !g) return;
    const N = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(N);
  }, [v, R, g, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: g,
    scopedManifestPayload: p,
    jobStatus: k,
    jobTerminal: v,
    jobRefreshRevision: m,
    refreshJobArtifacts: w,
    refreshJobStatus: R,
    publishPayload: y,
    clearPayload: S
  };
}
function Io(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function ch(e, t) {
  e(t), Io(t);
}
function lh(e) {
  const [t, n] = A(e ? "source" : "compare"), r = L((a) => {
    e && a !== "source" || (n(a), Io(a));
  }, [e]), o = L((a) => {
    ch(n, a);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), Io(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ls(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function uh(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ls(n.active_job_id),
    activeVersionId: Ls(n.active_version_id)
  };
}
function dh(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function fh(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function hh(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const mh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function ph(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = mh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function gh(e) {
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
async function No(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Er(s, r, n, "download");
  const i = await ha(t, ln().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Er(s, o, n, "download"), i);
}
async function yh(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Er(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    No({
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
    No({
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
function bh(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function wh({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Yd,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(bh(o.href, t, a)), !0);
}
function vh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Oe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, ma = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Oe(t[0]), Oe(t[1]), Oe(t[2])];
};
function kn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function il(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Oe(t.index));
  if (n < 0 || !(Oe(t.width) > 0) || !(Oe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Oe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: ma(c.fill) }] : [];
  }), o = Cs(t.blocks), a = Gr(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Gr([c.cover])[0] ?? null, rules: Gr(c.rules), blocks: Cs(c.blocks) }] : [];
  });
  return { index: n, width: Oe(t.width), height: Oe(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Gr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Oe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: ma(n.fill) }] : [];
  });
}
function Cs(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Oe(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Oe(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Oe(l.w),
          h: Oe(l.h),
          d: Oe(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Oe(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Oe(s.x), baseline: Oe(s.baseline), width: Oe(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: ma(n.color), lines: o }];
  });
}
function kh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = il(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Sh(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Oe(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return kh(a, o);
}
const Th = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Eh = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Mh(e) {
  const t = `${e || ""}`.trim();
  return Th.has(t) ? t : "not_kept";
}
const $s = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, xh = (e) => `RPR ${e}`;
async function Ao(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = $s(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Mh(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(a.pages) ? a.pages : []) {
    const v = k, w = Math.floor(Oe(v.index));
    w >= 0 && c.set(w + 1, `${v.url || `${r}/pages/${w}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((k) => {
    const v = k;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: xh(`${v.family}`), weight: Oe(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((k) => `${k}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor(Oe(k))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const v = f.indexOf(k - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, b = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(k) {
      const v = c.get(k);
      if (!v) return Promise.resolve(null);
      let w = b.get(k);
      return w || (w = n(v).then(async (y) => y.ok ? il($s(await y.json())) : null).catch(() => null), b.set(k, w)), w;
    },
    loadMath(k) {
      let v = g.get(k);
      return v || (v = n(`${r}/${k.replace(/^\/+/, "")}`).then(async (w) => w.ok ? w.text() : null).catch(() => null), g.set(k, v)), v;
    },
    async loadFont(k) {
      const v = await n(k.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function Rh(e, t = fetch) {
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
function cl(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Os = /* @__PURE__ */ new Set();
async function Ph(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Os.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Os.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function ll(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Ph(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Ih() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Nh = 5e3, Ah = 360;
function ul() {
  try {
    const e = Rs.fetchProtected;
    return {
      apiPrefix: Rs.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? fa(t) : t, n))
    };
  } catch {
    return null;
  }
}
function _h(e, t) {
  const [n, r] = A({ status: "idle" }), [o, a] = A(0), s = P(Ih()).current, i = P(ul()).current;
  O(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const b = await Sh(s);
        d = b ? Rh(b) : null;
      } else {
        const b = await Ao(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!b.source) {
          if (u) {
            const g = Eh.has(b.reason || "");
            r((p) => p.status === "generating" || g ? { status: "generating" } : { status: "unavailable", reason: b.reason || "not_kept", generate: b.generate });
          }
          return;
        }
        d = b.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await ll(f.fonts, (b) => f.loadFont(b));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: cl(f.fonts) });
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
  return O(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Ah) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Ao(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, Nh);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Lh = 3e3, Ch = ["erase", "tables"];
function $h(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Oh(e) {
  return !!(e && e.fonts.length && Ch.every((t) => e.features.has(t)));
}
async function Dh(e, { signal: t, waitMs: n = Lh } = {}) {
  const r = ul();
  if (!e || !r || $h()) return null;
  const o = (async () => {
    const c = (await Ao(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Oh(c) || t != null && t.aborted ? null : await ll(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: cl(c.fonts) } : null;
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
const Zn = {
  regions: null,
  metadata: null
};
function Bh(e) {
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
    jobRefreshRevision: b,
    sessionEpochRef: g,
    closingRef: p,
    activeLoadAbortRef: k
  } = e, [v, w] = A(""), [y, S] = A(""), [T, E] = A(null), [R, N] = A(null), [I, M] = A(null), [x, C] = A(!1), [D, B] = A(""), [U, H] = A([]), [W, V] = A(!1), [te, se] = A(() => ({
    source: null,
    translated: null
  })), [Z, me] = A(
    Zn
  ), [le, ie] = A({
    loading: !0,
    percent: 4,
    text: yt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const oe = new AbortController(), ye = g.current.value, ke = gh({
      sessionEpochRef: g,
      closingRef: p,
      abort: oe,
      sessionEpoch: ye
    });
    k.current = oe;
    const ge = Je();
    if (p.current)
      return oe.abort(), () => {
        k.current === oe && (k.current = null);
      };
    let Te = !1;
    function q(ce, we) {
      ke.markFailed(), V(!0), ie({
        loading: !1,
        percent: 100,
        text: ce,
        stage: "failed",
        failed: !0
      }), Po({ percent: 100, text: we, stage: "failed" });
    }
    function z() {
      C(!0), Te || V(!0), ie({
        loading: !1,
        percent: 100,
        text: yt.ready,
        stage: "ready",
        failed: !1
      }), Po({ percent: 100, text: yt.ready, stage: "ready" });
    }
    function $() {
      return l != null && l.documentId ? _s(
        l.documentId,
        l.revision
      ) : Df() ? Bf : ge.resolveResourceUrl(Eo(r));
    }
    async function J() {
      var re;
      let ce = { activeJobId: "", activeVersionId: "" };
      try {
        const ee = await ((re = ge.fetchDocument) == null ? void 0 : re.call(ge, r));
        ee && (ce = uh(ee));
      } catch {
      }
      const we = dh({
        link: ce,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (we.kind === "follow-active-job") {
        if (ke.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: we.jobId
        }), we.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: we.activeVersionId,
          sessionIdentity: c
        }), m("source")) : m("compare");
        return;
      }
      if (we.kind === "open-committed-source") {
        if (ke.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: we.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const fe = $();
      if (ke.isInactive()) return;
      w(fe), S(""), B(""), f(c);
      const K = await No({
        url: fe,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ke,
        setBoot: ie
      });
      if (!ke.isInactive()) {
        if (!K) {
          q("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        E(K), z();
      }
    }
    async function ue() {
      var nt;
      const ce = !l, we = !!(ce && ge.loadSessionSnapshot && ge.loadReaderOptionalArtifacts), fe = we ? ge.loadReaderOptionalArtifacts(t) : null, K = await ((nt = ge.loadSessionSnapshot) == null ? void 0 : nt.call(ge, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: ce && !we
      })), re = K ? {
        jobPayload: K.sourcePayload,
        manifestPayload: K.manifestPayload,
        readerMetadata: K.readerMetadata,
        regionsPayload: K.regions,
        readerErrors: K.readerErrors
      } : await ge.loadReaderPayload(t, {
        includeOptionalArtifacts: ce
      });
      if (ke.isInactive()) return;
      let ee = null;
      if (n && !r)
        if (K && K.linkedDocument !== void 0)
          ee = K.linkedDocument;
        else {
          try {
            ee = await ge.fetchDocumentByJobId(Ps, t);
          } catch {
          }
          if (ke.isInactive()) return;
        }
      const pe = ah(re.jobPayload) || `${(ee == null ? void 0 : ee.document_id) || ""}`.trim();
      pe && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: pe
      });
      const ae = fh({
        payloadDocumentId: pe,
        linkedActiveJobId: `${(ee == null ? void 0 : ee.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ee == null ? void 0 : ee.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ae.kind === "restore-committed-source") {
        if (ke.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ae.documentId,
          revision: ae.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const be = ge.resolveReaderSourcePdf(re.manifestPayload), Re = ge.resolveReaderTranslatedPdfUrl(re.jobPayload, re.manifestPayload), Me = typeof be == "string" ? be : ge.resolveReaderArtifactUrl(be), xe = r || pe, Ie = l != null && l.documentId ? _s(
        l.documentId,
        l.revision
      ) : Me || (xe ? ge.resolveResourceUrl(Eo(xe)) : ""), He = l ? "" : Re || "";
      w(Ie || ""), S(He), B(sh(re.jobPayload, t)), d({
        jobPayload: re.jobPayload || null,
        manifestPayload: re.manifestPayload || null,
        sessionIdentity: c
      });
      let Ze = null;
      const Qe = () => (Ze = He ? Dh(t, { signal: ke.signal }) : Promise.resolve(null), yh({
        sourceFinal: Ie || "",
        translatedFinal: Ze.then((rt) => rt ? "" : He),
        fence: ke,
        setBoot: ie
      })), Ue = !!(Ie || He), Be = fe && Ue ? Qe() : null;
      Be == null || Be.catch(() => {
      });
      const et = (rt) => {
        ke.isInactive() || (H(l ? [] : Dc(rt.regionsPayload)), se(l ? { source: null, translated: null } : qd(rt.readerMetadata)), me(l ? Zn : rt.readerErrors ?? Zn), V(!0));
      };
      if (fe ? (Te = !0, fe.then(et)) : et(re), !Ue) {
        q(yt.failed, yt.failed);
        return;
      }
      const tt = await (Be ?? Qe());
      if (tt.status !== "inactive") {
        if (tt.status === "incomplete") {
          q("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        E(tt.sourceBytes), N(tt.translatedBytes), M(await Ze ?? null), z();
      }
    }
    async function de() {
      C(!1), E(null), N(null), M(null), H([]), V(!1), se({ source: null, translated: null }), me(Zn), Er(ie, 8, yt.metadata, "metadata");
      try {
        if (s) {
          await J();
          return;
        }
        if (!t) {
          q(yt.failed, yt.failed);
          return;
        }
        await ue();
      } catch (ce) {
        if (ke.isClosedOrStale() || (ce == null ? void 0 : ce.name) === "AbortError") return;
        ke.markFailed();
        const we = Number(ce == null ? void 0 : ce.status), fe = `${(ce == null ? void 0 : ce.reason) || ""}`, K = ph({ status: we, reason: fe, sessionJobId: t });
        if (K && (await wh({
          apiPrefix: Ps,
          documentId: K,
          expiredJobId: t
        }) || ke.isClosedOrStale()))
          return;
        if (hh({
          status: we,
          reason: fe,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const re = ce instanceof Error ? ce.message : yt.failed;
        q(re, re);
      }
    }
    return de(), () => {
      oe.abort(), k.current === oe && (k.current = null);
    };
  }, [t, r, o, a, s, i, l, b, n, c, u, d, f, m]), {
    sourceUrl: v,
    translatedUrl: y,
    sourceFile: T,
    translatedFile: R,
    translatedLayout: I,
    assetsReady: x,
    title: D,
    regions: U,
    regionsSettled: W,
    readerMetadata: te,
    readerErrors: Z,
    boot: le
  };
}
function Fh() {
  const e = P(!1), t = P(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = rh(), s = P({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = P(a), c = P(""), l = P(""), u = P(() => {
  }), d = L(() => u.current(), []), f = oh({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: b,
    sourceOnly: g,
    sourceViewOnly: p
  } = f, { mode: k, setMode: v, switchSessionMode: w } = lh(p);
  u.current = () => {
    w("source");
  }, i.current = a, c.current = b, l.current = m;
  const y = ih({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: T,
    jobStatus: E,
    jobTerminal: R,
    jobRefreshRevision: N,
    refreshJobArtifacts: I,
    refreshJobStatus: M
  } = y, x = Bh({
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
    publishPayload: y.publishPayload,
    clearPayload: y.clearPayload,
    switchSessionMode: w,
    jobRefreshRevision: N,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), C = L(() => {
    var B;
    e.current = !0, (B = t.current) == null || B.abort();
  }, []), D = j(
    () => ({
      fetchProtected: Je().fetchProtected,
      jobId: m,
      jobPayload: S,
      manifestPayload: T,
      sourceUrl: x.sourceUrl,
      translatedUrl: x.translatedUrl,
      sourceOnly: p
    }),
    [m, S, T, x.sourceUrl, x.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: E,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: b,
    sessionIdentity: a,
    sourceOnly: g,
    mode: k,
    setMode: v,
    sourceUrl: x.sourceUrl,
    translatedUrl: x.translatedUrl,
    sourceFile: x.sourceFile,
    translatedFile: x.translatedFile,
    translatedLayout: x.translatedLayout,
    assetsReady: x.assetsReady,
    boot: x.boot,
    title: x.title,
    regions: x.regions,
    regionsSettled: x.regionsSettled,
    readerMetadata: x.readerMetadata,
    readerErrors: x.readerErrors,
    download: D,
    refreshJobArtifacts: I,
    refreshJobStatus: M,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: C
  };
}
const zh = 160, Hh = 8, Uh = 0;
function jh() {
  const e = P(null), [t, n] = A(null), [r, o] = A(Uh), a = L((s) => {
    e.current = s, n(s);
  }, []);
  return O(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < zh || o((u) => Math.abs(u - l) < Hh ? u : l);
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
function qh(e) {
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
const Zr = { source: 0, translated: 0 };
function Wh(e, t) {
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
    pages: Zr
  })), [m, b] = A(() => ({ identity: l, tick: 0 })), g = d.identity === l ? d.pages : Zr, p = m.identity === l ? m.tick : 0, k = qh({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: v } = k, w = L((M, x) => {
    u.current === l && f((C) => {
      const D = C.identity === l ? C.pages : Zr;
      return D[x] === M && C.identity === l ? C : {
        identity: l,
        pages: { ...D, [x]: M }
      };
    });
  }, [l]), y = P(null), S = L(() => {
    y.current && clearTimeout(y.current);
    const M = l;
    y.current = setTimeout(() => {
      y.current = null, u.current === M && b((x) => ({
        identity: M,
        tick: x.identity === M ? x.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  O(() => (y.current && (clearTimeout(y.current), y.current = null), f((M) => M.identity === l && M.pages.source === 0 && M.pages.translated === 0 ? M : { identity: l, pages: { source: 0, translated: 0 } }), b((M) => M.identity === l && M.tick === 0 ? M : { identity: l, tick: 0 }), () => {
    y.current && (clearTimeout(y.current), y.current = null);
  }), [l]);
  const T = j(
    () => Math.max(g.source, g.translated),
    [g]
  ), E = v === "translated" ? g.translated : g.source || g.translated, R = t == null ? void 0 : t.userZoom, N = t == null ? void 0 : t.shellWidth, I = `${l}-${p}-${R}-${n}-${g.source}-${g.translated}-${N}`;
  return {
    ...k,
    numPagesByPane: g,
    hudNumPages: T,
    primaryNumPages: E,
    metricsTick: p,
    onNumPages: w,
    onMetrics: S,
    rowSyncRevision: I
  };
}
const _e = "data-reader-page", $e = "data-reader-pane", $r = "data-natural-height", dl = "reader-react-root", pa = "reader-react-grid", fl = "reader-react-scroll-shell", Ve = "reader-react-pdf-pane", hl = "reader-react-pdf-page", Mr = "reader-react-pdf-page-placeholder", ga = "reader-react-pdf-page-slot";
function Dt(e, t) {
  const n = e != null ? `[${_e}="${e}"]` : `[${_e}]`;
  return t ? `${n}[${$e}="${t}"]` : n;
}
function Or() {
  return `.${ga}[${_e}]`;
}
function Dr(e) {
  return Number(e.getAttribute(_e));
}
const ml = 0.25, xr = 1, _o = 0.05, Bt = 0.5, Kh = 16, Vh = 8, ya = Kh + Vh, Xh = 720;
function rn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function pl(e) {
  return Number.isFinite(e) && e < Xh;
}
const Yh = 900, Jh = 260;
function Gh(e) {
  if (!Number.isFinite(e)) return Bt;
  const t = Math.min(Yh, e - 2 * Jh + ya) / e;
  return Math.min(0.6, Math.max(Bt, Math.floor(t / _o + 1e-6) * _o));
}
function tn(e, t = Number.POSITIVE_INFINITY) {
  return pl(t) && (e === "source" || e === "translated") ? xr : e === "source" || e === "translated" ? Gh(t) : Bt;
}
function Tt(e) {
  return Number.isFinite(e) ? Math.min(xr, Math.max(ml, e)) : Bt;
}
function Fn(e, t) {
  const n = Tt(Number(e) + t * _o);
  return Math.round(n * 100) / 100;
}
function Zh(e) {
  return Math.round(Tt(e) * 100);
}
function gl(e) {
  const n = (Number(e) || 0) - ya;
  return Math.max(160, Math.floor(n));
}
function Qh(e, t = Bt) {
  const n = Tt(t);
  return gl((Number(e) || 0) * n);
}
function em(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${$e}]`)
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
const tm = 8;
function nm(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < tm ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const yl = 200, ba = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Ds = "wove";
function rm(e) {
  var t;
  return (t = ba.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const om = 960;
function am(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function sm(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < om ? "off" : e;
}
function Rn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function im(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Bs(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = im(Rn(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const cm = [
  "markdown",
  "annotations",
  "whiteboard"
], lm = cm;
function bl(e) {
  return lm.includes(e);
}
const um = "retainpdf:reader:view:v1:", Fs = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), dm = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function wl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Lo(e) {
  return `${e || ""}`.trim();
}
function fm({
  documentId: e,
  jobId: t
}) {
  const n = Lo(e);
  if (n) return `document:${n}`;
  const r = Lo(t);
  return r ? `job:${r}` : "";
}
function vl(e) {
  const t = Lo(e);
  return t ? `${um}${t}` : "";
}
function hm(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function mm(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Fs.has(t) || !Fs.has(n) || t === n))
    return { left: t, right: n };
}
function pm(e) {
  return e === null ? null : bl(e) ? e : void 0;
}
function gm(e) {
  return dm.has(e) ? e : void 0;
}
function kl(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = hm(t.anchor), r = Number(t.zoom), o = gm(t.mode), a = am(t.spread), s = rm(t.bookPaper), i = mm(t.splitLayout), c = pm(t.assistantPanel);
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
function Ke(e, t = wl()) {
  const n = vl(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? kl(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Ft(e, t, n = wl()) {
  const r = vl(e);
  if (!r || !n) return null;
  const o = Ke(e, n), a = kl({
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
function ym(e, t, n = "") {
  var f;
  const [r, o] = A(() => {
    var m;
    return ((m = Ke(n)) == null ? void 0 : m.zoom) ?? tn(e, rn());
  }), a = P(r), s = P(n);
  a.current = r;
  const i = P(1), c = P(((f = Ke(n)) == null ? void 0 : f.zoom) !== void 0);
  O(() => {
    var g;
    if (s.current === n) return;
    s.current = n;
    const m = (g = Ke(n)) == null ? void 0 : g.zoom;
    c.current = m !== void 0;
    const b = m ?? tn(e, rn());
    i.current = 1, a.current = b, o(b);
  }, [e, n]), O(() => {
    if (c.current) return;
    const m = tn(e, rn()), b = a.current;
    Math.abs(m - b) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = L((m, b) => {
    const g = Tt(m), p = a.current;
    Math.abs(g - p) < 5e-4 || (i.current = (b == null ? void 0 : b.keepScroll) === !1 ? 1 : g / (p || 1), a.current = g, c.current = !0, Ft(s.current, { zoom: g }), o(g));
  }, []), u = L((m) => {
    l(Fn(a.current, m));
  }, [l]), d = L((m) => {
    l(tn(m));
  }, [l]);
  return Pe(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, em(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function bm(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = Ke(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = P(n === "off" ? "cover" : n), a = P(e), s = P(n);
  s.current = n;
  const i = P(t);
  i.current = t, O(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = Ke(e)) == null ? void 0 : d.spread) ?? "off";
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
const wm = 160, vm = 3e-3, zs = 50, km = 16, Sm = 800;
function Tm(e, t = 0) {
  const n = t === 1 ? km : t === 2 ? Sm : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-zs, Math.min(zs, r));
  return Math.exp(-o * vm);
}
function Em(e, t, n = 0) {
  return Tt(e * Tm(t, n));
}
function Mm(e) {
  return Math.round(Tt(e) * 100) / 100;
}
function xm(e, t, n) {
  const r = Tt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return Tt(t) / r;
  const a = (o + ya) / r;
  return gl(a * Tt(t)) / o;
}
function Rm(e) {
  return Array.from(e.querySelectorAll(Or()));
}
function Pm(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Im(e, t, n) {
  let r = null;
  for (const s of Rm(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Pm(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(_e) || "",
    pane: o.getAttribute($e) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Nm(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Sl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Or()}[${_e}="${t.page}"][${$e}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Nm(n, e).scrollLeft += a);
}
function Am(e, t, n, r) {
  const o = e.querySelector(`.${pa}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Sn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const _m = 600, Lm = 1e3;
function Cm(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Sl(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Lm);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function $m(e, t, n) {
  const r = P(t);
  r.current = t;
  const o = P(n);
  o.current = n;
  const a = P(null), s = P(null), i = P(null);
  O(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Mm(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Sn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Sn(f.grid));
      }, _m), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, b;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const g = s.current;
        g && (g.fallback && clearTimeout(g.fallback), s.current = null, Sn(g.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Im(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Em(d.target, u.deltaY, u.deltaMode);
      const f = xm(d.start, d.target, ((b = d.anchor) == null ? void 0 : b.pageWidth) ?? 0);
      d.grid = Am(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, wm);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Sn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Pe(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), Sn(c.grid), !(!e || !c.anchor) && (Sl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Cm(e, c.anchor)));
  }, [t, e]);
}
function Om(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = P(t), a = P(n), s = P(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const wa = 16;
function Tl(e, t = wa) {
  return e.getBoundingClientRect().top + t;
}
function El(e, t) {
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
  const o = Dr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function on(e, t, n = wa) {
  if (!e)
    return null;
  const r = Dt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Tl(e, n), i = El(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function zt(e, t, n = "auto", r, o = wa) {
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
function Dm(e, t, n = "smooth", r) {
  return zt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Co(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], c = () => {
    var u;
    if (a) return;
    zt(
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
function Bm(e, t, n) {
  return Co(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Ml(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function ct(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Fm(e, t, n = !0, r = "", o) {
  const [a, s] = A(1);
  return O(() => {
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
      const p = Tl(i), k = El(g, p);
      k && s(k.page);
    }, m = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, b = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(b, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return b(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), a;
}
const zm = `canvas, .react-pdf__Page, .${hl}, .${Mr}`, Hs = /* @__PURE__ */ new WeakMap();
function Hm(e) {
  const t = Number(e.getAttribute($r));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Hs.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(zm), Hs.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Um(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function jm(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Or()).forEach((r) => {
    const o = Dr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Hm(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function qm(e, t, n = "", r) {
  const [o, a] = A(() => /* @__PURE__ */ new Map()), s = P(o), i = P(r);
  return i.current = r, Pe(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const w = e.current;
      if (!w) return;
      const y = jm(w);
      Um(s.current, y) || (s.current = y, a(y)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const b = window.setTimeout(m, 100), g = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), k = e.current;
    let v = null;
    return k && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => m()), v.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(b), window.clearTimeout(g), window.clearTimeout(p), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const Wm = [0, 48, 140, 320, 560], Km = 700, Vm = [80, 200, 400], Xm = 500, Ym = 50, Jm = /* @__PURE__ */ new Set([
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
]), Gm = 180, Us = [0, 48, 140, 320, 700, 1200];
function Zm(e, t) {
  var x;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = P(
    ((x = Ke(a)) == null ? void 0 : x.anchor) || { page: 1, fraction: 0 }
  ), c = P(null), l = P(!1), u = P(r), d = P(null), f = P(null), m = P(null), b = P(null), g = P(a), p = P(""), k = P(n);
  k.current = n;
  const v = L(() => {
    var C;
    (C = d.current) == null || C.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), w = L(() => {
    !l.current && c.current == null || (v(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [v]), y = L((C = !1) => {
    b.current != null && (clearTimeout(b.current), b.current = null);
    const D = () => {
      b.current = null, Ft(g.current, {
        anchor: ct(i.current)
      });
    };
    C ? D() : b.current = setTimeout(D, Gm);
  }, []), S = L((C) => {
    i.current = ct(C), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, Ym);
  }, []);
  O(() => {
    if (!o)
      return;
    let C = !1, D = null, B = null, U = null;
    const H = () => {
      if (C) return;
      const W = e.current;
      if (!W) {
        U = setTimeout(H, 50);
        return;
      }
      D = W, B = () => {
        if (l.current)
          return;
        const V = on(D, k.current);
        V && (i.current = V, y());
      }, D.addEventListener("scroll", B, { passive: !0 }), l.current || B();
    };
    return H(), () => {
      C = !0, U != null && clearTimeout(U), D && B && D.removeEventListener("scroll", B);
    };
  }, [o, r, n, e, y]), O(() => {
    if (!o) return;
    const C = e.current;
    if (!C) return;
    const D = (B) => {
      B.metaKey || B.ctrlKey || B.altKey || Jm.has(B.key) && w();
    };
    return C.addEventListener("wheel", w, { passive: !0 }), C.addEventListener("touchmove", w, { passive: !0 }), window.addEventListener("keydown", D), () => {
      C.removeEventListener("wheel", w), C.removeEventListener("touchmove", w), window.removeEventListener("keydown", D);
    };
  }, [o, e, w]), Pe(() => {
    var D;
    if (g.current === a) return;
    y(!0), v(), m.current != null && (clearTimeout(m.current), m.current = null), g.current = a, p.current = "";
    const C = (D = Ke(a)) == null ? void 0 : D.anchor;
    i.current = C ? ct(C) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, y, v]), O(() => {
    var D;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const C = ct(
      ((D = Ke(a)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = C, c.current = C, l.current = !0, v(), d.current = Co(
      () => e.current,
      C,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: Us,
        onDone: () => S(C)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(C);
    }, Math.max(...Us) + 160), () => v();
  }, [o, s, a, e, S, v]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, v();
      return;
    }
    const C = c.current ? ct(c.current) : ct(i.current);
    return l.current = !0, c.current = C, i.current = C, v(), d.current = Co(
      () => e.current,
      C,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Wm,
        onDone: () => S(C)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(C);
    }, Km), () => {
      v();
    };
  }, [r, o, n, e, S, v]), O(() => () => {
    v(), m.current != null && (clearTimeout(m.current), m.current = null), y(!0);
  }, [v, y]);
  const T = L(() => {
    const C = on(
      e.current,
      k.current
    );
    return ct(C || i.current);
  }, [e]), E = L(() => {
    l.current = !0;
    const C = on(
      e.current,
      k.current
    ), D = ct(C ?? i.current);
    return i.current = D, c.current = D, y(), D;
  }, [e, y]), R = L((C, D, B) => {
    const U = B || k.current, H = Ml(C, D || 1), W = { page: H, fraction: 0 };
    i.current = W, l.current = !0, c.current = W, y(), v(), Dm(e.current, H, "smooth", U), d.current = Bm(
      () => e.current,
      H,
      {
        behavior: "auto",
        pane: U,
        delaysMs: Vm,
        onDone: () => S(W)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(W);
    }, Xm);
  }, [e, S, v, y]), N = L(() => ct(i.current), []), I = L(() => l.current, []), M = L(() => {
    if (!l.current || !c.current)
      return;
    const C = ct(c.current);
    zt(
      e.current,
      C,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: T,
    beginModeSwitch: E,
    goToPage: R,
    getAnchor: N,
    isRestoring: I,
    repinIfRestoring: M
  };
}
function Qm(e, t) {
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
function xl(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const ep = [0, 80, 200, 400, 800], tp = 120, np = 400;
function rp(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = P(a);
  d.current = a;
  const f = P(s);
  f.current = s;
  const m = P(i);
  m.current = i;
  const b = P(n);
  b.current = n, O(() => {
    var y, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const g = zf(), p = Qm(g, f.current);
    if (p == null && (g != null && g.blockId) && !u) return;
    const k = xl(g, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (y = b.current) == null || y.call(b);
      return;
    }
    t.current = k, g && ((S = m.current) == null || S.call(m, g, p));
    const v = [];
    let w = 0;
    for (const T of ep)
      w = Math.max(w, T), v.push(
        setTimeout(() => {
          d.current(p);
        }, T)
      );
    return v.push(
      setTimeout(() => {
        var T;
        (T = b.current) == null || T.call(b);
      }, w + tp)
    ), () => {
      for (const T of v) clearTimeout(T);
    };
  }, [r, o, c, l, t, u]);
}
function op(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function ap(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = np,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = P(a);
  u.current = a;
  const d = P(l);
  d.current = l;
  const f = P(0);
  O(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var k;
      const b = ((k = globalThis.location) == null ? void 0 : k.search) || "", g = jd(b, o, u.current);
      if (f.current = o, g === null) return;
      const p = `${new URLSearchParams(g).get("block_id") || ""}`.trim();
      t.current = xl(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || op)(g);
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
function sp(e) {
  const t = P(""), [n, r] = A(!1), o = L(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  rp(a, t, o), ap(e, t, n);
}
const Tn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function ip(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function js(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Rl(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = js(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = js(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function cp(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Rl(r, t, n);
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
function lp(e) {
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
function up(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function dp(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function fp(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function hp(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const qs = [250, 500, 1e3, 2e3, 4e3], Qr = [80, 160, 320, 640, 1e3, 1500], Ws = [250, 500, 1e3, 2e3, 4e3, 5e3];
function $o(e, t) {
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
function va(e) {
  return Jd(e) ? `${e.code || ""}`.trim() : "";
}
function Qn(e, t) {
  const n = va(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function mp(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Rl(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = Gd(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = va(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = Qr[Math.min(s, Qr.length - 1)];
    if (await $o(i, r), s >= Qr.length + 2) throw a;
  }
}
function pp({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = A(Tn), s = P(o), i = P("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Bn(l) ? l : "";
  return O(() => {
    if (!n || !c) {
      i.current = "", s.current = Tn, a(Tn);
      return;
    }
    const d = r === void 0 ? tl() : r, f = i.current === c;
    if (i.current = c, !d) {
      const w = {
        ...f ? s.current : Tn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = w, a(w);
      return;
    }
    const m = new AbortController();
    let b = !1;
    const g = {
      ...f ? s.current : Tn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = g, a(g);
    const p = (w) => {
      m.signal.aborted || a((y) => {
        const S = w(y);
        return s.current = S, S;
      });
    }, k = async () => {
      let w = 0;
      for (; !m.signal.aborted; )
        try {
          const y = await d.fetchLayout(c, { signal: m.signal });
          b = !0, p((S) => ({
            ...S,
            layoutByPage: ip(y),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (y) {
          if ((y == null ? void 0 : y.name) === "AbortError") return;
          const S = va(y);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((E) => ({
              ...E,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Qn(y, "实时译文暂不可用")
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
            error: Qn(y, "正在等待 OCR 版面数据")
          })), await $o(qs[Math.min(w, qs.length - 1)], m.signal).catch(() => {
          }), w += 1;
        }
    };
    return (async () => {
      if (await k(), !b || m.signal.aborted) return;
      let w = 0;
      for (; !m.signal.aborted; ) {
        u || p((y) => ({
          ...y,
          connection: y.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: y.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (y) => {
              if (y.seq <= s.current.lastSeq) return;
              let S;
              try {
                S = await mp(
                  c,
                  y,
                  s.current,
                  m.signal,
                  d
                );
              } catch (T) {
                if ((T == null ? void 0 : T.name) === "AbortError" || m.signal.aborted) throw T;
                p((E) => ({
                  ...E,
                  lastSeq: Math.max(E.lastSeq, y.seq),
                  error: Qn(T, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((T) => {
                const E = cp(T, y, S);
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
        } catch (y) {
          if ((y == null ? void 0 : y.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Qn(y, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((y) => ({
            ...y,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await $o(Ws[Math.min(w, Ws.length - 1)], m.signal).catch(() => {
        }), w += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function gp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function yp(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Je().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(gp(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const bp = 4500;
function wp(e) {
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
const vp = /* @__PURE__ */ new Set(["book", "translate"]);
function Pl(e) {
  return !!(e.jobId && e.sourceUrl && vp.has(e.workflow));
}
function kp(e) {
  return !!(Pl(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Sp() {
  const e = Fh(), t = Pl({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = kp({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = P({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Bn(o) && (r.current.running = !0);
  const a = pp({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = jh(), u = yp(e.jobId, !e.sourceOnly), d = fm({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: b } = ym(e.mode, s, d);
  $m(i, m, b);
  const g = Wh(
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
  ), p = P(null), { spread: k, toggleSpread: v } = bm(d, () => {
    var Z;
    return (Z = p.current) == null ? void 0 : Z.call(p);
  }), w = sm(k, g.compareMode, c), y = w === "off" ? e.mode : `${e.mode}:${w}`, {
    beginModeSwitch: S,
    goToPage: T,
    repinIfRestoring: E
  } = Zm(s, {
    primaryPane: g.primaryPane,
    mode: y,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: g.primaryNumPages > 0
  });
  p.current = S, O(() => {
    E();
  }, [c, E]);
  const R = qm(
    s,
    g.compareMode,
    g.rowSyncRevision,
    E
  ), N = Fm(
    s,
    g.primaryNumPages,
    !e.boot.loading,
    `${y}-${m}-${g.metricsTick}`,
    g.primaryPane
  ), I = L((Z, me) => {
    var ie, oe;
    const le = Math.max(
      Number(g.hudNumPages) || 0,
      Number(g.primaryNumPages) || 0,
      Number((ie = g.numPagesByPane) == null ? void 0 : ie.source) || 0,
      Number((oe = g.numPagesByPane) == null ? void 0 : oe.translated) || 0
    );
    T(Z, le, me);
  }, [T, g.hudNumPages, g.primaryNumPages, g.numPagesByPane]), [M, x] = A(null), C = P(null), D = L((Z) => {
    C.current && clearTimeout(C.current), x(Z), Z && (C.current = setTimeout(() => x(null), bp));
  }, []);
  O(() => () => {
    C.current && clearTimeout(C.current);
  }, []);
  const B = L((Z) => {
    const me = Xr(e.regions, Z);
    return me ? Es(me, g.primaryPane).page : null;
  }, [e.regions, g.primaryPane]), U = L((Z, me) => {
    const le = me || g.primaryPane, ie = typeof Z == "object" && Z ? `${Z.block_id || ""}`.trim() : "", oe = typeof Z == "object" && Z ? `${Z.image_url || ""}`.trim() : "", ye = typeof Z == "object" && Z ? Z.page_idx != null ? Number(Z.page_idx) + 1 : Z.page != null ? Number(Z.page) : null : typeof Z == "number" ? Z + 1 : null, ke = Wd(e.regions, oe, ye) || Xr(e.regions, ie) || (typeof Z == "object" ? Kd(e.regions, Z) : null);
    let ge = ke ? Es(ke, le).page : null;
    ge == null && (ge = wp(Z)), !(ge == null || ge < 1) && (D(ke), I(ge, le));
  }, [D, I, g.primaryPane, e.regions]);
  sp({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: g.hudNumPages || 0,
    currentPage: N,
    goToPage: I,
    resolveBlockPage: B,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (Z) => {
      D(Xr(e.regions, Z.blockId));
    }
  });
  const { setModeKeepingPage: H } = Om({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  O(() => {
    D(null);
  }, [f, D]);
  const W = !e.boot.loading && !e.boot.failed, V = j(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), te = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), se = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: b,
    spread: k,
    layoutSpread: w,
    toggleSpread: v,
    shell: V,
    panes: g,
    sessionFiles: te,
    rowHeights: R,
    goToPage: I,
    activeRegion: M,
    jumpToAnchor: U,
    setModeKeepingPage: H,
    download: e.download,
    showHud: W,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, V, g, te, R, I, M, U, H, W, m, b, k, w, v, d, a, n, u]);
  return j(() => ({
    ...se,
    currentPage: N
  }), [se, N]);
}
const Tp = [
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
], Ep = [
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
function Mp(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Tp)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function xp(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Rp = ".reader-notes-panel";
function zn(e) {
  return e instanceof Element ? !!e.closest(Rp) : !1;
}
function Pp(e) {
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
  O(() => {
    if (!m)
      return;
    const b = (g) => {
      var v, w;
      if (g.defaultPrevented || g.metaKey || g.ctrlKey || g.altKey || xp(g.target) || zn(g.target))
        return;
      const p = g.key, k = Mp(p);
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
            k.action === "zoom-reset" ? (v = f.current) == null || v.zoomReset() : (w = f.current) == null || w.zoomBy(k.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (k.action) {
            case "zoom-in":
              a(Fn(o, 1));
              return;
            case "zoom-out":
              a(Fn(o, -1));
              return;
            case "zoom-reset":
              a(tn(t, rn()));
              return;
            case "next-page":
              c(Bs(s, 1, u, i));
              return;
            case "prev-page":
              c(Bs(s, -1, u, i));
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
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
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
const Ip = "retainpdf:soft-reader-close";
function Np() {
  return new URL("./index.html", window.location.href).href;
}
function Ap() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Ip },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function _p(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Lp() {
  if (!(typeof window > "u") && !Ap()) {
    if (_p(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Np());
  }
}
function Cp({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function $p({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ _(Cp, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Lp();
  }, children: [
    /* @__PURE__ */ h(Fc, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "书库" })
  ] });
}
const Op = 3e3, Dp = 8;
async function Bp(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Fp(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function zp(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Op;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Fp(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, b = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: b, dest: d.dest }), l.push(b), i < Dp && Array.isArray(d.items) && d.items.length && (b.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Bp(e, i);
  })), a;
}
function ka(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Hp(e, t) {
  let n = null;
  for (const r of ka(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function Up(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const a of e) {
    const s = Dr(a.target);
    if (!Number.isInteger(s) || s < 1) continue;
    const i = t(s);
    i && i !== a.target || n.set(s, a.isIntersecting);
  }
  const r = [], o = [];
  for (const [a, s] of n) (s ? r : o).push(a);
  return { entering: r, leaving: o };
}
const vt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), jp = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, qp = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Wp = {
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
}, Ks = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Vs(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Ks(o ?? a ?? "", jp)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Ks(o ?? a ?? "", qp)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Wp[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Kp(e) {
  return vt(e.translatedBlockText) || vt(e.translated.text) || vt(e.source.text);
}
const Vp = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Xp(e) {
  const t = [];
  for (const n of e) {
    if (!Vp(n)) continue;
    const r = Vs(Kp(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    if (a && a.text === r && a.page === o) continue;
    const s = Vs(vt(n.source.text));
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
const Yp = 24, Jp = 60;
function Xs(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Yp), o = Math.min(e.length, n + t.length + Jp), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Gp(e, t, n = 200) {
  const r = vt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = vt(a.translatedBlockText) || vt(a.translated.text), c = i ? Xs(i, r) : null, l = c ?? Xs(vt(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function er(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Pn(e, t) {
  const n = vt(t).toLowerCase();
  if (!n || !e) return er(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${er(e.slice(a, s))}<mark class="reader-find-mark">${er(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + er(e.slice(a));
}
function Zp(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Qp = /^data-[a-z0-9-]+$/;
function Ys(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function eg(e, t, n = "") {
  if (!t.length) return Pn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += Pn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Qp.test(c)).map(([c, l]) => ` ${c}="${Ys(l)}"`).join("");
    o += `<mark class="${Ys(s.className)}"${i}>${Pn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + Pn(e.slice(a), n);
}
function De(e) {
  return typeof e == "string" ? e : "";
}
function tg(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function ng(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function rg(e) {
  return {
    source: De(e == null ? void 0 : e.source_text) || De(e == null ? void 0 : e.unit_source_text),
    translated: De(e == null ? void 0 : e.protected_translated_text) || De(e == null ? void 0 : e.translated_text)
  };
}
const og = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Il(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function ag(e) {
  const t = Il(e).sort((r, o) => De(r.ts).localeCompare(De(o.ts)));
  return t.length ? [
    { text: De(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: De(r.new_text),
      label: og[De(r.source)] || De(r.source) || "修订",
      ts: De(r.ts),
      reason: De(r.reason)
    }))
  ].reverse() : [];
}
function sg(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function ig(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return De(r.finished_at) || De(n.finished_at) || "";
}
function cg(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Il(e).sort((a, s) => De(a.ts).localeCompare(De(s.ts)));
  for (const a of o) {
    const s = new Date(De(a.ts)).getTime(), i = De(a.reader_item_id) || De(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, De(a.new_text));
  }
  return n;
}
const lg = {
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
function ug(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = lg[De(n.kind)] || De(n.kind) || "问题", o = De(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const dg = /* @__PURE__ */ new Set(["text", "formula"]);
function Sa(e) {
  return dg.has(e);
}
function Nl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Sa(Xe(n));
}
function fg(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Sa(Xe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const hg = 300, mg = 72;
function pg(e, t) {
  if (e.width >= hg && e.height >= mg)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const gg = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function yg(e, t, n) {
  return e.flatMap((r) => {
    if (!gg.has(Xe(r.region))) return [];
    const o = it(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Js(e, t, n) {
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
async function bg(e) {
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
const wg = "reader-text-hover-copy", vg = "reader-text-hover-edit", kg = "reader-text-hover-zoom", Sg = "reader-text-hover-id";
function Tg(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Al = "reader-text-hover-tools";
function tr({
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
const Eg = 26, Mg = 220;
function xg(e, t = Mg) {
  return e.height < Eg * 2 || e.width < t;
}
function Rg({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Sr : e === "failed" ? pt : ia, { ...Ae, "aria-hidden": !0 });
}
function Pg({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = A("idle"), [u, d] = A("idle"), [f] = A(() => Tg()), m = P([]), b = (e == null ? void 0 : e.itemId) || "";
  if (O(() => {
    l("idle"), d("idle");
    const S = m.current;
    return () => {
      S.forEach((T) => window.clearTimeout(T)), m.current = [];
    };
  }, [b]), !e) return null;
  const g = Vd(e.highlight.region, t), p = Xe(e.highlight.region), k = (S, T) => async (E) => {
    E.preventDefault(), E.stopPropagation();
    const R = await bg(S);
    T(R ? "copied" : "failed"), m.current.push(window.setTimeout(() => T("idle"), 1200));
  }, v = p === "formula" ? "复制 LaTeX" : "复制", w = a || e.rect, y = s || (xg(w) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: w,
      children: /* @__PURE__ */ _(
        "div",
        {
          className: Al,
          "data-placement": y,
          style: y === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              tr,
              {
                className: Sg,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Sa(p) ? /* @__PURE__ */ h(
              tr,
              {
                className: vg,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(zc, { ...Ae, "aria-hidden": !0 })
              }
            ) : null,
            g ? /* @__PURE__ */ h(
              tr,
              {
                className: wg,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : v,
                onClick: k(g, l),
                children: /* @__PURE__ */ h(Rg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              tr,
              {
                className: kg,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Zd, { ...Ae, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Ig(e, t) {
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
function Ng(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = it(
      Ig(e, a),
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
const Ag = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', _g = 256, En = /* @__PURE__ */ new Map();
function Lg(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function _l(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Zc(t, { bareLatex: !0 }), o = Lg(n), a = Nf(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = En.get(t);
  if (!s && (s = Qc(o, r), En.set(t, s), En.size > _g)) {
    const i = En.keys().next().value;
    i !== void 0 && En.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function eo(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function wt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Cg(e, t) {
  const n = e.typography, r = wt(t) || 1, o = wt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = eo(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = wt(n == null ? void 0 : n.fit_min_font_size_pt), u = wt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, b = wt(n == null ? void 0 : n.leading_em), g = [
    wt(n == null ? void 0 : n.padding_top_pt) || 0,
    wt(n == null ? void 0 : n.padding_right_pt) || 0,
    wt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    wt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Ag,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: b ? 1 + b : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (eo(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : eo(e.kind) ? "center" : "justify",
    padding: g,
    exact: !!o
  };
}
function $g(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: b } = e(d), g = m <= t + 0.5 && b <= n + 0.5;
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
const Og = 512, Mn = /* @__PURE__ */ new Map();
let Oo = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Oo += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Oo += 1;
}));
function Dg(e, t, n, r) {
  return [
    Oo,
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
function Ta({ item: e, pageScale: t }) {
  const n = P(null), r = j(
    () => _l(e.translatedText),
    [e.translatedText]
  ), [o, a] = A(r.fallbackHtml), s = j(
    () => Cg(e, t),
    [e, t]
  );
  O(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Pe(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, b, g] = s.padding, p = Math.max(1, e.rect.width - g - m), k = Math.max(1, e.rect.height - f - b), v = Dg(o, p, k, s);
    let w = Mn.get(v);
    if (w === void 0 && (w = $g(
      (y) => (d.style.fontSize = `${y}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), Mn.set(v, w), Mn.size > Og)) {
      const y = Mn.keys().next().value;
      y !== void 0 && Mn.delete(y);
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
function Bg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => Ng(e, t, n, r),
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
        Ta,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Fg = fn(Bg);
function zg({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ _("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        Ta,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: Xe(a.highlight.region),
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
const Hg = fn(zg), Ll = 24, It = Ll * 2 + 4, kt = 24, Ug = 4, jg = 6, Ht = (e) => e.left + e.width, Lt = (e) => e.top + e.height;
function In(e, t) {
  const n = Math.min(Ht(e), Ht(t)) - Math.max(e.left, t.left), r = Math.min(Lt(e), Lt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Gs = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Ht(t) && r >= t.top && r <= Lt(t);
}, qg = (e) => e.height > 40 && e.height > e.width * 2.5;
function Wg(e, t, n) {
  if (!t.length || e.height < kt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Lt)), o = Ht(e) - 4 - n;
  for (const a of [r, Lt(e) - 2]) {
    const s = Math.max(e.top, a - kt), i = { left: o, top: s, width: n, height: kt };
    if (!t.some((c) => In(i, c) > 0)) return s - e.top;
  }
  return null;
}
function Kg(e, t) {
  const n = [], r = (a) => {
    const s = Ll + Ug, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Ht(e), top: i, width: s, height: It } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: It } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - kt - 3, width: It, height: kt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Lt(e), width: It, height: kt + 3 } }), r(!0);
  const o = Wg(e, t, It);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Ht(e) - 4 - It, top: e.top + o, width: It, height: kt } }), n;
}
function Vg(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((v) => v.width > 0 && v.height > 0 && !qg(v)), i = s.filter((v) => Gs(v, t)), c = s.filter((v) => !Gs(v, t)), l = n.filter((v) => v !== t && In(v, t) < t.width * t.height * 0.5), u = Kg(t, i).filter(({ box: v, overhang: w }) => {
    const y = w ? jg : 0;
    return v.left >= -y && Ht(v) <= r + y && v.top >= 0 && Lt(v) <= o;
  }), d = ({ placement: v, tailTop: w }) => w === void 0 ? { placement: v } : { placement: v, tailTop: w }, f = ({ box: v }) => !c.some((w) => In(v, w) > 0), m = u.filter((v) => v.placement !== "tail"), b = m.find((v) => f(v) && !l.some((w) => In(v.box, w) > 0));
  if (b) return d(b);
  const g = m.find(f) || u.find((v) => v.placement === "tail" && f(v));
  if (g) return d(g);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const v of u) {
    const w = c.reduce((y, S) => y + In(v.box, S), 0);
    w < k && (p = v, k = w);
  }
  return p ? d(p) : { placement: "outside" };
}
function Xg(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - kt - 3 : Lt(r);
  return t >= r.left - 4 && t <= r.left + It + 4 && n >= a && n <= a + kt + 3;
}
const to = (e) => e.left + e.width, no = (e) => e.top + e.height;
function Yg(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > to(e) || d < e.top || d > no(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, to(l)), i = Math.max(i, no(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(to(e) + r, s + n) - c.left, c.height = Math.min(no(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Jg(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Gg(e, t, n, r) {
  const [o, a] = A(null);
  return Pe(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Jg(s) : [], c = Xe(t.highlight.region) === "figure", l = i.length && !c ? Yg(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...Vg({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Br(e) {
  return e.isComposing || e.keyCode === 229;
}
function Zg({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = A(null), [i, c] = A(!1), [l, u] = A([]), [d, f] = A(""), [m, b] = A(""), [g, p] = A(!1), [k, v] = A(null), [w, y] = A([]), S = r.drafts, T = r.generation, E = L(async (M, x) => {
    if (e)
      try {
        u(ag(await e.fetchRevisions(M, x)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (s(null), u([]), v(null), y([]), b(""), !e || !t || !n) return;
    let M = !1;
    return c(!0), e.loadItem(t, n).then((x) => {
      if (M) return;
      const C = x == null ? void 0 : x.item;
      if (!C) throw new Error("找不到这一段的译文。");
      const D = `${(x == null ? void 0 : x.item_id) || n}`, { source: B, translated: U } = rg(C);
      s({ readerItemId: n, itemId: D, source: B, current: U }), f(S.get(n) ?? U);
    }).catch((x) => {
      M || v({ tone: "error", message: (x == null ? void 0 : x.message) || "读取这段译文失败。" });
    }).finally(() => {
      M || c(!1);
    }), E(t, n), () => {
      M = !0;
    };
  }, [e, t, n, E]);
  const R = L((M) => {
    f(M), n && S.set(n, M);
  }, [n, S]), N = L(async (M, x) => {
    if (!e || !a || g) return !1;
    const C = M ?? d;
    if (!C.trim()) return !1;
    p(!0), v(null), y([]);
    try {
      const D = await e.revise(t, a.itemId, {
        translated_text: C,
        source: "user",
        reason: (x ?? m).trim() || "在阅读页手动修改",
        ...T.current != null ? { expected_generation: T.current } : {}
      }), B = Number(D == null ? void 0 : D.generation);
      return Number.isFinite(B) && (T.current = B), S.delete(a.readerItemId), s({ ...a, current: C }), f(C), b(""), (D == null ? void 0 : D.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, C), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), E(t, a.readerItemId), !0;
    } catch (D) {
      const B = D;
      return (B == null ? void 0 : B.reason) === "generation_mismatch" && (T.current = null), v({ tone: "error", message: (B == null ? void 0 : B.message) || "保存失败，请稍后再试。" }), y(ug(B == null ? void 0 : B.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, g, d, m, t, o, E, S, T]), I = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: m,
    setReason: b,
    saving: g,
    status: k,
    issues: w,
    save: N,
    discardDraft: I
  };
}
const Cl = "reader-inline-edit";
function Qg({ text: e }) {
  const [t, n] = A("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = _l(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ _("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function ey({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var I;
  const s = e.itemId, i = Zg({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = A(!1), [u, d] = A(!1), f = P(null), m = pg(e.rect, t), b = j(() => fg(o), [o]), g = b.indexOf(s), { loaded: p } = i, k = i.saving || i.loading, v = n.blockedReason, w = !p || i.draft === p.current, { close: y, select: S } = n, T = L((M) => {
    const x = b[g + M];
    x && (S(x), a == null || a(x));
  }, [b, g, S, a]), E = L(() => {
    i.discardDraft(), y();
  }, [i, y]), R = L(async (M, x) => {
    await i.save(M, x) && y();
  }, [i, y]);
  O(() => {
    const M = (x) => {
      !x.altKey || x.key !== "ArrowUp" && x.key !== "ArrowDown" || (x.preventDefault(), T(x.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", M), () => window.removeEventListener("keydown", M);
  }, [T]), Pe(() => {
    const M = f.current;
    if (!M) return;
    M.style.height = "auto";
    const x = m.mode === "inline" ? m.minHeight : 0;
    M.style.height = `${Math.max(x, M.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const N = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ _(Ee, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ _(
      "div",
      {
        className: `${Cl} is-${m.mode}`,
        style: N,
        role: "group",
        "aria-label": `改第 ${((I = n.target) == null ? void 0 : I.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (M) => M.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            Y,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((M) => !M),
              children: p.source
            }
          ) : null,
          v ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            Vn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: k || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (M) => i.setDraft(M.target.value),
              onKeyDown: (M) => {
                M.key === "Enter" && (M.metaKey || M.ctrlKey) ? (M.preventDefault(), w || R()) : M.key === "Escape" && (M.preventDefault(), E());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Qg, { text: i.draft }) : null,
          /* @__PURE__ */ _("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: g <= 0, onClick: () => T(-1), children: /* @__PURE__ */ h(Qd, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: g < 0 || g >= b.length - 1, onClick: () => T(1), children: /* @__PURE__ */ h(ef, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              _r,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!v || !p,
                onChange: (M) => i.setReason(M.target.value),
                onKeyDown: (M) => {
                  Br(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), w || R()) : M.key === "Escape" && (M.preventDefault(), E()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ _(
              Y,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((M) => !M),
                children: [
                  /* @__PURE__ */ h(tf, { ...Ae, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(Y, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: E, children: "取消" }),
            /* @__PURE__ */ h(
              Y,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: k || !!v || w || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((M) => /* @__PURE__ */ h("li", { children: M }, M)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((M, x) => {
            const C = M.text === p.current, D = [sg(M.ts), M.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ _("li", { "data-block-edit-history": M.label, "data-current": C ? "true" : void 0, children: [
              /* @__PURE__ */ _("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ _("span", { children: [
                  D,
                  C ? "（现在用的）" : "",
                  M.reason ? ` · ${M.reason}` : ""
                ] }),
                C ? null : /* @__PURE__ */ h(
                  Y,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: k || !!v,
                    onClick: () => {
                      R(M.text, `回到「${D.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: M.text })
            ] }, `${M.ts}:${x}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Zs = 6e3;
function $l(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Ol(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Zs && (s *= Zs / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Yn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = P(null), [i, c] = A({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), b = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), g = Ol(n, m, r, b), p = s.current, k = p == null ? void 0 : p.getContext("2d");
        if (!p || !k) return;
        p.width = g.canvasWidth, p.height = g.canvasHeight, c({ status: "loading", cssHeight: g.cssHeight });
        const v = f.getViewport({ scale: g.scale, offsetX: g.offsetX, offsetY: g.offsetY }), w = f.render({ canvasContext: k, viewport: v });
        d = w, await w.promise, u || c({ status: "ready", cssHeight: g.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((m) => ({ status: "error", cssHeight: m.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ _(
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
const ty = 1600, Fr = { left: 0, top: 0, width: 1, height: 1 };
function Dl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function ny(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function ry(e, t, n = Fr, r = ty) {
  const o = await e.getPage(t), a = Ol(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Dl(s);
}
async function oy(e, t = Fr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Dl(s);
}
function ay(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Bl(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const xn = /* @__PURE__ */ new Map(), sy = 512;
function Qs(e) {
  let t = xn.get(e);
  if (!t && (t = Af(e, !1).then(Bl), xn.set(e, t), xn.size > sy)) {
    const n = xn.keys().next().value;
    n !== void 0 && xn.delete(n);
  }
  return t;
}
function iy(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const ei = "rgb(40, 110, 215)", cy = 70, ly = 1400, uy = 520, dy = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function fy(e) {
  if (dy() || typeof e.animate != "function") return;
  const t = iy(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: ei }, { color: ei, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function hy(e, t, n) {
  return !t || !n ? Qs(e) : n(t).then((r) => Bl(r) ?? Qs(e));
}
function my({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = j(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of k) for (const w of v.lines) for (const y of w.items) "tex" in y && p.set(y.tex, y.svg);
    return [...p];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  O(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, v]) => [k, await hy(k, v, s)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, b = P(null);
  O(() => {
    const p = b.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const y of k) y.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), w = new IntersectionObserver((y) => {
      for (const S of y) {
        if (!S.isIntersecting) continue;
        const T = S.target;
        T.setAttribute("data-risen", "run"), w.unobserve(T);
        const E = T.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          v.delete(R), T.setAttribute("data-risen", "done");
        }, Math.min(E * cy, ly) + uy + 100);
        v.add(R);
      }
    }, { threshold: 0.2 });
    for (const y of k) w.observe(y);
    return () => {
      w.disconnect();
      for (const y of v) clearTimeout(y);
    };
  }, [a, e]);
  const g = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || fy(p.currentTarget);
  };
  return /* @__PURE__ */ _(
    "svg",
    {
      ref: b,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, k) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: kn(p.fill) }, `erase:${k}`)),
        e.covers.map((p, k) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: kn(p.fill)
          },
          `${p.block}:${k}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((k) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: kn(k.fill) }, `${p.id}:cover`)),
          ...p.rules.map((k, v) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: kn(k.fill) }, `${p.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const v = kn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: v,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: v },
              children: p.lines.map((w, y) => /* @__PURE__ */ _("g", { className: "reader-layout-line", style: { "--l": y }, children: [
                c ? py(w, c).map(([S, T], E) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: w.baseline - p.fontSize * 0.9,
                    width: T - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${E}`
                )) : null,
                w.items.map((S, T) => {
                  const E = `${y}:${T}`;
                  if ("tex" in S) {
                    const R = d.get(S.tex);
                    if (!R) return null;
                    const N = vh(S, w.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: N.y,
                        width: N.width,
                        height: N.height,
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": w.baseline,
                        onClick: g,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      E
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: S.x,
                      y: w.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    E
                  );
                }),
                l ? gy(w, l).map(({ mark: S, x0: T, x1: E }, R) => /* @__PURE__ */ _(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: T, y: w.baseline - p.fontSize * 0.9, width: E - T, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: T, x2: E, y1: w.baseline + p.fontSize * 0.18, y2: w.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, y))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function py(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Ea(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Fl(e, s, s + n.length));
  return a;
}
function Ea(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Fl(e, t, n) {
  const { starts: r } = Ea(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function gy(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Ea(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = Fl(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Ma({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var w;
  const [d, f] = A(null), m = e.pages.has(t);
  O(() => {
    if (!m) return;
    let y = !0;
    return e.loadPage(t).then((S) => {
      y && f({ source: e, page: t, data: S });
    }), () => {
      y = !1;
    };
  }, [e, t, m]);
  const b = j(() => new Map(e.fonts.flatMap((y) => y.key ? [[y.key, y.family]] : [])), [e]), g = j(() => (y) => e.loadMath(y), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const v = ((w = e.background) == null ? void 0 : w.pageFor(t)) ?? null;
  return /* @__PURE__ */ _(Ee, { children: [
    i && v ? /* @__PURE__ */ h(Yn, { pdf: i, page: v, region: Fr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      my,
      {
        page: k,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: g,
        fontByKey: b,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const zl = Wt(null), Hl = Wt(null);
function yy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(zl.Provider, { value: e, children: /* @__PURE__ */ h(Hl.Provider, { value: t, children: n }) });
}
function ze() {
  return Mt(zl);
}
function gn() {
  return Mt(Hl);
}
const Ul = 1.414;
function by({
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
  onHoverRegion: b,
  liveTranslationLayout: g,
  liveTranslationPage: p,
  showLiveTranslation: k = r === "source",
  liveTranslationMissing: v = !1
}) {
  var we, fe;
  const w = ze(), y = w == null ? void 0 : w.revisedBlocks, S = w == null ? void 0 : w.blockEdit, T = S == null ? void 0 : S.pendingEdits, E = w == null ? void 0 : w.editBlock, R = (w == null ? void 0 : w.findTerm) || "", N = r === "translated" ? "translated" : w != null && w.compareVersion ? "compare" : "source", I = r === "translated" ? (w == null ? void 0 : w.translatedLayout) ?? null : null, M = !!(I != null && I.source.pages.has(e)), x = w == null ? void 0 : w.textMarks, C = j(
    () => x ? ({ str: K }) => eg(K, x(K), R) : R ? ({ str: K }) => Pn(K, R) : void 0,
    [R, x]
  ), D = P(c ?? Ul), [B, U] = A(D.current);
  O(() => {
    c != null && Math.abs(c - D.current) >= 1e-3 && (D.current = c, U(c));
  }, [c]);
  const H = P(u);
  H.current = u;
  const W = P(null), V = P((K) => {
    var re;
    W.current = K, (re = H.current) == null || re.call(H, K);
  }).current, te = P(null), se = P(`${t}@${n}`);
  Pe(() => {
    const K = `${t}@${n}`;
    se.current !== K && (se.current = K, o && vy(W.current, te.current));
  }, [o, n, t]), O(() => {
    o || ro(te.current);
  }, [o]), O(() => () => ro(te.current), []);
  const Z = Math.max(120, Math.floor(t * B)), me = Math.max(Z, Math.ceil(s || 0)), le = it(d, t, Z), ie = j(
    () => yg(f, t, Z),
    [Z, f, t]
  ), [oe, ye] = A(null), ke = typeof b == "function", ge = ke ? m ?? null : oe, Te = (K) => {
    ke ? K !== (m ?? null) && (b == null || b(K)) : ye((re) => re === K ? re : K);
  }, q = j(
    () => ie.find((K) => K.itemId === ge) || null,
    [ge, ie]
  ), z = r === "translated" && ((we = S == null ? void 0 : S.target) == null ? void 0 : we.itemId) || "", $ = j(
    () => z && ie.find((K) => K.itemId === z) || null,
    [z, ie]
  ), J = Gg(W, o ? q : null, ie, t), ue = (K) => {
    var be, Re, Me, xe;
    if (K.pointerType === "touch") return;
    if (w != null && w.pointerTaken) {
      Te(null);
      return;
    }
    if (K.buttons !== 0) {
      Te(null);
      return;
    }
    if ((Re = (be = K.target) == null ? void 0 : be.closest) != null && Re.call(be, `.${Al}`) || (xe = (Me = K.target) == null ? void 0 : Me.closest) != null && xe.call(Me, `.${Cl}`)) return;
    const re = K.currentTarget.getBoundingClientRect(), ee = K.clientX - re.left, pe = K.clientY - re.top;
    if (Xg(J, ee, pe)) return;
    const ae = Js(ie, ee, pe);
    Te((ae == null ? void 0 : ae.itemId) || null);
  }, de = (K) => {
    if (K.pointerType === "mouse") return;
    const re = K.currentTarget.getBoundingClientRect(), ee = Js(
      ie,
      K.clientX - re.left,
      K.clientY - re.top
    );
    Te((ee == null ? void 0 : ee.itemId) || null);
  }, ce = (K) => {
    !Number.isFinite(K) || K <= 0 || Math.abs(D.current - K) < 1e-3 || (D.current = K, U(K), l == null || l(e, K));
  };
  return /* @__PURE__ */ _(
    "div",
    {
      ref: V,
      [_e]: e,
      [$e]: r,
      [$r]: Z,
      className: ga,
      onPointerMoveCapture: ue,
      onPointerDown: de,
      onDoubleClick: (K) => {
        const re = w == null ? void 0 : w.zoomBlock;
        !re || w != null && w.pointerTaken || !q || Xe(q.highlight.region) === "figure" && (K.preventDefault(), re(q.itemId));
      },
      onPointerLeave: (K) => {
        K.pointerType === "mouse" && Te(null);
      },
      style: {
        width: t,
        height: me,
        minHeight: me
      },
      children: [
        o ? /* @__PURE__ */ h(
          Od,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !M,
            customTextRenderer: C,
            renderAnnotationLayer: !1,
            className: hl,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Mr,
                style: { width: t, height: Z }
              }
            ),
            onLoadSuccess: (K) => {
              try {
                const re = K.getViewport({ scale: 1 });
                if (re.width > 0) {
                  const ee = re.height / re.width;
                  ce(ee);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              ro(te.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Mr,
            style: { width: t, height: Z },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: te, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        le ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: le,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && k ? /* @__PURE__ */ h(
          Fg,
          {
            layoutPage: g,
            pageState: p,
            width: t,
            height: Z
          }
        ) : null,
        o && k && v ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (T != null && T.size) ? /* @__PURE__ */ h(Hg, { targets: ie, edits: T, width: t, excludeId: $ == null ? void 0 : $.itemId }) : null,
        o && $ && S ? /* @__PURE__ */ h(
          ey,
          {
            target: $,
            page: { width: t, height: Z },
            edit: S,
            showSource: !!(w != null && w.editShowsSource),
            regions: w == null ? void 0 : w.regions,
            jumpToBlock: w == null ? void 0 : w.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (y != null && y.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ie.filter((K) => y.has(K.itemId)).map((K) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": K.itemId,
            style: { left: K.rect.left, top: K.rect.top, height: K.rect.height }
          },
          K.itemId
        )) }) : null,
        o && I && M ? /* @__PURE__ */ h(
          Ma,
          {
            source: I.source,
            page: e,
            width: t,
            height: Z,
            fontFamily: I.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: x,
            coverWhileLoading: !0
          }
        ) : null,
        (fe = w == null ? void 0 : w.pageLayers) == null ? void 0 : fe.map((K) => /* @__PURE__ */ h(Nr, { children: K.render({ page: e, width: t, height: Z, pane: N, active: o }) }, K.id)),
        /* @__PURE__ */ h(
          Pg,
          {
            target: o && !(w != null && w.pointerTaken) && (q == null ? void 0 : q.itemId) !== ($ == null ? void 0 : $.itemId) ? q : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: q && (y == null ? void 0 : y.get(q.itemId)) || 0,
            onEdit: E,
            onZoom: w == null ? void 0 : w.zoomBlock,
            frameRect: J == null ? void 0 : J.rect,
            placement: J == null ? void 0 : J.placement,
            tailTop: J == null ? void 0 : J.tailTop
          }
        )
      ]
    }
  );
}
const wy = fn(by);
function vy(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function ro(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const oo = 5, ky = "120% 0px", Sy = 120, Ty = "25% 0px";
let ti = 1;
const ni = /* @__PURE__ */ new WeakMap();
function Ey(e) {
  if (!e) return 0;
  const t = ni.get(e);
  if (t) return t;
  const n = ti;
  return ti += 1, ni.set(e, n), n;
}
function My() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const xy = Cd(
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
    onDocument: b,
    onMissingPart: g,
    onLoadError: p,
    onNumPagesChange: k,
    activeRegion: v = null,
    regions: w = [],
    readerMetadata: y = null,
    hoveredRegionId: S = null,
    onHoverRegion: T,
    liveTranslation: E,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: N = "",
    paneAction: I
  }, M) {
    ol();
    const { file: x, loading: C, error: D } = th(n, r), B = `${n}\0${Ey(x)}`, U = P(B);
    U.current = B;
    const [H, W] = A(null), V = j(() => {
      const F = Yf(x);
      if (!F) return null;
      if ("ranged" in F) {
        const Q = rl(F.ranged, {
          onFailure: () => W({ identity: B, retry: Q.retry })
        });
        return { range: Q };
      }
      return F;
    }, [x, n]), te = (H == null ? void 0 : H.identity) === B ? H : null, [se, Z] = A(0), me = se > 0;
    O(() => {
      if (!(!te || !g))
        return g(t, { opened: me, retry: () => {
          W(null), te.retry();
        } }), () => g(t, null);
    }, [te, g, me, t]);
    const [le, ie] = A(""), [oe, ye] = A(null), [ke, ge] = A(480), Te = P(null), q = P(0), z = j(() => My(), []), $ = j(() => ({
      cMapUrl: ln().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: ln().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: nl,
      disableAutoFetch: !0
    }), []);
    aa(M, () => oe, [oe]), O(() => {
      const F = (G) => {
        q.current = G, ge(G);
      }, Q = (G) => {
        const Le = nm(G, q.current);
        if (Le !== "ignore") {
          if (Te.current && clearTimeout(Te.current), Le === "immediate") {
            F(G);
            return;
          }
          Te.current = setTimeout(() => F(G), yl);
        }
      }, ne = !!(c && c >= 80);
      Q(ne ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Ne = !ne && i && typeof ResizeObserver < "u" ? new ResizeObserver((G) => {
        var Le, je;
        Q(((je = (Le = G[0]) == null ? void 0 : Le.contentRect) == null ? void 0 : je.width) ?? i.clientWidth);
      }) : null;
      return Ne && i && Ne.observe(i), () => {
        Ne == null || Ne.disconnect(), Te.current && clearTimeout(Te.current);
      };
    }, [c, i, a]);
    const J = j(
      () => Qh(ke, o),
      [ke, o]
    ), [ue, de] = A(() => /* @__PURE__ */ new Map()), [ce, we] = A(() => /* @__PURE__ */ new Set()), [fe, K] = A(() => /* @__PURE__ */ new Set()), re = P(/* @__PURE__ */ new Map()), ee = P(null), pe = P(null), [ae, be] = A(() => /* @__PURE__ */ new Set()), Re = P(/* @__PURE__ */ new Map()), Me = L((F, Q) => {
      de((ne) => {
        if (ne.get(F) === Q) return ne;
        const he = new Map(ne);
        return he.set(F, Q), he;
      });
    }, []), xe = L((F, Q) => {
      const ne = re.current, he = ne.get(F), Ne = [ee.current, pe.current];
      if (he)
        for (const G of Ne)
          try {
            G == null || G.unobserve(he);
          } catch {
          }
      if (Q) {
        ne.set(F, Q);
        for (const G of Ne)
          try {
            G == null || G.observe(Q);
          } catch {
          }
      } else
        ne.delete(F);
    }, []), Ie = P(/* @__PURE__ */ new Map()), He = L((F) => {
      const Q = Ie.current;
      let ne = Q.get(F);
      return ne || (ne = (he) => xe(F, he), Q.set(F, ne)), ne;
    }, [xe]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = Re.current, Q = new IntersectionObserver(
        (ne) => {
          const { entering: he, leaving: Ne } = Up(ne, (G) => re.current.get(G));
          if ((he.length || Ne.length) && we((G) => {
            let Le = null;
            for (const je of he)
              G.has(je) || (Le = Le || new Set(G), Le.add(je));
            for (const je of Ne)
              G.has(je) && (Le = Le || new Set(G), Le.delete(je));
            return Le || G;
          }), he.length) {
            for (const G of he) {
              const Le = F.get(G);
              Le && (clearTimeout(Le), F.delete(G));
            }
            K((G) => {
              let Le = null;
              for (const je of he)
                G.has(je) || (Le = Le || new Set(G), Le.add(je));
              return Le || G;
            });
          }
          for (const G of Ne)
            F.has(G) || F.set(G, setTimeout(() => {
              F.delete(G), K((Le) => {
                if (!Le.has(G)) return Le;
                const je = new Set(Le);
                return je.delete(G), je;
              });
            }, Sy));
        },
        { root: i, rootMargin: ky, threshold: 0 }
      );
      ee.current = Q;
      for (const ne of re.current.values())
        try {
          Q.observe(ne);
        } catch {
        }
      return () => {
        Q.disconnect(), ee.current === Q && (ee.current = null);
        for (const ne of F.values()) clearTimeout(ne);
        F.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = new IntersectionObserver(
        (Q) => {
          be((ne) => {
            let he = null;
            for (const Ne of Q) {
              const G = Dr(Ne.target);
              !Number.isFinite(G) || Ne.isIntersecting === ne.has(G) || (he = he || new Set(ne), Ne.isIntersecting ? he.add(G) : he.delete(G));
            }
            return he || ne;
          });
        },
        { root: i, rootMargin: Ty, threshold: 0 }
      );
      pe.current = F;
      for (const Q of re.current.values())
        try {
          F.observe(Q);
        } catch {
        }
      return () => {
        F.disconnect(), pe.current === F && (pe.current = null);
      };
    }, [i]);
    const Ze = !!i && typeof IntersectionObserver < "u";
    Pe(() => {
      Z(0), ie(""), we(/* @__PURE__ */ new Set()), K(/* @__PURE__ */ new Set()), de(/* @__PURE__ */ new Map()), re.current.clear();
      const F = Re.current;
      for (const Q of F.values()) clearTimeout(Q);
      F.clear(), k == null || k(0, t);
    }, [B, k, t]);
    const Qe = L(
      (F) => {
        if (U.current !== B) return;
        const Q = F.numPages;
        Z(Q), ie(""), k == null || k(Q, t), f == null || f({ numPages: Q, pane: t }), b && typeof F.getPage == "function" && b(F, t), m && typeof F.getOutline == "function" && zp(F).then((ne) => {
          U.current === B && m(ne, t);
        }, () => {
        });
      },
      [B, f, m, b, k, t]
    ), Ue = L(
      (F) => {
        if (U.current !== B) return;
        const Q = (F == null ? void 0 : F.message) || "PDF 解析失败";
        ie(Q), Z(0), k == null || k(0, t), p == null || p(F, t);
      },
      [B, p, k, t]
    ), Be = j(
      () => se > 0 ? Array.from({ length: se }, (F, Q) => Q + 1) : [],
      [se]
    );
    O(() => {
      typeof IntersectionObserver < "u" || K(new Set(Be));
    }, [Be]);
    const et = j(
      () => at(v, y, t),
      [v, y, t]
    ), tt = j(() => {
      const F = /* @__PURE__ */ new Map();
      for (const Q of w) {
        const ne = at(Q, y, t);
        if (!ne) continue;
        const he = F.get(ne.box.page) || [];
        he.push(ne), F.set(ne.box.page, he);
      }
      return F;
    }, [t, y, w]), nt = j(() => {
      const F = /* @__PURE__ */ new Set();
      if (!S) return F;
      for (const [Q, ne] of tt)
        ne.some((he) => he.itemId === S) && F.add(Q);
      return F;
    }, [S, tt]), rt = j(() => {
      if (se === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Be);
      if (ce.size === 0) {
        const he = Math.min(se, oo * 2 + 1);
        return new Set(Array.from({ length: he }, (Ne, G) => G + 1));
      }
      const Q = /* @__PURE__ */ new Set(), ne = l === "off" ? oo : oo * 2;
      for (const he of ce)
        for (let Ne = -ne; Ne <= ne; Ne++) {
          const G = he + Ne;
          G >= 1 && G <= se && Q.add(G);
        }
      return Q;
    }, [se, Be, i, a, ce, l]), wn = !n || !!D || !!le, X = n && (D || le) || s;
    return /* @__PURE__ */ _(
      "section",
      {
        ref: ye,
        className: `reader-panel ${Ve}${a ? "" : " is-hidden"}`,
        [$e]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (E == null ? void 0 : E.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          I ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: I }) : null,
          N ? /* @__PURE__ */ _("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: N })
          ] }) : null,
          wn && !C ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: X }) : null,
          C ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          V && !D ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${J}px` },
              children: /* @__PURE__ */ h(
                Dd,
                {
                  file: V,
                  loading: null,
                  error: null,
                  options: $,
                  onLoadSuccess: Qe,
                  onLoadError: Ue,
                  className: "reader-react-pdf-document",
                  children: Be.map((F) => {
                    if (rt.has(F))
                      return /* @__PURE__ */ h(
                        wy,
                        {
                          pane: t,
                          pageNumber: F,
                          width: J,
                          devicePixelRatio: z,
                          active: fe.has(F),
                          textLayer: !Ze || ae.has(F),
                          syncedMinHeight: (u == null ? void 0 : u.get(F)) || 0,
                          onMetrics: d,
                          cachedAspect: ue.get(F),
                          onAspectChange: Me,
                          sentinelRef: He(F),
                          regionHighlight: (et == null ? void 0 : et.box.page) === F ? et : null,
                          regionTargets: tt.get(F),
                          hoveredRegionId: S && nt.has(F) ? S : null,
                          onHoverRegion: T,
                          liveTranslationLayout: E == null ? void 0 : E.layoutByPage.get(F - 1),
                          liveTranslationPage: E == null ? void 0 : E.pagesByPage.get(F - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: dp(E, F - 1)
                        },
                        `${t}-${F}`
                      );
                    const ne = ue.get(F) ?? Ul, he = Math.max(120, Math.floor(J * ne)), Ne = Math.max(he, Math.ceil((u == null ? void 0 : u.get(F)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: He(F),
                        [_e]: F,
                        [$e]: t,
                        [$r]: he,
                        className: `${ga} is-placeholder`,
                        style: {
                          width: J,
                          height: Ne,
                          minHeight: Ne
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Mr,
                            style: { width: J, height: he },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${F}`
                    );
                  })
                },
                B
              )
            }
          ) : null
        ]
      }
    );
  }
), ri = fn(xy), Ry = 2e3, Py = 6, Iy = 500, oi = "reader-react-resizing";
function Ny(e, t) {
  const n = P(null), r = P(null);
  Pe(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const y = Ay(e), S = on(e, y);
      if (!S) return;
      s = { pane: y, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, b = 0, g = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((y) => {
      let S = !1;
      for (const T of y) {
        const E = Math.round(T.contentRect.height);
        p.has(T.target) && p.get(T.target) !== E && (S = !0), p.set(T.target, E);
      }
      S && zt(e, c, "auto", i);
    }), v = () => {
      var y;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(oi);
      for (const S of ai) e.removeEventListener(S, v);
      ((y = r.current) == null ? void 0 : y.stop) === v && (r.current = null);
    }, w = () => {
      zt(e, c, "auto", i);
      const y = e.scrollHeight;
      b = y === m ? b + 1 : 0, m = y;
      const S = performance.now() - g;
      b >= Py && (y !== f || S > Iy) || S > Ry ? v() : u = requestAnimationFrame(w);
    };
    for (const y of ai) e.addEventListener(y, v, { passive: !0 });
    for (const y of Array.from(e.children)) k == null || k.observe(y);
    e.classList.add(oi), r.current = { ...s, stop: v }, d = setTimeout(() => {
      d = null, g = performance.now(), f = e.scrollHeight, m = f, b = 0, u = requestAnimationFrame(w);
    }, yl);
  }, [e, t]), O(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Ay(e) {
  for (const t of Array.from(e.querySelectorAll(`[${_e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute($e) || null;
  }
  return null;
}
const ai = ["wheel", "touchstart", "keydown", "pointerdown"], _y = 3;
function jl(e, t) {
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
      if (Math.hypot(l, u) < _y) return;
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
function Ly(e) {
  O(() => {
    if (e)
      return jl(e, (t) => {
        var a;
        const n = ((a = t.closest) == null ? void 0 : a.call(t, `.${Ve}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (s, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - s);
          }
        };
      });
  }, [e]);
}
function Cy(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function $y(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Ve)) && ((n = e.hasAttribute) != null && n.call(e, $e)));
}
function Oy(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!$y(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Ve}[${$e}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = Cy(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Dy(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function By(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const si = 12;
function xa(e) {
  return Array.from(e.querySelectorAll(`.${Ve}[${$e}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Fy(e) {
  const t = e.getBoundingClientRect();
  return xa(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute($e) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function zy(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Hy(e, t) {
  return e ? xa(e).find((n) => n.getAttribute($e) === t) ?? null : null;
}
function Uy({ shellEl: e }) {
  const [t, n] = A([]), r = P(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Fy(e);
      n((i) => zy(i, s) ? i : s);
    }));
  }, [e]);
  O(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of xa(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(jy, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function jy({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - si * 2), r = Dy(e, n), o = P(null);
  if (!r) return null;
  const a = (f) => {
    const m = Hy(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, b;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (b = (m = f.currentTarget).setPointerCapture) == null || b.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + By(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, b, g;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (g = (b = f.currentTarget).releasePointerCapture) == null || g.call(b, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), b = f.clientX - m.left, g = e.width * 0.8;
    a(e.scrollLeft + (b < r.offset ? -g : g));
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
      style: { left: e.left + si, width: n },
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
function ql(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function qy(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Wy({ compare: e, onDone: t }) {
  return /* @__PURE__ */ _("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ _(
        Y,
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: ql(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Sr, { ...Ae, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(nf, { ...Ae, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ _("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ _(
        Y,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(Sr, { ...Ae, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ _(
        Y,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(pt, { ...Ae, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ii({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = qy(t), a = [e === "compare" ? "对比" : "正在读", r, ql(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ _("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function Ky({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return Pe(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${$e}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${$e}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ _("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(ii, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(ii, { role: "reading", ...n }) }) : null
  ] });
}
const Vy = () => () => {
}, ci = () => null;
function Xy({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Yy(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Jy(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Gy(e) {
  const t = ze(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, b = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Bt, g = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), v = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, w = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, y = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, T = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", E = (t == null ? void 0 : t.translatedLayout) ?? null, R = E ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", N = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, I = E ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, M = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), x = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), C = t == null ? void 0 : t.onPdfOutline, D = t == null ? void 0 : t.onPdfDocument, B = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), U = e.regions ?? (t == null ? void 0 : t.regions) ?? [], H = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), W = (t == null ? void 0 : t.regionHover) ?? null, [V, te] = A(null), se = Kt(
    W ? W.subscribe : Vy,
    W ? () => W.get().itemId : ci,
    W ? () => W.get().itemId : ci
  ), Z = W ? se : V, me = L((q) => {
    W ? W.set(q, "pdf") : te(q);
  }, [W]), le = Xy({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), oe = Number.isFinite(p) && p > 0 ? Yy(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !le.compareMode && g === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Ny(m, oe), Oy(m, le.compareMode), Ly(m);
  const [ye, ke] = A({}), ge = L((q, z) => {
    ke(($) => ({ ...$, [q]: z }));
  }, []), Te = [le.showSource && ye.source, le.showTranslated && ye.translated].filter((q) => !!q);
  return /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ _(
      "div",
      {
        ref: f,
        className: fl,
        "data-reader-region-count": U.length,
        "data-reader-structured-region-count": U.filter(Ar).length,
        "data-reader-metadata-ready": H ? "true" : "false",
        children: [
          /* @__PURE__ */ _(
            "main",
            {
              className: `${pa} reader-mode-${le.mode}`,
              "data-reader-mode": le.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                v ? /* @__PURE__ */ h(
                  ri,
                  {
                    pane: "source",
                    url: T,
                    preloadedFile: N,
                    userZoom: b,
                    visible: le.showSource,
                    scrollRoot: m,
                    pageWidthOverride: oe,
                    spread: g,
                    rowHeights: le.compareMode ? k : void 0,
                    onMetrics: M,
                    emptyLabel: y ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: x,
                    onOutline: S ? void 0 : C,
                    onDocument: S ? void 0 : D,
                    onMissingPart: ge,
                    activeRegion: B,
                    regions: (S == null ? void 0 : S.regions) ?? U,
                    readerMetadata: H,
                    hoveredRegionId: Z,
                    onHoverRegion: me,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Jy(a) : "",
                    paneAction: d && le.showTranslated ? /* @__PURE__ */ _(Ee, { children: [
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
                w ? /* @__PURE__ */ h(
                  ri,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: I,
                    userZoom: b,
                    visible: le.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: oe,
                    spread: g,
                    rowHeights: le.compareMode ? k : void 0,
                    onMetrics: M,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: x,
                    onOutline: E ? void 0 : C,
                    onDocument: E ? void 0 : D,
                    onMissingPart: ge,
                    activeRegion: B,
                    regions: U,
                    readerMetadata: H,
                    hoveredRegionId: Z,
                    onHoverRegion: me,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  E ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(Uy, { shellEl: m }),
          S ? /* @__PURE__ */ h(Ky, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    Te.length ? /* @__PURE__ */ _("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: Te.every((q) => q.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(Y, { variant: "ghost", size: "sm", onClick: () => Te.forEach((q) => q.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Zy = 72, nr = 1500, Qy = 2e3, eb = 1200;
function tb(e, t) {
  return e - t < Zy;
}
function nb(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function rb(e, t) {
  const [n, r] = A(!0), o = P(null), a = P(!1), s = P(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  O(() => {
    var y;
    const u = (y = e.current) == null ? void 0 : y.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (tb(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(nr)));
    }, b = () => {
      a.current && (a.current = !1, c(nr));
    }, g = (S) => {
      s.current = S.target instanceof Element && nb(S.target), s.current && (i(), r(!0));
    }, p = (S) => {
      var R;
      const T = S.relatedTarget;
      if (T instanceof Node && ((R = e.current) != null && R.contains(T))) return;
      const E = s.current;
      s.current = !1, E && !a.current && c(nr);
    }, k = () => {
      a.current || (r(!0), c(nr));
    }, v = () => {
      s.current = !1;
    }, w = e.current;
    return c(Qy), w == null || w.addEventListener("focusin", g), w == null || w.addEventListener("focusout", p), w == null || w.addEventListener("pointerdown", v), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", b), window.addEventListener("resize", f), () => {
      i(), w == null || w.removeEventListener("focusin", g), w == null || w.removeEventListener("focusout", p), w == null || w.removeEventListener("pointerdown", v), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", b), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = P(t);
  return O(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(eb)));
  }, [t, c]), n;
}
const zr = [
  { id: "source", label: "原文", Icon: Hc },
  { id: "compare", label: "对照", Icon: Uc },
  { id: "translated", label: "译文", Icon: jc }
];
function ob(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Ra(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Pa({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = ob(e.state);
    return /* @__PURE__ */ _("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ _(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${n}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(rf, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ _(
        Y,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(of, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ _(
    Y,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(af, { ...ve, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function ab(e) {
  const t = ze(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = P(null), l = rb(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ _("header", { className: "reader-workspace-bar", ref: c, "data-revealed": l ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ _("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: zr.map(({ id: u, label: d, Icon: f }) => {
          const m = n === u, b = Ra({
            id: u,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ _(Nr, { children: [
            /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${m ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": m,
                "aria-label": d,
                title: b ? `${d} 需要文档任务` : d,
                disabled: b,
                onClick: () => o(u),
                children: /* @__PURE__ */ h(f, { ...ve, "aria-hidden": !0 })
              }
            ),
            u === "compare" ? e.compareExtra : null
          ] }, u);
        }) }),
        /* @__PURE__ */ h(Pa, { liveTranslation: a, completion: s })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Wl({ children: e }) {
  const [t, n] = A(!1), r = P(null), o = () => n(!1);
  return O(() => {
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
  }, [t]), /* @__PURE__ */ _("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(sf, { ...ve, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function mt({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ _(Y, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ _("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(Y, { className: r, ...o, children: n });
}
const Kl = [];
function sb() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Kl;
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
function li(e, t) {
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
function ib(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function cb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function lb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function ub(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function db(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function fb(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function hb(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Hr = Wt(null), Vl = Wt(null);
function mb({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Hr.Provider, { value: r, children: n });
}
function Ge() {
  const e = Mt(Hr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const pb = () => () => {
}, ui = () => Kl;
function gb(e) {
  return Kt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function yn() {
  var t;
  const e = (t = Mt(Hr)) == null ? void 0 : t.store;
  return Kt((e == null ? void 0 : e.subscribe) ?? pb, (e == null ? void 0 : e.getSnapshot) ?? ui, (e == null ? void 0 : e.getSnapshot) ?? ui);
}
function gt(e) {
  var a;
  const t = (a = Mt(Hr)) == null ? void 0 : a.store, n = Mt(Vl);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class yb extends $d {
  constructor() {
    super(...arguments);
    ut(this, "state", { failed: !1 });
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
const bb = fn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ee, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(yb, { id: n, children: /* @__PURE__ */ h(wb, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function wb({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Vl.Provider, { value: r, children: n });
}
let rr = null;
function vb() {
  return rr || (rr = import("marked").catch((e) => {
    throw rr = null, e;
  })), rr;
}
function kb(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Sb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, kb(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Xl(e, t, { inline: n = !1 } = {}) {
  O(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: a } = await vb(), { text: s, slots: i } = Zc(t, { bareLatex: !0 }), c = String(n ? a.parseInline(s, { async: !1 }) : a.parse(s, { async: !1 })), l = i.length ? await Qc(c, i) : c;
        o && Sb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const At = "draft";
function or(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Yl(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Tb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [a, s] = A(null), [i, c] = A(null), [l, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [m, b] = A(0), g = L(() => b((I) => I + 1), []), p = P(t);
  p.current = t;
  const k = P(r);
  k.current = r, O(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let I = !0;
    return e.list(t).then(
      (M) => {
        I && (o(or(M)), f({ status: "ready", message: "" }));
      },
      (M) => {
        if (!I) return;
        const x = M instanceof Error ? M.message : String(M);
        u(x), f({ status: "failed", message: x });
      }
    ), () => {
      I = !1;
    };
  }, [e, t, n, m]);
  const v = (I) => {
    throw u(I instanceof Error ? I.message : String(I)), I;
  }, w = L(async (I, M, x) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const C = await e.create({ documentId: t, anchor: I, body: M, ...x ? { source: x } : {} }).catch(v);
    return p.current === t && o((D) => or([...D.filter((B) => B.id !== C.id), C])), C;
  }, [e, t]), y = L(async (I, M) => {
    if (!e) return null;
    u("");
    const x = await e.update(t, I, { body: M }).catch(v);
    return p.current === t && o((C) => or(C.map((D) => D.id === x.id ? x : D))), x;
  }, [e, t]), S = L(async (I, M) => {
    if (e) {
      if (I === At) {
        if (!i) return;
        const x = await w(i, M);
        c(null), s({ id: x.id, editing: !1 });
        return;
      }
      await y(I, M), s({ id: I, editing: !1 });
    }
  }, [e, i, w, y]), T = L(async (I) => {
    if (I === At) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, I).catch(v), o((M) => M.filter((x) => x.id !== I)), s((M) => (M == null ? void 0 : M.id) === I ? null : M));
  }, [e, t]), E = L(async (I, M) => {
    const x = k.current.find((D) => D.id === I);
    if (!e || !x) return;
    const C = (D) => o((B) => or(B.map((U) => U.id === I ? { ...U, anchor: D } : U)));
    u(""), C(M);
    try {
      await e.update(t, I, { anchor: M });
    } catch (D) {
      if (p.current !== t) return;
      C(x.anchor), u(`便签没挪成：${D instanceof Error ? D.message : String(D)}`);
    }
  }, [e, t]), R = L((I) => {
    c(I), s({ id: At, editing: !0 });
  }, []), N = L(() => {
    s(null), c(null);
  }, []);
  return j(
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
      create: w,
      save: S,
      updateBody: y,
      move: E,
      remove: T,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: T,
      startDraft: R,
      close: N
    }),
    [e, r, a, i, l, d, g, w, S, y, E, T, R, N]
  );
}
const Eb = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Mb(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Eb, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Ia({ body: e, onCite: t }) {
  const n = P(null);
  return Xl(n, j(() => Mb(e), [e])), /* @__PURE__ */ h(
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
function Do({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? At, [i, c] = A((e == null ? void 0 : e.body) ?? ""), [l, u] = A(!1);
  O(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const d = async (f) => {
    u(!0);
    try {
      await f();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ _(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Yl(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ _("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(qc, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(pt, { ...Ae, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ _("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Vn,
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
          /* @__PURE__ */ _("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(Y, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(Y, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ _(Ee, { children: [
          /* @__PURE__ */ h(Ia, { body: e.body, onCite: a }),
          /* @__PURE__ */ _("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ _(Y, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Tr, { ...Ae, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(Y, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(Lr, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(zc, { ...Ae, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function xb(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: a } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), s = a.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (s == null ? void 0 : s.role) === "assistant" ? s.text : "";
}
const Jl = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), ao = /* @__PURE__ */ new Map();
function Rb({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const a = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [s, i] = A(() => ao.get(a) ?? null), [c, l] = A("");
  O(() => {
    if (ao.has(a)) return;
    let d = !0;
    return xb(t, n, e).then(
      (f) => {
        f && ao.set(a, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [a]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ _(Ee, { children: [
    u ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: Jl(e) }),
    s ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(Ia, { body: s, onCite: o ?? void 0 }) }) : null,
    c || s !== null && !s ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(Y, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function Pb({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: a, onMark: s, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, b = Jl(c), g = () => {
      a(null), s(c);
    };
    return {
      key: m,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: b,
      label: `问过：${b.slice(0, 80)}`,
      open: o === m,
      toggle: (k) => a(k ? m : null),
      body: () => /* @__PURE__ */ h(Rb, { mark: c, port: n, documentId: r, onOpen: g, onCite: i }),
      away: g
    };
  });
}
const Ib = 34, Nb = 222, Ab = 372, _b = 28, Lb = 10, Cb = 600, Bo = (e) => e === "wide" || e === "split";
function wr(e, t = "right") {
  const n = Math.min(Ab, Math.floor(e) - _b);
  return n >= Nb ? { room: "wide", side: t, width: n } : Math.floor(e) - Lb >= Ib ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function Gl(e) {
  const t = e == null ? void 0 : e.closest(`.${Ve}`);
  if (!e || !t) return wr(0);
  const n = e.closest(".reader-stage");
  if (n && n.clientWidth > 0 && n.clientWidth <= Cb && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const r = e.getBoundingClientRect(), o = t.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && r.left + r.width / 2 < o.left + o.width / 2 ? wr(r.left - o.left, "left") : wr(o.right - r.right);
}
function di(e, t = null) {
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
function $b(e, { at: t, gap: n, open: r }) {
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
function Ob(e, t, n) {
  if (t.reduce((s, { height: i }) => s + i, 0) > n) return e;
  const o = new Map(e);
  let a = n;
  for (let s = t.length - 1; s >= 0; s -= 1) {
    const { key: i, height: c } = t[s], l = Math.min(o.get(i) ?? 0, a - c);
    o.set(i, l), a = l;
  }
  return o;
}
function Db(e, t, { start: n, lane: r, end: o }) {
  const [a, s] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(a - s) < 3 ? `M${n} ${s}H${o}` : `M${n} ${a}H${r}V${s}H${o}`;
}
const Bb = "retainpdf:reader:favorites:v1:", Fb = 500, Na = 2e3;
function Aa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Zl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Bb}${t}` : "";
}
function zb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Na), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Ln(e, t = Aa()) {
  const n = Zl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = zb(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Fo = /* @__PURE__ */ new Set();
function Hb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Fo.add(n), () => {
    Fo.delete(n);
  };
}
function Ql(e, t, n) {
  const r = Zl(e), o = t.slice(0, Fb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Fo]) a(e);
  return o;
}
function Ub(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Na);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function jb(e, t, { storage: n = Aa(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Wb } = {}) {
  const a = Ln(e, n), s = `${t.text || ""}`.trim().slice(0, Na), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || Ub(a, s, i) ? a : Ql(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function qb(e, t, n = Aa()) {
  return Ql(e, Ln(e, n).filter((r) => r.id !== t), n);
}
function Wb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Kb(e) {
  const [t, n] = A(() => Ln(e));
  O(() => (n(Ln(e)), Hb(e, () => n(Ln(e)))), [e]);
  const r = L(
    (a) => n(jb(e, a)),
    [e]
  ), o = L((a) => n(qb(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const ar = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Vb(e, t) {
  const [n, r] = A([]), [o, a] = A(""), [s, i] = A({ status: "loading", message: "" }), [c, l] = A(0), u = L(() => l((b) => b + 1), []), d = P(0);
  O(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let b = !1;
    return e.list(t).then(
      (g) => {
        b || (r(g), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (g) => {
        if (b) return;
        const p = (g == null ? void 0 : g.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: ar(g) }), p || a(`高亮没读出来：${ar(g)}`);
      }
    ), () => {
      b = !0;
    };
  }, [e, t, c]), O(() => {
    if (!o) return;
    const b = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(b);
  }, [o]);
  const f = L(async (b) => {
    if (!e || !t) return null;
    d.current += 1;
    const g = { ...b, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, g]);
    try {
      const p = await e.create(t, b);
      return r((k) => k.map((v) => v.id === g.id ? p : v)), p;
    } catch (p) {
      return r((k) => k.filter((v) => v.id !== g.id)), a(ar(p)), null;
    }
  }, [e, t]), m = L(async (b) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    let g;
    r((p) => (g = p.find((k) => k.id === b), p.filter((k) => k.id !== b)));
    try {
      return await e.remove(t, b), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (g && r((k) => [...k, g]), a(ar(p)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const Cn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function eu(e, t) {
  const n = Cn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Cn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function tu(e) {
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
function Xb({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && eu(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Cn(i.text),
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
      quote: Cn(i.anchor.selectedText),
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
      quote: Cn(i.text),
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
function pR(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function Yb(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Jb(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function gR(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Yb(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(Jb(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const yR = "page", Gb = "retainpdf:reader:annotation-draft:v1:", fi = /* @__PURE__ */ new Map();
function Zb(e) {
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
function Qb(e) {
  const t = fi.get(e);
  if (t) return t;
  const n = `${Gb}${e}:`, r = e ? Zb(n) : /* @__PURE__ */ new Map(), o = {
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
  return fi.set(e, o), o;
}
const so = (e, t) => e.trim() === t.trim();
function ew({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = A({}), [u, d] = A({}), f = Qb(e), m = P({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const b = P(/* @__PURE__ */ new Map()), g = P(/* @__PURE__ */ new Map()), p = P(/* @__PURE__ */ new Map()), k = P(/* @__PURE__ */ new Set()), v = L((T) => {
    const { key: E } = T, R = () => g.current.has(E) ? g.current.get(E) : (m.current.annotations.find((x) => x.key === E) ?? T).note, N = async () => {
      const x = f.get(E);
      if (!x || k.current.has(E)) return;
      const C = R(), D = (C == null ? void 0 : C.body) ?? "";
      let B = x.text.trim(), U = !1;
      if (!(so(B, x.base) && !p.current.has(E)) && !so(B, D)) {
        if (D.trim() && !so(D, x.base) && D.trim() !== p.current.get(E) && (B = B ? `${D.trim()}

${B}` : D.trim(), U = !0), C)
          B ? g.current.set(E, await s(C.id, B)) : T.highlight && (await i(C), g.current.set(E, null));
        else if (B && T.highlight) {
          const { status: V } = m.current.notesLoad;
          if (m.current.documentId === e && V !== "ready") throw new Error(V === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          g.current.set(E, await a(tu(T.highlight), B));
        }
        p.current.set(E, B);
      }
      const W = f.get(E);
      W && W.text !== x.text ? f.set(E, { text: U ? `${B}

${W.text}` : W.text, base: B }) : f.set(E, null), U && d((V) => ({ ...V, [E]: (V[E] ?? 0) + 1 }));
    }, I = (b.current.get(E) ?? Promise.resolve()).catch(() => {
    }).then(N).then(
      () => l((x) => {
        if (!(E in x)) return x;
        const { [E]: C, ...D } = x;
        return D;
      }),
      (x) => {
        throw l((C) => ({ ...C, [E]: x instanceof Error ? x.message : String(x) })), x;
      }
    );
    b.current.set(E, I);
    const M = () => {
      b.current.get(E) === I && (b.current.delete(E), g.current.delete(E));
    };
    return I.then(M, M), I;
  }, [e, f, a, s, i]), w = L(async (T) => {
    k.current.add(T.key);
    const E = b.current.get(T.key);
    if (!E) return T.note;
    let R = T.note;
    return await E.catch(() => {
    }).then(() => {
      g.current.has(T.key) && (R = g.current.get(T.key));
    }), R;
  }, []), y = L((T, E) => {
    if (!E) {
      k.current.delete(T);
      return;
    }
    f.set(T, null), l(({ [T]: R, ...N }) => N);
  }, [f]), S = t && o && r.status === "ready";
  return O(() => {
    if (S)
      for (const T of f.keys()) {
        const E = m.current.annotations.find((R) => R.key === T);
        E && v(E).catch(() => {
        });
      }
  }, [S, f]), j(() => ({ drafts: f, failures: c, merges: u, flush: v, close: w, closed: y }), [f, c, u, v, w, y]);
}
const tw = 6e3;
function nw(e) {
  const [t, n] = A(null), r = P(0), o = P(e);
  o.current = e, O(() => n(null), [e]), O(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), tw);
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
const St = "annotations", nu = Wt(null);
function Jn() {
  const e = Mt(nu);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function rw() {
  var e;
  try {
    const t = Je();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function ow({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, closePanel: o, activePanel: a, shellEl: s } = Ge(), i = j(rw, []), c = Vb(i.highlights, t), l = Tb({ port: i.notes, documentId: t, resetKey: n }), { favorites: u, add: d, remove: f } = Kb(n), m = j(
    () => Xb({ highlights: c.highlights, notes: l.notes, favorites: u }),
    [c.highlights, l.notes, u]
  ), b = P(0), g = P({}), [p, k] = A(null), [v, w] = A(null), [y, S] = A(null), { removed: T, offerUndo: E, undo: R } = nw(n), [N, I] = A(""), [M, x] = A(null), [C, D] = A(!1), B = j(() => ({ host: M, setHost: x, taken: C, setTaken: D }), [M, C]);
  O(() => {
    k(null), w(null), S(null), I("");
  }, [n]), O(() => {
    if (!N) return;
    const ee = setTimeout(() => I(""), 4e3);
    return () => clearTimeout(ee);
  }, [N]);
  const U = L((ee, pe) => {
    b.current += 1, k({ key: ee, from: pe, serial: b.current });
  }, []), H = a === St, [W, V] = A("all");
  O(() => {
    H || V("all");
  }, [H]);
  const te = L((ee) => {
    if (H && W === ee) {
      o();
      return;
    }
    V(ee), H || r(St);
  }, [H, W, o, r]), { close: se, open: Z } = l, me = L((ee) => {
    S(ee), ee && (se(), w(null));
  }, [se]);
  O(() => {
    (Z || v) && S(null);
  }, [Z, v]);
  const le = j(() => ({ open: y, setOpen: me }), [y, me]), ie = L((ee) => {
    var be;
    const pe = `highlight:${ee.id}`;
    se(), w(pe);
    const ae = (be = s == null ? void 0 : s.closest(".reader-stage")) != null && be.querySelector(":scope > .reader-book") ? null : s;
    a !== St && ae && Bo(Gl(ae.querySelector(Dt(ee.page, ee.pane))).room) || (U(pe, "page"), V((Re) => Re === "quiz" ? "all" : Re), r(St));
  }, [r, U, a, s, se]), oe = !!(i.notes && t), { create: ye, updateBody: ke, remove: ge } = l, Te = L(async (ee) => {
    await ge(ee.id);
    const pe = c.highlights.some((ae) => eu(ee, ae)) ? "批注" : "笔记";
    E(pe, async () => {
      await ye(ee.anchor, ee.body, ee.source);
    });
  }, [c.highlights, ge, ye, E]), q = ew({
    documentId: t,
    canWrite: oe,
    annotations: m,
    notesLoad: l.load,
    highlightsReady: c.load.status === "ready",
    create: ye,
    updateBody: ke,
    removeNote: Te
  }), { add: z, remove: $ } = c, { drafts: J, close: ue, closed: de } = q, ce = L(async (ee) => {
    var Me;
    const { key: pe, highlight: ae, favorite: be } = ee;
    if (be) {
      f(be.id), E("收藏", async () => d(be));
      return;
    }
    let Re = !1;
    try {
      const xe = await ue(ee);
      if (!ae) {
        xe && await Te(xe), Re = !0;
        return;
      }
      const Ie = ((Me = J.get(pe)) == null ? void 0 : Me.text.trim()) || (xe == null ? void 0 : xe.body) || "";
      xe && await ge(xe.id);
      const He = (xe == null ? void 0 : xe.anchor) ?? tu(ae);
      Re = await $(ae.id);
      let Ze = !Re;
      if (!Re && !xe) return;
      E(Re ? "高亮" : "批注", async () => {
        const { id: Qe, createdAt: Ue, ...Be } = ae;
        if (!Ze && !await z(Be)) throw new Error("高亮没存成");
        Ze = !0, Ie && await ye(He, Ie, xe == null ? void 0 : xe.source);
      });
    } catch (xe) {
      throw I(`没删成：${xe instanceof Error ? xe.message : String(xe)}`), xe;
    } finally {
      de(pe, Re);
    }
  }, [f, d, Te, $, ge, z, ye, E, J, ue, de]), we = L(async (ee) => {
    const pe = m.find(({ note: ae }) => (ae == null ? void 0 : ae.id) === ee);
    pe != null && pe.note ? pe.highlight ? await Te(pe.note) : await ce(pe) : await ge(ee);
  }, [m, ge, Te, ce]), fe = j(() => ({ ...l, remove: we }), [l, we]), K = !!(i.highlights && t), re = j(
    () => ({ canHighlight: K, canWrite: oe, highlights: c, notes: fe, annotations: m, focus: p, point: U, editing: v, setEditing: w, annotate: ie, saver: q, remove: ce, removed: T, undo: R, offerUndo: E, top: B, view: W, toggleView: te, margin: le, problem: N, bridge: g }),
    [K, oe, c, fe, m, p, U, v, ie, q, ce, T, R, E, B, W, te, le, N]
  );
  return /* @__PURE__ */ h(nu.Provider, { value: re, children: e });
}
const aw = fn(function({ extensions: t }) {
  return /* @__PURE__ */ h(ow, { children: /* @__PURE__ */ h(bb, { extensions: t }) });
});
function ru([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function sw(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function ou(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => ru(o, t));
}
function iw(e, t, n = 0.06) {
  var b, g;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (b = e.sentenceBoxes) != null && b.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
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
function cw(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const lw = 4200, uw = 314, dw = 1.1;
function fw(e) {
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
function hw({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  O(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? iw(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(uw, Math.round(a.width * r.width * dw));
  return /* @__PURE__ */ _("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Yn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    ou(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: cw(i, a) }, c))
  ] });
}
function mw({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = P(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return O(() => {
    var l;
    if (!s) return;
    const i = (l = a.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ h("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function pw({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = P(/* @__PURE__ */ new Map()), [c, l] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = P(/* @__PURE__ */ new Map()), f = P(() => null);
  f.current = (v) => {
    var y, S;
    const w = v.itemId ? n.find((T) => T.itemId === v.itemId) : null;
    return ((y = at(w, r, "source")) == null ? void 0 : y.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((T) => T.page === v.page)) ?? null;
  };
  const m = P(() => null);
  m.current = (v, w) => {
    const y = v.itemId ? n.find((E) => E.itemId === v.itemId) : null, S = at(y, r, "translated"), T = S && S.box.page === w ? it(S, 1, 1) : null;
    return T ? [T] : null;
  };
  const b = L(async (v) => {
    const w = f.current(v);
    if (w || !v.page || !a) return w;
    const y = v.page;
    return d.current.has(y) || d.current.set(y, a.getPage(y).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(y);
  }, [a]);
  O(() => {
    if (!c) return;
    const v = setTimeout(() => l(null), lw);
    return () => clearTimeout(v);
  }, [c]), O(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const g = L((v) => {
    const w = sw(v, s);
    if (!w) return;
    const { pane: y, page: S } = w;
    o(S, y, "出处");
    const T = Date.now();
    if (y === "translated") {
      const E = m.current(v, S);
      E ? l({ pane: y, page: S, boxes: E, serial: T }) : b(v).then((R) => l({ pane: y, page: S, boxes: R && v.blockBox ? [ru(v.blockBox, R)] : [], serial: T }));
      return;
    }
    b(v).then((E) => l({ pane: y, page: S, boxes: ou(v, E), serial: T }));
  }, [o, b, s]), p = L(async (v) => {
    let w = i.current.get(v);
    !w && u && t && ([w] = await u(t, [v]).catch(() => []), w && i.current.set(v, w)), w && g(w);
  }, [u, t, g]);
  return { citations: j(() => u && t ? {
    resolve: async (v) => {
      const w = await u(t, v);
      for (const y of w) i.current.set(y.ref, y);
      return w.map(fw);
    },
    open: (v) => {
      const w = i.current.get(v.ref);
      w && g(w);
    },
    preview: a ? (v) => {
      const w = i.current.get(v.ref);
      return w != null && w.page ? /* @__PURE__ */ h(hw, { pdf: a, citation: w, sizeOf: b }) : null;
    } : void 0
  } : void 0, [u, t, g, a, b]), flash: c, openRef: u && t ? p : null };
}
async function _a(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const a = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (a) return ry(a, t, r);
  const s = o ?? document.querySelector(`[${$e}="${n}"] [${_e}="${t}"] canvas`);
  if (!s) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return oy(s, r);
}
const gw = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, hi = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function yw(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(gw, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => bw(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function bw(e) {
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
    t += hi.test(o) || hi.test(a) ? r : ` ${r}`;
  }
  return t;
}
const ww = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function mi(e) {
  return ww.test(e);
}
function vw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function kw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (mi(c.text) || vw(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) mi(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Sw(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? pi(s) : null;
    i && Tw(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = pi(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function pi(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Tw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const zo = ".textLayer, .reader-layout-page, .reader-html-page", sr = ".reader-layout-page", gi = "svg.reader-layout-math";
function Ho(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ew(e) {
  var t, n;
  return ((t = Ho(e.startContainer)) == null ? void 0 : t.closest(zo)) ?? ((n = Ho(e.endContainer)) == null ? void 0 : n.closest(zo)) ?? null;
}
const Mw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, xw = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Rw(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${gi}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(gi))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const g = l.textContent || "", p = l.firstChild;
      let k = 0, v = g.length;
      p && p === e.startContainer && (k = e.startOffset), p && p === e.endContainer && (v = e.endOffset), u = g.slice(k, v), m = l.getAttribute("y");
      let w = 0;
      try {
        w = ((s = l.getComputedTextLength) == null ? void 0 : s.call(l)) || 0;
      } catch {
        w = 0;
      }
      f = d + w, k > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const b = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && b !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const g = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > g * 0.2 && Mw.test(n) && xw.test(u) && (n += " ");
    }
    n += u, r = m, o = b, a = f;
  }
  return n;
}
function Pw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Ho(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(sr)) ?? (n != null && n.querySelector(sr) ? n : null);
  if (r) {
    const o = r.matches(sr) ? [r] : [...r.querySelectorAll(sr)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Rw(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function au(e) {
  return yw(Pw(e));
}
const Iw = 4e3;
function Nw(e, t, n) {
  if (e.length) {
    const o = Hp(e, n), a = o ? ka(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function yi(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${_e}]`)) ?? null;
  return r ? { text: au(e).slice(0, Iw), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Ur(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const c = at(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = it(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function Aw({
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
  const l = e.getAttribute($e) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((b) => b.itemId === r) ?? null : null) ?? (d ? Ur(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: Nw(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const _w = 50, Uo = 1, Lw = 200;
function Cw(e, t) {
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
function bi(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function wi(e, t, n) {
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
const $w = 8;
function vi(e, t) {
  const n = bi(e), r = bi(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = wi(n.chars, r, !1), s = wi(n.chars, r, !0), i = Math.min($w, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function ki(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Ow(e, t, n, r, o, a = 0) {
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
    for (const [d, f, m, b] of u.boxes) {
      const g = i < f ? f - i : i > b ? i - b : 0, p = s < d ? d - s : s > m ? s - m : 0, k = g * 4 + p;
      (!c || k < c.distance) && (c = { index: u.index, distance: k });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Dw(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Uo), a = Math.min(r, n[1] + Uo);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function Bw(e, t, n) {
  if (e.selection) {
    const s = vi(e.sourceText, e.selection);
    if (s) return ki(t, s, "source");
    const i = t.every((c) => c.translated) ? vi(e.translatedText, e.selection) : null;
    return i ? ki(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = Ow(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const Fw = 1200;
function zw(e, t, n = Fw) {
  return Promise.race([Hw(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Hw(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Lw) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Ar(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Uo || i > _w || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (b, g) => `${e.itemId}#${g + 1}`), l = Cw(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((b) => ({ ...b, translated: null })), d = at(a, o, e.pane), f = d ? it(d, 1, 1) : null, m = Bw(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? Dw(e, u, m) : e;
  } catch {
    return e;
  }
}
function Uw(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${_e}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(_e)) || 0, i = (o.closest(`[${$e}]`) ?? o).getAttribute($e) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function su({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = A(null), a = P(null), s = P(null);
  O(() => {
    const l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const i = (l, u) => {
    const d = s.current;
    d && (d.style.pointerEvents = "none");
    try {
      return Uw(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ _(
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
        const f = ny(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ _("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const Si = 5e4, jw = 2e4;
function io(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function bR(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function qw(e, t = null) {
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
function Ww(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function iu(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function wR(e, t) {
  var r;
  const n = iu(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function vR(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Kw(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Vw(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Vw(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Xw(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Kw(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Ww(o.selection, n),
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
function Yw(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: io(e.question.text, Si), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: io(e.answer.text, Si),
      thought: e.answer.thought ? io(e.answer.thought, jw) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Jw(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Gw(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Zw(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Qw(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const ev = 50, cu = 2, co = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function tv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Ti(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function nv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = A(!1), [i, c] = A(co), [l, u] = A(!1), [d, f] = A(""), [m, b] = A("idle"), [g, p] = A(null), [k, v] = A(0), [w, y] = A([]), S = L((q) => {
    p(q), y([]);
  }, []), T = L((q) => y((z) => [...z, q].slice(-cu)), []), [E, R] = A(() => /* @__PURE__ */ new Map()), N = P(/* @__PURE__ */ new Set()), I = P(/* @__PURE__ */ new Map()), M = (q) => {
    if (!q) return null;
    const z = I.current.get(q);
    return z || (x.current.records.some(($) => $.message_id === q) ? q : null);
  }, x = P(i);
  x.current = i;
  const C = P(t);
  C.current = t;
  const D = P(0), B = L(async (q, z, $, J = []) => {
    if (!r) return;
    const ue = await r.messages(q.conversation_id, { limit: ev, ...$ ? { beforeSeq: $ } : {} }), de = [...ue.messages, ...J];
    D.current += 1;
    const ce = {
      conversation: q,
      main: z ?? q,
      records: de,
      compactions: ue.compactions || [],
      hasMore: ue.has_more,
      key: `${q.conversation_id}:${D.current}`,
      initial: Xw(de, ue.compactions || [], C.current.documentId)
    };
    x.current = ce, c(ce);
  }, [r]), U = L(async () => {
    s(!0);
    const q = x.current.conversation;
    if (!(!r || (q == null ? void 0 : q.kind) === "main" && q.status !== "archived")) {
      u(!0), f("");
      try {
        const z = await r.main(C.current.documentId || void 0);
        await B(z, z);
      } catch (z) {
        f(z instanceof Error ? z.message : String(z));
      } finally {
        u(!1);
      }
    }
  }, [r, B]), H = L((q) => {
    S(q), U();
  }, [U]), W = P(t.documentId);
  O(() => {
    W.current !== t.documentId && (W.current = t.documentId, x.current = co, c(co), S(null), R(/* @__PURE__ */ new Map()), I.current.clear(), a && U());
  }, [t.documentId, a, U]);
  const V = L(async () => {
    const q = x.current, z = q.records[0];
    if (!(!q.conversation || !z || !q.hasMore)) {
      u(!0);
      try {
        await B(q.conversation, q.main, z.seq, q.records);
      } finally {
        u(!1);
      }
    }
  }, [B]), te = L(async (q) => {
    const z = () => x.current.records.some(($) => $.message_id === q);
    for (let $ = 0; $ < 20 && !z() && x.current.hasMore; $ += 1) await V();
    for (const [$, J] of I.current) if (J === q) return $;
    return z() ? q : null;
  }, [V]), se = L(async (q) => {
    const $ = x.current.conversation;
    if (!r || !$) return;
    for (const fe of q.memoryIds) N.current.add(fe);
    let J = q.memoryIds;
    if (!J.length && o && q.startedAt) {
      const fe = Gw(
        await o.list({ source_conversation_id: $.conversation_id, created_after: Jw(q.startedAt) }).catch(() => []),
        N.current
      );
      for (const re of fe) N.current.add(re.id);
      J = fe.map((re) => re.id);
      const K = q.answerId;
      fe.length && K && R((re) => new Map(re).set(K, fe));
    }
    const ue = Yw({ ...q, memoryIds: J }, C.current.documentId, tv(), M(q.editedFrom));
    let de;
    try {
      de = await r.append($.conversation_id, ue);
    } catch (fe) {
      if ($.kind !== "side" || !/ask_conversation_not_open/.test(Ti(fe))) throw fe;
      await r.reopen($.conversation_id), de = await r.append($.conversation_id, ue);
    }
    const [ce, we] = de.messages;
    q.questionId && ce && I.current.set(q.questionId, ce.message_id), q.answerId && we && I.current.set(q.answerId, we.message_id), c((fe) => {
      var K;
      return ((K = fe.conversation) == null ? void 0 : K.conversation_id) === $.conversation_id ? { ...fe, conversation: de.conversation, records: [...fe.records, ...de.messages] } : fe;
    }), n == null || n(de.messages), de.compaction_due && $.kind === "main" && r.compact($.conversation_id).then(() => v((fe) => fe + 1), () => {
    });
  }, [r, o, n]), Z = L(async (q) => {
    const z = x.current.conversation, $ = M(q);
    if (!r || !z || !$) return null;
    try {
      await r.supersede(z.conversation_id, $);
    } catch (de) {
      if (!/ask_message_superseded/.test(Ti(de))) throw de;
    }
    const J = x.current.records.find((de) => de.message_id === $), ue = x.current.records.findIndex((de) => de.message_id === $);
    return c((de) => ({ ...de, records: de.records.map((ce, we) => we >= ue && ue >= 0 && !ce.superseded_at ? { ...ce, superseded_at: "now" } : ce) })), (J == null ? void 0 : J.selection) ?? null;
  }, [r]), me = L((q) => {
    se(q).catch((z) => f(`这一轮没存上：${z instanceof Error ? z.message : String(z)}`));
  }, [se]), le = L(async (q) => {
    var J;
    const z = x.current, $ = z.main;
    if (!(!r || !$ || ((J = z.conversation) == null ? void 0 : J.kind) !== "main")) {
      f("");
      try {
        const ue = Zw(z.records, q), de = await r.fork({
          parent_id: $.conversation_id,
          ...ue ? { forked_from_message_id: ue } : {},
          title: Qw(q.text),
          ...C.current.documentId ? { document_id: C.current.documentId } : {}
        });
        await B(de, $);
      } catch (ue) {
        f(`开不了副对话：${ue instanceof Error ? ue.message : String(ue)}`);
      }
    }
  }, [r, B]), ie = L(async (q) => {
    const z = x.current.main;
    if (r)
      try {
        await B(await r.get(q), z);
      } catch ($) {
        f(`打不开副对话：${$ instanceof Error ? $.message : String($)}`);
      }
  }, [r, B]), oe = L(async () => {
    const q = x.current.main;
    q && await B(q, q).catch(() => {
    });
  }, [B]), ye = L(async () => {
    const q = x.current.conversation;
    if (!(!r || (q == null ? void 0 : q.kind) !== "side")) {
      b("busy");
      try {
        await r.close(q.conversation_id), b("idle"), await oe();
      } catch {
        b("failed");
      }
    }
  }, [r, oe]), ke = L(async () => r != null && r.archived ? r.archived(C.current.documentId) : [], [r]), ge = L(async (q) => {
    f(""), S(null);
    try {
      await B(q, x.current.main);
    } catch (z) {
      f(`打不开这个对话：${z instanceof Error ? z.message : String(z)}`);
    }
  }, [B, S]), Te = L(async () => {
    const q = x.current.main;
    if (!r || !q) return;
    await r.archive(q.conversation_id);
    const z = await r.main(C.current.documentId || void 0);
    await B(z, z);
  }, [r, B]);
  return {
    visible: a,
    view: i,
    loading: l,
    error: d,
    pending: g,
    compacted: k,
    setPending: S,
    extras: w,
    addExtra: T,
    closingSide: m,
    notices: E,
    persistent: !!r,
    openMain: U,
    ask: H,
    close: L(() => s(!1), []),
    loadEarlier: V,
    locate: te,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: M,
    onTurn: me,
    rewrite: Z,
    fork: le,
    openSide: ie,
    backToMain: oe,
    closeSide: ye,
    archiveMain: Te,
    listArchived: ke,
    viewArchived: ge,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Ei(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = qw({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function rv({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = A([]), s = P(0), i = P(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  O(() => {
    var m, b;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (g) => {
      !d && g.length && a((p) => [...p, ...g]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (g) => f(g.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (b = e.conversations) == null || b.bookMessages(t).then(
      (g) => f(g.map((p) => Ei(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => Ei(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((b) => !f.some((g) => g.messageId === b.messageId)), ...f]);
  }, [t]), u = L((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function ov(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function av(e, t, n) {
  var o;
  const r = iu(e);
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
function sv({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(pn, { ...Ae, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function iv({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ h(pn, { ...Ae, "aria-hidden": !0 }),
    /* @__PURE__ */ _("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(Y, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ _("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const cv = hn(() => import("./ReaderAskPanel-CrIPhqpc.js"));
function lv({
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
  pdfDocuments: b,
  loadTranslatedPdf: g,
  currentPage: p,
  visibleMode: k,
  activePanel: v = null,
  panelHost: w = null
}) {
  const y = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((X, F, Q) => {
    const ne = X ? a.find((G) => G.itemId === X) : null, he = ne ? at(ne, s, F) : null, Ne = he && he.box.page === Q ? it(he, 1, 1) : null;
    return Ne ? { x: Ne.left, y: Ne.top } : null;
  }, [a, s]), T = rv({ port: e, documentId: n, resetKey: l, pointOf: S }), E = nv({ port: e, book: y, onAppended: T.addRecords }), R = pw({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: b.source, visibleMode: k }), [N, I] = A(null), [M, x] = A(null), C = L(
    (X, F, Q, ne) => Aw({
      pageElement: (X == null ? void 0 : X.closest(`[${_e}]`)) ?? null,
      clientX: F,
      clientY: Q,
      itemId: c(),
      selection: ne,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), D = L(() => {
    var F;
    const X = yi(((F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) ?? null);
    return !X.text || !X.element || !X.rect ? null : C(X.element, X.rect.left + X.rect.width / 2, X.rect.top + X.rect.height / 2, X.text);
  }, [C]), [B, U] = A(null), [H, W] = A(null), V = P({ visible: E.visible, pending: E.pending, legacy: M });
  V.current = { visible: E.visible, pending: E.pending, legacy: M };
  const te = P(0), se = L((X) => {
    const F = ++te.current;
    zw(X, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((Q) => {
      F === te.current && Z(Q);
    });
  }, [e, r, a, s, E.ask]), Z = (X) => {
    const { visible: F, pending: Q, legacy: ne } = V.current;
    if (F && !ne && Q && !uv(Q, X)) {
      U(X);
      return;
    }
    U(null), x(null), E.ask(X);
  };
  O(() => {
    (!E.pending || !E.visible) && U(null);
  }, [E.pending, E.visible]);
  const me = j(() => B ? {
    label: dv(B),
    replace: () => {
      U(null), E.setPending(B);
    },
    ...E.extras.length < cu ? {
      add: () => {
        U(null), E.addExtra(B);
      }
    } : {},
    dismiss: () => U(null)
  } : null, [B, E.extras.length, E.setPending, E.addExtra]);
  O(() => {
    if (!e) return;
    const X = (F) => {
      var he;
      if (F.key !== "?" || F.metaKey || F.ctrlKey || F.altKey || F.defaultPrevented) return;
      const Q = F.target;
      if ((he = Q == null ? void 0 : Q.closest) != null && he.call(Q, "input, textarea, select, [contenteditable='true']")) return;
      const ne = D();
      ne && (F.preventDefault(), F.stopImmediatePropagation(), se(ne));
    };
    return window.addEventListener("keydown", X, !0), () => window.removeEventListener("keydown", X, !0);
  }, [e, D, se]);
  const le = P(b);
  le.current = b;
  const ie = P(g);
  ie.current = g;
  const oe = L(async ({ page: X, pane: F, region: Q, canvas: ne }) => {
    const he = await _a({ ...le.current, loadTranslated: () => {
      var Ne;
      return ((Ne = ie.current) == null ? void 0 : Ne.call(ie)) ?? Promise.resolve(null);
    } }, { page: X, pane: F, region: Q, canvas: ne });
    return new File([he], ay(X, Q), { type: "image/png" });
  }, []), [ye, ke] = A(null), ge = P(E.pending);
  ge.current = E.pending;
  const Te = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(cf, { ...Ae, "aria-hidden": !0 }),
    run: () => {
      const X = ge.current, F = (X == null ? void 0 : X.pane) || (k === "translated" ? "translated" : "source");
      return oe({ page: (X == null ? void 0 : X.page) || p() || 1, pane: F, region: Fr });
    }
  }], [oe, p, k]), [q, z] = A(!1), [$, J] = A(""), ue = L(async (X) => {
    z(!1), J("");
    try {
      const F = await oe(X), Q = C(X.point.target, X.point.x, X.point.y, "");
      ke((ne) => ({ id: ((ne == null ? void 0 : ne.id) || 0) + 1, files: [F] })), Q ? se({ ...Q, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (F) {
      J(F instanceof Error ? F.message : String(F));
    }
  }, [oe, C, se]), de = L(() => z(!1), []), ce = L(() => {
    J(""), z((X) => !X);
  }, []), we = L(async (X) => {
    if (X.threadId && (e != null && e.threads) && n) {
      try {
        const F = await e.threads.get(n, X.threadId);
        x({ anchor: F.anchor || X.anchor, messages: F.messages || [], mark: X });
      } catch {
        x({ anchor: X.anchor, messages: [], mark: X });
      }
      return;
    }
    await fe(X.messageId);
  }, [e, n]), fe = async (X) => {
    x(null), await E.openMain();
    const F = X ? await E.locate(X) : null;
    F && W((Q) => ({ id: F, serial: ((Q == null ? void 0 : Q.serial) || 0) + 1 }));
  }, K = P(fe);
  K.current = fe;
  const re = L((X) => {
    var F;
    return void K.current((F = X.source) == null ? void 0 : F.messageId);
  }, []), ee = j(() => t.enabled ? sv({
    anchorOf: (X) => av(X, S, k === "translated" ? "translated" : "source"),
    sourceOf: (X) => {
      var ne;
      const F = (ne = E.view.conversation) == null ? void 0 : ne.conversation_id, Q = X ? E.storedIdOf(X) : null;
      return F && Q ? { conversationId: F, messageId: Q } : null;
    },
    save: (X, F, Q) => {
      t.create(X, F, Q).then(
        (ne) => I((he) => ({ note: ne, error: "", serial: ((he == null ? void 0 : he.serial) || 0) + 1 })),
        (ne) => I((he) => ({ note: null, error: ne instanceof Error ? ne.message : String(ne), serial: ((he == null ? void 0 : he.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, E.view.conversation, E.storedIdOf]), pe = L((X) => {
    u(X.anchor.page, X.anchor.pane, "笔记"), t.setOpen({ id: X.id, editing: !1 }), I(null);
  }, [u, t.setOpen]), ae = L((X) => {
    var ne;
    if (!e) return [];
    const F = yi(((ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) ?? null), Q = C(X.target, X.clientX, X.clientY, F.element ? F.text : "");
    return Q ? [{
      key: "ask",
      label: Q.selection ? "问这段" : "在这里提问",
      hint: Q.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: Q.selection ? "提问" : void 0,
      onSelect: () => se(Q)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        J(""), z(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !Q.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(ov(Q, o))
    }] : []] : [];
  }, [e, C, se, t.enabled, t.startDraft, o]), be = M ? {
    anchor: M.anchor,
    messages: M.messages,
    onClose: () => x(null),
    onDelete: e != null && e.threads && M.mark.threadId ? () => {
      e.threads.remove(n, M.mark.threadId).catch(() => {
      }), T.removeMark(M.mark.key), x(null);
    } : void 0
  } : null, Re = j(() => f ? (X, F) => {
    f(X, F ?? void 0), requestAnimationFrame(() => m(X, "translated"));
  } : null, [f, m]), Me = L((X) => Nl(a, X), [a]), [xe, Ie] = A(0), He = L(({ mode: X, width: F }) => {
    Ie(X === "dock" ? Math.round(F) : 0);
  }, []), Ze = !E.persistent || !!E.view.conversation || !!E.error, [Qe, Ue] = A(0);
  O(() => {
    if (!E.visible) return;
    Ue(p());
    let X = 0;
    const F = () => {
      window.clearTimeout(X), X = window.setTimeout(() => Ue(p()), 200);
    };
    return document.addEventListener("scroll", F, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", F, { capture: !0 }), window.clearTimeout(X);
    };
  }, [E.visible, p]);
  const Be = e && (E.visible && Ze || M) ? /* @__PURE__ */ h(Kn, { fallback: null, children: /* @__PURE__ */ h(
    cv,
    {
      port: e,
      jobId: r,
      book: y,
      ask: E,
      legacy: be,
      onShowSelection: ({ page: X, pane: F }) => u(X, F, "提问"),
      onJumpToPage: (X) => u(X, void 0, "提问"),
      pageCount: d,
      onLayout: He,
      dockTaken: v !== null,
      dockHost: w,
      onEditBlock: Re,
      canEditBlock: Me,
      attachTools: Te,
      attachRequest: ye,
      reading: Qe > 0 ? { page: Qe, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: me,
      focusMessage: H,
      extraAnswerActions: ee ? [ee] : void 0,
      citations: R.citations
    }
  ) }) : null, et = L(() => I(null), []), tt = q || $ || N ? /* @__PURE__ */ _(Ee, { children: [
    q ? /* @__PURE__ */ h(su, { onDone: (X) => void ue(X), onCancel: de }) : null,
    $ ? /* @__PURE__ */ _("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => J(""), children: [
      "截图没成：",
      $
    ] }) : null,
    /* @__PURE__ */ h(iv, { saved: N, onShow: pe, onDone: et })
  ] }) : null, nt = E.visible && Ze || !!M, rt = E.close, wn = L(() => {
    if (nt) {
      x(null), rt();
      return;
    }
    E.openMain();
  }, [nt, rt, E.openMain]);
  return { marks: T.marks, pointOf: S, onMark: we, menuItems: ae, panel: Be, overlay: tt, cropping: q, toggleCrop: ce, open: E.openMain, toggle: wn, showing: nt, reserveRight: nt ? xe : 0, enabled: !!e, backToConversation: re, citationFlash: R.flash, openCitation: R.openRef };
}
function uv(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function dv(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const fv = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function hv() {
  const e = Ge(), t = j(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Jn(), a = lv({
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
  }), { marks: s, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: b, toggle: g, showing: p, reserveRight: k, backToConversation: v, citationFlash: w, openCitation: y } = a;
  O(() => (r.current = b ? { backToConversation: v, openCitation: y } : {}, () => {
    r.current = {};
  }), [r, b, v, y]);
  const { documentId: S } = e, T = j(
    () => t ? Pb({ marks: s, pointOf: i, port: t, documentId: S, open: o.open, setOpen: o.setOpen, onMark: c, onCite: y }) : [],
    [s, i, t, S, o, c, y]
  ), E = j(() => b ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Tr,
      pressed: p,
      onClick: g
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: lf,
      place: "bottom",
      pressed: f,
      onClick: m
    }, {
      key: "asked",
      label: "问答",
      title: "问答：问整本书、翻这本书以前的对话",
      Icon: Tr,
      place: "corner",
      count: s.length,
      pressed: p,
      onClick: g
    }],
    menuItems: l,
    margin: T,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: w ? ({ page: R, width: N, height: I, pane: M }) => /* @__PURE__ */ h(mw, { flash: w, page: R, pane: M, width: N, height: I }) : void 0,
    shortcuts: fv,
    reserveRight: k,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [b, l, T, g, p, k, f, m, w, s.length]);
  return gt(E), /* @__PURE__ */ _(Ee, { children: [
    u,
    d
  ] });
}
const mv = { id: "ask", title: "提问", Component: hv };
function pv({ entry: e, saver: t, focused: n, onDone: r }) {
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
  return O(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ _("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Vn,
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
          Br(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    s ? /* @__PURE__ */ _("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      s
    ] }) : null
  ] });
}
function gv({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var f;
  const { saver: a, setEditing: s, remove: i, bridge: c, canWrite: l } = r, u = (f = e.note) != null && f.source && c.current.backToConversation ? e.note : null, d = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ _(Ee, { children: [
    d,
    /* @__PURE__ */ h(pv, { entry: e, saver: a, focused: n, onDone: o }, a.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ _(Ee, { children: [
    d,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (m) => {
          var b, g;
          !l || m.target.closest("a, sup.reader-note-cite") || ((g = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) == null ? void 0 : g.isCollapsed) === !1 || s(e.key);
        },
        children: /* @__PURE__ */ h(Ia, { body: e.body, onCite: (m) => {
          var b, g;
          return (g = (b = c.current).openCitation) == null ? void 0 : g.call(b, m);
        } })
      }
    ),
    /* @__PURE__ */ _("div", { className: "reader-margin-words", children: [
      l ? /* @__PURE__ */ h(Y, { className: "reader-margin-word", onClick: () => s(e.key), children: "改" }) : null,
      /* @__PURE__ */ h(Y, { className: "reader-margin-word", onClick: () => void i(e).catch(() => {
      }), children: "删" }),
      u ? /* @__PURE__ */ h(Y, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var m, b;
        return (b = (m = c.current).backToConversation) == null ? void 0 : b.call(m, u);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function yv({ notes: e }) {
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
  return /* @__PURE__ */ _("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Vn,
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
          Br(a.nativeEvent) || (a.key === "Escape" || a.key === "Enter" && (a.metaKey || a.ctrlKey)) && (a.preventDefault(), a.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ _("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function bv() {
  const { activePanel: e } = Ge(), { annotations: t, notes: n, editing: r, setEditing: o, saver: a, remove: s, bridge: i, canWrite: c } = Jn(), { open: l, draft: u, setOpen: d, close: f } = n, m = e === St;
  return j(() => {
    var v;
    if (!c) return [];
    const b = { saver: a, setEditing: o, remove: s, bridge: i, canWrite: c }, g = (w) => {
      var y, S;
      return (S = (y = i.current).backToConversation) == null ? void 0 : S.call(y, w);
    }, p = (w) => {
      var y, S;
      return (S = (y = i.current).openCitation) == null ? void 0 : S.call(y, w);
    }, k = t.flatMap((w) => {
      var U;
      const { key: y, note: S, page: T, pane: E, y: R } = w, N = !m && r === y, I = !m && !!a.failures[y], M = N || I;
      if (!S && !M) return [];
      const x = M || !!(S && (l == null ? void 0 : l.id) === S.id), C = () => {
        o((H) => H === y ? null : H), f();
      }, D = S ? Yl(S.body, 80) : "正在写", B = (U = w.highlight) == null ? void 0 : U.rects.at(-1);
      return [{
        key: y,
        kind: "note",
        page: T,
        pane: E,
        y: R,
        title: D,
        ...B ? { foot: { x: B.x, y: B.y + B.h } } : null,
        label: `${S ? "笔记" : "批注"}：${D}`,
        open: x,
        toggle: (H) => {
          H ? S && (o(null), d({ id: S.id, editing: !1 })) : C();
        },
        body: (H) => {
          const W = /* @__PURE__ */ h(
            gv,
            {
              entry: w,
              writing: M,
              focused: N,
              state: b,
              onDone: () => o((V) => V === y ? null : V)
            }
          );
          return H ? S && !M ? /* @__PURE__ */ h(Do, { note: S, anchor: S.anchor, editing: (l == null ? void 0 : l.editing) ?? !1, notes: n, onBack: i.current.backToConversation ? g : void 0, onCite: p }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: W }) : W;
        }
      }];
    });
    return u && k.push({
      key: `note:${At}`,
      kind: "note",
      page: u.page,
      pane: u.pane,
      y: ((v = u.point) == null ? void 0 : v.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (l == null ? void 0 : l.id) === At,
      toggle: (w) => {
        w || f();
      },
      body: (w) => w ? /* @__PURE__ */ h(Do, { note: null, anchor: u, editing: !0, notes: n }) : /* @__PURE__ */ h(yv, { notes: n })
    }), k;
  }, [t, n, l, u, d, f, r, o, a, s, i, c, m]);
}
function wv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ _("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(Y, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function La(e) {
  const t = P(!1);
  return e && (t.current = !0), t.current;
}
const vv = hn(() => import("./AnnotationsPanel-AIypP9aq.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), lu = { id: St, label: "批注", short: "批注", Icon: pn, needsJob: !1, width: 340 };
function kv() {
  const e = Ge(), t = e.activePanel === lu.id;
  if (!La(t)) return null;
  const r = /* @__PURE__ */ h(Kn, { fallback: null, children: /* @__PURE__ */ h(vv, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Xn(r, e.panelHost) : r;
}
function Sv() {
  const { activePanel: e, versionId: t } = Ge(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c, annotations: l, view: u, toggleView: d } = Jn(), f = bv(), { length: m } = l, b = e === St, g = j(() => a ? {
    margin: f,
    toolbarItems: [{
      key: "notes",
      label: "笔记",
      title: "笔记：这本书上划过的、写过的",
      Icon: pn,
      place: "corner",
      count: m,
      pressed: b && u !== "quiz",
      onClick: () => d("notes")
    }],
    book: {
      notes: {
        state: s,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (p) => {
          var k, v;
          return (v = (k = c.current).backToConversation) == null ? void 0 : v.call(k, p);
        },
        onCite: (p) => {
          var k, v;
          return (v = (k = c.current).openCitation) == null ? void 0 : v.call(k, p);
        }
      }
    }
  } : {}, [a, f, s, t, i, c, m, b, u, d]);
  return gt(g), /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ h(kv, {}),
    /* @__PURE__ */ h(wv, { removed: n, onUndo: r }),
    o && e !== St ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Tv = {
  id: "annotations",
  title: "批注",
  Component: Sv,
  panels: [lu]
};
function jo() {
  try {
    return Je().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Ev(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Mv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function xv(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Rv({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, a] = A(null);
  O(() => {
    r([]);
    const i = jo();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = Mv(n, t, o);
  return j(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Pv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = A(null), [s, i] = A(""), [c, l] = A(""), u = P(0);
  O(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = L((b) => {
    const g = jo(), p = n.find((v) => v.versionId === b);
    if (!g || !p || !e) return;
    const k = ++u.current;
    i(b), l(""), (async () => {
      const v = Je(), w = await g.resolveJob(e, b);
      if (!w) throw new Error("这一份还没有能读的译文。");
      const y = await v.loadReaderPayload(w, { includeOptionalArtifacts: !0 }), S = v.resolveReaderTranslatedPdfUrl(y.jobPayload, y.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: b, name: p.name, jobId: w, url: S, regions: Ev(Dc(y.regionsPayload)) };
    })().then((v) => {
      k === u.current && a(v);
    }).catch((v) => {
      k === u.current && l((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = L(async () => {
    var p, k;
    const b = jo();
    if (!b || !o || !e) return;
    try {
      await b.select(e, o.versionId);
    } catch (v) {
      l((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const g = (p = globalThis.location) == null ? void 0 : p.href;
    g && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", xv(g, o.jobId))), a(null);
  }, [o, e]);
  return j(() => ({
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
function Iv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: uf,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Wy, { compare: e, onDone: t })
  } : null;
}
function Nv(e) {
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
function Av() {
  var i;
  const e = Ge(), t = Pv({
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
  const s = j(() => {
    const c = Iv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: Nv(t) };
  }, [t]);
  return gt(s), null;
}
const _v = { id: "compare", title: "对比版本", Component: Av }, qo = "data-page-surface", Wo = /* @__PURE__ */ new WeakMap();
function Lv(e, t) {
  return Wo.set(e, t), e.setAttribute(qo, ""), () => {
    Wo.delete(e), e.removeAttribute(qo);
  };
}
function un(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${qo}]`);
  return t ? Wo.get(t) ?? null : null;
}
function Ca(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = un(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function uu(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : du(e.getRangeAt(0));
}
function du(e) {
  var s;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (s = i.parentElement) == null ? void 0 : s.closest(zo);
    if (!c) continue;
    const l = c.closest(`.${Ve}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const m = Math.max(f.left, u.left), b = Math.min(f.right, u.right);
        b - m > 0.5 && r.push({ left: m, top: f.top, right: b, bottom: f.bottom });
      }
  }
  const a = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Sw(r);
}
const ir = (e) => Math.min(1, Math.max(0, e));
function fu(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = ir((r.left - s.left) / s.width), c = ir((r.top - s.top) / s.height), l = { x: i, y: c, w: ir((r.right - s.left) / s.width) - i, h: ir((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function bn(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute($r)) || 0;
  return {
    page: Number(e.getAttribute(_e)) || 0,
    pane: e.getAttribute($e) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function jr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = uu(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${_e}][${$e}]`)) {
    const a = bn(o);
    a && r.push(a);
  }
  return fu(n, r);
}
const Mi = 4, Cv = 0.25;
function $v(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= Mi ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const a = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!a.length || i - a[a.length - 1] > n * Cv) && a.push(i);
  const s = a.filter((i) => i <= t + Mi).pop();
  return s === void 0 ? null : { left: s, first: s === a[0] };
}
const Ov = ".textLayer", xi = 8, Dv = 34, Ri = 16, Bv = 56, Fv = 56, zv = 28, Hv = 18, Uv = 54;
function hu(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ot(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Ew(n);
  if (!r) return null;
  const o = au(e);
  if (!o) return null;
  const a = r.closest(`[${_e}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(_e)) || 1),
    pane: (a == null ? void 0 : a.getAttribute($e)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function $a(e) {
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
const mu = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function jv() {
  const e = Ot();
  return e ? [{ key: "copy", label: "复制", hint: mu ? "⌘C" : "Ctrl+C", onSelect: () => {
    $a(e.text);
  } }] : [];
}
function qv(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Wv(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Kv(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Pi(e, t) {
  const n = hu(e), r = n == null ? void 0 : n.closest(Ov), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = qv(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = kw(Wv(c), s - i);
  if (!l) return null;
  const u = Kv(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Vv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Pi(t.startContainer, "start"), r = Pi(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Xv(e, t, n) {
  var c, l;
  const r = e.closest(`[${_e}]`), o = r == null ? void 0 : r.closest(`.${Ve}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const a = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - a.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - a.left] : [];
    });
    n.current = { layer: e, width: a.width, lefts: u };
  }
  const s = $v(n.current.lefts, t - a.left, a.width);
  if (!(s != null && s.first)) return null;
  const i = a.left + s.left - Hv;
  return i - Math.max(a.left, o.getBoundingClientRect().left) >= Uv ? i : null;
}
function Yv({ menuItemsAt: e }) {
  const t = P(null), n = P(!1), r = P(!1), o = P(0), a = P(e);
  a.current = e;
  const [s, i] = A(null), c = P(null), l = P(null), u = L(() => {
    var N;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((N = globalThis.getSelection) == null ? void 0 : N.call(globalThis)) ?? null, b = uu(m), g = b.length && m ? un(hu(m.getRangeAt(0).startContainer)) : null, p = g ? b.flatMap((I) => g.project(I) ?? []) : b, k = g ? [] : p, v = f.getBoundingClientRect();
    for (; f.children.length > k.length; ) f.lastElementChild.remove();
    if (k.forEach((I, M) => {
      const x = f.children[M] ?? f.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${I.left - v.left}px`, x.style.top = `${I.top - v.top}px`, x.style.width = `${I.right - I.left}px`, x.style.height = `${I.bottom - I.top}px`;
    }), !n.current) return;
    const w = Ot(m);
    if (!w || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const y = p[0], S = p[p.length - 1], T = (Math.min(...p.map((I) => I.left)) + Math.max(...p.map((I) => I.right))) / 2 - v.left, E = y.top - v.top - xi - Dv, R = g ? null : Xv(w.layer, y.left, l);
    i((I) => {
      var D;
      const M = I && I.text === w.text ? I.actions : a.current({
        target: w.layer,
        clientX: (b[0].left + b[0].right) / 2,
        clientY: (b[0].top + b[0].bottom) / 2,
        page: w.page
      }).filter((B) => B.inSelectionBar), x = R !== null;
      let C = { left: 0, top: 0 };
      if (x) {
        const B = (M.length + 1) * zv, U = (y.top + y.bottom) / 2 - v.top;
        C = { left: R - v.left, top: Math.min(Math.max(U - B / 2, Ri), v.height - B - Fv) };
      } else {
        const B = ((D = c.current) == null ? void 0 : D.offsetWidth) || 220;
        C = { left: Math.min(Math.max(T, B / 2 + 8), v.width - B / 2 - 8), top: E >= (g ? Bv : Ri) ? E : S.bottom - v.top + xi };
      }
      return I && I.text === w.text && I.aside === x && Math.abs(I.left - C.left) < 0.5 && Math.abs(I.top - C.top) < 0.5 ? I : { aside: x, ...C, text: w.text, page: w.page, pane: w.pane, actions: M };
    });
  }, []), d = L(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return O(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, b = f == null ? void 0 : f.closest(`.${dl}`);
    if (!f || !m) return;
    const g = () => {
      b && delete b.dataset.selectPane;
    }, p = (y) => {
      var E, R, N;
      const S = y.target;
      if (S && ((E = c.current) != null && E.contains(S))) return;
      n.current = !1, i(null);
      const T = (N = (R = S == null ? void 0 : S.closest) == null ? void 0 : R.call(S, `[${_e}][${$e}]`)) == null ? void 0 : N.getAttribute($e);
      r.current = !!(T || un(S)) && y.button === 0, b && T && y.button === 0 && (b.dataset.selectPane = T);
    }, k = (y) => {
      var E;
      g();
      const S = r.current;
      if (r.current = !1, y.button !== 0 || !S) return;
      const T = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null;
      Ot(T) && (Vv(T), n.current = !0, d());
    }, v = (y) => {
      const S = Ot();
      !S || !y.clipboardData || (y.clipboardData.setData("text/plain", S.text), y.preventDefault());
    }, w = (y) => {
      y.key === "Escape" && n.current && (y.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", k), window.addEventListener("pointercancel", g), document.addEventListener("selectionchange", d), document.addEventListener("copy", v), document.addEventListener("keydown", w), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      g(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", k), window.removeEventListener("pointercancel", g), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", v), document.removeEventListener("keydown", w), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      Jv,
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
function Jv({ bar: e, onDone: t, ref: n }) {
  const [r, o] = A(!1);
  return O(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ _(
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
        /* @__PURE__ */ _(
          Y,
          {
            className: "reader-selection-action",
            title: mu ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              $a(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h(Sr, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(ia, { ...Ae, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Tr;
          return /* @__PURE__ */ _(
            Y,
            {
              className: "reader-selection-action",
              title: a.disabled || (a.hint ? `${a.label}（${a.hint}）` : a.label),
              disabled: !!a.disabled,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ h(s, { ...Ae, "aria-hidden": !0 }),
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
function cr(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Ii(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Gv(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Zv = 4e3, Qv = 104;
function pu(e, t) {
  const n = Ot();
  if (!n) return null;
  const r = jr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Zv), a = r.map((i) => Gv(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const m = u.rects[0], b = Ur(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
      return t.add({
        page: u.page,
        pane: f,
        versionId: f === "translated" ? e.versionId : null,
        itemId: (b == null ? void 0 : b.itemId) ?? null,
        rects: u.rects.slice(0, 200),
        text: o,
        color: "yellow"
      });
    });
    return (l = (c = globalThis.getSelection) == null ? void 0 : c.call(globalThis)) == null || l.removeAllRanges(), i;
  }, sames: a, done: a.every(Boolean) };
}
function e0(e, t, n = null) {
  const r = pu(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Wc,
    onSelect: () => {
      o || a();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: pn,
    onSelect: () => void a()[0].then((s) => {
      s && n(s);
    })
  }] : []];
}
function t0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = P(null), s = P(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return O(() => {
    if (!c) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, m, b;
      o.current = u, s.current = u, (b = (m = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || b.call(m, { block: "center", behavior: "smooth" });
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
function n0({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = A(!1);
  return /* @__PURE__ */ _(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ _(Y, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(pn, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ _(Y, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          $a(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(ia, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ _(Y, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(Lr, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function r0() {
  const e = Ge(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = Jn(), [l, u] = A(null), d = P(0), f = P(!1);
  f.current = !!l;
  const { shellEl: m, versionId: b } = e;
  O(() => {
    if (!m || !r) return;
    const E = m.closest(".reader-stage") ?? m, R = (M) => {
      var H, W, V, te;
      if (M.button !== 0 || ((W = (H = globalThis.getSelection) == null ? void 0 : H.call(globalThis)) == null ? void 0 : W.isCollapsed) === !1) return;
      const x = Ca(M), C = (te = (V = x.target) == null ? void 0 : V.closest) == null ? void 0 : te.call(V, `[${_e}][${$e}]`), D = C ? bn(C) : null;
      if (!D) {
        un(x.target) && u(null);
        return;
      }
      const B = cr(t.highlights, D.page, D.pane, b), U = Ii(B, (x.clientX - D.left) / D.width, (x.clientY - D.top) / D.height);
      u(U ? { highlight: U, left: Math.max(Qv, M.clientX), top: Math.max(8, M.clientY - 42) } : null), U && s(`highlight:${U.id}`, "page");
    }, N = () => u(null), I = (M) => {
      M.key !== "Escape" || !f.current || (M.stopPropagation(), N());
    };
    return E.addEventListener("click", R), E.addEventListener("scroll", N, { capture: !0, passive: !0 }), document.addEventListener("keydown", I), () => {
      E.removeEventListener("click", R), E.removeEventListener("scroll", N, { capture: !0 }), document.removeEventListener("keydown", I);
    };
  }, [m, r, t.highlights, b, s]);
  const { highlights: g, add: p, remove: k } = t, { regions: v, metadata: w } = e, y = L(() => e0({ regions: v, metadata: w, versionId: b }, { highlights: g, add: p }, o ? i : null), [v, w, b, g, p, o, i]), S = j(() => ({
    mark: async () => {
      const E = pu({ regions: v, metadata: w, versionId: b }, { highlights: g, add: p });
      return E ? (await Promise.all(E.mark())).filter((N, I) => !!N && !E.sames[I]) : [];
    },
    at: (E, R, N, I) => Ii(cr(g, E, R, b), N, I),
    erasable: ({ id: E }) => !E.startsWith("pending-") && !n.some(({ highlight: R, note: N }) => (R == null ? void 0 : R.id) === E && N),
    remove: ({ id: E }) => k(E),
    restore: ({ id: E, createdAt: R, ...N }) => p(N)
  }), [v, w, b, g, p, k, n]), T = j(() => r ? {
    menuItems: y,
    pageLayer: ({ page: E, pane: R, width: N, height: I, active: M }) => M && R !== "compare" ? /* @__PURE__ */ h(t0, { highlights: cr(g, E, R, b), width: N, height: I, focus: a, shown: d }) : null,
    book: {
      marker: S,
      paint: (E, R) => cr(g, E, R, b).map(({ id: N, rects: I }) => ({
        kind: "highlight",
        id: N,
        rects: I,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${N}` ? a.serial : void 0
      }))
    }
  } : {}, [r, y, g, b, a, S]);
  return gt(T), /* @__PURE__ */ _(Ee, { children: [
    l ? /* @__PURE__ */ h(
      n0,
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
const o0 = { id: "highlights", title: "高亮", Component: r0 }, a0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', lr = 1.5;
function s0(e, t) {
  const n = Xe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function i0(e) {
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
function c0({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = j(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, b) => (m.readingOrder ?? 0) - (b.readingOrder ?? 0));
    for (const m of d) {
      const b = s0(m, a);
      if (!b) continue;
      const g = at(m, o, "source");
      if (!g || g.box.page !== e) continue;
      const p = it(g, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = g.pageSize) != null && f.width) && (u = t / g.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: b.content,
          status: "html",
          kind: b.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && b.kind !== "display_formula" ? { font_family: a0 } : void 0,
          rect: {
            left: p.left - lr,
            top: p.top - lr,
            width: p.width + lr * 2,
            height: p.height + lr * 2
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
      children: /* @__PURE__ */ h(Ta, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const l0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ni = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function u0() {
  var T;
  const e = Ge(), [t, n] = A(null), [r, o] = A(0), [a, s] = A(!1), i = j(() => i0(e.regions), [e.regions]), c = _h(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((T = l == null ? void 0 : l.source.background) == null ? void 0 : T.url) || "", [b, g] = A(null);
  O(() => {
    if (g(null), !m) return;
    const E = new AbortController();
    return al(m, E.signal).then((R) => {
      !E.signal.aborted && R && g(R);
    }).catch((R) => {
      E.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => E.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: v, setWorkspace: w, translatedPane: y } = e, S = j(() => {
    const E = (R) => {
      n(R), o(Date.now()), R && v === "translated" && w("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: df,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ _("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          l0.filter((N) => N.value !== "translated" || p).map((N) => /* @__PURE__ */ h(
            Y,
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
          t === "translated" && d ? /* @__PURE__ */ _(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ _("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ni[d.reason] || Ni.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              Y,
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
          t === "translated" && f ? /* @__PURE__ */ _(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          y.canHtml ? /* @__PURE__ */ _(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Y,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": y.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  y.setUsePdf(!y.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ _(Ee, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Y,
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
      pageLayer: t ? ({ page: R, width: N, height: I, pane: M, active: x }) => !x || M !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        Ma,
        {
          source: l.source,
          page: R,
          width: N,
          height: I,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: b
        }
      ) : /* @__PURE__ */ h(
        c0,
        {
          page: R,
          width: N,
          height: I,
          regions: i.get(R) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, v, w, l, a, d, f, u, b, y]);
  return gt(S), null;
}
const d0 = { id: "html-page", title: "HTML 页", Component: u0 };
function gu(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Ko(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = gu(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const qr = ["danger", "accent", "ok"], yu = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Wr(e) {
  return e != null && e.tool ? e.tool === "pen" ? qr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Rr(e, t) {
  !t || t === Wr(e) ? e.setTool(null) : qr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const bu = (e, t) => qr.includes(e) ? Ko(`var(--${e})`, t) : [0, 0, 0];
function f0({ tool: e, picture: t }) {
  const n = P(null);
  return O(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", bu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Kr({ ink: e, titles: t, onPick: n }) {
  const r = Wr(e);
  return /* @__PURE__ */ h(Ee, { children: yu.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    Y,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Rr(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(f0, { tool: o, picture: a })
    },
    o
  )) });
}
function h0(e) {
  const t = Wr(e), [n, r] = A(null);
  return O(() => {
    var s;
    const o = (s = yu.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, bu(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function m0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function p0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ h(Kr, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(Y, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Cr, { ...ve, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      Y,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Lr, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      Y,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(pt, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function g0({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(p0, { ink: e, page: t, onPick: n }) });
}
function y0(e) {
  const t = P(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (m0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const b0 = "danger", Vo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function wu(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Ai = 0.015, Xo = "retainpdf.reader.ink.v1:";
function _i(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Xo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function w0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Xo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Xo + e);
    } catch {
    }
}
function vu(e, t, n, r, o, a) {
  const s = Ai * Ai;
  return e.filter((i) => Oa(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Oa(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function ku(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function v0(e) {
  const [t, n] = A(null), [r, o] = A(b0), [a, s] = A(() => _i(e)), i = P(a), c = P([]);
  O(() => {
    const p = _i(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = L((p) => {
    i.current = p, s(p), w0(e, p);
  }, [e]), u = L((p) => {
    const k = i.current, v = p(k);
    v !== k && (c.current = [...c.current.slice(-49), k], l(v));
  }, [l]), d = L((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...p, id: k }]), k;
  }, [u]), f = L((p) => {
    u((k) => [...k, ...p.filter((v) => !k.some(({ id: w }) => w === v.id))]);
  }, [u]), m = L((p) => {
    p.length && u((k) => k.filter((v) => !p.includes(v.id)));
  }, [u]), b = L((p) => {
    u((k) => k.some((v) => v.page === p) ? k.filter((v) => v.page !== p) : k);
  }, [u]), g = L(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return j(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: g, clearPage: b }),
    [t, r, a, d, f, m, g, b]
  );
}
const k0 = "reader-ink-layer";
function S0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Li({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: S0(e.points, t, n),
      style: { stroke: wu(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function T0({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = A(null), c = P(!1), l = o.strokes.filter((k) => Oa(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const v = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (k.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, m = (k, v) => o.erase(vu(o.strokes, e, t, k, v, r / Math.max(1, n))), b = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [v, w] = f(k);
    o.tool === "eraser" ? m(v, w) : i([[v, w]]);
  }, g = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [v, w] = f(k);
    o.tool === "eraser" ? m(v, w) : i((y) => y ? ku(y, v, w) : [[v, w]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Vo[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ _(
    "svg",
    {
      className: k0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && a ? { cursor: a } : void 0,
      onPointerDown: b,
      onPointerMove: g,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((k) => /* @__PURE__ */ h(Li, { stroke: k, width: n, height: r }, k.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Li, { stroke: { tool: o.tool, color: d, width: Vo[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const E0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function M0(e, t) {
  return {
    toolbarItems: [
      {
        key: "ink",
        label: "画笔",
        title: "画笔（P；书页上右键也能选笔和颜色）",
        Icon: Ms,
        // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
        mark: /* @__PURE__ */ _("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
          /* @__PURE__ */ h(Ms, { ...ve }),
          /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: wu(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
        ] }),
        place: "bottom",
        pressed: !!e.tool,
        onClick: () => e.setTool(e.tool ? null : "pen")
      },
      { key: "highlighter", label: "荧光笔", Icon: Wc, place: "bottom", corner: !0, onClick: () => Rr(e, "highlighter") },
      { key: "eraser", label: "橡皮", Icon: ff, place: "bottom", corner: !0, onClick: () => Rr(e, "eraser") }
    ],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(g0, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h(T0, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Oa(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: E0
  };
}
function x0() {
  const e = Ge(), t = v0(e.resetKey);
  y0(t);
  const n = h0(t), r = j(() => M0(t, n), [t, n]);
  return gt(r), null;
}
const R0 = { id: "ink", title: "画笔", Component: x0 }, P0 = hn(() => import("./ReaderMarkdownPanel-CSJgWQ2U.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Su = { id: "markdown", label: "Markdown", short: "MD", Icon: hf, needsJob: !0 };
function I0() {
  const e = Ge(), t = e.activePanel === Su.id;
  if (!La(t)) return null;
  const r = /* @__PURE__ */ h(Kn, { fallback: null, children: /* @__PURE__ */ h(P0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Xn(r, e.panelHost) : r;
}
const N0 = {
  id: "markdown",
  title: "Markdown",
  Component: I0,
  panels: [Su]
}, A0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), _0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), Tu = (e) => `${e.subType || ""}`.toLowerCase();
function Eu(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return Xe(e) === "formula" && r ? `$$${Bc(r)}$$` : r;
}
function L0(e, t) {
  return e.flatMap((n) => {
    const r = Tu(n);
    if (A0.has(r) || Xe(n) === "figure" && !n.source.text.trim()) return [];
    const o = Eu(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ..._0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function kR(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: Tu(t) || (t.headingLevel ? "heading" : t.regionType), text: Eu(t, "source") }));
}
function Mu(e, t, n) {
  const r = at(e, t, n), o = r ? it(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function C0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: a, pane: s, rects: i }) => {
    if (s !== "source" && s !== "translated") return !1;
    const c = Mu(r, t, s);
    return (c == null ? void 0 : c.page) === a && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function Da(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", a = r === "compare" ? o : r, s = Mu(t.find((i) => i.itemId === e.ref), n, a);
  return { ref: e.ref, pane: a, page: (s == null ? void 0 : s.page) ?? e.page, box: (s == null ? void 0 : s.rect) ?? null, quote: a === o ? e.quote : "" };
}
function $0(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = t(o.id);
    if (a === null || !o.sources.length) continue;
    const s = Da(o.sources[0], n);
    if (!s.box) continue;
    const i = `${s.pane}:${s.ref}`, c = r.get(i) ?? { key: i, page: s.page, pane: s.pane, box: s.box, ids: [], left: 0 };
    a ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += a ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function SR(e, t, n) {
  const r = e.length ? ka(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, a) => {
    if (o.page > n) return [];
    const s = r.slice(a + 1).find((i) => i.level <= o.level);
    return !s || s.page >= n ? [{ title: o.title, from: o.page, to: (s == null ? void 0 : s.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, a) => a.level - o.level || a.from - o.from).map(({ title: o, from: a, to: s }) => ({ title: o, from: a, to: s }));
}
function O0({ body: e, inline: t = !1, className: n = "" }) {
  const r = P(null);
  return Xl(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const D0 = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function B0({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ _(Ee, { children: [
    e.map((r, o) => /* @__PURE__ */ _("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(O0, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(Y, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function F0({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: D0(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: s.left ? `${s.ids.length > 1 ? `${s.left} 题` : ""}还不会` : "会了",
      label: `做过 ${s.ids.length} 题${s.left ? `，${s.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(B0, { questions: c, left: s.left, onAgain: l }),
      away: l
    };
  });
}
function z0({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const ur = { questions: [], attempts: [] }, lo = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Yt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const a = new Set(o.map(({ id: s }) => s));
    return [...r.filter(({ id: s }) => !a.has(s)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function H0(e, t, n) {
  const [r, o] = A(ur), [a, s] = A("loading"), [i, c] = A(""), l = P(ur), u = P(null), d = P(t);
  d.current = t;
  const f = L(async () => {
    if (!(!e || !t)) {
      s("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((T) => Yt(S, T)), s("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        s("failed"), c(`以前的题没读出来：${lo(S)}`);
      }
    }
  }, [e, t]);
  O(() => {
    o(ur), c(""), f();
  }, [f]);
  const m = L(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = ur, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (T) => {
      u.current = null, l.current = Yt(S, l.current), c(`没存下来：${lo(T)}`);
    }));
  }, [e]), b = L((S) => {
    o((T) => Yt(T, S)), l.current = Yt(l.current, S), m();
  }, [m]), g = P(r);
  g.current = r;
  const p = L((S) => {
    const T = new Set(S), E = (I) => ({ questions: I.questions.filter(({ id: M }) => !T.has(M)), attempts: I.attempts.filter(({ questionId: M }) => !T.has(M)) }), R = { questions: g.current.questions.filter(({ id: I }) => T.has(I)), attempts: g.current.attempts.filter(({ questionId: I }) => T.has(I)) };
    if (!e || !R.questions.length) return;
    const N = t;
    l.current = E(l.current), o(E), (async () => {
      try {
        await u.current;
        for (const I of S) await e.remove(I);
      } catch (I) {
        if (d.current !== N) return;
        o((M) => Yt(M, R)), c(`没删成：${lo(I)}`);
        return;
      }
      d.current === N && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(R), d.current === N && o((I) => Yt(R, I));
      });
    })();
  }, [e, t, n]), k = L(() => {
    a === "failed" && f(), m();
  }, [a, f, m]), v = L((S) => b({ questions: [...S] }), [b]), w = L((S) => b({ attempts: [S] }), [b]), y = j(() => Lf(r.attempts), [r.attempts]);
  return j(() => ({ ...r, status: a, records: y, problem: i, retry: k, add: v, record: w, remove: p }), [r, a, y, i, k, v, w, p]);
}
const Ci = [], U0 = 10 * 6e4;
function j0(e, t) {
  const [n, r] = A(Ci);
  return O(() => {
    if (!e.length) {
      r(Ci);
      return;
    }
    let o = !1;
    const a = () => void import("@retainpdf/quiz/schedule").then(({ reviewPlan: i }) => {
      if (o) return;
      const c = i(e, t, /* @__PURE__ */ new Date()).today.map(({ question: l }) => l.id);
      r((l) => l.length === c.length && l.every((u, d) => u === c[d]) ? l : c);
    }).catch(() => {
    });
    a();
    const s = setInterval(a, U0);
    return () => {
      o = !0, clearInterval(s);
    };
  }, [e, t]), n;
}
const $i = 12, q0 = (e, t, n) => Math.max(t, Math.min(e, n));
function TR({ room: e, page: t, source: n, width: r, height: o }) {
  const a = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return a;
  const s = q0(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, a.top), i = t.right + $i;
  if (i + r <= e.right) return { left: i, top: s };
  const c = t.left - $i - r;
  return c >= e.left ? { left: c, top: s } : a;
}
function W0({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const a = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(a / 2, 120));
}
const K0 = /[\p{L}\p{N}]/u;
function xu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const a of r.normalize("NFKC").toLowerCase()) K0.test(a) && t.push({ char: a, start: n, end: o });
    n = o;
  }
  return t;
}
function V0(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: a, end: s } of xu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: a, end: s });
      t.text += o;
    }
  return t;
}
function X0(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => xu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const dr = 12;
function uo(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < dr * 2) return null;
  const o = e.indexOf(t.slice(0, dr), n);
  if (o < 0) return null;
  const a = e.indexOf(t.slice(-dr), o);
  return a >= 0 && a - o < t.length * 1.5 ? [o, a + dr] : null;
}
function Y0(e, t, n = () => !0) {
  const r = X0(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: a } = V0(e), [s, ...i] = r;
  for (let c = 0, l = uo(o, s, c); l; c = l[0] + 1, l = uo(o, s, c)) {
    let u = l[1];
    for (const f of i) {
      const m = uo(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(a[l[0]].node, a[l[0]].start), d.setEnd(a[u - 1].node, a[u - 1].end), n(d)) return d;
  }
  return null;
}
const Oi = 30, J0 = 120, Ru = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function G0(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Pu(e, t) {
  var r;
  const n = Ru(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Dt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Dt(t.page, t.pane))) ?? null;
}
const Di = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = un(e);
  return o ? o.project(r) : r;
};
function Bi(e, t, n = []) {
  const r = t && Pu(e, t), o = r && bn(r), a = o && Di(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!a) return null;
  const s = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => Di(r, o, i) ?? []);
  return {
    page: a,
    source: s.length ? { left: Math.min(...s.map((i) => i.left)), top: Math.min(...s.map((i) => i.top)), right: Math.max(...s.map((i) => i.right)), bottom: Math.max(...s.map((i) => i.bottom)) } : null
  };
}
function Z0(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && bn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = fu(du(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, a = t.box, s = Y0(n, t.quote, (i) => {
    const c = o(i)[0];
    return !a || !!(c && c.y + c.h > a.y - 0.01 && c.y < a.y + a.h + 0.01);
  });
  return s ? o(s) : [];
}
function Q0(e) {
  const t = P(e);
  t.current = e;
  const [n, r] = A([]), o = P(0), a = L(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), s = L(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((b) => Da(b, t.current)), [d] = u;
    if (!d) return;
    Bi(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (b) => {
      var w, y, S;
      const { shellEl: g } = t.current, p = Ru(t.current), k = (w = Bi(t.current, d, b)) == null ? void 0 : w.source;
      if (!g || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const v = W0({ room: G0(p), source: k, card: ((y = c()) == null ? void 0 : y.getBoundingClientRect()) ?? null });
      v && ((S = g.scrollTo) == null || S.call(g, { top: g.scrollTop + v, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let b = 0; b <= Oi; b += 1) {
      const g = b === Oi;
      if (u.forEach((p, k) => {
        if (m[k]) return;
        const v = Pu(t.current, p), w = p.quote && v ? Z0(v, p) : p.quote ? null : [];
        if (w === null && !g) return;
        const y = w != null && w.length ? w : p.box ? [p.box] : [], S = v != null && v.closest(".reader-book") ? v.getAttribute($e) : p.pane;
        m[k] = { page: p.page, pane: S, rects: y }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(y);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (b === 0 && f([]), await new Promise((p) => setTimeout(p, J0)), o.current !== l)) return;
    }
  }, []);
  return O(() => () => {
    o.current += 1;
  }, []), j(() => ({ marks: n, show: s, clear: a }), [n, s, a]);
}
const ek = hn(() => import("./QuizCard-2a2GSZjI.js")), tk = hn(() => import("./QuizReview-C4cb-LpL.js")), nk = "(max-width: 899px)";
function rk() {
  try {
    const e = Je();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? $f() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function ok() {
  const e = Ge(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: a, closePanel: s } = e, { offerUndo: i, top: c, margin: l, view: u, toggleView: d } = Jn(), f = j(rk, []), m = H0(f.learning, t, i), b = Q0(e), [g, p] = A(null), k = P(0);
  O(() => p(null), [n]);
  const v = L((W) => {
    k.current += 1, p({ ...W, serial: k.current });
  }, []), w = L(() => p(null), []), y = L((W) => {
    const V = Ot(), te = V ? jr() : [], se = W.target.closest(`[${_e}]`), Z = se && bn(se), me = (V == null ? void 0 : V.pane) ?? ((Z == null ? void 0 : Z.pane) === "translated" ? "translated" : "source");
    let le = V ? C0(r, o, te) : [];
    if (!le.length && Z) {
      const ie = Ur(r, o, me, Z.page, { x: (W.clientX - Z.left) / Z.width, y: (W.clientY - Z.top) / Z.height });
      le = ie ? [ie.itemId] : [];
    }
    return Cf(L0(r, me), le, { pane: me, selection: V == null ? void 0 : V.text });
  }, [r, o]), { questions: S, records: T, status: E } = m, R = !!f.learning, N = L((W) => {
    if (!R || !W.target.closest(`[${_e}]`)) return [];
    const V = r.length ? y(W) : null, te = new Set(V == null ? void 0 : V.focus), se = S.filter((le) => le.focus.some((ie) => te.has(ie))), Z = [...se.filter(({ id: le }) => {
      var ie;
      return ((ie = T.get(le)) == null ? void 0 : ie.last) !== "right";
    }), ...se.filter(({ id: le }) => {
      var ie;
      return ((ie = T.get(le)) == null ? void 0 : ie.last) === "right";
    })].map(({ id: le }) => le), me = t ? r.length ? V ? E === "loading" ? "题库还没读好，等一下" : !Z.length && !f.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: Jr,
      disabled: me || void 0,
      onSelect: () => {
        var ie, oe;
        if (!V) return;
        const le = V.blocks.find((ye) => ye.ref === V.focus[0]);
        (oe = (ie = globalThis.getSelection) == null ? void 0 : ie.call(globalThis)) == null || oe.removeAllRanges(), v({ kind: "ask", ids: Z, material: V, spot: le ? Da({ ref: le.ref, page: le.page, quote: "", pane: V.pane }, { regions: r, metadata: o, visibleMode: a }) : null });
      }
    }];
  }, [R, t, r, o, a, y, S, T, E, f, v]), I = j(() => $0(S, (W) => {
    const V = T.get(W);
    return V ? V.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: a }), [S, T, r, o, a]), M = L((W) => v({ kind: "review", ids: W.ids, material: null, spot: null }), [v]), x = j(() => F0({ dots: I, questions: S, open: l.open, setOpen: l.setOpen, onOpen: M }), [I, S, l, M]), { marks: C } = b, D = L((W) => {
    var V;
    (V = globalThis.matchMedia) != null && V.call(globalThis, nk).matches && s(), v({ kind: "review", ids: W, material: null, spot: null });
  }, [v, s]), B = j0(S, m.attempts), U = e.activePanel === St && u === "quiz", H = j(() => ({
    menuItems: N,
    margin: x,
    ...R && t ? {
      toolbarItems: [
        { key: "quiz", label: "考题", title: "考题：这本书上出过的题、书里的习题", Icon: Jr, place: "corner", count: S.length, pressed: U, onClick: () => d("quiz") },
        ...B.length ? [{ key: "review", label: "今天复习", title: `今天该复习的 ${B.length} 题，现在就做`, Icon: Jr, place: "corner", count: B.length, onClick: () => D(B) }] : []
      ]
    } : {},
    ...C.length ? {
      pageLayer: ({ page: W, pane: V, width: te, height: se, active: Z }) => Z ? /* @__PURE__ */ h(z0, { marks: C.filter((me) => me.page === W && me.pane === V), width: te, height: se }) : null
    } : {},
    ...C.length ? {
      book: { paint: (W, V) => C.filter((te) => te.page === W && te.pane === V).map(({ rects: te }, se) => ({ kind: "highlight", id: `quiz-${se}`, rects: te })) }
    } : {}
  }), [N, C, x, R, t, S.length, U, d, B, D]);
  return gt(H), /* @__PURE__ */ _(Kn, { fallback: null, children: [
    g ? /* @__PURE__ */ h(ek, { session: g, book: m, port: f.ask, source: b, onClose: w }, g.serial) : null,
    c.host && R && t ? Xn(/* @__PURE__ */ h(tk, { book: m, onStart: D, onTaken: c.setTaken }), c.host) : null
  ] });
}
const ak = { id: "quiz", title: "考考我", Component: ok };
function sk() {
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
const Fi = { figure: "图", table: "表", formula: "公式", text: "文字" }, Pt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Ba(e, t, n) {
  const r = at(e, t, n), o = r ? it(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = $l({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function ik(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = at(u, t, n), f = d ? it(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = $l({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function ck(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function lk(e, t) {
  const n = (o) => {
    const a = Xe(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function uk({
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
  const c = t.find((M) => M.itemId === e) ?? null, l = j(() => c ? lk(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = A(Pt.indexOf(1)), m = Pt[d], b = P(null), [g, p] = A(0);
  Pe(() => {
    const M = b.current;
    if (!M) return;
    const x = () => p(M.clientWidth);
    x();
    const C = typeof ResizeObserver == "function" ? new ResizeObserver(x) : null;
    return C == null || C.observe(M), () => C == null ? void 0 : C.disconnect();
  }, []);
  const k = L((M) => {
    const x = l[u + M];
    x && s(x.itemId);
  }, [l, u, s]);
  O(() => {
    const M = (x) => {
      if (x.key === "Escape")
        x.preventDefault(), i();
      else if (x.key === "ArrowLeft")
        x.preventDefault(), k(-1);
      else if (x.key === "ArrowRight")
        x.preventDefault(), k(1);
      else if (x.key === "+" || x.key === "=")
        x.preventDefault(), f((C) => Math.min(Pt.length - 1, C + 1));
      else if (x.key === "-" || x.key === "_")
        x.preventDefault(), f((C) => Math.max(0, C - 1));
      else if (x.key === "0")
        x.preventDefault(), f(Pt.indexOf(1));
      else
        return;
      x.stopPropagation();
    };
    return window.addEventListener("keydown", M, !0), () => window.removeEventListener("keydown", M, !0);
  }, [i, k]), O(() => {
    const M = b.current;
    if (!M) return;
    const x = (C) => {
      !C.ctrlKey && !C.metaKey || (C.preventDefault(), f((D) => Math.max(0, Math.min(Pt.length - 1, D + (C.deltaY < 0 ? 1 : -1)))));
    };
    return M.addEventListener("wheel", x, { passive: !1 }), () => M.removeEventListener("wheel", x);
  }, []);
  const v = P(null);
  if (!c) return null;
  const w = Xe(c), y = o.map((M) => ({
    pane: M,
    pdf: (M === "translated" && a ? r.source : r[M]) ?? null,
    where: Ba(c, n, M)
  })).filter((M) => !!(M.pdf && M.where)), S = 16, T = typeof window > "u" ? 800 : window.innerHeight, E = Math.min(880, T * 0.9) - 56 - 32 - (y.length > 1 ? 26 : 0), R = y.length ? ck(Math.max(120, (g - S * (y.length - 1) - 32) / y.length), E, y.map((M) => M.where.aspect)) : 0, N = ((I = y[0]) == null ? void 0 : I.where.page) ?? c.source.page;
  return /* @__PURE__ */ _("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Fi[w] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ _("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ _("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ _("span", { className: "reader-zoom-title", children: [
          Fi[w] ?? "这一块",
          " · 第 ",
          N,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ _("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h(ca, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(Kc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((M) => Math.max(0, M - 1)), children: /* @__PURE__ */ h(Vc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ _(Y, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Pt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Pt.length - 1, onClick: () => f((M) => Math.min(Pt.length - 1, M + 1)), children: /* @__PURE__ */ h(Xc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(pt, { ...ve, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: b,
          className: "reader-zoom-body",
          onPointerDown: (M) => {
            const x = b.current;
            !x || M.button !== 0 || (v.current = { x: M.clientX, y: M.clientY, left: x.scrollLeft, top: x.scrollTop }, x.setPointerCapture(M.pointerId));
          },
          onPointerMove: (M) => {
            const x = b.current, C = v.current;
            !x || !C || (x.scrollLeft = C.left - (M.clientX - C.x), x.scrollTop = C.top - (M.clientY - C.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: y.length && g ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: y.map(({ pane: M, pdf: x, where: C }) => /* @__PURE__ */ _("figure", { className: "reader-zoom-column", children: [
            y.length > 1 ? /* @__PURE__ */ h("figcaption", { children: M === "source" ? "原文" : "译文" }) : null,
            M === "translated" && a ? /* @__PURE__ */ h(Iu, { layout: a, pdf: x, where: C, cssWidth: R * m }) : /* @__PURE__ */ h(
              Yn,
              {
                className: "reader-zoom-canvas",
                pdf: x,
                page: C.page,
                region: C.fraction,
                cssWidth: R * m,
                label: `${M === "source" ? "原文" : "译文"}第 ${C.page} 页`
              }
            )
          ] }, M)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: g ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Iu({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ _("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Yn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          Ma,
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
const dk = 4e3;
function fk(e, t, n, r, o) {
  let a = null, s = 1 / 0;
  for (const i of e) {
    if (!Ar(i)) continue;
    const c = at(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? it(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < s && (a = i, s = l.width * l.height);
  }
  return a;
}
function hk(e, { target: t, clientX: n, clientY: r, page: o }) {
  const a = t.closest(`[${_e}]`);
  if (!a || o < 1) return null;
  const s = a.getAttribute($e) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Ar(i)) return { region: i, pane: s };
  const c = a.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = fk(e.regions, e.metadata, s, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: s } : null;
}
async function mk(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", a = Ba(t, e.metadata, o);
  if (!a) throw new Error("这一块在书页上的位置认不出来");
  return _a({ source: e.pdfDocuments.source, translated: r }, { page: a.page, pane: o, region: a.fraction });
}
function pk(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: Yc }, a = Ot();
  if (a) {
    const b = a.text.slice(0, dk), g = (f = jr()[0]) == null ? void 0 : f.rects[0], p = g ? Ur(e.regions, e.metadata, a.pane, a.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 }) : null, k = { page: a.page, pane: a.pane, ...p ? { itemId: p.itemId } : {} }, v = (w) => {
      var y, S;
      (S = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null || S.removeAllRanges(), n(w);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => v({ kind: "quote", text: b, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => v({ kind: "teach", text: b, source: k }) }
    ];
  }
  const s = hk(e, t);
  if (!s) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = s, l = { page: ((m = Ba(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => mk(e, i, c), d = Xe(i) === "formula" ? Bc(Xd(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const gk = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, yk = hn(() => import("./ReaderWhiteboardPanel-BfQm0K9o.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Yo = { id: "whiteboard", label: "白板", short: "白板", Icon: Yc, needsJob: !1 };
function bk() {
  const e = Ge(), t = e.activePanel === Yo.id, n = La(t), { resetKey: r, regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = j(() => sk(), [r]), d = j(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = L((E) => {
    u.put(E), l(Yo.id);
  }, [u, l]), [m, b] = A(!1), g = L(() => b(!1), []);
  O(() => {
    t || b(!1);
  }, [t]);
  const p = ({ page: E, pane: R, region: N, canvas: I }) => {
    b(!1), f({ kind: "picture", source: { page: E, pane: R }, picture: () => _a({ ...i, loadTranslated: c.loadPdf }, { page: E, pane: R, region: N, canvas: I }) });
  }, k = j(() => ({
    onCrop: () => b(!0),
    ...t && gk() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [v, w] = A(""), y = L((E) => pk({ regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c }, E, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, a, s, i, c, f, d]), S = j(() => ({ menuItems: y, takesPointer: m }), [y, m]);
  if (gt(S), !n) return null;
  const T = /* @__PURE__ */ h(Kn, { fallback: null, children: /* @__PURE__ */ h(yk, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: w }) });
  return /* @__PURE__ */ _(Ee, { children: [
    e.panelHost ? Xn(T, e.panelHost) : T,
    m ? /* @__PURE__ */ h(su, { then: "放上白板", onDone: p, onCancel: g }) : null,
    v && !t ? /* @__PURE__ */ _("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      v,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const wk = {
  id: "whiteboard",
  title: "白板",
  Component: bk,
  panels: [Yo]
}, Nu = "reader-xref", Jo = "data-xref", Nn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, vk = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Nn})`), kk = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Go(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Sk(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Tk(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Ek(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = Xe(i);
    return c === "figure" || c === "table" || c === "formula";
  }, a = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function Mk(e, t, n) {
  return (e.find((o) => Xe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function xk(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Xe(r), s = Tk(r);
    if (a === "formula") {
      for (const b of s.matchAll(kk)) {
        const g = Go(b[1]);
        g && n({ key: `equation:${g}`, kind: "equation", label: g, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = vk.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = Sk(i[1]), u = Go(i[2]), d = Ek(e, o, l), f = [...d.map((b) => b.itemId), r.itemId], m = new Map(e.map((b, g) => [b.itemId, g]));
    f.sort((b, g) => (m.get(b) ?? 0) - (m.get(g) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: Mk(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const Rk = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Nn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Nn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Nn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Nn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Pk(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Rk) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = Go(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function Ik(e, t) {
  return Pk(e, t).map((n) => ({ start: n.start, end: n.end, className: Nu, attrs: { [Jo]: n.key } }));
}
const Nk = { figure: "图", table: "表", equation: "式" };
function zi(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Nk[e.kind]} ${e.label}`;
}
const Ak = 380, _k = 320, Jt = 8;
function Lk(e, t, n) {
  const r = Math.max(Jt, Math.min(e.left, n.width - t.width - Jt)), o = e.bottom + Jt, a = o + t.height <= n.height - Jt ? o : Math.max(Jt, e.top - Jt - t.height);
  return { left: r, top: a };
}
function Ck({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((m) => t.find((b) => b.itemId === m)).filter((m) => !!m);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of s) {
    const b = m === "translated" && !r.translated ? o : null, g = b ? r.source : r[m], p = g ? ik(a, n, m) : null;
    if (g && p) {
      i = { pdf: g, where: p, layout: b };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Ak, _k / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Lk(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ _("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ _("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: zi(e.target) }),
      /* @__PURE__ */ _("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Iu, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Yn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: zi(e.target) })
  ] });
}
const $k = 250;
function Ok(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Dk(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function Bk({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = A(null), [s, i] = A({ back: [], forward: [] }), c = P(s);
  c.current = s;
  const l = P(null), u = P({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: m, primaryPane: b } = u.current;
    return on(m, b);
  }, []);
  O(() => {
    if (!e) return;
    const m = (w) => {
      var y, S;
      return (S = (y = w.target) == null ? void 0 : y.closest) == null ? void 0 : S.call(y, `.${Nu}`);
    }, b = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, g = (w) => {
      var E;
      const y = m(w);
      if (!y) return;
      const S = u.current.index.get(y.getAttribute(Jo) || "");
      if (!S) return;
      const T = ((E = y.closest("[data-reader-pane]")) == null ? void 0 : E.getAttribute("data-reader-pane")) || u.current.primaryPane;
      b(), l.current = window.setTimeout(() => {
        const R = y.getBoundingClientRect();
        a({ target: S, pane: T, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, $k);
    }, p = (w) => {
      const y = m(w);
      !y || y.contains(w.relatedTarget) || (b(), a(null));
    }, k = (w) => {
      var R, N;
      const y = m(w);
      if (!y || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(y.getAttribute(Jo) || "");
      if (!S) return;
      w.preventDefault(), w.stopPropagation(), b(), a(null);
      const T = ((N = y.closest("[data-reader-pane]")) == null ? void 0 : N.getAttribute("data-reader-pane")) || u.current.primaryPane, E = d();
      E && i((I) => Ok(I, E)), u.current.follow(S, T);
    }, v = () => {
      b(), a(null);
    };
    return e.addEventListener("pointerover", g), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      b(), e.removeEventListener("pointerover", g), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = L((m) => {
    const b = d();
    if (!b) return !1;
    const g = Dk(c.current, b, m);
    if (!g) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return zt(p, g.to, "auto", k) ? (i(g.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const Fk = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function zk() {
  const e = Ge(), t = j(() => xk(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((s, i) => n(s.itemId, i, "引用"), [n]), o = Bk({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Ik(s, t) : void 0,
    shortcuts: Fk
  }), [t]);
  return gt(a), /* @__PURE__ */ _(Ee, { children: [
    o.preview ? /* @__PURE__ */ h(Ck, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ _(Y, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Fc, { ...Ae, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Hk = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: zk }, Hi = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Au = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Uk = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function jk(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function fo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function lt(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? jk(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function dt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ui(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function qk(e) {
  return e.role === "reviewer" ? `审校${fo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${fo(e.range)}` : `翻译${fo(e.range)}`;
}
function Wk(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Au[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = lt(l, r, u.map((d) => d.id), (d) => dt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = lt(c, r, [l], (d) => dt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return lt({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: qk(l) }, r, o, (m) => dt(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return lt(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return lt(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => dt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = lt(a, r, t.ok_ids, (f) => dt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = lt(u, r, d, (f) => dt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = lt(a, r, o, (u) => dt(u, n, `${Uk[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = lt(a, r, o.slice(0, 1), (l) => dt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ui(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = lt(a, r, o.slice(0, 1), (l) => dt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ui(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = lt(a, r, o.slice(0, 1), (l) => dt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function Kk(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Vk(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Xk = Au, Yk = 1800;
function Jk() {
  let e = Hi, t = [];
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
      s && t.push(a), e = Wk(e, a), o();
    },
    finish() {
      e = Kk(e), o();
    },
    reset(a = !0) {
      e = Hi, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Gk(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), Yk) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function _u(e, t) {
  return Kt(e.subscribe, () => e.get().pages[t]);
}
function Zk(e) {
  return Kt(e.subscribe, e.get);
}
function Qk({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => Jk(), [r]), a = Kt(o.subscribe, () => o.get().started), [s, i] = A(!0), [c, l] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = P(null), [m, b] = A("");
  O(() => {
    n && b(r);
  }, [n, r]);
  const g = m === r;
  O(() => {
    if (!e || !t || !g) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (v) => o.push(v) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, g, o]), O(() => {
    if (!a || !t) return;
    const k = tl();
    if (!k) return;
    const v = new AbortController();
    return k.fetchLayout(t, { signal: v.signal }).then(
      (w) => l(new Map(w.pages.map((y) => [y.page_idx, y]))),
      () => {
      }
    ), () => v.abort();
  }, [a, t]), O(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = L((k) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = Gk(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const eS = 58;
function tS(e) {
  const [t, n] = A(null);
  return Pe(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + eS, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function nS({ trace: e, shellEl: t, total: n }) {
  const r = Zk(e.store), o = tS(t), [a, s] = A(0);
  if (O(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const b of Object.values(m.items)) (b.status === "done" || b.status === "skipped" || b.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Xn(
    /* @__PURE__ */ _(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ _("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ _("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${a}`),
            /* @__PURE__ */ _("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ _("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ _("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ _(Ee, { children: [
              /* @__PURE__ */ _(Y, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(mf, { ...la, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(Y, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(Y, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(pt, { ...Ae, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const rS = 45, oS = 0.9;
function aS() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function sS(e, t = !0) {
  const n = [...e], r = !t || aS() || typeof requestAnimationFrame != "function", [o, a] = A(r ? n.length : 0), s = P(e), i = P(o);
  return O(() => {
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
      const b = c - i.current, g = Math.max(rS, b / oS);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(g * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const ji = {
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
function iS(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function cS({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = sS(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ _("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ _("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function lS({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ _("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ _("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(Y, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(pt, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ _("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function uS({ store: e, pageIdx: t }) {
  const n = _u(e, t);
  if (!n) return null;
  const { done: r, active: o } = Vk(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${Xk[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ _("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function dS({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ _("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && iS(t) ? /* @__PURE__ */ h(cS, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(Y, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${ji.skipped} · ${t.note}` : ji[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(lS, { item: t, onClose: () => o(null) }) : null
  ] });
}
function fS({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = _u(e, o), [s, i] = A(null), c = P(e.get().fxSeq);
  if (O(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ _("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(dS, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(uS, { store: e, pageIdx: o })
  ] });
}
function hS() {
  const e = Ge(), t = j(() => {
    try {
      return Je().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Qk({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: pf,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(fS, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return gt(l), o && a ? /* @__PURE__ */ h(nS, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const mS = { id: "translation-trace", title: "翻译过程", Component: hS }, Vr = [R0, N0, Tv, _v, Hk, o0, mv, ak, wk, mS, d0];
function Fa(e = Vr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function pS(e, t = Vr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function gS(e) {
  const t = ze(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ee, { children: (e.tabs ?? Fa()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
    const u = n === s, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      mt,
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
function yS(e) {
  const t = ze(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Fa().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ _("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: b }) => /* @__PURE__ */ _(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${l} 需打开任务阅读` : l,
        disabled: d,
        onClick: b,
        children: [
          /* @__PURE__ */ h(u, { ...Ae, "aria-hidden": !0 }),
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
        children: /* @__PURE__ */ h(pt, { ...ve, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function bS(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function wS(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function vS(e) {
  return e / 100 * window.innerHeight;
}
function kS(e) {
  return e / 100 * window.innerWidth;
}
function SS(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function An({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = SS(n);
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
      r = wS(t, o);
      break;
    }
    case "em": {
      r = bS(t, o);
      break;
    }
    case "vh": {
      r = vS(o);
      break;
    }
    case "vw": {
      r = kS(o);
      break;
    }
  }
  return r;
}
function Ye(e) {
  return parseFloat(e.toFixed(3));
}
function dn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Zo(e) {
  const { panels: t } = e, n = dn({ group: e });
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
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Ye(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Ye(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Ye(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      l = Ye(u / n * 100);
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
function Ce(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Qo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? TS : ES
  );
}
function TS(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function ES(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Lu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Cu(e, t) {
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
function MS({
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
    const { x: i, y: c } = Cu(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Ce(o, "No rect found"), o;
}
let fr;
function xS() {
  return fr === void 0 && (typeof matchMedia == "function" ? fr = !!matchMedia("(pointer:coarse)").matches : fr = !1), fr;
}
function $u(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Qo(
    n,
    Array.from(t.children).filter(Lu).map((b) => ({ element: b }))
  ).map(({ element: b }) => b), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let b = -1;
    for (const g of a)
      g.hasAttribute("data-panel") && (b++, g.hasAttribute("data-disabled") || (d++, l === -1 && (l = b), u = b));
  }
  if (d > 1) {
    let b = -1;
    for (const g of a)
      if (g.hasAttribute("data-panel")) {
        b++;
        const p = r.find(
          (k) => k.element === g
        );
        if (p) {
          if (f) {
            const k = f.element.getBoundingClientRect(), v = g.getBoundingClientRect();
            let w;
            if (c) {
              const y = n === "horizontal" ? new DOMRect(
                k.right,
                k.top,
                0,
                k.height
              ) : new DOMRect(
                k.left,
                k.bottom,
                k.width,
                0
              ), S = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (m.length) {
                case 0: {
                  w = [
                    y,
                    S
                  ];
                  break;
                }
                case 1: {
                  const T = m[0], E = MS({
                    orientation: n,
                    rects: [k, v],
                    targetRect: T.element.getBoundingClientRect()
                  });
                  w = [
                    T,
                    E === k ? S : y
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
                  k.right,
                  v.top,
                  v.left - k.right,
                  v.height
                ) : new DOMRect(
                  v.left,
                  k.bottom,
                  v.width,
                  v.top - k.bottom
                )
              ];
            for (const y of w) {
              let S = "width" in y ? y : y.element.getBoundingClientRect();
              const T = xS() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < T) {
                const R = T - S.width;
                S = new DOMRect(
                  S.x - R / 2,
                  S.y,
                  S.width + R,
                  S.height
                );
              }
              if (S.height < T) {
                const R = T - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - R / 2,
                  S.width,
                  S.height + R
                );
              }
              const E = b <= l || b > u;
              !i && !E && s.push({
                group: e,
                groupSize: dn({ group: e }),
                panels: [f, p],
                separator: "width" in y ? void 0 : y,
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
var Nt;
class Ou {
  constructor() {
    Ss(this, Nt, {});
  }
  addListener(t, n) {
    const r = vn(this, Nt)[t];
    return r === void 0 ? vn(this, Nt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = vn(this, Nt)[t];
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
    Ts(this, Nt, {});
  }
  removeListener(t, n) {
    const r = vn(this, Nt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
Nt = new WeakMap();
let an = {
  cursorFlags: 0,
  state: "inactive"
};
const za = new Ou();
function Ut() {
  return an;
}
function RS(e) {
  return za.addListener("change", e);
}
function PS(e) {
  const t = an, n = { ...an };
  n.cursorFlags = e, an = n, za.emit("change", {
    prev: t,
    next: n
  });
}
function sn(e) {
  const t = an;
  an = e, za.emit("change", {
    prev: t,
    next: e
  });
}
const IS = (e) => e, ho = () => {
}, Du = 1, Bu = 2, Fu = 4, zu = 8, qi = 3, Wi = 12;
let hr;
function Ki() {
  return hr === void 0 && (hr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (hr = !0)), hr;
}
function NS({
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
        if (e && Ki()) {
          const a = (e & Du) !== 0, s = (e & Bu) !== 0, i = (e & Fu) !== 0, c = (e & zu) !== 0;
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
    return Ki() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Vi = /* @__PURE__ */ new WeakMap();
function Ha(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Vi.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ut();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = NS({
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
  Vi.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ht = /* @__PURE__ */ new Map();
const Hu = new Ou();
function AS(e) {
  ht = new Map(ht), ht.delete(e);
}
function Xi(e, t) {
  for (const [n] of ht)
    if (n.id === e)
      return n;
}
function _t(e, t) {
  for (const [n, r] of ht)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Vt() {
  return ht;
}
function Ua(e, t) {
  return Hu.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function xt(e, t, n) {
  const r = ht.get(e);
  ht = new Map(ht), ht.set(e, t), Hu.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Uu(e) {
  const t = Ut();
  let n = !1;
  switch (t.state) {
    case "active":
      sn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Ha(e), n = !0, t.hitRegions.forEach((r) => {
        const o = _t(r.group.id, !0);
        xt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Yi(e) {
  e.defaultPrevented || Uu(e.currentTarget);
}
function _S(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Cu(n, a.rect);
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
function LS(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function CS(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Zi(e),
    b: Zi(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ce(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Gi(Ji(n.a)),
    b: Gi(Ji(n.b))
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
const $S = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function OS(e) {
  const t = getComputedStyle(ju(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function DS(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || OS(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || $S.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ji(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ce(n, "Missing node"), DS(n)) return n;
  }
  return null;
}
function Gi(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Zi(e) {
  const t = [];
  for (; e; )
    t.push(e), e = ju(e);
  return t;
}
function ju(e) {
  const { parentNode: t } = e;
  return LS(t) ? t.host : t;
}
function BS(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function FS({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Lu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (CS(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (BS(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ja(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = $u(o), s = _S(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && FS({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function zS(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function qe(e, t, n = 0) {
  return Math.abs(Ye(e) - Ye(t)) <= n;
}
function ft(e, t) {
  return qe(e, t) ? 0 : e > t ? 1 : -1;
}
function nn({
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
  if (ft(r, c) < 0)
    if (a) {
      const l = (o + c) / 2;
      ft(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ye(r), r;
}
function Hn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (qe(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Ce(u != null, "Invalid first pivot index"), Ce(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const g = e < 0 ? d : u, p = n[g];
        Ce(
          p,
          `Panel constraints not found for index ${g}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: v,
          minSize: w = 0
        } = p;
        if (v) {
          const y = i[g];
          if (Ce(
            y != null,
            `Previous layout not found for panel index ${g}`
          ), qe(y, k)) {
            const S = w - y;
            ft(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const g = e < 0 ? u : d, p = n[g];
        Ce(
          p,
          `No panel constraints found for index ${g}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: v,
          minSize: w = 0
        } = p;
        if (v) {
          const y = i[g];
          if (Ce(
            y != null,
            `Previous layout not found for panel index ${g}`
          ), qe(y, w)) {
            const S = y - k;
            ft(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const g = e < 0 ? d : u, p = n[g];
      Ce(
        p,
        `Panel constraints not found for index ${g}`
      );
      const k = i[g], { collapsible: v, collapsedSize: w, minSize: y } = p;
      if (v && ft(k, y) < 0)
        if (e > 0) {
          const S = y - w, T = S / 2, E = k + e;
          ft(E, y) < 0 && (e = ft(e, T) <= 0 ? 0 : S);
        } else {
          const S = y - w, T = 100 - S / 2, E = k - e;
          ft(E, y) < 0 && (e = ft(100 + e, T) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const g = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, k = 0;
    for (; ; ) {
      const w = i[p];
      Ce(
        w != null,
        `Previous layout not found for panel index ${p}`
      );
      const y = nn({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: w,
        size: 100
      }) - w;
      if (k += y, p += g, p < 0 || p >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(k));
    e = e < 0 ? 0 - v : v;
  }
  {
    let g = e < 0 ? u : d;
    for (; g >= 0 && g < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), k = i[g];
      Ce(
        k != null,
        `Previous layout not found for panel index ${g}`
      );
      const v = k - p, w = nn({
        overrideDisabledPanels: s,
        panelConstraints: n[g],
        prevSize: k,
        size: v
      });
      if (!qe(k, w) && (f += k - w, l[g] = w, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? g-- : g++;
    }
  }
  if (zS(c, l))
    return o;
  {
    const g = e < 0 ? d : u, p = i[g];
    Ce(
      p != null,
      `Previous layout not found for panel index ${g}`
    );
    const k = p + f, v = nn({
      overrideDisabledPanels: s,
      panelConstraints: n[g],
      prevSize: p,
      size: k
    });
    if (l[g] = v, !qe(v, k)) {
      let w = k - v, y = e < 0 ? d : u;
      for (; y >= 0 && y < n.length; ) {
        const S = l[y];
        Ce(
          S != null,
          `Previous layout not found for panel index ${y}`
        );
        const T = S + w, E = nn({
          overrideDisabledPanels: s,
          panelConstraints: n[y],
          prevSize: S,
          size: T
        });
        if (qe(S, E) || (w -= E - S, l[y] = E), qe(w, 0))
          break;
        e > 0 ? y-- : y++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (g, p) => p + g,
    0
  );
  if (!qe(m, 100, 0.1))
    return o;
  const b = Object.keys(o);
  return l.reduce((g, p, k) => (g[b[k]] = p, g), {});
}
function jt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ft(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function qt({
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
  if (!qe(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Ce(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Ce(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Ce(l != null, `No layout data found for index ${i}`);
    const u = nn({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (a += l - u, r[i] = u);
  }
  if (!qe(a, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Ce(c != null, `No layout data found for index ${i}`);
      const l = c + a, u = nn({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (a -= u - c, r[i] = u, qe(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, c, l) => (i[s[l]] = c, i), {});
}
function qu({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Vt();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: m,
        separatorToPanels: b
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: m,
          layout: f,
          separatorToPanels: b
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
    const f = a(), m = l.findIndex((p) => p.id === t), b = m === 0, g = m === l.length - 1;
    if (g && c < f && (b || l.slice(0, m).every((p, k) => {
      const v = d[k];
      return (v == null ? void 0 : v.collapsible) && qe(v.collapsedSize, u[v.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((k, v) => k + u[v.id], 0);
      return {
        ...u,
        [t]: Ye(100 - p)
      };
    }
    return Hn({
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
      layout: b,
      separatorToPanels: g
    } = n(), p = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: b,
      derivedPanelConstraints: d
    }), k = qt({
      layout: p,
      panelConstraints: d
    });
    jt(b, k) || xt(f, {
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
      return c && qe(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = dn({ group: l }), f = An({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ye(f / d * 100);
      i(m);
    }
  };
}
function Qi(e) {
  if (e.defaultPrevented)
    return;
  const t = Vt();
  ja(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = qu({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function vr(e) {
  const t = Vt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Wu({
  groupId: e
}) {
  const t = () => {
    const n = Vt();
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
      } = t(), l = qt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (jt(i, l) || xt(a, {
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
  const n = vr(e), r = _t(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Ce(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Ce(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Wu({ groupId: n.id }).getLayout(), c = Hn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), l = qt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  jt(i, l) || xt(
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
function ec(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = vr(t);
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
        const r = vr(t), o = _t(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Ce(c, "Matching separator not found");
        const l = i.get(c);
        Ce(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Ce(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Ct(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = vr(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        Ce(o !== null, "Index not found");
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
function tc(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Vt(), n = ja(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), sn({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Ku({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: b } = u.mutableState;
    let g = 0;
    a ? f === "horizontal" ? g = (t.clientX - a.x) / d * 100 : g = (t.clientY - a.y) / d * 100 : f === "horizontal" ? g = t.clientX < 0 ? -100 : 100 : g = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), k = o.get(u);
    if (!p || !k)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: w,
      groupSize: y,
      layout: S,
      separatorToPanels: T
    } = k;
    if (w && S && T) {
      const E = Hn({
        delta: g,
        initialLayout: p,
        panelConstraints: w,
        pivotIndices: l.panels.map((R) => m.indexOf(R)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (jt(E, S)) {
        if (g !== 0 && !b)
          switch (f) {
            case "horizontal": {
              i |= g < 0 ? Du : Bu;
              break;
            }
            case "vertical": {
              i |= g < 0 ? Fu : zu;
              break;
            }
          }
      } else
        xt(l.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: w,
          groupSize: y,
          layout: E,
          separatorToPanels: T
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & qi : c |= i & qi, t.movementY === 0 ? c |= s & Wi : c |= i & Wi, PS(c), Ha(e);
}
function nc(e) {
  const t = Vt(), n = Ut();
  switch (n.state) {
    case "active":
      Ku({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function rc(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Ut(), n = Vt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        sn({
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
      Ku({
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
      const a = ja(e, n);
      a.length === 0 ? t.state !== "inactive" && sn({
        cursorFlags: 0,
        state: "inactive"
      }) : sn({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Ha(e.currentTarget);
      break;
    }
  }
}
function oc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ut().state) {
      case "hover":
        sn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function ac(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Uu(e.currentTarget) && e.preventDefault();
}
function sc(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Ye(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Ye((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function HS(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = dn({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Ye(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function US(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function jS({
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
        const m = f / 100 * n, b = Ye(
          m / t * 100
        );
        i.set(d.id, b), o += b;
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
      u[d] = Ye(
        f / a * l
      );
    }
  else {
    const d = Ye(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function qS(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Gt = /* @__PURE__ */ new Map();
function WS(e) {
  let t = !0;
  Ce(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((b) => {
    for (const g of b) {
      const { borderBoxSize: p, target: k } = g;
      if (k === e.element) {
        if (t) {
          const v = dn({ group: e });
          if (v === 0)
            return;
          const w = _t(e.id);
          if (!w)
            return;
          const y = Zo(e), S = w.defaultLayoutDeferred ? sc(y) : w.layout, T = jS({
            group: e,
            nextGroupSize: v,
            prevGroupSize: w.groupSize,
            prevLayout: S
          }), E = qt({
            layout: T,
            panelConstraints: y
          });
          if (!w.defaultLayoutDeferred && jt(w.layout, E) && US(
            w.derivedPanelConstraints,
            y
          ) && w.groupSize === v)
            return;
          xt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: y,
            groupSize: v,
            layout: E,
            separatorToPanels: w.separatorToPanels
          });
        }
      } else
        HS(e, k, p);
    }
  });
  a.observe(e.element), e.panels.forEach((b) => {
    Ce(
      !r.has(b.id),
      `Panel ids must be unique; id "${b.id}" was used more than once`
    ), r.add(b.id), b.onResize && a.observe(b.element);
  });
  const s = dn({ group: e }), i = Zo(e), c = e.panels.map(({ id: b }) => b).join(",");
  let l = e.mutableState.defaultLayout;
  l && (qS(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? sc(i), d = qt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Gt.set(
    f,
    (Gt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return $u(e).forEach((b) => {
    b.separator && m.set(b.separator, b.panels);
  }), xt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((b) => {
    Ce(
      !o.has(b.id),
      `Separator ids must be unique; id "${b.id}" was used more than once`
    ), o.add(b.id), b.element.addEventListener("keydown", ec);
  }), Gt.get(f) === 1 && (f.addEventListener("contextmenu", Yi, !0), f.addEventListener("dblclick", Qi, !0), f.addEventListener("pointerdown", tc, !0), f.addEventListener("pointerleave", nc), f.addEventListener("pointermove", rc), f.addEventListener("pointerout", oc), f.addEventListener("pointerup", ac, !0)), function() {
    t = !1, Gt.set(
      f,
      Math.max(0, (Gt.get(f) ?? 0) - 1)
    ), AS(e), e.separators.forEach((b) => {
      b.element.removeEventListener("keydown", ec);
    }), Gt.get(f) || (f.removeEventListener(
      "contextmenu",
      Yi,
      !0
    ), f.removeEventListener(
      "dblclick",
      Qi,
      !0
    ), f.removeEventListener(
      "pointerdown",
      tc,
      !0
    ), f.removeEventListener("pointerleave", nc), f.removeEventListener("pointermove", rc), f.removeEventListener("pointerout", oc), f.removeEventListener("pointerup", ac, !0)), a.disconnect();
  };
}
function KS() {
  const [e, t] = A({}), n = L(() => t({}), []);
  return [e, n];
}
function qa(e) {
  const t = sa();
  return `${e ?? t}`;
}
const Xt = typeof window < "u" ? Pe : O;
function $n(e) {
  const t = P(e);
  return Xt(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Wa(...e) {
  return $n((t) => {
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
function Ka(e) {
  const t = P({ ...e });
  return Xt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Vu = Wt(null);
function VS(e, t) {
  const n = P({
    getLayout: () => ({}),
    setLayout: IS
  });
  aa(t, () => n.current, []), Xt(() => {
    Object.assign(
      n.current,
      Wu({ groupId: e })
    );
  });
}
function Xu({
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
  const b = P({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), g = $n((M) => {
    jt(b.current.onLayoutChange, M) || (b.current.onLayoutChange = M, c == null || c(M));
  }), p = $n(
    (M, x) => {
      jt(b.current.onLayoutChanged, M) || (b.current.onLayoutChanged = M, l == null || l(M, { isUserInteraction: x }));
    }
  ), k = qa(i), v = P(null), [w, y] = KS(), S = P({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), T = Wa(v, a);
  VS(k, s);
  const E = $n(
    (M, x) => {
      const C = Ut(), D = Xi(M), B = _t(M);
      if (B) {
        let U = !1;
        switch (C.state) {
          case "active": {
            U = C.hitRegions.some(
              (H) => H.group === D
            );
            break;
          }
        }
        return {
          flexGrow: B.layout[x] ?? 1,
          pointerEvents: U ? "none" : void 0
        };
      }
      if (n != null && n[x])
        return {
          flexGrow: n == null ? void 0 : n[x]
        };
    }
  ), R = Ka({
    defaultLayout: n,
    disableCursor: r
  }), N = j(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: E,
      id: k,
      orientation: u,
      registerPanel: (M) => {
        const x = S.current;
        return x.panels = Qo(u, [
          ...x.panels,
          M
        ]), y(), () => {
          x.panels = x.panels.filter(
            (C) => C !== M
          ), y();
        };
      },
      registerSeparator: (M) => {
        const x = S.current;
        return x.separators = Qo(u, [
          ...x.separators,
          M
        ]), y(), () => {
          x.separators = x.separators.filter(
            (C) => C !== M
          ), y();
        };
      },
      updatePanelProps: (M, { disabled: x }) => {
        const C = S.current.panels.find(
          (U) => U.id === M
        );
        C && (C.panelConstraints.disabled = x);
        const D = Xi(k), B = _t(k);
        D && B && xt(D, {
          ...B,
          derivedPanelConstraints: Zo(D)
        });
      },
      updateSeparatorProps: (M, {
        disabled: x,
        disableDoubleClick: C
      }) => {
        const D = S.current.separators.find(
          (B) => B.id === M
        );
        D && (D.disabled = x, D.disableDoubleClick = C);
      }
    }),
    [E, k, y, u, R]
  ), I = P(null);
  return Xt(() => {
    const M = v.current;
    if (M === null)
      return;
    const x = S.current;
    let C;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === x.panels.length) {
      C = {};
      for (const te of x.panels) {
        const se = R.defaultLayout[te.id];
        se !== void 0 && (C[te.id] = se);
      }
    }
    const D = {
      disabled: !!o,
      element: M,
      id: k,
      mutableState: {
        defaultLayout: C,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: x.panels,
      resizeTargetMinimumSize: x.resizeTargetMinimumSize,
      separators: x.separators
    };
    I.current = D;
    const B = WS(D), { defaultLayoutDeferred: U, derivedPanelConstraints: H, layout: W } = _t(D.id, !0);
    !U && H.length > 0 && (g(W), p(W, !1));
    const V = Ua(k, (te) => {
      const { defaultLayoutDeferred: se, derivedPanelConstraints: Z, layout: me } = te.next;
      if (se || Z.length === 0)
        return;
      const le = D.panels.map(({ id: oe }) => oe).join(",");
      D.mutableState.layouts[le] = me, Z.forEach((oe) => {
        if (oe.collapsible) {
          const { layout: ye } = te.prev ?? {};
          if (ye) {
            const ke = qe(
              oe.collapsedSize,
              me[oe.panelId]
            ), ge = qe(
              oe.collapsedSize,
              ye[oe.panelId]
            );
            ke && !ge && (D.mutableState.expandedPanelSizes[oe.panelId] = ye[oe.panelId]);
          }
        }
      });
      const ie = Ut().state !== "active";
      g(me), ie && p(me, te.isUserInteraction);
    });
    return () => {
      I.current = null, B(), V();
    };
  }, [
    o,
    k,
    p,
    g,
    u,
    w,
    R
  ]), O(() => {
    const M = I.current;
    M && (M.mutableState.defaultLayout = n, M.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Vu.Provider, { value: N, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": k,
      id: k,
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
Xu.displayName = "Group";
function Va() {
  const e = Mt(Vu);
  return Ce(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function XS(e, t) {
  const { id: n } = Va(), r = P({
    collapse: ho,
    expand: ho,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: ho
  });
  aa(t, () => r.current, []), Xt(() => {
    Object.assign(
      r.current,
      qu({ groupId: n, panelId: e })
    );
  });
}
function ea({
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
  ...b
}) {
  const g = !!c, p = qa(c), k = Ka({
    disabled: a
  }), v = P(null), w = Wa(v, s), {
    getPanelStyles: y,
    id: S,
    orientation: T,
    registerPanel: E,
    updatePanelProps: R
  } = Va(), N = d !== null, I = $n(
    (D, B, U) => {
      d == null || d(D, c, U);
    }
  );
  Xt(() => {
    const D = v.current;
    if (D !== null) {
      const B = {
        element: D,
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
      return E(B);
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
    E,
    k
  ]), O(() => {
    R(p, { disabled: a });
  }, [a, p, R]), XS(p, f);
  const M = () => {
    const D = y(S, p);
    if (D)
      return JSON.stringify(D);
  }, x = Kt(
    (D) => Ua(S, D),
    M,
    M
  );
  let C;
  return x ? C = JSON.parse(x) : o !== void 0 ? C = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : C = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...b,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: w,
      style: {
        ...YS,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...C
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
ea.displayName = "Panel";
const YS = {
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
function JS({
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
    a = qt({
      layout: Hn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = qt({
      layout: Hn({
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
function Yu({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = qa(a), l = Ka({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, m] = A("inactive"), [b, g] = A(!1), p = P(null), k = Wa(p, o), {
    disableCursor: v,
    id: w,
    orientation: y,
    registerSeparator: S,
    updateSeparatorProps: T
  } = Va(), E = y === "horizontal" ? "vertical" : "horizontal";
  Xt(() => {
    const I = p.current;
    if (I !== null) {
      const M = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: I,
        id: c
      }, x = S(M), C = RS(
        (B) => {
          m(
            B.next.state !== "inactive" && B.next.hitRegions.some(
              (U) => U.separator === M
            ) ? B.next.state : "inactive"
          );
        }
      ), D = Ua(
        w,
        (B) => {
          const { derivedPanelConstraints: U, layout: H, separatorToPanels: W } = B.next, V = W.get(M);
          if (V) {
            const te = V[0], se = V.indexOf(te);
            d(
              JS({
                layout: H,
                panelConstraints: U,
                panelId: te.id,
                panelIndex: se
              })
            );
          }
        }
      );
      return () => {
        C(), D(), x();
      };
    }
  }, [w, c, S, l]), O(() => {
    T(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, T]);
  let R;
  n && !v && (R = "not-allowed");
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
        b ? N = "focus" : N = f;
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
      onBlur: () => g(!1),
      onFocus: () => g(!0),
      ref: k,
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
Yu.displayName = "Separator";
const Xa = 30, Ya = 65, Un = 50, GS = 100 - Ya, ZS = 100 - Xa;
function QS(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ya, Math.max(Xa, t)) : Un;
}
function Ja(e) {
  return 100 - e;
}
function Zt(e) {
  return `${e}%`;
}
const Ga = "reader-document", jn = "reader-assistant", Ju = "retainpdf.reader.ai-split-layout.v1", eT = {
  [Ga]: Ja(Un),
  [jn]: Un
};
function Za(e) {
  const t = QS(e == null ? void 0 : e[jn]);
  return {
    [Ga]: Ja(t),
    [jn]: t
  };
}
function tT() {
  try {
    const e = JSON.parse(localStorage.getItem(Ju) || "null");
    return Za(e);
  } catch {
    return eT;
  }
}
function nT(e) {
  try {
    localStorage.setItem(Ju, JSON.stringify(Za(e)));
  } catch {
  }
}
function mo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Za(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[jn]}vw`
  );
}
function rT() {
  const e = P(null), [t] = A(tT);
  Pe(() => {
    const o = e.current;
    return mo(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    mo(e.current, o);
  }, []), r = L((o, a) => {
    mo(e.current, o), a.isUserInteraction && nT(o);
  }, []);
  return /* @__PURE__ */ _(
    Xu,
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
          ea,
          {
            id: Ga,
            defaultSize: Zt(Ja(Un)),
            minSize: Zt(GS),
            maxSize: Zt(ZS)
          }
        ),
        /* @__PURE__ */ h(
          Yu,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          ea,
          {
            id: jn,
            defaultSize: Zt(Un),
            minSize: Zt(Xa),
            maxSize: Zt(Ya)
          }
        )
      ]
    }
  );
}
function oT({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = A(!1);
  if (O(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ _("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ _("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ h(Y, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function aT({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(oT, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ _(Ee, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ _("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ _("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ h(Y, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function sT(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function iT(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function Qa() {
  const [e, t] = A(!1), n = sa(), r = P(null), o = yn(), a = j(() => [...Ep, ...hb(o)], [o]);
  return O(() => {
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
  }, [e]), O(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || sT(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ _("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(ua, { ...ve, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ _(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ _("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ _("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ _("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: iT(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const cT = ["source", "sideBySide", "translated"], lT = { source: "", translated: "", sideBySide: "" };
function uT(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = kr(e.sourceUrl), n = kr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return qf({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function dT(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? uT(e) : lT,
    [e]
  ), o = j(
    () => cT.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = L(async (s) => {
    if (!e) return;
    const i = kr(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? jf(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Wf(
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
        Kf(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const fT = {
  source: Hc,
  sideBySide: Uc,
  translated: jc
}, hT = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function es(e) {
  const t = ze(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = dT(n), i = P(null);
  return O(() => {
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
  }, []), /* @__PURE__ */ _("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ _("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(gf, { ...ve, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = zd[c], u = kr(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : Hd(c, r), b = fT[c];
      return /* @__PURE__ */ _(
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
            /* @__PURE__ */ h(b, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ _("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ _("span", { className: "reader-download-action-label", children: [
                hT[c],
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
const mT = "retainpdf:reader:bookmarks:v1:", pT = 200;
function ts() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Gu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${mT}${t}` : "";
}
function gT(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function On(e, t = ts()) {
  const n = Gu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = gT(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const ta = /* @__PURE__ */ new Set();
function yT(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return ta.add(n), () => {
    ta.delete(n);
  };
}
function na(e, t, n) {
  const r = Gu(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, pT);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...ta]) a(e);
  return o;
}
function bT(e, t, n = "", { storage: r = ts(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = On(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? na(e, a.filter((i) => i.page !== s), r) : na(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function wT(e, t, n = ts()) {
  return na(e, On(e, n).filter((r) => r.page !== t), n);
}
function Zu(e, t) {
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
  const [n, r] = A(() => On(e));
  O(() => (r(On(e)), yT(e, () => r(On(e)))), [e]);
  const o = L((s) => {
    r(bT(e, s, Zu(t, s)));
  }, [e, t]), a = L((s) => r(wT(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function vT({ filled: e }) {
  return e ? /* @__PURE__ */ h(yf, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(bf, { ...ve, "aria-hidden": !0 });
}
function ns({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o, close: a }) {
  const { bookmarks: s, toggle: i } = Gn(e, o);
  if (!e || r <= 0) return null;
  const c = Math.min(Math.max(t, 1), r), l = s.find((f) => f.page >= c && f.page <= Math.max(c, n)), u = !!l, d = (l == null ? void 0 : l.page) ?? c;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    mt,
    {
      name: a ? u ? "取消书签" : "加书签" : void 0,
      className: `reader-react-hud-btn reader-bookmark-mark${u ? " is-marked" : ""}`,
      "aria-pressed": u,
      "aria-label": u ? `取消第 ${d} 页的书签` : `给第 ${d} 页加书签`,
      title: u ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => {
        i(d), a == null || a();
      },
      children: /* @__PURE__ */ h(vT, { filled: u })
    }
  ) });
}
const ic = ["ask"];
function kT(e) {
  const t = (n) => {
    const r = ic.indexOf(n.id);
    return r < 0 ? ic.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const qn = Wt(null), ST = ["ink"];
function Et({
  place: e,
  active: t = null,
  extensions: n = Vr,
  without: r,
  only: o,
  off: a,
  corner: s = !1
}) {
  const i = e === "side" ? kT(n) : n, [c, l] = A(null), u = yn(), d = Mt(qn), f = e === "compare" || d == null ? void 0 : d.part, m = (w) => e !== "bottom" || !f || ST.includes(w) === (f === "bar"), b = (w) => {
    var y;
    return (((y = u.find((S) => S.id === w)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((S) => (S.place ?? "side") === e && (s || !S.corner) && !(r != null && r.includes(S.key)) && (!o || o.includes(S.key)) && m(S.key));
  }, g = () => l(null), p = (() => {
    if (!c) return null;
    for (const { id: w } of i)
      for (const y of b(w))
        if (`${w}:${y.key}` === c && y.popup) return y.popup(g);
    return null;
  })(), k = P(null);
  O(() => {
    if (!c) return;
    const w = (S) => {
      var T;
      (T = k.current) != null && T.contains(S.target) || g();
    }, y = (S) => {
      S.key === "Escape" && g();
    };
    return document.addEventListener("pointerdown", w, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", w, !0), document.removeEventListener("keydown", y);
    };
  }, [c]);
  const v = i.map((w) => {
    const y = b(w.id), S = e === "side" && !o ? Fa([w]).filter(({ id: T }) => !(r != null && r.includes(T))) : [];
    return !y.length && !S.length ? null : /* @__PURE__ */ _(Nr, { children: [
      y.map((T) => {
        var N;
        const E = `${w.id}:${T.key}`, R = T.Icon;
        return /* @__PURE__ */ h("span", { className: "reader-bar-tool-group", children: /* @__PURE__ */ h(
          mt,
          {
            name: f === "more" ? T.label : void 0,
            note: (N = a == null ? void 0 : a[T.key]) == null ? void 0 : N.split("：").pop(),
            className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
            "aria-label": T.label,
            title: (a == null ? void 0 : a[T.key]) ?? (T.title || T.label),
            disabled: !!(a != null && a[T.key]),
            "aria-pressed": !!T.pressed || c === E,
            "aria-expanded": T.popup ? c === E : void 0,
            "data-bar-tool": T.key,
            onClick: () => {
              var I, M;
              if (T.popup) {
                l((x) => x === E ? null : E);
                return;
              }
              (I = T.onClick) == null || I.call(T), g(), (M = d == null ? void 0 : d.close) == null || M.call(d);
            },
            children: e === "compare" ? /* @__PURE__ */ h(Jc, { ...Mo, "aria-hidden": !0 }) : T.mark ?? /* @__PURE__ */ h(R, { ...ve, "aria-hidden": !0 })
          }
        ) }, E);
      }),
      S.length ? /* @__PURE__ */ h(gS, { active: t, tabs: S, close: f === "more" ? (d == null ? void 0 : d.close) ?? (() => {
      }) : void 0 }) : null
    ] }, w.id);
  }).filter(Boolean);
  return v.length ? /* @__PURE__ */ _("div", { className: `reader-bar-tools is-${e}`, ref: k, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    v,
    p ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: p }) : null
  ] }) : null;
}
function TT(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Pr({ close: e, ...t }) {
  var s, i;
  const n = ze(), r = (s = t.book) != null && s.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, a = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ _("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      mt,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : TT(t.spread),
        disabled: !t.spread.available,
        onClick: a(t.spread.onToggle),
        children: /* @__PURE__ */ h(wf, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      mt,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: a(t.book.onToggle),
        children: /* @__PURE__ */ h(vf, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      mt,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: a(n.toggleDocDark),
        children: n.docDark ? /* @__PURE__ */ h(kf, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(Sf, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function rs({ mode: e = "compare", ...t }) {
  var d;
  const n = ze(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Bt, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), a = (d = t.book) != null && d.on ? t.book : null, s = a ? Math.round(a.zoom * 100) : Zh(r), i = a ? !a.shut && a.zoom > 0.86 : r > ml + 1e-3, c = a ? !a.shut && a.zoom < 3.99 : r < xr - 1e-3, l = tn(e, rn()), u = a ? "恢复整本刚好放下" : l >= xr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ _("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      Y,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => a ? a.onZoom(-1) : o(Fn(r, -1)),
        children: /* @__PURE__ */ h(Vc, { ...ve, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ _(
      Y,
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
      Y,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => a ? a.onZoom(1) : o(Fn(r, 1)),
        children: /* @__PURE__ */ h(Xc, { ...ve, "aria-hidden": !0 })
      }
    )
  ] });
}
function Qu({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r, onPress: o, title: a = "点击输入页码跳转", ...s }) {
  const [i, c] = A(!1), [l, u] = A(`${e}`);
  O(() => {
    i || u(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, i]);
  const d = () => {
    if (c(!1), !r || n <= 0)
      return;
    const f = Number(`${l}`.trim());
    r(Ml(f, n));
  };
  return i ? /* @__PURE__ */ _(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (f) => {
        f.preventDefault(), d();
      },
      children: [
        /* @__PURE__ */ h(
          _r,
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
        /* @__PURE__ */ _("span", { className: "reader-react-hud-page-suffix", children: [
          "/ ",
          n || "—"
        ] })
      ]
    }
  ) : /* @__PURE__ */ h(
    Y,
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
const ET = 14;
function MT(e, t, n) {
  return t + 2 * (Math.max(e, n) + ET);
}
function xT(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function RT(e, t) {
  const [n, r] = A(0), o = P([]);
  Pe(() => {
    o.current = [], r(0);
  }, [t]);
  const a = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = MT(c("start"), c("center"), c("end")), r(xT(n, o.current, i.clientWidth));
  }, s = P(a);
  return s.current = a, Pe(() => {
    s.current();
  }), Pe(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => s.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
function PT(e) {
  var m;
  const t = ze(), n = gn(), { mode: r = "compare", modeControls: o } = e, a = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, s = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = P(null), u = P(null), d = RT(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(rs, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ _("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ _("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        ns,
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
    /* @__PURE__ */ _("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ _("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: a <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(ca, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(Qu, { currentPage: a, pageTo: c == null ? void 0 : c.pageTo, numPages: s, onGoToPage: i }),
        c ? /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= s, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(Kc, { ...ve, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(Pr, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ _("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(qn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(Wl, { children: (b) => /* @__PURE__ */ _(Ee, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(Pr, { spread: e.spread, book: e.book, close: b }),
        /* @__PURE__ */ h(qn.Provider, { value: { part: "more", close: b }, children: e.toolsSlot }),
        /* @__PURE__ */ h(mt, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var g, p;
          b(), (p = (g = u.current) == null ? void 0 : g.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(ua, { ...ve, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(Qa, {}) })
    ] })
  ] });
}
const po = "零一二三四五六七八九";
function IT(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? po.indexOf(n) : 1) * 10 + (o ? po.indexOf(o) : 0)) : n && !o ? String(po.indexOf(n)) : "";
}
const NT = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function ed(e) {
  const t = e.trim();
  for (const n of NT) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], a = /^[一二三四五六七八九十]/u.test(o) ? IT(o) : o.toUpperCase();
    if (a) return { number: a, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function td(e) {
  const t = e.map(ed), n = t.some(({ number: r }) => r);
  return t.map(({ number: r, name: o }, a) => {
    var s;
    return {
      mark: r || (n ? ((s = [...o][0]) == null ? void 0 : s.toUpperCase()) ?? "" : String(a + 1)),
      name: o || e[a].trim()
    };
  });
}
function nd(e, t = []) {
  for (const n of e)
    t.push(n), nd(n.children, t);
  return t;
}
const cc = 15;
function AT(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const lc = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function uc(e, t) {
  const n = lc(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((a) => {
    if (Math.abs(a.page - r) > 1) return !1;
    const s = lc(a.original ?? a.text);
    return s === n || Math.min(s.length, n.length) >= 16 && (s.startsWith(n) || n.startsWith(s));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function _T(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((s) => s.level > 1))) return { entries: e, depth: (s) => e[s].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((s) => !!ed(s.text).number), o = r.indexOf(!0), a = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (s) => /^\d+[.．]\d/u.test(n[s].text) || !r[s] && s > o && s < a && o >= 0 ? 2 : 1
  };
}
function LT(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((s) => ({
      id: s.id,
      title: uc(s, t),
      page: s.page,
      depth: 1,
      children: nd(s.children).map((i) => ({ id: i.id, title: uc(i, t), page: i.page, depth: i.level - s.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = _T(t);
  return r.forEach((a, s) => {
    const i = { id: a.itemId, title: a.text, page: a.page, itemId: a.itemId }, c = n[n.length - 1];
    o(s) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function os(e, t) {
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
function CT(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
function $T(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})+)[.．]?\s*(?=\S)/u.exec(e.trim());
  return t ? { mark: t[1], name: e.trim().slice(t[0].length) } : { mark: "", name: e.trim() };
}
function OT({ title: e, chapters: t, page: n, onJump: r }) {
  const o = j(() => os(t, n), [t, n]), a = j(() => td(t.map((c) => c.title)), [t]), s = P(null);
  if (O(() => {
    const c = s.current, l = c == null ? void 0 : c.querySelector('[aria-current="location"]');
    if (!c || !l) return;
    const u = l.offsetTop;
    (u < c.scrollTop || u + l.offsetHeight > c.scrollTop + c.clientHeight) && (c.scrollTop = u - c.clientHeight / 3);
  }, [o.nodeId, t]), !e && !t.length) return null;
  const i = (c, l, u, d) => /* @__PURE__ */ _(
    Y,
    {
      className: d,
      "data-reader-peek": "",
      "data-depth": Math.min(c.depth, 3),
      "aria-current": c.id === o.nodeId ? "location" : void 0,
      disabled: !c.itemId && c.page === null,
      onClick: () => r(c),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-contents-mark", children: l }),
        /* @__PURE__ */ h("span", { className: "reader-contents-name", children: u }),
        /* @__PURE__ */ h("span", { className: "reader-contents-page", children: c.page })
      ]
    },
    c.id
  );
  return /* @__PURE__ */ _("nav", { className: "reader-contents", "aria-label": "目录", ref: s, children: [
    e ? /* @__PURE__ */ h("h2", { className: "reader-contents-title", children: e }) : null,
    t.map((c, l) => /* @__PURE__ */ _("div", { className: "reader-contents-chapter", "data-current": c.id === o.chapterId ? "true" : void 0, children: [
      i(c, a[l].mark, a[l].name, "reader-contents-row"),
      c.id === o.chapterId ? c.children.map((u) => {
        const { mark: d, name: f } = $T(u.title);
        return i(u, d, f, "reader-contents-row is-section");
      }) : null
    ] }, c.id))
  ] });
}
const dc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, DT = [];
function rd({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ _("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ _(Y, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(da, { ...ve, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function BT({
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
  const m = ((R = ze()) == null ? void 0 : R.regions) ?? DT, b = j(() => Gp(m, s), [m, s]), [g, p] = A(-1);
  O(() => p(-1), [s]);
  const k = P(null), v = P(null), w = P(n);
  w.current = n, O(() => {
    if (c) return;
    const N = (M) => {
      var C, D;
      const x = M.target;
      !x || (C = v.current) != null && C.contains(x) || (D = x.closest) != null && D.call(x, ".reader-finder-toggles, [data-finder-toggle]") || w.current();
    }, I = (M) => {
      M.key === "Escape" && w.current();
    };
    return document.addEventListener("pointerdown", N, !0), document.addEventListener("keydown", I), () => {
      document.removeEventListener("pointerdown", N, !0), document.removeEventListener("keydown", I);
    };
  }, [c]);
  const y = P(null);
  O(() => {
    var N;
    e === "search" && ((N = k.current) == null || N.focus());
  }, [e, i]), O(() => {
    var N, I, M;
    e === "search" && g >= 0 && ((M = (I = (N = y.current) == null ? void 0 : N.querySelector('[aria-current="true"]')) == null ? void 0 : I.scrollIntoView) == null || M.call(I, { block: "nearest" }));
  }, [e, g]);
  const S = (N) => {
    const I = b[N];
    I && (p(N), r(I.itemId));
  }, T = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], E = T.includes(e) ? e : "search";
  return /* @__PURE__ */ _("aside", { ref: v, className: "reader-finder", "data-finder-tab": E, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${dc[E]}`, children: [
    /* @__PURE__ */ _("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((N) => /* @__PURE__ */ _(Y, { className: "reader-finder-tab", role: "tab", "aria-selected": E === N, onClick: () => t(N), children: [
        dc[N],
        N === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, N)) }),
      /* @__PURE__ */ h(Y, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(pt, { ...ve, "aria-hidden": !0 }) })
    ] }),
    E === "bookmarks" ? l : E === "visited" ? u : E === "issues" ? d : null,
    E !== "search" ? null : /* @__PURE__ */ _(Ee, { children: [
      /* @__PURE__ */ _("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          _r,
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
              Br(N.nativeEvent) || (N.key === "Enter" ? (N.preventDefault(), S(Zp(g, b.length, N.shiftKey))) : N.key === "Escape" && (N.preventDefault(), c ? N.currentTarget.blur() : n())), N.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: b.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${b.length >= 200 ? "200+ 处，只列前 200 处" : `${b.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: y, className: "reader-finder-list", children: b.map((N, I) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ _(Y, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": I === g ? "true" : void 0, onClick: () => S(I), children: [
        /* @__PURE__ */ _("span", { className: "reader-finder-entry-text", children: [
          N.snippet.slice(0, N.at),
          /* @__PURE__ */ h("mark", { children: N.snippet.slice(N.at, N.at + N.length) }),
          N.snippet.slice(N.at + N.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: N.page })
      ] }) }, N.itemId)) })
    ] })
  ] });
}
const FT = 16, zT = 40, HT = 2, UT = 32, fc = 12;
function jT(e, t) {
  const n = td(e.map(({ title: s }) => s)), r = e.findIndex(({ id: s }) => s === t), o = e.length > FT, a = Math.ceil(e.length / zT);
  return e.flatMap((s, i) => {
    const c = !o || Math.abs(i - Math.max(r, 0)) <= HT;
    return c || i % a === 0 ? [{ chapter: s, ...n[i], thin: !c, current: i === r }] : [];
  });
}
function qT(e, t) {
  const n = ze(), [r, o] = A(!0);
  return Pe(() => {
    var c;
    const a = (c = e.current) == null ? void 0 : c.closest(".reader-stage");
    if (!a) return;
    const s = () => {
      const l = [t - 1, t].flatMap((u) => [...a.querySelectorAll(`.${Ve}[data-reader-visible="true"] [${_e}="${u}"]`)]).map((u) => u.getBoundingClientRect()).filter(({ width: u }) => u > 0).map(({ left: u }) => u);
      o(!l.length || Math.min(...l) - a.getBoundingClientRect().left < UT);
    };
    if (s(), typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(s);
    for (const l of [a, ...a.querySelectorAll(`.${Ve}, .${Ve} > *`)]) i.observe(l);
    return () => i.disconnect();
  }, [e, t, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.spread, n == null ? void 0 : n.userZoom]), r;
}
function WT({ chapters: e, current: t, page: n, tucked: r = !1, onJump: o }) {
  const a = P(null), s = P(null), i = sa(), c = qT(a, n) || r, l = j(() => jT(e, t.chapterId), [e, t.chapterId]), [u, d] = A(null), f = l.find(({ chapter: g }) => g.id === u) ?? null;
  Pe(() => {
    var y, S, T;
    const g = s.current, p = (y = a.current) == null ? void 0 : y.querySelector(`[aria-describedby="${i}"]`), k = (T = (S = a.current) == null ? void 0 : S.closest(".reader-stage")) == null ? void 0 : T.getBoundingClientRect();
    if (!g || !p || !k || !a.current) return;
    const v = p.getBoundingClientRect().top, w = k.bottom - fc - g.offsetHeight;
    g.style.top = `${Math.round(Math.max(k.top + fc, Math.min(v, w)) - a.current.getBoundingClientRect().top)}px`;
  }, [u, i, l]);
  const m = (g) => {
    g.currentTarget.contains(g.relatedTarget) || d(null);
  }, b = (g, p) => /* @__PURE__ */ _(
    Y,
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
  return /* @__PURE__ */ _(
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
        /* @__PURE__ */ h("div", { className: "reader-chapter-column", "data-dense": l.some(({ thin: g }) => g) ? "true" : void 0, children: l.map(({ chapter: g, mark: p, name: k, thin: v, current: w }) => /* @__PURE__ */ _(
          Y,
          {
            className: "reader-chapter-tab",
            "data-reader-peek": "",
            "data-thin": v ? "true" : void 0,
            "aria-current": w ? "true" : void 0,
            "aria-label": g.title,
            "aria-describedby": g.id === u ? i : void 0,
            disabled: !g.itemId && g.page === null,
            onPointerEnter: (y) => {
              y.pointerType !== "touch" && d(g.id);
            },
            onFocus: (y) => {
              y.currentTarget.matches(":focus-visible") && d(g.id);
            },
            onClick: () => o(g),
            children: [
              v ? null : /* @__PURE__ */ h("span", { className: "reader-chapter-mark", children: p }),
              w ? /* @__PURE__ */ h("span", { className: "reader-chapter-name", children: k }) : null
            ]
          },
          g.id
        )) }),
        f ? /* @__PURE__ */ h("div", { ref: s, id: i, className: "reader-chapter-slip", children: /* @__PURE__ */ _("div", { className: "reader-chapter-slip-paper", children: [
          b(f.chapter, f.chapter.title),
          f.chapter.children.map((g) => b(g, g.title))
        ] }) }) : null
      ]
    }
  );
}
const KT = [];
function as(e) {
  var n;
  const t = ((n = ze()) == null ? void 0 : n.regions) ?? KT;
  return j(() => LT(e, Xp(t)), [e, t]);
}
function hc({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a, called: s = !1, onCalledChange: i, tucked: c = !1, tabs: l = !0 }) {
  var U;
  const u = ((U = gn()) == null ? void 0 : U.currentPage) ?? 1, d = as(e), f = j(() => os(d, u), [d, u]), m = AT(d), [b, g] = A(""), p = j(() => CT(d, b), [d, b]), [k, v] = A(() => /* @__PURE__ */ new Set()), w = P(null), y = P(!1), S = () => {
    f.chapterId && !k.has(f.chapterId) && v((H) => new Set(H).add(f.chapterId)), y.current = !0;
  };
  O(() => {
    (r || o || s) && S();
  }, [r, o, s]);
  const T = P(null), E = P(i);
  if (E.current = i, O(() => {
    if (!s) return;
    const H = (V) => {
      var se, Z, me;
      const te = V.target;
      !((se = T.current) != null && se.contains(te)) && !((Z = te.closest) != null && Z.call(te, "[data-toc-key]")) && ((me = E.current) == null || me.call(E, !1));
    }, W = (V) => {
      var te;
      V.key === "Escape" && ((te = E.current) == null || te.call(E, !1));
    };
    return document.addEventListener("pointerdown", H, !0), document.addEventListener("keydown", W), () => {
      document.removeEventListener("pointerdown", H, !0), document.removeEventListener("keydown", W);
    };
  }, [s]), Pe(() => {
    var H, W, V;
    y.current && (y.current = !1, (V = (W = (H = w.current) == null ? void 0 : H.querySelector('[aria-current="location"]')) == null ? void 0 : W.scrollIntoView) == null || V.call(W, { block: "center" }));
  }), !d.length || !l && !r && !s) return null;
  const R = (H) => v((W) => {
    const V = new Set(W);
    return V.has(H) ? V.delete(H) : V.add(H), V;
  }), N = (H) => {
    H.itemId ? n(H.itemId) : H.page !== null && t(H.page);
  }, I = (H, W) => {
    v((V) => V.has(W) ? V : new Set(V).add(W)), N(H), s && (i == null || i(!1));
  }, M = !!b.trim(), x = (H, W) => /* @__PURE__ */ _(
    Y,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(H.depth, 3),
      "aria-current": H.id === f.nodeId ? "location" : void 0,
      disabled: !H.itemId && H.page === null,
      title: H.page === null ? "这条书签没有指到页" : `${H.title}（第 ${H.page} 页）`,
      onClick: () => I(H, W),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: H.title }),
        H.page !== null ? /* @__PURE__ */ _("span", { className: "reader-toc-page", children: [
          "p.",
          H.page
        ] }) : null
      ]
    }
  ), C = r ? "取消固定" : "固定在左边", D = /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ _("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(Y, { className: "reader-toc-pin", "aria-label": C, title: C, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(Tf, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ef, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    m > cc ? /* @__PURE__ */ _("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(da, { ...Ae, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        _r,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: b,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (H) => g(H.target.value),
          onKeyDown: (H) => {
            H.stopPropagation(), H.key === "Escape" && (b ? g("") : (H.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      b ? /* @__PURE__ */ h(Y, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => g(""), children: /* @__PURE__ */ h(pt, { ...la, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: w, children: p.length ? p.map((H) => {
      const W = M || k.has(H.id);
      return /* @__PURE__ */ _("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ _("div", { className: "reader-toc-chapter-row", children: [
          H.children.length ? /* @__PURE__ */ h(
            Y,
            {
              className: "reader-toc-caret",
              "aria-expanded": W,
              "aria-label": `${W ? "收起" : "展开"}「${H.title}」`,
              onClick: () => R(H.id),
              children: W ? /* @__PURE__ */ h(Jc, { ...Mo, "aria-hidden": !0 }) : /* @__PURE__ */ h(Mf, { ...Mo, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          x(H, H.id)
        ] }),
        W ? H.children.map((V) => /* @__PURE__ */ h("div", { children: x(V, H.id) }, V.id)) : null
      ] }, H.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: D }) : /* @__PURE__ */ h(
    "nav",
    {
      ref: T,
      className: "reader-toc",
      "aria-label": "目录",
      onKeyDown: (H) => {
        r && H.key === "Escape" && (a == null || a(!1));
      },
      children: r || s ? /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": m <= cc ? "true" : void 0, children: D }) : /* @__PURE__ */ h(WT, { chapters: d, current: f, page: u, tucked: c, onJump: N })
    }
  );
}
const VT = 72, mc = 900, XT = 1200, YT = 600, pc = { open: !0, near: !1, keyboard: !1, flash: "" };
function JT(e, t) {
  return t - e < VT;
}
function GT(e, t) {
  const n = e.near || e.keyboard;
  switch (t) {
    case "near":
      return { state: { ...e, open: !0, near: !0, flash: "" }, wait: null };
    case "away":
      return e.near ? { state: { ...e, near: !1 }, wait: e.keyboard ? null : mc } : { state: e };
    case "focus":
      return { state: { ...e, open: !0, keyboard: !0 }, wait: null };
    case "blur":
      return e.keyboard ? { state: { ...e, keyboard: !1 }, wait: e.near ? null : mc } : { state: e };
    case "read":
      return n || e.flash ? { state: e } : { state: { ...e, open: !1 }, wait: null };
    case "mode":
      return n ? { state: e } : { state: { ...e, open: !0, flash: e.open && e.flash !== "show" ? "keep" : "show" }, wait: XT };
    case "tap":
      return { state: { ...e, open: !0, flash: "" }, wait: null };
    case "outside":
      return n ? { state: e } : { state: { ...e, open: !1, flash: "" }, wait: null };
    case "timeout":
      return { state: { ...e, open: n || e.flash === "keep", flash: "" }, wait: null };
  }
}
function ZT(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function QT(e, t) {
  const [n, r] = A(pc.open), o = P(pc), a = P(null), s = L((c) => {
    const l = GT(o.current, c);
    o.current = l.state, r(l.state.open), l.wait !== void 0 && (a.current !== null && window.clearTimeout(a.current), a.current = l.wait === null ? null : window.setTimeout(() => {
      a.current = null, s("timeout");
    }, l.wait));
  }, []);
  O(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    let u = l.getBoundingClientRect().bottom;
    const d = () => {
      u = l.getBoundingClientRect().bottom;
    };
    let f = 0;
    const m = () => {
      f = performance.now();
    }, b = (T) => {
      if (T.buttons && m(), T.pointerType === "touch") return;
      const E = JT(T.clientY, u);
      E !== o.current.near && s(E ? "near" : "away");
    }, g = (T) => {
      T.pointerType !== "touch" && s("away");
    }, p = (T) => {
      T.target instanceof Element && T.target.classList.contains("reader-react-scroll-shell") && performance.now() - f < YT && s("read");
    }, k = (T) => {
      T.pointerType !== "mouse" && !c.contains(T.target) && s("outside");
    }, v = (T) => {
      T.target instanceof Element && ZT(T.target) && s("focus");
    }, w = (T) => {
      T.relatedTarget instanceof Node && c.contains(T.relatedTarget) || s("blur");
    }, y = () => s("blur"), S = { capture: !0, passive: !0 };
    for (const T of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(T, m, S);
    return l.addEventListener("scroll", p, S), l.addEventListener("pointerenter", d), l.addEventListener("pointermove", b, { passive: !0 }), l.addEventListener("pointerleave", g), l.addEventListener("pointerdown", k), c.addEventListener("focusin", v), c.addEventListener("focusout", w), c.addEventListener("pointerdown", y), window.addEventListener("resize", d), () => {
      a.current !== null && window.clearTimeout(a.current), a.current = null;
      for (const T of ["wheel", "touchmove", "keydown", "pointerdown"]) window.removeEventListener(T, m, S);
      l.removeEventListener("scroll", p, S), l.removeEventListener("pointerenter", d), l.removeEventListener("pointermove", b), l.removeEventListener("pointerleave", g), l.removeEventListener("pointerdown", k), c.removeEventListener("focusin", v), c.removeEventListener("focusout", w), c.removeEventListener("pointerdown", y), window.removeEventListener("resize", d);
    };
  }, [e, s]);
  const i = P(t);
  return O(() => {
    i.current !== t && (i.current = t, s("mode"));
  }, [t, s]), { open: n, tap: L(() => s("tap"), [s]) };
}
function eE({ start: e, from: t, x: n, left: r, right: o, pages: a }) {
  const s = n < t ? t - r : o - t, i = s > 0 ? Math.min(1, Math.abs(n - t) / s) : 1, c = n < t ? e - i * (e - 1) : e + i * (a - e);
  return Math.min(Math.max(Math.round(c), 1), Math.max(a, 1));
}
function _n(e, t, n) {
  return t > 1 ? (Math.min(Math.max(e, 1), t) - 1) / (t - 1) * n : 0;
}
function tE(e, t) {
  const n = t / Math.max(e - 1, 1);
  return [1, 2, 5, 10, 20, 50, 100].find((r) => r * n >= 5) ?? 200;
}
function nE(e, t, n, r) {
  const i = e.flatMap(({ id: u, title: d, page: f }) => f === null ? [] : [{ id: u, title: d, x: _n(f, n, r) }]), c = i.findIndex((u) => u.id === t), l = c < 0 ? null : { ...i[c], width: Math.min(180, r) };
  return l && (l.x = Math.max(0, Math.min(l.x, r - Math.min(l.width, l.title.length * 14)))), i.flatMap((u, d) => {
    var p;
    if (l && d === c) return [{ ...l, current: !0 }];
    const f = ((p = i[d + 1]) == null ? void 0 : p.x) ?? r, m = l && d < c ? Math.min(f, l.x) : f, b = Math.min(180, m - u.x - 12), g = l && d > c && u.x < l.x + Math.min(l.width, l.title.length * 14) + 12;
    return b < 44 || g ? [] : [{ ...u, width: b, current: !1 }];
  });
}
const rE = 7, gc = 14;
function oE({ from: e, start: t, pages: n, chapters: r, bookmarkScope: o, onDone: a }) {
  const s = P(null), [i, c] = A(0), [l, u] = A(t), { bookmarks: d } = Gn(o);
  Pe(() => {
    var v;
    c(((v = s.current) == null ? void 0 : v.clientWidth) ?? 0);
  }, []);
  const f = P(a);
  f.current = a;
  const m = P(t);
  O(() => {
    var E;
    const v = (E = s.current) == null ? void 0 : E.getBoundingClientRect(), w = (R) => {
      v && (m.current = eE({ start: t, from: e, x: R.clientX, left: v.left, right: v.right, pages: n }), u(m.current));
    }, y = () => f.current(m.current), S = () => f.current(null), T = (R) => {
      R.key === "Escape" && (R.preventDefault(), R.stopPropagation(), f.current(null));
    };
    return window.addEventListener("pointermove", w), window.addEventListener("pointerup", y), window.addEventListener("pointercancel", S), window.addEventListener("keydown", T, !0), () => {
      window.removeEventListener("pointermove", w), window.removeEventListener("pointerup", y), window.removeEventListener("pointercancel", S), window.removeEventListener("keydown", T, !0);
    };
  }, [e, t, n]);
  const b = j(() => {
    const v = tE(n, i);
    let w = "";
    for (let y = 1; y <= n; y += v) w += `M${_n(y, n, i).toFixed(1)} 0v${rE}`;
    return w;
  }, [n, i]), g = j(
    () => r.map((v) => v.page === null ? "" : `M${_n(v.page, n, i).toFixed(1)} 0v${gc}`).join(""),
    [r, n, i]
  ), { chapterId: p } = j(() => os(r, l), [r, l]), k = j(() => nE(r, p, n, i), [r, p, n, i]);
  return /* @__PURE__ */ _("div", { className: "reader-ruler", children: [
    /* @__PURE__ */ h("output", { className: "reader-ruler-page", style: { minWidth: `${String(n).length * 0.58}em` }, children: l }),
    /* @__PURE__ */ _("div", { className: "reader-ruler-scale", ref: s, children: [
      /* @__PURE__ */ _("svg", { className: "reader-ruler-ticks", width: i, height: gc, "aria-hidden": !0, children: [
        /* @__PURE__ */ h("path", { d: b }),
        /* @__PURE__ */ h("path", { className: "reader-ruler-chapter-ticks", d: g })
      ] }),
      d.filter((v) => v.page <= n).map((v) => /* @__PURE__ */ h("span", { className: "reader-ruler-flag", style: { left: _n(v.page, n, i) }, "aria-hidden": !0 }, v.page)),
      k.map((v) => /* @__PURE__ */ h("span", { className: "reader-ruler-chapter", "data-current": v.current ? "true" : void 0, style: { left: v.x, maxWidth: v.width }, children: v.title }, v.id)),
      /* @__PURE__ */ h("span", { className: "reader-ruler-cursor", style: { left: _n(l, n, i) }, "aria-hidden": !0 })
    ] })
  ] });
}
const aE = 5, sE = 350;
function od({ currentPage: e, numPages: t, chapters: n, bookmarkScope: r, onGoToPage: o, onTouch: a }) {
  const [s, i] = A(null), c = P(null), l = P(!1), u = P(void 0), d = P(!1), f = () => {
    c.current = null, clearTimeout(u.current), u.current = setTimeout(() => {
      l.current = !1;
    }, sE);
  };
  return {
    number: /* @__PURE__ */ h(
      Qu,
      {
        currentPage: e,
        numPages: t,
        onGoToPage: o,
        onPress: () => l.current || d.current && !!(a != null && a()),
        title: "点一下输页码，按住左右拖着找",
        ...{
          onPointerDown: (b) => {
            var g, p;
            d.current = b.pointerType !== "mouse", l.current = !1, !(b.button || t < 2) && (c.current = { x: b.clientX }, (p = (g = b.currentTarget).setPointerCapture) == null || p.call(g, b.pointerId));
          },
          onPointerMove: (b) => {
            !c.current || l.current || Math.abs(b.clientX - c.current.x) < aE || (l.current = !0, i({ from: c.current.x, start: Math.min(Math.max(e, 1), t) }));
          },
          onPointerUp: f,
          onPointerCancel: f
        }
      }
    ),
    ruler: s ? /* @__PURE__ */ h(
      oE,
      {
        from: s.from,
        start: s.start,
        pages: t,
        chapters: n,
        bookmarkScope: r,
        onDone: (b) => {
          i(null), c.current = null, b !== null && b !== s.start && (o == null || o(b));
        }
      }
    ) : null
  };
}
const iE = ["ask", "annotations"];
function cE() {
  const e = yn().flatMap(({ contribution: t }) => t.toolbarItems ?? []).filter(({ place: t }) => t === "corner");
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-corner reader-corner-words", role: "group", "aria-label": "这本书上写过的", children: e.map(({ key: t, label: n, title: r, count: o, pressed: a, onClick: s }) => /* @__PURE__ */ _(Y, { className: "reader-corner-word", "data-word": t, "aria-pressed": !!a, title: r, onClick: s, children: [
    n,
    o ? /* @__PURE__ */ h("span", { className: "reader-corner-count", children: o }) : null
  ] }, t)) }) : null;
}
function lE({ wide: e, title: t, contents: n, ...r }) {
  const { mode: o, documentReady: a, onModeChange: s, liveTranslation: i = null, bookmarkScope: c, spread: l, book: u, finder: d, toc: f } = r, m = ze(), b = gn(), g = (b == null ? void 0 : b.currentPage) ?? 1, p = (b == null ? void 0 : b.numPages) ?? 0, k = r.sourceViewOnly ?? (m == null ? void 0 : m.sourceViewOnly) ?? !1, v = as(f.bookmarks), w = yn().map((D) => {
    var B;
    return (B = D.contribution.book) == null ? void 0 : B.ink;
  }).find(Boolean) ?? null, y = w != null && w.tool ? w : null, S = P(null), { open: T, tap: E } = QT(S, o), R = e || T || !!y, { number: N, ruler: I } = od({
    currentPage: g,
    numPages: p,
    chapters: v,
    bookmarkScope: c,
    onGoToPage: m == null ? void 0 : m.goToPage,
    onTouch: () => R ? !1 : (E(), !0)
  }), M = v.length ? void 0 : "这本书没有目录", x = (D) => Ra({ id: D, documentReady: a, sourceViewOnly: k, liveTranslationAvailable: !!i }), C = (D) => {
    D.itemId ? f.onJumpBlock(D.itemId) : D.page !== null && f.onJumpPage(D.page);
  };
  return /* @__PURE__ */ _("div", { className: "reader-corners", ref: S, "data-reader-hud": "true", "data-form": e ? "wide" : "tight", "data-open": R ? "true" : "false", "data-pens": y ? "true" : void 0, "data-ruler": I ? "true" : void 0, children: [
    /* @__PURE__ */ _("div", { className: "reader-line-notice", children: [
      /* @__PURE__ */ h(Pa, { liveTranslation: i, completion: r.completion }),
      r.notice
    ] }),
    /* @__PURE__ */ _("header", { className: "reader-corners-top", children: [
      /* @__PURE__ */ _("div", { className: "reader-corner reader-keys", children: [
        r.start,
        e ? null : /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "目录", "aria-pressed": f.open, title: M ?? "目录", disabled: !!M, "data-toc-key": "", onClick: f.onToggle, children: /* @__PURE__ */ h(Gc, { ...ve, "aria-hidden": !0 }) }),
        /* @__PURE__ */ h(rd, { open: d.open, onToggle: d.onToggle, issueCount: d.issueCount }),
        /* @__PURE__ */ h(ns, { scope: c, currentPage: g, numPages: p, regions: m == null ? void 0 : m.regions })
      ] }),
      /* @__PURE__ */ h("div", { className: "reader-line-views", role: "tablist", "aria-label": "阅读工作区", children: zr.map(({ id: D, label: B }) => /* @__PURE__ */ _("span", { className: "reader-line-view-group", children: [
        /* @__PURE__ */ h(Y, { className: "reader-line-view", role: "tab", "aria-selected": o === D, title: x(D) ? `${B} 需要文档任务` : void 0, disabled: x(D), onClick: () => s(D), children: B }),
        D === "compare" ? r.compareExtra : null
      ] }, D)) }),
      /* @__PURE__ */ h(cE, {})
    ] }),
    e && n ? /* @__PURE__ */ h(OT, { title: t, chapters: v, page: g, onJump: C }) : null,
    /* @__PURE__ */ _("footer", { className: "reader-corners-bottom", children: [
      /* @__PURE__ */ _("div", { className: "reader-corner reader-keys", children: [
        /* @__PURE__ */ h("div", { className: "reader-corner-page", children: N }),
        /* @__PURE__ */ _("div", { className: "reader-corner-rest", children: [
          /* @__PURE__ */ h(Pr, { spread: l, book: u }),
          /* @__PURE__ */ h(rs, { mode: o })
        ] })
      ] }),
      /* @__PURE__ */ _("div", { className: "reader-corner reader-keys", children: [
        y ? /* @__PURE__ */ _(Ee, { children: [
          /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: y.undo, children: /* @__PURE__ */ h(Cr, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h("div", { className: "reader-corner-pens", role: "group", "aria-label": "画笔", children: /* @__PURE__ */ h(Kr, { ink: y }) }),
          /* @__PURE__ */ h(Y, { className: "reader-line-view", "aria-selected": !0, title: "放下笔（Esc）", onClick: () => y.setTool(null), children: "放下" })
        ] }) : /* @__PURE__ */ _(Ee, { children: [
          /* @__PURE__ */ h(Et, { place: "bottom", corner: !0 }),
          /* @__PURE__ */ h(Et, { place: "side", active: r.panel, without: iE }),
          /* @__PURE__ */ h(es, {})
        ] }),
        /* @__PURE__ */ h("div", { className: "reader-react-hud-help", children: /* @__PURE__ */ h(Qa, {}) })
      ] }),
      I
    ] })
  ] });
}
function uE(e, t) {
  const n = zr.map(({ id: o }) => o), r = n.indexOf(e);
  return [...n.slice(r + 1), ...n.slice(0, r)].find((o) => !t(o)) ?? e;
}
const go = (e) => {
  var t;
  return (t = zr.find(({ id: n }) => n === e)) == null ? void 0 : t.label;
};
function dE(e) {
  const { mode: t, documentReady: n, onModeChange: r, liveTranslation: o = null, bookmarkScope: a, spread: s, book: i, finder: c, toc: l } = e, u = ze(), d = gn(), f = (d == null ? void 0 : d.currentPage) ?? 1, m = (d == null ? void 0 : d.numPages) ?? 0, b = e.sourceViewOnly ?? (u == null ? void 0 : u.sourceViewOnly) ?? !1, g = as(l.bookmarks), p = yn().map((E) => {
    var R;
    return (R = E.contribution.book) == null ? void 0 : R.ink;
  }).find(Boolean) ?? null, k = p != null && p.tool ? p : null, v = P(null), { number: w, ruler: y } = od({ currentPage: f, numPages: m, chapters: g, bookmarkScope: a, onGoToPage: u == null ? void 0 : u.goToPage }), S = uE(t, (E) => Ra({ id: E, documentReady: n, sourceViewOnly: b, liveTranslationAvailable: !!o })), T = g.length ? void 0 : "这本书没有目录";
  return /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ _("div", { className: "reader-line-notice", children: [
      /* @__PURE__ */ h(Pa, { liveTranslation: o, completion: e.completion }),
      e.notice
    ] }),
    /* @__PURE__ */ _("footer", { className: "reader-line", "data-reader-hud": "true", "data-pens": k ? "true" : void 0, "data-ruler": y ? "true" : void 0, children: [
      k ? /* @__PURE__ */ h("div", { className: "reader-line-pens", role: "group", "aria-label": "画笔", children: /* @__PURE__ */ h(Kr, { ink: k }) }) : null,
      /* @__PURE__ */ _("div", { className: "reader-line-row reader-keys", children: [
        /* @__PURE__ */ h("div", { className: "reader-line-start", children: k ? /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: k.undo, children: /* @__PURE__ */ h(Cr, { ...ve, "aria-hidden": !0 }) }) : /* @__PURE__ */ _(Ee, { children: [
          e.start,
          /* @__PURE__ */ _("div", { className: "reader-line-views", "aria-label": "阅读工作区", children: [
            /* @__PURE__ */ h(Y, { className: "reader-line-view", "aria-selected": !0, "aria-label": `现在看${go(t)}，点一下换成${go(S)}`, disabled: S === t, onClick: () => r(S), children: go(t) }),
            t === "compare" ? e.compareExtra : null
          ] })
        ] }) }),
        /* @__PURE__ */ h("div", { className: "reader-line-center", children: w }),
        /* @__PURE__ */ _("div", { className: "reader-line-end", children: [
          k ? /* @__PURE__ */ h(Y, { className: "reader-line-view", "aria-selected": !0, title: "放下笔（Esc）", onClick: () => k.setTool(null), children: "放下" }) : /* @__PURE__ */ _(Ee, { children: [
            /* @__PURE__ */ h(qn.Provider, { value: { part: "bar" }, children: /* @__PURE__ */ h(Et, { place: "bottom" }) }),
            /* @__PURE__ */ h(Wl, { children: (E) => /* @__PURE__ */ _(qn.Provider, { value: { part: "more", close: E }, children: [
              /* @__PURE__ */ h(rs, { mode: t }),
              /* @__PURE__ */ h(mt, { name: "目录", note: T, className: "reader-react-hud-btn", "aria-label": "目录", "aria-pressed": l.open, disabled: !!T, "data-toc-key": "", onClick: () => {
                l.onToggle(), E();
              }, children: /* @__PURE__ */ h(Gc, { ...ve, "aria-hidden": !0 }) }),
              /* @__PURE__ */ h(
                mt,
                {
                  name: "搜索",
                  note: c.issueCount ? `待改 ${c.issueCount} 处` : void 0,
                  className: "reader-react-hud-btn",
                  "aria-pressed": !!c.open,
                  onClick: () => {
                    c.onToggle(), E();
                  },
                  children: /* @__PURE__ */ h(da, { ...ve, "aria-hidden": !0 })
                }
              ),
              /* @__PURE__ */ h(ns, { scope: a, currentPage: f, numPages: m, regions: u == null ? void 0 : u.regions, close: E }),
              /* @__PURE__ */ h(Pr, { spread: s, book: i, close: E }),
              /* @__PURE__ */ h(Et, { place: "bottom" }),
              /* @__PURE__ */ h(Et, { place: "side", active: e.panel }),
              /* @__PURE__ */ h(es, {}),
              /* @__PURE__ */ h(mt, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
                var R, N;
                E(), (N = (R = v.current) == null ? void 0 : R.querySelector("button")) == null || N.click();
              }, children: /* @__PURE__ */ h(ua, { ...ve, "aria-hidden": !0 }) })
            ] }) })
          ] }),
          /* @__PURE__ */ h("div", { className: "reader-react-hud-help", ref: v, children: /* @__PURE__ */ h(Qa, {}) })
        ] })
      ] }),
      y
    ] })
  ] });
}
const fE = 800, hE = 250, mE = 380;
function pE(e, t, n = !1) {
  return e < fE ? "phone" : t >= (n ? mE : hE) ? "wide" : "tight";
}
function gE(e, t) {
  const [n, r] = A({ shape: "tight", side: 0 });
  return Pe(() => {
    var i;
    if (!e) return;
    const o = ((i = globalThis.matchMedia) == null ? void 0 : i.call(globalThis, "(pointer: coarse)").matches) ?? !1, a = () => {
      const c = e.getBoundingClientRect();
      if (!c.width) return;
      const l = [t - 1, t, t + 1].flatMap((u) => [...e.querySelectorAll(`.${Ve}[data-reader-visible="true"] [${_e}="${u}"]`)]).map((u) => u.getBoundingClientRect()).filter(({ width: u }) => u > 0);
      r((u) => {
        const d = l.length ? Math.max(0, Math.floor(Math.min(Math.min(...l.map(({ left: m }) => m)) - c.left, c.right - Math.max(...l.map(({ right: m }) => m))))) : u.side, f = pE(c.width, d, o);
        return f === u.shape && d === u.side ? u : { shape: f, side: d };
      });
    };
    if (a(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(a);
    for (const c of [e, ...e.querySelectorAll(`.${Ve}, .${Ve} > *`)]) s.observe(c);
    return () => s.disconnect();
  }, [e, t]), n;
}
function yc(e) {
  var t, n;
  return bl(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function yE(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: yc(Ke(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: yc(Ke(e))
    });
  }, [e]), O(() => {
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
const ra = "download-toast";
function bE({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ _("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ _("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function wE(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    xo.dismiss(ra);
    return;
  }
  xo.custom(
    () => /* @__PURE__ */ h(bE, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: ra, duration: 1 / 0 }
  );
}
function vE() {
  const e = L((t) => {
    t && (t.setState = wE, t.hide = () => xo.dismiss(ra));
  }, []);
  return /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ h(Of, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const bc = { itemId: null, origin: null };
function kE() {
  let e = bc;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? bc : { itemId: n, origin: r };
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
const SE = 0.06, TE = 600;
function EE(e, t, n) {
  return t > 0 && e + t * SE < n;
}
function ME(e, t) {
  const [n, r] = A(!1), o = P(0);
  return Pe(() => {
    const a = e.current, s = a == null ? void 0 : a.parentElement;
    if (!a || !s) return;
    const i = () => {
      const l = s.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (o.current = l.right - a.getBoundingClientRect().left), s.querySelector(":scope > .reader-book")) {
        r(l.width <= TE);
        return;
      }
      const u = [...s.querySelectorAll(Or())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(EE(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(s);
    for (const l of s.querySelectorAll(`.${pa}, .${Ve}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const xE = 300;
function RE({ active: e }) {
  const t = ze(), n = P(null), r = ME(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, a] = A(!1), s = P(void 0), i = P(!1), c = r && !o;
  return O(() => {
    if (!r || !o) return;
    const d = () => a(!1), f = (b) => {
      var g;
      (g = n.current) != null && g.contains(b.target) || d();
    }, m = (b) => {
      b.key === "Escape" && d();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      clearTimeout(s.current), document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [r, o]), /* @__PURE__ */ _(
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
        }, xE));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && a(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(Y, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => a(!0), children: /* @__PURE__ */ h(ca, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ _("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(Et, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(es, {})
        ] })
      ]
    }
  );
}
function PE(e) {
  const [t, n] = A([]);
  return O(() => {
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
function IE(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const NE = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, AE = ["failed", "content", "layout"];
function _E(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function LE(e, t, n) {
  const r = PE(e), [o, a] = A(-1);
  O(() => a(-1), [r]);
  const s = L((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = P({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, O(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || _E(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, b = IE(u, d, f, l.shiftKey);
      b < 0 || (l.preventDefault(), m(b));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function CE(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function $E(e) {
  var r, o;
  if (e.shiftKey || CE(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${fl}`)) && !un(t)) return null;
  const n = Number((o = (r = Ca(e).target) == null ? void 0 : r.closest(`[${_e}]`)) == null ? void 0 : o.getAttribute(_e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function OE({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = P(null);
  if (O(() => {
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
  }, [e, t]), Pe(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ _("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ _(
      Y,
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
    r.map((c) => /* @__PURE__ */ h(Nr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function wc({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ _("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
      Y,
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
const ad = "retainpdf:reader:doc-theme:v1", vc = "data-reader-doc";
function sd() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function DE(e = sd()) {
  try {
    return (e == null ? void 0 : e.getItem(ad)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function BE(e, t = sd()) {
  try {
    t == null || t.setItem(ad, e);
  } catch {
  }
}
function kc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(vc, "dark") : t.removeAttribute(vc));
}
function FE() {
  const [e, t] = A(() => DE());
  O(() => {
    kc(e);
  }, [e]), O(() => () => kc("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return BE(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function zE({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Gn(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ _("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ _(
      Y,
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
    /* @__PURE__ */ h(Y, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function HE({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ _("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    AE.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ _("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ _("h4", { children: [
          NE[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ _(Y, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ _("span", { className: "reader-issues-page", children: [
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
function UE(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function jE(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function qE({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ _("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = UE(t, a.page);
      return /* @__PURE__ */ h("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ _(
        Y,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ _("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ _("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                jE(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function WE({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, b = ze(), g = gn(), p = (g == null ? void 0 : g.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(Ee, { children: a ? /* @__PURE__ */ h(
    BT,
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
        zE,
        {
          scope: t,
          regions: b == null ? void 0 : b.regions,
          currentPage: p,
          numPages: (g == null ? void 0 : g.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        qE,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h(HE, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function KE({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Ee, { children: n ? /* @__PURE__ */ h(
    uk,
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
function VE(e) {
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
const XE = 720;
function YE(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= XE;
}
function JE(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function GE(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = A(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = VE({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = lp({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  O(() => {
    a(!1);
  }, [e.viewStateKey]), O(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = P(null);
  return O(() => {
    d.current !== e.viewStateKey && fp({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function ZE(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = up(e.liveTranslation), i = L(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = A(null);
  O(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && hp({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = j(() => r.sourcePaneToggle ? /* @__PURE__ */ h(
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
const id = 36, Sc = 0.2;
function QE(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * Sc, bottom: c - (c - i) * Sc, width: l })), o = Math.min(n, t + id);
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
const eM = ".reader-layout-line, .textLayer span:not(.markedContent)";
function tM(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(eM)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), a = o.top - n.top, s = o.bottom - n.top;
    return o.width > 0 && s > t - 60 && a < t + 60 + id ? [{ top: a, bottom: s, width: o.width }] : [];
  });
}
const cd = 240, nM = 9, rM = 96, oM = 84, ld = ".reader-margin, .reader-split, .reader-text-hover-layer";
function oa(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function Tc(e, t) {
  oa(t);
  for (const n of e.children) {
    if (n.matches(ld)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((s) => s instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((s) => s instanceof HTMLCanvasElement).forEach((s, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = s.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function aM({ y: e, foot: t, height: n, kind: r, closing: o, children: a, onClose: s, onGap: i }) {
  const c = P(null), l = P(null), u = P(null), [d, f] = A(null), [m, b] = A(0), [g, p] = A({ left: 0, width: 0 }), k = o ? 0 : m;
  Pe(() => {
    var N;
    const y = (N = c.current) == null ? void 0 : N.parentElement, S = y == null ? void 0 : y.closest(".reader-stage");
    if (!y || !S) return;
    const T = t ? t.y * n : e * n + nM;
    f(QE(tM(y, T), T, n));
    const E = y.getBoundingClientRect(), R = S.getBoundingClientRect();
    p({ left: R.left - E.left, width: R.width });
  }, [e, t == null ? void 0 : t.y, n]), Pe(() => {
    const y = l.current;
    if (!y || d === null) return;
    const S = () => b(y.offsetHeight), T = requestAnimationFrame(S);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(T);
    const E = new ResizeObserver(S);
    return E.observe(y), () => {
      cancelAnimationFrame(T), E.disconnect();
    };
  }, [d]), Pe(() => {
    var R;
    const y = (R = c.current) == null ? void 0 : R.parentElement, S = u.current;
    if (!y || !S || d === null) return;
    if (Tc(y, S), typeof MutationObserver > "u") return () => oa(S);
    let T = 0;
    const E = new MutationObserver((N) => {
      T || N.every(({ target: I }) => {
        var M;
        return I === y || ((M = I instanceof Element ? I : I.parentElement) == null ? void 0 : M.closest(ld));
      }) || (T = requestAnimationFrame(() => {
        T = 0, Tc(y, S);
      }));
    });
    return E.observe(y, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(T), E.disconnect(), oa(S);
    };
  }, [d]);
  const v = P(i);
  v.current = i, Pe(() => {
    var S;
    const y = (S = c.current) == null ? void 0 : S.parentElement;
    !y || d === null || (y.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${k}px)`, v.current({ at: d, height: k }));
  }, [d, k]), Pe(() => {
    var S;
    const y = (S = c.current) == null ? void 0 : S.parentElement;
    return () => {
      y == null || y.style.removeProperty("margin-bottom"), v.current(null);
    };
  }, []);
  const w = d !== null && m > 0 && !o;
  return O(() => {
    if (!w) return;
    const y = setTimeout(() => {
      var M, x;
      const S = (M = c.current) == null ? void 0 : M.closest(".reader-react-scroll-shell"), T = (x = l.current) == null ? void 0 : x.getBoundingClientRect();
      if (!S || !T) return;
      const E = S.getBoundingClientRect(), R = T.bottom - (E.bottom - oM), N = T.top - E.top - rM, I = N < 0 ? N : Math.min(R, N);
      (I > 0 || N < 0) && S.scrollBy({ top: I, behavior: "smooth" });
    }, cd);
    return () => clearTimeout(y);
  }, [w]), /* @__PURE__ */ _(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: g.left, width: g.width, height: k }, children: /* @__PURE__ */ _(
          "div",
          {
            ref: l,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (y) => y.stopPropagation(),
            onKeyDown: (y) => {
              y.key === "Escape" && (y.stopPropagation(), s());
            },
            children: [
              a,
              /* @__PURE__ */ h(Y, { className: "reader-margin-word reader-split-close", onClick: s, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": k ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (y) => {
          y.stopPropagation(), s();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const Qt = 22, Ec = 3, sM = 14, iM = 8, Mc = { start: -12, lane: 4, end: 21 }, cM = wr(0);
function lM(e, t) {
  const [n, r] = A(cM);
  return Pe(() => {
    var c;
    const o = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, a = () => r((l) => {
      const u = Gl(o);
      return u.room === l.room && u.side === l.side && u.width === l.width ? l : u;
    });
    a();
    const s = o == null ? void 0 : o.closest(`.${Ve}`);
    if (!s || typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(() => _f(a));
    return i.observe(s), () => i.disconnect();
  }, [e, t]), n;
}
function uM(e) {
  const t = P(null), [n, r] = A(0);
  return Pe(() => {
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
function dM(e, t) {
  const [n, r] = A(() => /* @__PURE__ */ new Map()), o = P(() => {
  });
  return o.current = () => {
    var s;
    if (!t) return;
    const a = new Map([...((s = e.current) == null ? void 0 : s.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === a.size && [...a].every(([c, l]) => i.get(c) === l) ? i : a);
  }, Pe(() => {
    o.current();
  }), O(() => {
    var a, s;
    (s = (a = document.fonts) == null ? void 0 : a.ready) == null || s.then(() => o.current());
  }, []), n;
}
function fM(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, a) => o.y - a.y);
}
function hM(e) {
  const t = P(null), [, n] = A(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return O(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((a) => a + 1);
    }, cd + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const mM = 18;
function pM(e, t, n, r) {
  const o = P({ entries: n, height: r });
  o.current = { entries: n, height: r }, O(() => {
    var i;
    const a = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !a) return;
    const s = (c) => {
      var m, b;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((b = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : b.isCollapsed) === !1) return;
      const u = c.clientY - a.getBoundingClientRect().top, d = o.current.entries.find(({ y: g, foot: p }) => u >= g * o.current.height - 2 && u <= Math.max(g * o.current.height + mM, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((g) => g.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return a.addEventListener("click", s), () => a.removeEventListener("click", s);
  }, [e, t]);
}
function gM({ entries: e, height: t, width: n }) {
  const r = P(null), { room: o, side: a, width: s } = lM(r, n), i = e.find((k) => k.open) ?? null, c = o === "wide" ? (i == null ? void 0 : i.key) ?? null : null, [l, u] = uM(c), d = dM(r, o === "wide"), f = o === "split", m = hM(f ? i : null), [b, g] = A(null);
  pM(r, f, e, t);
  const p = j(() => {
    const k = e.map(({ key: w, y }) => ({
      key: w,
      at: Math.max(0, Math.round(y * t) - Ec),
      height: w === c ? Math.max(Qt, u) + sM : o === "wide" ? Math.max(Qt, d.get(w) ?? Qt) + iM : Qt
    })), v = f && b ? k.findIndex(({ key: w }) => w === (m == null ? void 0 : m.key)) : -1;
    return b && v >= 0 ? $b(k, { at: b.at, gap: b.height, open: v }) : c ? di(k, c) : Ob(di(k), k, t);
  }, [e, t, c, u, f, b, m == null ? void 0 : m.key, o, d]);
  return /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ _(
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
        children: [
          o === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: k, y: v }, w) => /* @__PURE__ */ h("path", { "data-open": k === c ? "true" : void 0, d: Db(v * t + Qt / 2 - Ec, (p.get(k) ?? 0) + Qt / 2, { ...Mc, end: Mc.end - (w > 8 ? 7 : 0) }) }, k)) }) : null,
          e.map((k, v) => {
            const { key: w, kind: y, title: S, meta: T, label: E, away: R, toggle: N } = k, I = k.open && (Bo(o) || !R);
            return /* @__PURE__ */ _("div", { className: "reader-margin-item", "data-margin-key": w, "data-kind": y, "data-open": I ? "true" : void 0, style: { top: p.get(w) }, children: [
              /* @__PURE__ */ _(
                Y,
                {
                  className: "reader-margin-head",
                  "aria-expanded": I,
                  "aria-label": E,
                  title: o === "wide" ? void 0 : E,
                  onPointerDown: (M) => M.stopPropagation(),
                  onClick: () => !Bo(o) && R ? R() : N(!I),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: v + 1 }),
                    o === "wide" && !I ? /* @__PURE__ */ _("span", { className: "reader-margin-line", children: [
                      S,
                      T ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: T }) : null
                    ] }) : null
                  ]
                }
              ),
              I && !f ? /* @__PURE__ */ h(
                "div",
                {
                  ref: o === "wide" ? l : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (M) => M.stopPropagation(),
                  onKeyDown: (M) => {
                    M.key === "Escape" && (M.stopPropagation(), N(!1));
                  },
                  children: k.body(o !== "wide")
                }
              ) : null
            ] }, w);
          })
        ]
      }
    ),
    f && m ? /* @__PURE__ */ h(
      aM,
      {
        y: m.y,
        foot: m.foot,
        height: t,
        kind: m.kind,
        closing: !i,
        onClose: () => m.toggle(!1),
        onGap: g,
        children: m.body(!1)
      },
      m.key
    ) : null
  ] });
}
function yM(e, t) {
  const n = e.flatMap(({ contribution: r }) => r.margin ?? []);
  return n.length ? [{
    id: "margin",
    render: ({ page: r, pane: o, width: a, height: s }) => {
      const i = fM(n, r, o, t);
      return i.length ? /* @__PURE__ */ h(gM, { entries: i, width: a, height: s }) : null;
    }
  }] : [];
}
function bM({ page: e, onRemove: t }) {
  return /* @__PURE__ */ h(
    Y,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function wM(e, t) {
  const { bookmarks: n, remove: r } = Gn(e);
  return j(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: a }) => a));
    return {
      id: "ribbon",
      render: ({ page: a, pane: s }) => o.has(a) && (t || s === "translated") ? /* @__PURE__ */ h(bM, { page: a, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function vM() {
  const [e] = A(sb), t = gb(e), n = db(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function kM(e, t, n) {
  const r = P(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function SM(e, t, {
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
  panelHost: b = null,
  goToPage: g
}) {
  const { session: p, panes: k } = e, v = P(e.currentPage);
  v.current = e.currentPage;
  const w = L(() => v.current, []), y = j(() => ({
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
    panelHost: b,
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
    b,
    m
  ]), { contributionStore: S, contributions: T, reserveRight: E } = t, R = c !== "compare", N = wM(e.viewStateKey, R), I = j(
    () => [...ib(T), ...yM(T, R), ...N ? [N] : []],
    [T, R, N]
  ), M = j(() => fb(T), [T]), x = j(() => ub(T), [T]), C = j(() => cb(T), [T]), D = lb(T);
  return { readerApi: y, contributionStore: S, contributions: T, pageLayers: I, compareVersion: M, textMarks: x, menuSections: C, pointerTakenId: D, reserveRight: E };
}
function TM() {
  try {
    return Je().translationEdit ?? null;
  } catch {
    return null;
  }
}
const EM = "这本书正在处理（翻译或排版），处理完才能改。", MM = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function xM({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = TM(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = tg(s), l = !t || Bn(t), u = ig(n), [d, f] = A(""), [m, b] = A(null), [g, p] = A(() => /* @__PURE__ */ new Map()), [k, v] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [w, y] = A(() => /* @__PURE__ */ new Map()), [S, T] = A({ phase: "idle" }), E = P({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    b(null), E.drafts.clear(), E.generation.current = null, y(/* @__PURE__ */ new Map()), T({ phase: "idle" });
  }, [s]), O(() => {
    if (f(""), !i || c || !a) return;
    let B = !1;
    return a.resolveOwnerJobId(s).then((U) => {
      B || f(`${U || s}`.trim() || s);
    }).catch(() => {
      B || f(s);
    }), () => {
      B = !0;
    };
  }, [i, c, a, s]), O(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let B = !1;
    return a.fetchRevisions(d).then((U) => {
      B || p(cg(U, u));
    }).catch(() => {
    }), () => {
      B = !0;
    };
  }, [a, d, u, l]);
  const R = S.phase === "running" && S.seenActive;
  O(() => {
    if (S.phase === "running") {
      if (!l) {
        R || T({ phase: "running", seenActive: !0 });
        return;
      }
      R && T(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, R, l, t]);
  const N = j(() => {
    const B = new Map(g);
    if (k.renderedAt === u)
      for (const [U, H] of k.edits) B.set(U, H);
    return B;
  }, [g, k, u]), I = L((B) => {
    const U = `${B || ""}`.trim();
    U && b({ itemId: U, page: ng(U) });
  }, []), M = L(() => b(null), []), x = L((B, U) => {
    v((H) => {
      const W = new Map(H.renderedAt === u ? H.edits : []);
      return W.set(B, U), { renderedAt: u, edits: W };
    }), y((H) => new Map(H).set(B, (H.get(B) || 0) + 1));
  }, [u]), C = L(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      T({ phase: "submitting" });
      try {
        await a.rerender(s), T({ phase: "running", seenActive: !1 }), await o();
      } catch (B) {
        T({ phase: "failed", message: (B == null ? void 0 : B.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), D = c ? MM : !l || S.phase === "running" || S.phase === "submitting" ? EM : "";
  return j(() => ({
    available: i,
    blockedReason: D,
    port: a,
    ownerJobId: d,
    target: m,
    select: I,
    close: M,
    memory: E,
    pendingEdits: N,
    savedCounts: w,
    markSaved: x,
    rerender: S,
    startRerender: C
  }), [i, D, a, d, m, I, M, E, N, w, x, S, C]);
}
function RM(e, t) {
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
function PM(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = xM({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = L((f, m) => {
    Nl(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  RM(a.available ? u : null, n);
  const d = j(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, b] of a.savedCounts) f.set(m, (f.get(m) || 0) + b);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const IM = "reader-finder-input";
function NM(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function AM(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!NM(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(IM) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const ud = "retainpdf.reader.sidebar.v1", _M = ["search", "bookmarks", "visited", "issues"], LM = 900;
function CM() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(ud)) || "{}");
    return { tab: _M.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function $M(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(ud, JSON.stringify(e));
  } catch {
  }
}
function OM() {
  const e = `(min-width: ${LM}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function DM(e, t) {
  const [n] = A(CM), [r, o] = A(null), [a, s] = A(n.tab), c = OM(), l = L((T) => {
    o(T), T && s(T);
  }, []);
  O(() => {
    $M({ tab: r || a });
  }, [r, a]);
  const u = L(() => o((T) => T ? null : a), [a]), d = L((T) => {
    o((E) => E === T ? null : T), s(T);
  }, []), [f, m] = A(""), [b, g] = A("");
  O(() => {
    const T = f.replace(/\s+/gu, " ").trim(), E = window.setTimeout(() => g(T), T ? 150 : 0);
    return () => window.clearTimeout(E);
  }, [f]);
  const [p, k] = A(0), v = L(() => {
    l("search"), k((T) => T + 1);
  }, [l]);
  AM(v);
  const w = L(() => {
    c || o(null);
  }, [c]), y = L((T) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: T }), w();
  }, [e.jumpToAnchor, w, t]), S = L((T) => {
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
    findTerm: b,
    findFocus: p,
    jumpFromFinder: y,
    jumpToPageFromFinder: S
  };
}
const BM = 1500, FM = 30, zM = 450, xc = { back: [], forward: [], visited: [] };
function dd(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, FM);
}
function HM(e, t, n) {
  const r = dd(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function UM(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function jM(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function qM({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(xc), a = P({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = P(0), i = P(0), c = P(null);
  O(() => {
    o(xc), s.current = 0;
  }, [n]), O(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => on(a.current.shellEl, a.current.pane), []), u = L((g) => zt(a.current.shellEl, g, "auto", a.current.pane), []), d = L((g) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), v = k - s.current < BM;
    s.current = k, o((w) => HM(w, { ...p, at: k, source: "跳走前" }, v)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const w = l();
      w && !i.current && o((y) => ({ ...y, visited: dd(y.visited, { ...w, at: Date.now(), source: g }) }));
    }, zM);
  }, [l]), f = L((g, p) => (...k) => {
    d(g), p(...k);
  }, [d]), m = L((g) => {
    const p = l();
    if (!p) return !1;
    const k = UM(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, g);
    return !k || !u(k.to) ? !1 : (s.current = 0, o(k.history), !0);
  }, [l, u]);
  O(() => {
    const g = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || jM(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [m]);
  const b = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: b };
}
const WM = 250, KM = 6, VM = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function XM(e) {
  const [t, n] = A(null), r = P(e);
  return r.current = e, O(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: p, release: k } = s;
      s = null;
      let v = 0;
      const w = () => {
        if (!r.current.restore(p) && v < 6) {
          v += 1, requestAnimationFrame(w);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), k();
        });
      };
      w(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var v, w;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const k = (w = (v = p.target) == null ? void 0 : v.closest) == null ? void 0 : w.call(v, VM);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var T, E;
        o = null;
        const y = r.current.here();
        if (!a || !y) return;
        const S = r.current.pause();
        s = { from: y, release: S }, n(y.page), (E = (T = window.getSelection) == null ? void 0 : T.call(window)) == null || E.removeAllRanges(), a.target.click();
      }, WM));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > KM && (l(), a = null);
    }, m = () => {
      s ? u() : (l(), a = null);
    }, b = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, g = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", b, !0), window.addEventListener("keydown", g, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", b, !0), window.removeEventListener("keydown", g, !0);
    };
  }, []), { peekingFrom: t };
}
function YM({ page: e }) {
  return e ? /* @__PURE__ */ _("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function JM(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : pl(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function GM(e, t) {
  return t === null || e !== t;
}
function ZM(e, t) {
  const { boot: n } = e, r = P(null), o = P(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Ke(e.viewStateKey), s = JM({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: rn()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      GM(e.mode, o.current) && (o.current = null, Ft(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const QM = [];
function ex(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = P({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = L((p, k) => {
    r((v) => ({ ...v, [k]: { url: o.current[k], nodes: p } }));
  }, []), s = j(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : QM;
  }, [n, t.sourceUrl, t.translatedUrl]), i = P({}), [c, l] = A(0), u = L((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((v) => v + 1);
  }, []), [d, f] = A(null), m = L((p) => f(p), []), b = L(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const g = j(() => {
    const p = (k, v) => {
      const w = i.current[k];
      return w && w.url === v ? w.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: b, zoomDocuments: g };
}
const fd = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], ss = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], ER = (e) => {
  var t;
  return ((t = fd.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, MR = (e) => {
  var t;
  return ((t = ss.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, tx = ba.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ _(Ee, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Rc = fd.map(({ key: e, label: t }) => ({ value: e, label: t })), Pc = ss.map(({ key: e, label: t }) => ({ value: e, label: t }));
function nx({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [a, s] = A(!1), i = P(null);
  return O(() => {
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
  }, [a]), /* @__PURE__ */ _("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(xf, { ...ve, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ _("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(Yr, { label: "纸", value: e, options: tx, columns: ba.length, onChange: t }),
      /* @__PURE__ */ _("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(Yr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Rc, columns: Rc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(Yr, { label: "灯", value: r ? n.lamp : "", options: Pc, columns: Pc.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function hd() {
  const e = yn();
  return j(() => {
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
const rx = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function ox({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = hd();
  return f ? /* @__PURE__ */ _("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Kr, { ink: f, titles: rx }),
    t || !m ? null : /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(qc, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Cr, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Rf, { ...ve, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(Pf, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(nx, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(Y, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(If, { ...ve, "aria-hidden": !0 }) })
  ] }) : null;
}
const ax = 120, Ic = 12, sx = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function mr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [a, s] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - a) * (n - s) - (c - s) * (t - a));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function ix(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Ic && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Ic) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (mr(t, o, e.top) || mr(t, o, e.bottom) || mr(t, e.left, a) || mr(t, e.right, a)) return !0;
  }
  return !1;
}
function cx(e, t, n) {
  const r = () => e.querySelectorAll(sx);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, ix(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, ax));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const lx = 5, yo = [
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
], Nc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function ux({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = P(null), u = P(null), d = s ? "pad" : Wr(t);
  O(() => {
    const y = () => {
      var T, E;
      const S = new Map((((T = e.current) == null ? void 0 : T.desk.spots()) ?? []).map((R) => [R.key, R]));
      for (const R of ((E = l.current) == null ? void 0 : E.querySelectorAll("[data-desk]")) ?? []) {
        const N = S.get(R.dataset.desk ?? "");
        if (R.hidden = !N, !N) continue;
        const I = `translate(${(N.x - N.w / 2).toFixed(1)}px, ${(N.y - N.h / 2).toFixed(1)}px) rotate(${N.turn.toFixed(3)}rad)`;
        R.style.transform !== I && Object.assign(R.style, { transform: I, width: `${N.w.toFixed(1)}px`, height: `${N.h.toFixed(1)}px` });
      }
    };
    return y(), c(y);
  }, [c, e, a]), O(() => {
    var y;
    return (y = e.current) == null ? void 0 : y.desk.lay(a);
  }, [e, a]), O(() => {
    var y, S;
    (y = e.current) == null || y.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), O(() => {
    const y = () => {
      var I;
      const T = l.current;
      if (!T) return;
      const [E, R, N] = Ko("var(--bg)", T);
      (I = e.current) == null || I.desk.dress(Object.fromEntries(qr.map((M) => [M, Ko(`var(--${M})`, T)])), E + R + N < 300);
    };
    y();
    const S = new MutationObserver(y);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (y) => {
    if (y === "lamp" || y === "shade") {
      o();
      return;
    }
    if (y === "pad") {
      i(!s);
      return;
    }
    i(!1), t && Rr(t, y === "cup" ? null : y);
  }, m = (y) => {
    const S = l.current.getBoundingClientRect();
    return [y.clientX - S.left, y.clientY - S.top];
  }, b = (y) => (S) => {
    var I;
    const T = (I = e.current) == null ? void 0 : I.desk;
    if (S.button > 0 || !T) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [E, R] = m(S), N = T.footOf(y);
    u.current = { thing: y, x: E, y: R, dx: N[0] - E, dy: N[1] - R, moved: !1 };
  }, g = (y) => {
    var R, N, I;
    const S = u.current, [T, E] = m(y);
    if (!S || !y.buttons) {
      const M = v(y.currentTarget.dataset.desk ?? "", [T, E]);
      y.currentTarget.title = w(M), (R = e.current) == null || R.desk.hover(M);
      return;
    }
    !S.moved && Math.hypot(T - S.x, E - S.y) < lx || (S.moved = !0, (N = l.current) == null || N.setAttribute("data-dragging", "true"), (I = e.current) == null || I.desk.drag(S.thing, T + S.dx, E + S.dy));
  }, p = () => {
    var y, S, T;
    (y = l.current) == null || y.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((T = e.current) == null || T.desk.settle(u.current.thing));
  }, k = (y) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? v(y, [S.x, S.y]) : y);
  }, v = (y, [S, T]) => {
    var E, R;
    return ((E = yo.find((N) => N.key === y)) == null ? void 0 : E.thing) === "cup" ? ((R = e.current) == null ? void 0 : R.desk.penAt(S, T)) ?? y : y;
  }, w = (y) => {
    var S;
    return y === "lamp" || y === "shade" ? `${n ? Nc[r][1] : Nc[r][0]}（按住能挪）` : d && (y === d || y === "cup") ? "放回去（Esc）" : ((S = yo.find((T) => T.key === y)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: yo.filter(({ thing: y }) => y === "pad" ? a : t || y === "lamp").map(({ key: y, thing: S, label: T }) => {
    var R;
    const E = S === "lamp";
    return /* @__PURE__ */ h(
      Y,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": y,
        "aria-label": y === "lamp" ? (R = ss.find((N) => N.key === r)) == null ? void 0 : R.label : T || void 0,
        "aria-hidden": T ? void 0 : !0,
        tabIndex: T ? void 0 : -1,
        "aria-pressed": E ? n : y === "cup" ? void 0 : d === y,
        title: w(y),
        onPointerDown: b(S),
        onPointerMove: g,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var N;
          return (N = e.current) == null ? void 0 : N.desk.hover(null);
        },
        onClick: k(y)
      },
      y
    );
  }) });
}
function dx({ stage: e, onFrame: t }) {
  var u;
  const n = (u = ze()) == null ? void 0 : u.regions, [r, o] = A(null);
  if (O(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = Zu(n, r.page);
  return /* @__PURE__ */ _("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ _("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function fx({ stage: e, bookmarks: t, onFrame: n }) {
  const r = P(null), o = t.map(({ page: s }) => s).join();
  O(() => {
    var s;
    (s = e.current) == null || s.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), O(() => {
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
      Y,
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
const We = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, pr = 0.03, hx = 5e-3, bo = { wide: 0.03, high: 0.034 }, md = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', is = (e) => !e.source && !e.anchor.selectedText, mx = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function pd(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const px = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function gd(e, t, n = (We.wide - 2 * We.pad) / We.font, r = We.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(px) ?? []) {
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
const Wn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function yd(e, t, n) {
  const r = (2 * We.pad + Math.max(We.minLines, t) * We.font * We.line) / n, o = e ?? { x: 1 - We.wide / 2 - 0.02, y: 0.04 };
  return { x: Wn(o.x - We.wide / 2, 0, 1 - We.wide), y: Wn(o.y, 0, 1 - r), w: We.wide, h: r };
}
function bd(e, t, n) {
  const r = bo.high / t;
  return { x: n ? 1 - bo.wide : 0, y: Wn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: bo.wide, h: r };
}
function gx({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!is(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: bd(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = gd(pd(u.body), o), b = yd(d ? s : u.anchor.point, m.length, n), g = c(u.id), p = g > 0 ? { up: g, box: { ...b, h: Math.max(hx / n, b.h * Math.cos(g * Math.PI / 2)) } } : { box: b, corner: { x: b.x + b.w - pr, y: b.y + b.h - pr / n, w: pr, h: pr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function yx(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function bx({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function wx(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Wn(e.x, 0, 1), y: Wn(e.y, 0, 1) },
    selectedText: ""
  };
}
let gr;
const yr = /* @__PURE__ */ new Map();
function wd(e) {
  const t = yr.get(e);
  if (t !== void 0) return t;
  if (gr ?? (gr = document.createElement("canvas").getContext("2d")), !gr) return [...e].length;
  gr.font = `100px ${md}`;
  const n = gr.measureText(e).width / 100;
  return yr.size > 5e3 && yr.clear(), yr.set(e, n), n;
}
const Ac = 900;
class vx {
  constructor(t, n, r) {
    ut(this, "pages", /* @__PURE__ */ new Map());
    ut(this, "wanted", "");
    ut(this, "serial", 0);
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (Ac + 40)}px`, a.pieces = Sx(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Ac / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute(_e, `${t}`), a.setAttribute($e, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
    const s = document.createElement("div");
    s.className = "textLayer", s.style.setProperty("--scale-factor", `${r}`), a.append(s);
    const i = await n.getTextContent();
    return await new Dn.TextLayer({ textContentSource: i, container: s, viewport: o }).render(), { page: t, slot: a, width: o.width, height: o.height, pieces: [] };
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
    return i ? { node: i.node, offset: Tx(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = kx(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function kx(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function _c(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function Sx(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function Tx(e, t) {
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
const Ex = 420, wo = 3, vo = 9, vd = 5, Mx = 16, xx = 28, Rx = 34, Lc = (e) => e.pointerType === "mouse" ? vd : Mx;
class Px {
  constructor(t, n, r, o) {
    ut(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    ut(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    ut(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    ut(this, "touch", !1);
    ut(this, "start", [0, 0]);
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], Lc(t))) {
      en(), this.doing = { kind: "edge", id: s, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      en(), this.doing = { kind: "stick", id: s };
      return;
    }
    const l = c && !a ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      en(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || bx(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && a && n) {
      if (en(), a === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (a === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: s, page: c.page, from: f, words: !0, mark: !0 }, ko(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: a, color: a === "highlighter" ? "gold" : n.color, width: Vo[a], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!a) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: s, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = en(), d = c && !a && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: s, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), Ex)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > wo && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? wo : vo)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], Lc(t), xx) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const a = t.pointerType === "mouse" ? wo : vo;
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
        a.points = ku(a.points, Cc(r.x), Cc(r.y)), this.changed();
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
      !r && o <= vo && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && en();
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
    if (n.pointEdge([t.clientX, t.clientY], vd)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, ko(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = _c(a.start, n.from.start) ? a.start : n.from.start, i = _c(n.from.end, a.end) ? a.end : n.from.end;
    ko(s, i);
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
      const m = l.node.parentElement.getBoundingClientRect(), b = f.slot.getBoundingClientRect(), g = document.createRange();
      g.setStart(l.node, l.offset), g.collapse(!0);
      const p = g.getBoundingClientRect().left || m.right, k = this.stage.pointOf(f.page, (p - b.left) / f.width, ((l === a ? m.top : m.bottom) - b.top) / f.height);
      if (k && Math.hypot(k[0] - t, k[1] - n) < Rx) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = vu(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const Cc = (e) => Math.min(1, Math.max(0, e));
function ko(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function en() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const Ix = 206, cn = 10, kd = 60;
function Nx({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  O(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === At ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(_x, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h(Ax, { ...f, sheet: is(u), children: /* @__PURE__ */ h(Do, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Sd(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? yd(t.point, n, o) : bd(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const Ir = (e, t, n) => Math.max(t, Math.min(e, n));
function Ax({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = P(null);
  return Pe(() => {
    const s = () => {
      const l = a.current, u = Sd(e.current, t, We.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Ir(m, cn, d.clientWidth - l.offsetWidth - cn)}px`, l.style.top = `${Ir(u.y, cn, d.clientHeight - l.offsetHeight - kd)}px`;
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
function _x({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = P(null), l = P(null), [u, d] = A((r == null ? void 0 : r.body) ?? ""), f = P(!1), m = P(!1), b = P(r);
  b.current = r;
  const g = P({ text: u, state: i, shown: s });
  g.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: w, state: y } = g.current, S = w.trim();
    try {
      if (!r && S) {
        let { id: T } = await y.create(t, S);
        a.push({ undo: () => y.drop(T), redo: async () => {
          ({ id: T } = await y.create(t, S));
        } });
      } else r && !S ? await y.remove(r.id) : r && S !== r.body && await y.updateBody(r.id, S);
      m.current || y.close();
    } catch {
      f.current = !1;
    }
  }, k = P(p);
  k.current = p;
  const v = P(!1);
  return O(() => {
    s ? v.current = !0 : v.current && k.current();
  }, [s]), O(() => (m.current = !1, () => {
    var w;
    m.current = !0, g.current.text.trim() !== (((w = b.current) == null ? void 0 : w.body) ?? "") && k.current();
  }), []), Pe(() => {
    const w = l.current;
    w && (w.style.height = "0", w.style.height = `${w.scrollHeight}px`);
  }, [u]), Pe(() => {
    const w = gd(pd((r == null ? void 0 : r.body) ?? ""), wd).length;
    let y = !0;
    const S = () => {
      var C, D, B;
      const R = c.current, N = R == null ? void 0 : R.parentElement, I = Sd(e.current, t, w, !0);
      if (!R || !N || (R.style.visibility = I ? "" : "hidden", !I)) return;
      const M = Math.max(I.w, Ix);
      if (R.style.width = `${M}px`, R.style.fontSize = `${M / We.wide * We.font}px`, R.style.left = `${Ir(I.x + (I.w - M) / 2, cn, N.clientWidth - M - cn)}px`, R.style.top = `${Ir(I.y, cn, N.clientHeight - R.offsetHeight - kd)}px`, !y) return;
      y = !1, R.style.setProperty("--from", `${I.w / M}`), (C = l.current) == null || C.focus({ preventScroll: !0 });
      const x = ((D = l.current) == null ? void 0 : D.value.length) ?? 0;
      (B = l.current) == null || B.setSelectionRange(x, x);
    };
    S();
    const T = new ResizeObserver(S);
    c.current && T.observe(c.current);
    const E = n(S);
    return () => {
      T.disconnect(), E();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ _(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: md },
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
          Vn,
          {
            ref: l,
            rows: We.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (w) => d(w.target.value),
            onBlur: (w) => {
              var y;
              (y = c.current) != null && y.contains(w.relatedTarget) || p();
            },
            onKeyDown: (w) => {
              w.key !== "Escape" && !(w.key === "Enter" && (w.metaKey || w.ctrlKey)) || (w.preventDefault(), w.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (w) => w.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Lr, { ...la, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Td = "retainpdf.reader.notes-up.v1", Lx = 260;
function Cx() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Td)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function $x(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Td, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function Ox(e) {
  var p, k;
  const t = P(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = P(null), [s] = A(Cx), i = P(/* @__PURE__ */ new Map()), c = L((v, w) => {
    if ((s.get(v) ?? 0) === w) return;
    cancelAnimationFrame(i.current.get(v) ?? 0);
    const y = s.get(v) ?? 0, S = performance.now(), T = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Lx, E = () => {
      const R = T ? Math.min(1, (performance.now() - S) / T) : 1, N = y + (w - y) * R * R * (3 - 2 * R);
      N > 0 ? s.set(v, N) : s.delete(v), R < 1 ? i.current.set(v, requestAnimationFrame(E)) : (i.current.delete(v), $x([...s.keys()])), t.current.refresh();
    };
    E();
  }, [s]);
  O(() => () => {
    for (const v of i.current.values()) cancelAnimationFrame(v);
  }, []);
  const l = (p = e.notes) == null ? void 0 : p.pointed;
  O(() => {
    l && c(l.id, 0);
  }, [l, c]);
  const u = (n == null ? void 0 : n.tool) ?? null, d = n == null ? void 0 : n.setTool;
  O(() => {
    r && (d == null || d(null));
  }, [r, d]), O(() => {
    u && o(!1);
  }, [u, o]), O(() => {
    if (!r) return;
    const v = (w) => {
      w.key !== "Escape" || zn(w.target) || (w.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  O(() => {
    var w;
    if (!f) return;
    if (r) {
      (w = t.current.notes) == null || w.state.close();
      return;
    }
    const v = (y) => {
      var S;
      y.key !== "Escape" || y.defaultPrevented || zn(y.target) || (y.preventDefault(), y.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [f, r]);
  const m = L((v, w = () => !1) => {
    var R;
    const { notes: y, stage: S } = t.current, T = (R = S.current) == null ? void 0 : R.aspectOf(v);
    if (!y || !T) return [];
    const { open: E } = y.state;
    return gx({
      notes: y.state.notes,
      page: v,
      aspect: T,
      right: S.current.onRightHand(v),
      measure: wd,
      hidden: E != null && E.editing ? E.id : null,
      moved: a.current,
      up: (N) => s.get(N) ?? 0,
      pointed: y.pointed && w(y.pointed.serial) ? y.pointed : null
    });
  }, [s]), b = j(() => ({
    at: (v) => yx(m(v.page), v.x, v.y),
    leave: () => {
      var w, y, S;
      const v = (w = t.current.notes) == null ? void 0 : w.state;
      return v != null && v.open ? (v.open.editing ? (S = (y = document.activeElement) == null ? void 0 : y.blur) == null || S.call(y) : v.close(), !0) : !1;
    },
    open: (v) => {
      var S;
      const w = (S = t.current.notes) == null ? void 0 : S.state, y = w == null ? void 0 : w.notes.find((T) => T.id === v);
      y && w.setOpen({ id: v, editing: is(y) && !mx(y.body) });
    },
    flip: (v) => c(v, s.get(v) ? 0 : 1),
    stick: (v) => {
      const { notes: w, pane: y, setSheet: S } = t.current;
      S(!1), w == null || w.state.startDraft(wx(v, y, w.versionId));
    },
    drag: (v) => {
      a.current = v, t.current.refresh();
    },
    drop: () => {
      var N, I;
      const v = a.current, { notes: w, history: y } = t.current, S = v && ((N = w == null ? void 0 : w.state.notes.find((M) => M.id === v.id)) == null ? void 0 : N.anchor), T = v && ((I = m(v.page).find((M) => M.id === v.id)) == null ? void 0 : I.box);
      if (a.current = null, !v || !S || !T) {
        t.current.refresh();
        return;
      }
      const E = { ...S, page: v.page, itemId: null, point: { x: T.x + T.w / 2, y: T.y } }, R = (M) => {
        var x;
        return (x = t.current.notes) == null ? void 0 : x.state.move(v.id, M);
      };
      R(E), y.push({ undo: () => R(S), redo: () => R(E) });
    }
  }), [m, c, s]), g = L(() => t.current.notes ? { ...b, sheet: t.current.sheet } : null, [b]);
  return { on: m, forHand: g };
}
const $c = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), Oc = 1600;
function So(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function Dx(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function Bx({ book: e }) {
  var Te, q;
  const t = ((Te = gn()) == null ? void 0 : Te.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: b, page: g, pageTo: p, paper: k, title: v, shut: w, onShut: y } = e, { bookmarks: S } = Gn(e.scope), T = P(null), E = P(null), R = P(null), N = P(null), I = hd(), M = P({ tools: I, history: a, pane: r });
  M.current = { tools: I, history: a, pane: r };
  const x = P(/* @__PURE__ */ new Set()), C = L((z) => (x.current.add(z), () => {
    x.current.delete(z);
  }), []), D = P({ serial: 0, over: 0 }), B = P(null), U = P(null), H = P(e.page);
  H.current = e.page;
  const W = P(k);
  W.current = k;
  const V = P(v);
  V.current = v;
  const [te, se] = A("loading"), Z = L((z) => (z !== D.current.serial && (D.current = { serial: z, over: performance.now() + Oc }, setTimeout(() => me.current(), Oc + 20)), performance.now() < D.current.over), []), me = P(() => {
  }), { on: le, forHand: ie } = Ox({ notes: I.notes, ink: I.ink, pane: r, history: a, sheet: i, setSheet: c, stage: U, refresh: () => me.current() }), oe = L(() => {
    var K;
    const z = U.current, $ = B.current;
    if (!z || !$) return;
    const J = N.current, ue = E.current, de = ((K = globalThis.getSelection) == null ? void 0 : K.call(globalThis)) ?? null, we = !!(ue && (de != null && de.rangeCount) && !de.isCollapsed && ue.contains(de.getRangeAt(0).startContainer)) ? jr(de) : [], fe = J != null && J.marking ? "mark" : "pick";
    z.setMarks((re) => {
      var Me, xe;
      const ee = le(re, Z), pe = M.current.tools.paint(re, M.current.pane).map((Ie) => Ie.kind === "highlight" && Ie.pointed && !Z(Ie.pointed) ? { ...Ie, pointed: void 0 } : Ie);
      ((Me = J == null ? void 0 : J.live) == null ? void 0 : Me.page) === re && pe.push({ kind: "stroke", id: `live-${J.live.stroke.points.length}`, ...J.live.stroke });
      const ae = (xe = we.find((Ie) => Ie.page === re)) == null ? void 0 : xe.rects;
      if (!pe.length && !ae && !ee.length) return null;
      const be = !!(J != null && J.touch && !J.marking && we.length === 1), Re = JSON.stringify([
        pe.map((Ie) => Ie.kind === "highlight" ? [Ie.id, Ie.pointed ?? 0, Ie.rects.length] : [Ie.id, Ie.color, Ie.points.length]),
        (ae == null ? void 0 : ae.map((Ie) => [Ie.x, Ie.y, Ie.w, Ie.h].map((He) => +He.toFixed(5)))) ?? null,
        fe,
        be,
        ee
      ]);
      return { paints: pe, notes: ee, selection: ae ? { rects: ae, tone: fe, ends: be } : null, key: Re };
    }, (re) => gu(`var(--${re})`, $));
  }, [le, Z]);
  me.current = oe, O(() => {
    const z = B.current;
    if (!z || !n || t < 1) return;
    let $ = null, J = !1;
    se("loading");
    const ue = $c(z.clientWidth), de = new ResizeObserver(() => {
      Object.assign(ue, $c(z.clientWidth)), $ == null || $.resize();
    }), ce = cx(T.current.parentElement, z, () => $ && {
      book: $.outline(),
      things: $.desk.spots().map(({ x: ae, y: be, w: Re, h: Me }) => ({ left: ae - Re / 2, right: ae + Re / 2, top: be - Me / 2, bottom: be + Me / 2 }))
    }), we = () => $ == null ? void 0 : $.setBackground(getComputedStyle(z).backgroundColor), fe = new MutationObserver(we);
    (async () => {
      const [{ BookStage: ae }, be] = await Promise.all([import("./book-stage-Dboimr1S.js"), Dx(n, t)]);
      if (J) return;
      $ = U.current = new ae({
        canvas: z,
        pdf: n,
        numPages: t,
        aspect: be,
        room: ue,
        onPage: m,
        onZoom: b,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Me;
          return (Me = T.current) == null ? void 0 : Me.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Me of x.current) Me();
          d(!!($ != null && $.desk.on)), $ && f({ lit: $.desk.lit, lamp: $.desk.lamp, window: $.desk.window }), ce.check();
        },
        page: H.current,
        onShut: y,
        paper: W.current,
        title: V.current,
        bookId: e.scope,
        background: getComputedStyle(z).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Re = R.current = new vx(E.current, M.current.pane, n);
      N.current = new Px($, Re, () => ({
        notes: ie(),
        ink: M.current.tools.ink,
        marker: M.current.tools.marker,
        history: M.current.history,
        pane: M.current.pane
      }), oe), o.current = {
        goToPage: (Me) => $ == null ? void 0 : $.goToPage(Me),
        turn: (Me) => $ == null ? void 0 : $.turn(Me),
        zoomBy: (Me) => $ == null ? void 0 : $.zoomBy(Me),
        zoomReset: () => $ == null ? void 0 : $.zoomReset(),
        toggleLamp: () => $ == null ? void 0 : $.desk.toggleLamp(),
        setLight: (Me) => $ == null ? void 0 : $.desk.setLight(Me),
        toggleShut: () => ($ == null ? void 0 : $.phase) === "shut" || ($ == null ? void 0 : $.phase) === "closing" ? $.unshut() : $ == null ? void 0 : $.shut()
      }, $.reportAgain(), oe(), de.observe(z), fe.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), se("ready");
    })().catch((ae) => {
      J || (console.warn("[reader] 书本没打开：", ae), se("failed"));
    });
    const K = (ae) => {
      ae.preventDefault();
      const { deltaX: be, deltaY: Re, deltaMode: Me, ctrlKey: xe, metaKey: Ie } = ae;
      $ == null || $.wheel({ ...So(ae, z), deltaX: be, deltaY: Re, deltaMode: Me, ctrlKey: xe, metaKey: Ie });
    }, re = (ae) => {
      var Re;
      if (ae.defaultPrevented || ae.metaKey || ae.ctrlKey || ae.altKey || ae.shiftKey || ae.key !== "ArrowLeft" && ae.key !== "ArrowRight") return;
      const be = ae.target;
      (Re = be == null ? void 0 : be.closest) != null && Re.call(be, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || zn(be) || (ae.preventDefault(), $ == null || $.turn(ae.key === "ArrowRight" ? 1 : -1));
    }, ee = T.current;
    ee == null || ee.addEventListener("wheel", K, { passive: !1 });
    const pe = ee ? jl(ee, () => {
      if (!($ != null && $.zoomed) || $.pointers.size) return null;
      const ae = $.takeHold();
      return { move: (be, Re) => $ == null ? void 0 : $.carry(ae, be, Re), cursor: $.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", re), () => {
      var ae, be;
      J = !0, de.disconnect(), fe.disconnect(), ce.stop(), ee == null || ee.removeEventListener("wheel", K), pe == null || pe(), window.removeEventListener("keydown", re), o.current = null, y(!1), (ae = N.current) == null || ae.drop(), N.current = null, (be = R.current) == null || be.clear(), R.current = null, U.current = null, $ == null || $.dispose();
    };
  }, [n, t, o, d, f, m, y, b, oe, ie, e.scope]), O(() => {
    var z;
    te === "ready" && ((z = U.current) == null || z.setPaper(k));
  }, [te, k]), O(() => {
    var z;
    te === "ready" && ((z = U.current) == null || z.setTitle(v));
  }, [te, v]);
  const ye = (q = I.ink) == null ? void 0 : q.setTool;
  O(() => {
    var z, $, J;
    w && ((z = N.current) == null || z.drop(), ye == null || ye(null), c(!1), R.current && ((J = ($ = globalThis.getSelection) == null ? void 0 : $.call(globalThis)) == null || J.removeAllRanges()));
  }, [w, ye, c]), O(() => {
    var z;
    te === "ready" && ((z = R.current) == null || z.show(g === p ? [g] : [g, p]).catch(() => {
    }));
  }, [te, g, p, n]), O(oe, [oe, I, te]), O(() => {
    let z = 0;
    const $ = () => {
      cancelAnimationFrame(z), z = requestAnimationFrame(oe);
    };
    return document.addEventListener("selectionchange", $), () => {
      cancelAnimationFrame(z), document.removeEventListener("selectionchange", $);
    };
  }, [oe]), O(() => {
    const z = T.current;
    if (z)
      return Lv(z, {
        flatten: ($, J) => {
          var K, re;
          const ue = B.current, de = ue == null ? void 0 : ue.getBoundingClientRect(), ce = de && ((K = U.current) == null ? void 0 : K.spotAt($ - de.left, J - de.top)), we = ce && ((re = R.current) == null ? void 0 : re.slotOf(ce.page));
          if (!we) return null;
          const fe = we.slot.getBoundingClientRect();
          return { target: we.slot, clientX: fe.left + ce.x * fe.width, clientY: fe.top + ce.y * fe.height };
        },
        project: ($) => {
          var K, re, ee;
          const J = [...((K = E.current) == null ? void 0 : K.children) ?? []].find((pe) => {
            const ae = pe.getBoundingClientRect();
            return $.left < ae.right && $.right > ae.left;
          }), ue = J && bn(J), de = (re = B.current) == null ? void 0 : re.getBoundingClientRect();
          if (!ue || !de) return null;
          const ce = [];
          for (const pe of [$.left, $.right])
            for (const ae of [$.top, $.bottom]) {
              const be = (ee = U.current) == null ? void 0 : ee.pointOf(ue.page, (pe - ue.left) / ue.width, (ae - ue.top) / ue.height);
              if (!be) return null;
              ce.push(be);
            }
          const we = ce.map((pe) => pe[0] + de.left), fe = ce.map((pe) => pe[1] + de.top);
          return { left: Math.min(...we), right: Math.max(...we), top: Math.min(...fe), bottom: Math.max(...fe) };
        }
      });
  }, []), O(() => {
    const z = B.current, $ = (J) => {
      var ue;
      (ue = N.current) != null && ue.dragged && J.stopPropagation();
    };
    return z == null || z.addEventListener("click", $), () => z == null ? void 0 : z.removeEventListener("click", $);
  }, [n]);
  const ke = (z) => ($) => {
    var ee;
    const J = N.current;
    if (!J || $.button > 0) return;
    if (z === "down" && $.currentTarget.setPointerCapture($.pointerId), $.pointerType === "touch") {
      const { clientX: pe, clientY: ae } = So($, $.currentTarget);
      (ee = U.current) == null || ee.desk.point(z === "up" ? null : [pe, ae]);
    }
    const { pointerId: ue, pointerType: de, buttons: ce, width: we, height: fe, timeStamp: K, type: re } = $;
    J[z]({ pointerId: ue, pointerType: de, buttons: ce, width: we, height: fe, timeStamp: K, type: re, ...So($, $.currentTarget) });
  };
  return /* @__PURE__ */ _("div", { ref: T, className: "reader-book", "data-reader-book": te, onPointerMoveCapture: (z) => {
    var J, ue;
    const $ = z.pointerType === "touch" ? null : (J = B.current) == null ? void 0 : J.getBoundingClientRect();
    $ && ((ue = U.current) == null || ue.desk.point([z.clientX - $.left, z.clientY - $.top]));
  }, onPointerLeave: () => {
    var z, $;
    !((z = I.ink) != null && z.tool) && !i && (($ = U.current) == null || $.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: B,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": w ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ke("down"),
        onMouseDown: (z) => {
          var $;
          ($ = N.current) != null && $.dragged && z.preventDefault();
        },
        onPointerMove: ke("move"),
        onPointerUp: ke("up"),
        onPointerCancel: ke("up"),
        onPointerLeave: () => {
          var z;
          return (z = N.current) == null ? void 0 : z.leave();
        }
      },
      br(n)
    ),
    te === "ready" ? /* @__PURE__ */ h(fx, { stage: U, bookmarks: S, onFrame: C }, `flags-${br(n)}`) : null,
    te === "ready" ? /* @__PURE__ */ h(ux, { stage: U, ink: I.ink, lit: s, lamp: u, onLamp: l, pad: !!I.notes, sheet: i, onSheet: c, onFrame: C }, `desk-${br(n)}`) : null,
    te === "ready" ? /* @__PURE__ */ h(dx, { stage: U, onFrame: C }, `edge-${br(n)}`) : null,
    te === "ready" && I.notes ? /* @__PURE__ */ h(Nx, { stage: U, notes: I.notes, history: a, pages: [g, p], onFrame: C }) : null,
    /* @__PURE__ */ h("div", { ref: E, className: "reader-book-flat" }),
    te === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: te === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const To = /* @__PURE__ */ new WeakMap();
let Fx = 1;
function br(e) {
  return e ? (To.has(e) || To.set(e, Fx++), To.get(e)) : 0;
}
function Ed(e, t = "", n = "") {
  const [r, o] = A({ documentId: "", title: "" });
  O(() => {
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
  return (sl(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function zx(e, t) {
  const n = P([]), r = P([]), o = P(Promise.resolve()), [, a] = A(0), s = L(() => a((m) => m + 1), []);
  O(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = L((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = L((m, b, g) => {
    const p = m.current.pop();
    p && (b.current.push(p), o.current = o.current.then(() => p[g]()).catch(() => {
    }), s());
  }, [s]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
  O(() => {
    if (!e) return;
    const m = (b) => {
      !(b.metaKey || b.ctrlKey) || b.altKey || b.key.toLowerCase() !== "z" || b.target instanceof Element && b.target.closest("input, textarea, select, [contenteditable='true']") || zn(b.target) || !(b.shiftKey ? r : n).current.length || (b.preventDefault(), b.stopImmediatePropagation(), b.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return j(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const Hx = 350, Ux = 300, jx = 1200;
function qx({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = A(() => {
    var $;
    return (($ = Ke(n)) == null ? void 0 : $.book) === !0;
  });
  O(() => {
    var $;
    return d((($ = Ke(n)) == null ? void 0 : $.book) === !0);
  }, [n]);
  const f = u && r, m = Ed(f, e, t), [b, g] = A(() => {
    var $;
    return (($ = Ke(n)) == null ? void 0 : $.bookPaper) ?? Ds;
  });
  O(() => {
    var $;
    return g((($ = Ke(n)) == null ? void 0 : $.bookPaper) ?? Ds);
  }, [n]);
  const p = L(($) => {
    Ft(n, { bookPaper: $ }), g($);
  }, [n]), [k, v] = A(i), w = P(k);
  w.current = k;
  const [y, S] = A(i), [T, E] = A(1), [R, N] = A(!1), [I, M] = A(!1), [x, C] = A("desk"), [D, B] = A("day"), [U, H] = A(!1);
  O(() => H(!1), [f, o, n]);
  const [W, V] = A(!1), te = L(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleShut();
  }, [l]), se = L(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleLamp();
  }, [l]), Z = L(($) => {
    var J;
    return (J = l.current) == null ? void 0 : J.setLight($);
  }, [l]), me = L(($) => {
    M($.lit), C($.lamp), B($.window);
  }, []), le = zx(f, `${n}:${o}`), ie = P({ page: i, goToPage: c, syncedAt: -1 / 0 });
  ie.current.page = i, ie.current.goToPage = c;
  const oe = P(void 0), ye = L(($) => {
    $ ? (v(ie.current.page), E(1)) : oe.current && (clearTimeout(oe.current), oe.current = void 0, v((J) => (queueMicrotask(() => ie.current.goToPage(J)), J))), Ft(n, { book: $ }), d($);
  }, [n]), ke = L(() => ye(!u), [ye, u]), ge = L(($, J) => {
    v($), S(J);
    const ue = Rn($, "cover") === Rn(w.current, "cover");
    w.current = $, !ue && (clearTimeout(oe.current), oe.current = setTimeout(() => {
      oe.current = void 0, Rn($, "cover") !== Rn(ie.current.page, "cover") && (ie.current.syncedAt = performance.now(), ie.current.goToPage($));
    }, Hx));
  }, []);
  O(() => () => clearTimeout(oe.current), []), O(() => {
    if (!f) return;
    l.current || v(i);
    const $ = setTimeout(() => {
      var J;
      oe.current || performance.now() - ie.current.syncedAt < jx || (J = l.current) == null || J.goToPage(i);
    }, Ux);
    return () => clearTimeout($);
  }, [i, f, l]);
  const Te = a[o], [q, z] = A(null);
  return O(() => {
    if (z(null), !f || Te || o !== "translated") return;
    let $ = !1;
    return s().then((J) => {
      $ || z(J);
    }), () => {
      $ = !0;
    };
  }, [f, Te, o, s]), j(
    () => ({ on: f, title: m, pane: o, pdf: Te ?? q, page: k, pageTo: Math.max(k, y), zoom: T, desk: R, lit: I, sheet: U, setSheet: H, shut: W, onShut: V, toggleShut: te, scope: n, paper: b, setPaper: p, history: le, handle: l, setOn: ye, toggle: ke, toggleLamp: se, onPage: ge, onZoom: E, onDesk: N, lamp: x, window: D, setLight: Z, onLight: me }),
    [f, m, o, Te, q, k, y, T, R, I, U, W, te, n, b, p, le, l, ye, ke, se, ge, x, D, Z, me]
  );
}
const Wx = ["ask"], Kx = ["ink"], Vx = { crop: "截图：书本里还不能用" };
function Xx() {
  const e = Sp(), { boot: t, panes: n, session: r } = e, o = qM({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = XM(o), i = P(null), c = L((Se, Fe, Rt = "跳转") => {
    var ws;
    a(Rt), (ws = i.current) == null || ws.goToPage(Se), e.goToPage(Se, Fe);
  }, [a, e.goToPage]), l = L((Se, Fe, Rt = "跳转") => {
    a(Rt), e.jumpToAnchor({ block_id: Se }, Fe);
  }, [a, e.jumpToAnchor]), u = L((Se) => c(Se, void 0, "目录"), [c]), d = L((Se) => l(Se, void 0, "目录"), [l]), f = L((Se) => c(Se, void 0, "页码"), [c]), m = yE(e.viewStateKey), b = m.panel, g = m.setPanel, p = b !== null, k = vM(), { reserveRight: v } = k, w = p || v > 0, y = b ? pS(b) : 0, S = p ? y : v, T = DM(e, a), { finder: E, findTerm: R } = T, N = !!E && T.pinned, [I, M] = A(!1), x = I && T.pinned, [C, D] = A(null), B = gE(C, e.currentPage), U = Ed(B.shape === "wide", r.documentId, r.title || ""), [H, W] = A(!1), V = L(() => {
    I ? M(!1) : W((Se) => !Se);
  }, [I]), te = L((Se) => {
    M(Se), W(!1);
  }, []), se = L(() => {
    g(null);
  }, []);
  kM(v, b, se);
  const { liveTranslationVisible: Z, setLiveTranslationVisible: me, paneComposition: le, liveToggles: ie, sourceViewOnly: oe, visiblePdfMode: ye } = GE(
    e,
    p,
    YE(e.shell.shellWidth, w || N || x)
  );
  ZM(e, oe);
  const ke = b || (e.mode === "compare" ? "compare" : "reading"), { docDark: ge, toggleDocDark: Te } = FE(), { latestLivePage: q, jumpToLatestLivePage: z, offerCompletion: $, setCompletionDismissedKey: J, sourcePaneAction: ue } = ZE(e, {
    liveTranslationVisible: Z,
    setLiveTranslationVisible: me,
    liveToggles: ie,
    sourceViewOnly: oe,
    visiblePdfMode: ye
  }), de = L((Se) => {
    const Fe = JE(Se, e.liveTranslationAvailable);
    Fe !== null && me(Fe), e.setModeKeepingPage(Se);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ce = L((Se) => {
    g(Se);
  }, []), [we] = A(kE), fe = L((Se) => e.jumpToAnchor({ block_id: Se }), [e.jumpToAnchor]), K = L((Se) => l(Se, void 0, "待改"), [l]), re = LE(e.sourceOnly ? "" : r.jobId, e.currentPage, K), [ee, pe] = A(null), ae = l, { bookmarks: be, onPdfOutline: Re, onPdfDocument: Me, zoomItem: xe, setZoomItem: Ie, zoomBlock: He, closeZoom: Ze, zoomDocuments: Qe } = ex(e), { blockEdit: Ue, editBlock: Be, revisedBlocks: et } = PM(e, ye, we), [tt, nt] = A(null), rt = L(() => nt(null), []), wn = Rv({ documentId: r.documentId, jobId: r.jobId }), [X, F] = A(!1), Q = X ? null : r.translatedLayout, ne = e.sessionFiles.translatedUrl, he = P(null), Ne = L(() => {
    var Se;
    if (!ne) return Promise.resolve(null);
    if (((Se = he.current) == null ? void 0 : Se.url) !== ne) {
      const Fe = al(ne).catch((Rt) => (console.warn("[reader] 译文 PDF 没读到：", Rt), he.current = null, null));
      he.current = { url: ne, promise: Fe };
    }
    return he.current.promise;
  }, [ne]), G = qx({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: ye !== "compare" && e.showHud,
    pane: ye === "translated" ? "translated" : "source",
    documents: Qe,
    loadTranslatedPdf: Ne,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Le = L(() => {
    G.on && G.setOn(!1), (!G.on || e.spread === "off") && e.toggleSpread();
  }, [G, e.spread, e.toggleSpread]);
  Pp({
    toggleDocDark: G.on ? void 0 : Te,
    mode: ye,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: G.on ? i : void 0,
    currentPage: G.on ? G.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: G.on ? "cover" : e.layoutSpread,
    toggleSpread: Le,
    enabled: e.showHud
  });
  const je = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: X,
      setUsePdf: F,
      layout: Q,
      loadPdf: Ne
    }),
    [r.translatedLayout, X, Q, Ne]
  ), {
    readerApi: Md,
    contributionStore: xd,
    contributions: cs,
    pageLayers: ls,
    compareVersion: us,
    textMarks: ds,
    menuSections: fs,
    pointerTakenId: hs
  } = SM(e, k, {
    translationVersions: wn,
    bookmarks: be,
    regionHover: we,
    assistantPanel: b,
    closeAssistant: se,
    openAssistant: ce,
    visiblePdfMode: ye,
    changeWorkspace: de,
    jumpToBlockIn: ae,
    zoomDocuments: Qe,
    editBlock: Ue.available && !Ue.blockedReason ? Be : null,
    translatedPane: je,
    panelHost: ee,
    goToPage: c
  }), ms = !!hs, [Rd, Pd] = A([]), Id = j(() => ({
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
    regionHover: we,
    jumpToBlock: fe,
    revisedBlocks: et,
    onPdfOutline: Re,
    onPdfDocument: Me,
    zoomBlock: He,
    textMarks: ds,
    pageLayers: ls,
    editBlock: Ue.available ? Be : void 0,
    blockEdit: Ue,
    editShowsSource: ye !== "compare",
    findTerm: E === "search" ? R : "",
    compareVersion: us,
    translatedLayout: Q,
    pointerTaken: ms,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: oe,
    download: e.download,
    goToPage: f,
    assistant: { select: ce, close: se },
    docDark: ge,
    toggleDocDark: Te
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
    we,
    fe,
    et,
    Re,
    Me,
    He,
    ds,
    ls,
    Ue,
    Be,
    ye,
    E,
    R,
    us,
    Q,
    ms,
    e.sourceOnly,
    oe,
    e.download,
    f,
    ce,
    se,
    ge,
    Te
  ]), Nd = j(() => ({
    currentPage: G.on ? G.page : e.currentPage,
    numPages: n.hudNumPages
  }), [G.on, G.page, e.currentPage, n.hudNumPages]), Ad = [
    dl,
    `is-workspace-${ke}`,
    p ? "is-assistant-open" : "",
    E ? "is-finder-open" : "",
    N ? "is-sidebar-pinned" : "",
    x ? "is-toc-docked" : "",
    le.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), ps = {
    mode: ye,
    documentReady: !!r.jobId,
    sourceViewOnly: oe,
    onModeChange: de,
    compareExtra: /* @__PURE__ */ h(Et, { place: "compare" }),
    liveTranslation: ie.topBarPill ? {
      visible: Z,
      state: e.liveTranslation,
      onToggle: () => me((Se) => !Se),
      latestPage: Z ? q : null,
      currentPage: e.currentPage,
      onJumpToLatest: z
    } : null,
    completion: $ ? {
      onOpenCompare: () => {
        J(e.viewStateKey), de("compare");
      }
    } : null,
    start: /* @__PURE__ */ h($p, { onBeforeClose: r.prepareClose })
  }, gs = { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: ye !== "compare", onToggle: Le }, ys = {
    on: G.on,
    available: ye !== "compare",
    zoom: G.zoom,
    pageTo: G.pageTo,
    shut: G.shut,
    tray: /* @__PURE__ */ h(ox, { history: G.history, desk: G.desk, lit: G.lit, onLamp: G.toggleLamp, sheet: G.sheet, onSheet: G.setSheet, light: { lamp: G.lamp, window: G.window }, onLight: G.setLight, paper: G.paper, onPaper: G.setPaper, shut: G.shut, onShut: G.toggleShut }),
    onTurn: (Se) => {
      var Fe;
      return (Fe = i.current) == null ? void 0 : Fe.turn(Se);
    },
    onToggle: G.toggle,
    onZoom: (Se) => {
      var Fe;
      return (Fe = i.current) == null ? void 0 : Fe.zoomBy(Se);
    },
    onZoomReset: () => {
      var Se;
      return (Se = i.current) == null ? void 0 : Se.zoomReset();
    }
  }, bs = {
    ...ps,
    bookmarkScope: e.viewStateKey,
    spread: gs,
    book: ys,
    panel: b,
    finder: { open: E, onToggle: T.toggleSidebar, issueCount: re.issues.length },
    toc: { open: I || H, onToggle: V, bookmarks: be, onJumpPage: u, onJumpBlock: d },
    notice: /* @__PURE__ */ h(wc, { edit: Ue })
  };
  return /* @__PURE__ */ h(mb, { api: Md, store: xd, children: /* @__PURE__ */ h(yy, { value: Id, hud: Nd, children: /* @__PURE__ */ _(
    "div",
    {
      className: Ad,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ke,
      "data-pointer-taken": hs || void 0,
      onContextMenu: (Se) => {
        const Fe = $E(Se);
        if (!Fe) return;
        const Rt = [
          ...jv(),
          ...li(cs, { ...Ca(Se), page: Fe.page })
        ];
        !Rt.length && !fs.length || (Se.preventDefault(), Pd(Rt), nt(Fe));
      },
      children: [
        /* @__PURE__ */ _("div", { className: "reader-workspace", children: [
          x ? /* @__PURE__ */ h(hc, { bookmarks: be, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: te }) : null,
          /* @__PURE__ */ h(WE, { state: T, bookmarkScope: e.viewStateKey, issues: re, journal: o, outline: be }),
          /* @__PURE__ */ _("div", { className: "reader-stage", ref: D, "data-form": G.on ? "book" : B.shape, style: { "--reader-side": `${B.side}px` }, children: [
            G.on ? /* @__PURE__ */ h(ab, { ...ps }) : null,
            x ? null : /* @__PURE__ */ h(hc, { bookmarks: be, onJumpPage: u, onJumpBlock: d, pinned: I, onPinChange: te, called: H, onCalledChange: W, tucked: G.on, tabs: G.on || B.shape !== "wide" }),
            G.on ? /* @__PURE__ */ h(RE, { active: b }) : null,
            /* @__PURE__ */ h(Yv, { menuItemsAt: (Se) => li(cs, Se) }),
            /* @__PURE__ */ h(
              Gy,
              {
                paneComposition: le,
                markdownSplit: p,
                assistantSplit: w,
                fixedPanelWidth: y,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: ue
              }
            ),
            G.on ? /* @__PURE__ */ h(Bx, { book: G }) : null,
            /* @__PURE__ */ h(aT, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            G.on ? /* @__PURE__ */ h(
              PT,
              {
                mode: ye,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(rd, { open: E, onToggle: T.toggleSidebar, issueCount: re.issues.length }),
                leftSlot: /* @__PURE__ */ h(wc, { edit: Ue }),
                askSlot: /* @__PURE__ */ h(Et, { place: "side", only: Wx }),
                toolsSlot: /* @__PURE__ */ h(Et, { place: "bottom", without: Kx, off: Vx }),
                spread: gs,
                book: ys
              }
            ) : B.shape === "phone" ? /* @__PURE__ */ h(dE, { ...bs }) : /* @__PURE__ */ h(lE, { ...bs, wide: B.shape === "wide", title: U, contents: !x })
          ] }),
          /* @__PURE__ */ _(
            "aside",
            {
              className: "reader-dock",
              hidden: !w,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(yS, { active: b }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: pe })
              ]
            }
          )
        ] }),
        p && !y ? /* @__PURE__ */ h(rT, {}) : null,
        /* @__PURE__ */ h(
          KE,
          {
            session: r,
            zoomDocuments: Qe,
            translatedLayout: Q,
            zoomItem: xe,
            setZoomItem: Ie,
            closeZoom: Ze,
            visiblePdfMode: ye
          }
        ),
        /* @__PURE__ */ h(OE, { menu: tt, onClose: rt, actions: Rd, sections: fs }),
        /* @__PURE__ */ h(aw, { extensions: Vr }),
        /* @__PURE__ */ h(vE, {}),
        /* @__PURE__ */ h(YM, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function xR() {
  return /* @__PURE__ */ h(Xx, {});
}
export {
  pv as A,
  mR as B,
  fR as C,
  ze as D,
  Vs as E,
  MR as F,
  ER as G,
  We as H,
  Vo as I,
  md as J,
  Ia as N,
  yR as P,
  O0 as Q,
  xR as R,
  Xx as a,
  Eu as b,
  gk as c,
  Da as d,
  kR as e,
  Ru as f,
  Bi as g,
  Jb as h,
  Br as i,
  Yb as j,
  Jn as k,
  pR as l,
  gR as m,
  bR as n,
  wR as o,
  TR as p,
  vR as q,
  G0 as r,
  SR as s,
  hR as t,
  Ge as u,
  qw as v,
  iu as w,
  Rs as x,
  vb as y,
  Sb as z
};
//# sourceMappingURL=ReaderApp-DItHSzpg.js.map
